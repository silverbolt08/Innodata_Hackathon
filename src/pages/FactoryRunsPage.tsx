import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Download, FolderOpen, RefreshCw, RotateCcw } from 'lucide-react'
import type { Task } from '../factory/types'
import type { Score } from '../factory/verifier'
import './factory.css'
import './factory-runs.css'

type Counts = { attempted: number; completed: number; correct: number; incorrect: number; malformed: number; providerErrors: number }
type Pair = { attempted: number; completed: number; bothCorrect: number; comparable: number; changed: number; repeated: number; repeatedWrong: number; changedWrong: number }
type Report = { groups: number; families: Partial<Record<Task['family'], Counts>>; overall: Counts; pairs: { layout: Pair; data: Pair } }
type RunSummary = { id: string; started: string; model: string; finished: boolean; planned: number; report: Report }
type SavedRecord = {
  task: Task; model: string; modelVersion?: string; settings: Record<string, unknown>
  imageHash: string; file?: string; answer: string; evidence: string[]; prompt: string
  status: Score['status'] | 'provider_error'; error?: string; parsed: string | null; raw: string | null
}
type Manifest = RunSummary & { records: SavedRecord[] }
type ReplayResult = { records: number; report: Report }
type Load<T> = { state: 'loading' } | { state: 'loaded'; data: T } | { state: 'error'; message: string }

const api = '/api/factory/runs'
const familyNames = { both: 'Two-quarter reasoning', lookup: 'Value lookup', comparison: 'Quarter comparison' }
const variantNames = { base: 'Original', layout: 'Layout swap', data: 'Data change' }
const statusNames = { correct: 'Correct', incorrect: 'Incorrect', malformed: 'Malformed', provider_error: 'Provider error' }

const variantOrder = { base: 0, layout: 1, data: 2 }
const familyOrder = { both: 0, lookup: 1, comparison: 2 }

// Order records so each seed group lists original, layout swap and data change next to each other.
function groupRecords(records: SavedRecord[]) {
  const groups = new Map<string, { record: SavedRecord; index: number }[]>()
  records.forEach((record, index) => {
    const list = groups.get(record.task.groupId) ?? []
    list.push({ record, index })
    groups.set(record.task.groupId, list)
  })
  const rank = ({ record: { task } }: { record: SavedRecord }) => familyOrder[task.family] * 3 + variantOrder[task.variant]
  return [...groups.entries()]
    .sort(([, a], [, b]) => a[0].record.task.seed - b[0].record.task.seed)
    .map(([groupId, list]) => ({ groupId, seed: list[0].record.task.seed, items: list.sort((a, b) => rank(a) - rank(b)) }))
}

function recordLabel(r: SavedRecord) {
  return r.task.family === 'both' ? variantNames[r.task.variant] : familyNames[r.task.family]
}

// Key order can differ between serializations, so compare reports structurally.
function sameReport(a: unknown, b: unknown): boolean {
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return a === b
  const ka = Object.keys(a), kb = Object.keys(b)
  return ka.length === kb.length && ka.every(k => sameReport((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
}

function message(error: unknown) {
  return error instanceof Error ? error.message : 'The request failed.'
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal, cache: 'no-store' })
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('The local run service did not return a JSON response.')
  }
  const data = await response.json()
  if (!response.ok) throw new Error(data?.error || `Request failed (HTTP ${response.status}).`)
  return data
}

function useSavedData<T>(url: string) {
  const [result, setResult] = useState<Load<T>>({ state: 'loading' })
  useEffect(() => {
    const controller = new AbortController()
    getJson<T>(url, controller.signal)
      .then(data => { if (!controller.signal.aborted) setResult({ state: 'loaded', data }) })
      .catch(error => { if (!controller.signal.aborted) setResult({ state: 'error', message: message(error) }) })
    return () => controller.abort()
  }, [url])
  return result
}

function dateLabel(iso: string) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'medium' })
}

function AccuracyTable({ report }: { report: Report }) {
  return <section className="fr-card">
    <h2>Accuracy by task family</h2>
    <p>Accuracy counts exact answers among scored replies. Malformed replies count as misses; provider errors are unscored.</p>
    <div className="fr-scroll" role="region" aria-label="Accuracy by family" tabIndex={0}>
      <table>
        <thead><tr><th scope="col">Task family</th><th scope="col">Correct / scored</th><th scope="col">Scored / attempted</th><th scope="col">Incorrect</th><th scope="col">Malformed</th><th scope="col">Provider errors</th></tr></thead>
        <tbody>{(Object.keys(familyNames) as Task['family'][]).map(family => {
          const c = report.families[family]
          return c && <tr key={family}><th scope="row">{familyNames[family]}</th><td>{c.correct} / {c.completed}</td><td>{c.completed} / {c.attempted}</td><td>{c.incorrect}</td><td>{c.malformed}</td><td>{c.providerErrors}</td></tr>
        })}</tbody>
      </table>
    </div>
  </section>
}

function PairTable({ report }: { report: Report }) {
  return <section className="fr-card">
    <h2>Matched pairs</h2>
    <p>Each pair compares a variant with its original. Answer changes use pairs with two parsed replies.</p>
    <div className="fr-scroll" role="region" aria-label="Matched-pair metrics" tabIndex={0}>
      <table>
        <thead><tr><th scope="col">Variant</th><th scope="col">Completed / attempted</th><th scope="col">Both correct / completed</th><th scope="col">Repeated / comparable</th><th scope="col">Changed / comparable</th><th scope="col">Repeated, wrong variant</th><th scope="col">Changed, wrong variant</th></tr></thead>
        <tbody>{(['layout', 'data'] as const).map(variant => {
          const p = report.pairs[variant]
          return <tr key={variant}><th scope="row">{variantNames[variant]}</th><td>{p.completed} / {p.attempted}</td><td>{p.bothCorrect} / {p.completed}</td><td>{p.repeated} / {p.comparable}</td><td>{p.changed} / {p.comparable}</td><td>{p.repeatedWrong}</td><td>{p.changedWrong}</td></tr>
        })}</tbody>
      </table>
    </div>
  </section>
}

function RecordInspector({ records, baseUrl }: { records: SavedRecord[]; baseUrl: string }) {
  const [index, setIndex] = useState(() => groupRecords(records)[0]?.items[0]?.index ?? 0)
  const record = records[index]
  if (!record) return null
  const groups = groupRecords(records)
  const { task } = record
  const siblings = groups.find(g => g.groupId === task.groupId)?.items.filter(({ record: r }) => r.task.family === 'both') ?? []
  const image = `${baseUrl}/${encodeURIComponent(record.file ?? `${record.imageHash}.png`)}`
  return <section className="fr-card fr-inspector">
    <div className="fr-section-head"><h2>Inspect a saved response</h2>
      <label>Record <select value={index} onChange={event => setIndex(Number(event.target.value))}>
        {groups.map(group => <optgroup key={group.groupId} label={`Seed ${group.seed} · ${group.groupId}`}>
          {group.items.map(({ record: r, index: i }) => <option key={i} value={i}>{recordLabel(r)} · {statusNames[r.status]}</option>)}
        </optgroup>)}
      </select></label>
    </div>
    {siblings.length > 0 && <div className="fr-group" role="group" aria-label={`Matched variants for seed ${task.seed}`}>
      {siblings.map(({ record: r, index: i }) => <button key={i} className="fr-sibling" aria-pressed={i === index} onClick={() => setIndex(i)}>
        <b>{recordLabel(r)}</b>
        <span>Verified · {r.answer}</span>
        <span className="fr-status" data-status={r.status}>{statusNames[r.status]}{r.parsed !== null && r.status !== 'correct' ? ` · ${r.parsed}` : ''}</span>
      </button>)}
    </div>}
    <div className="fr-case">
      <div className="fr-image">
        <a href={image} target="_blank" rel="noreferrer" title="Open the saved image at full size"><img src={image} alt={`Regional revenue dashboard sent for ${task.id}`} /></a>
        <div className="fr-image-caption"><code>{task.id}</code><a href={image} download={`${task.id}.png`}><Download size={14} /> PNG</a></div>
      </div>
      <div className="fr-response">
        <span className="fr-status" data-status={record.status}>{statusNames[record.status]}</span>
        <h3>{task.question}</h3>
        <dl><dt>Raw model reply</dt><dd><pre>{record.raw === null ? 'No reply received' : record.raw || '(empty reply)'}</pre></dd>
          {record.error && <><dt>Provider error</dt><dd>{record.error}</dd></>}
          <dt>Parsed answer</dt><dd>{record.parsed ?? (record.status === 'malformed' ? 'Could not parse the reply' : '—')}</dd><dt>Verified answer</dt><dd>{record.answer}</dd>
        </dl>
        <details key={task.id} open><summary>Verifier evidence</summary><ul>{record.evidence.map((line, i) => <li key={i}>{line}</li>)}</ul></details>
        <details key={`input-${task.id}`}><summary>Request and image details</summary>
          <dl><dt>Prompt</dt><dd><pre>{record.prompt}</pre></dd><dt>Model</dt><dd>{record.modelVersion ?? record.model}</dd><dt>Settings</dt><dd><code>{JSON.stringify(record.settings)}</code></dd><dt>Image SHA-256</dt><dd><code>{record.imageHash}</code></dd></dl>
        </details>
      </div>
    </div>
  </section>
}

function RunDetail({ id }: { id: string }) {
  const baseUrl = `${api}/${encodeURIComponent(id)}`
  const result = useSavedData<Manifest>(baseUrl)
  const [replay, setReplay] = useState<Load<ReplayResult> | null>(null)
  async function verifyReplay() {
    setReplay({ state: 'loading' })
    try {
      const data = await getJson<ReplayResult>(`${baseUrl}/replay`)
      setReplay({ state: 'loaded', data })
    } catch (error) { setReplay({ state: 'error', message: message(error) }) }
  }
  if (result.state === 'loading') return <p className="fr-notice" role="status">Loading run…</p>
  if (result.state === 'error') return <p className="fr-notice" role="alert">Could not open this run. {result.message}</p>
  const run = result.data
  const report = replay?.state === 'loaded' ? replay.data.report : run.report
  const { overall } = report
  return <>
    <section className="fr-card fr-overview">
      <div className="fr-section-head">
        <div><h2>{run.model}</h2><p>{dateLabel(run.started)} · {run.finished ? 'Finished' : 'Partial run'} · {overall.attempted} of {run.planned} tasks attempted</p></div>
        <div className="fr-actions">
          <a className="vf-button" href={baseUrl} download={`factory-run-${id}.json`}><Download size={15} /> Manifest</a>
          <button className="vf-primary" onClick={verifyReplay} disabled={replay?.state === 'loading'}><RotateCcw size={15} />{replay?.state === 'loading' ? 'Replaying…' : 'Replay saved run'}</button>
        </div>
      </div>
      {replay?.state === 'loaded' && (sameReport(replay.data.report, run.report)
        ? <p className="fr-replay" role="status"><b>Replay reproduced the stored report.</b> {replay.data.records} saved {replay.data.records === 1 ? 'record' : 'records'} re-verified against the stored images and evidence, then re-scored without calling the model.</p>
        : <p className="fr-replay" role="alert"><b>Replay differs from the stored report.</b> The metrics below use the replay results.{replay.data.records !== run.records.length && ' The run gained records since it was opened; refresh to compare again.'}</p>)}
      {replay?.state === 'error' && <p className="fr-replay" role="alert">Replay failed. {replay.message}</p>}
      <dl className="fr-stats">
        <div><dt>Correct / scored</dt><dd>{overall.correct} <span>/ {overall.completed}</span></dd></div>
        <div><dt>Independent seed groups</dt><dd>{report.groups}</dd></div>
        <div data-status="incorrect"><dt>Incorrect replies</dt><dd>{overall.incorrect}</dd></div>
        <div data-status="malformed"><dt>Malformed replies</dt><dd>{overall.malformed}</dd></div>
        <div data-status="provider_error"><dt>Provider errors · unscored</dt><dd>{overall.providerErrors}</dd></div>
      </dl>
    </section>
    <AccuracyTable report={report} />
    <PairTable report={report} />
    <RecordInspector records={run.records} baseUrl={baseUrl} />
  </>
}

function Runs({ selectedId, select }: { selectedId: string | null; select: (id: string) => void }) {
  const result = useSavedData<RunSummary[]>(api)
  const runs = result.state === 'loaded' ? result.data : []
  const id = selectedId ?? runs[0]?.id
  return <>
    {result.state === 'loading' && <p role="status">Loading saved runs…</p>}
    {result.state === 'error' && <p className="fr-notice" role="alert">Could not load the run list. {result.message}</p>}
    {result.state === 'loaded' && runs.length === 0 && !id && <section className="fr-card fr-empty">
      <FolderOpen size={32} /><h2>No saved runs yet</h2><p>Run a vision model in the factory to inspect its saved result here.</p>
      <Link className="vf-button" to="/factory">Open Task Factory</Link>
    </section>}
    {runs.length > 0 && <label className="fr-picker">Saved run
      <select value={id} onChange={event => select(event.target.value)}>
        {id && !runs.some(run => run.id === id) && <option value={id}>{id}</option>}
        {runs.map(run => <option value={run.id} key={run.id}>{dateLabel(run.started)} · {run.model} · {run.report.overall.attempted}/{run.planned} tasks · {run.id.slice(0, 8)}</option>)}
      </select>
    </label>}
    {id && <RunDetail key={id} id={id} />}
  </>
}

export default function FactoryRunsPage() {
  const [params, setParams] = useSearchParams()
  const [refresh, setRefresh] = useState(0)
  return <div className="vf fr">
    <nav className="vf-nav" aria-label="Picasso navigation"><div className="vf-nav-inner">
      <Link className="vf-brand" to="/"><span aria-hidden="true">P</span> Picasso</Link>
      <span className="vf-slash" aria-hidden="true">/</span><Link className="vf-breadcrumb" to="/factory">Task Factory</Link>
      <Link className="vf-saved" to="/factory"><ArrowLeft size={15} /> Back to factory</Link>
    </div></nav>
    <main className="vf-main">
      <header className="vf-header"><div><h1>Saved runs</h1><p>Inspect model accuracy, matched variants and the evidence behind each response.</p></div>
        <button className="vf-button" onClick={() => setRefresh(n => n + 1)}><RefreshCw size={15} /> Refresh</button>
      </header>
      <div className="fr-content"><Runs key={refresh} selectedId={params.get('run')} select={id => setParams({ run: id })} /></div>
    </main>
  </div>
}
