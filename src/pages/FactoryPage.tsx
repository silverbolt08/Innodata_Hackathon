import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Download, FileText, Image as ImageIcon, Layers, Play, RotateCw } from 'lucide-react';
import { generateSuite } from '../factory/engine';
import { score, verify } from '../factory/verifier';
import type { Quarter, Task } from '../factory/types';
import './factory.css';

const cases = [
  { title: 'Original', detail: 'Reference dashboard' },
  { title: 'Layout swap', detail: 'Quarter positions swapped' },
  { title: 'Data change', detail: 'One value crosses the target' },
  { title: 'Value lookup', detail: 'Read one value' },
  { title: 'Quarter comparison', detail: 'Compare two regions' },
];

const formats = {
  both: 'Enter region names separated by commas, or none.',
  lookup: 'Enter the whole number in thousands of dollars.',
  comparison: 'Enter one region name.',
};

type Verdict = ReturnType<typeof score>;
type ModelResult = Verdict & { model: string; raw: string; imageHash: string; runId?: string };
type ModelRun =
  | { state: 'loading' }
  | { state: 'error'; message: string; runId?: string; noKey: boolean }
  | { state: 'done'; result: ModelResult };
type CellChange = { region: string; quarter: Quarter; from: number; to: number };

const pairVariants = [0, 1, 2] as const;

function changedCells(base: Task, variant: Task): CellChange[] {
  const changes: CellChange[] = [];
  variant.rows.forEach((row, i) => {
    for (const quarter of ['q1', 'q2'] as const) {
      const from = base.rows[i]?.[quarter];
      if (from !== undefined && from !== row[quarter]) changes.push({ region: row.region, quarter, from, to: row[quarter] });
    }
  });
  return changes;
}

function describeChange(change: CellChange, target: number) {
  const crossed = (change.from >= target) !== (change.to >= target);
  return `${change.region} ${change.quarter.toUpperCase()}: ${change.from} → ${change.to}` +
    (crossed ? `, crosses $${target}k target` : `, stays on the same side of the $${target}k target`);
}

async function requestEvaluation(seed: number, index: number): Promise<ModelRun> {
  try {
    const response = await fetch('/api/factory/evaluate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ seed, index }),
    });
    if (!response.headers.get('content-type')?.includes('application/json')) {
      throw new Error('The local evaluation service did not return a JSON response.');
    }
    const data = await response.json();
    const runId = typeof data.runId === 'string' ? data.runId : undefined;
    if (!response.ok || data.error) {
      const message = typeof data.error === 'string' ? data.error : `Evaluation failed (HTTP ${response.status}).`;
      return { state: 'error', message, runId, noKey: /API_KEY/.test(message) };
    }
    const { model, raw, imageHash, parsed, status } = data;
    if (typeof model !== 'string' || typeof raw !== 'string' || typeof imageHash !== 'string' ||
        !(parsed === null || typeof parsed === 'string') || !['correct', 'incorrect', 'malformed'].includes(status)) {
      throw new Error('The evaluation service returned an incomplete result.');
    }
    return { state: 'done', result: { model, raw, imageHash, parsed, status, runId } };
  } catch (error) {
    return { state: 'error', message: error instanceof Error ? error.message : 'The model request failed.', noKey: false };
  }
}

/** Evaluates the original and both variants in one saved run, so the saved report includes pair metrics. */
async function requestGroup(seed: number, indices: readonly number[], ids: string[]): Promise<Record<string, ModelRun>> {
  const failAll = (message: string, runId?: string) => Object.fromEntries(ids.map((id) =>
    [id, { state: 'error', message, runId, noKey: /API_KEY/.test(message) } as ModelRun]));
  try {
    const response = await fetch('/api/factory/evaluate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ seed, indices }),
    });
    if (!response.headers.get('content-type')?.includes('application/json')) {
      throw new Error('The local evaluation service did not return a JSON response.');
    }
    const data = await response.json();
    if (!response.ok || !Array.isArray(data.records)) {
      return failAll(typeof data.error === 'string' ? data.error : `Evaluation failed (HTTP ${response.status}).`);
    }
    const runId: string = data.runId;
    return Object.fromEntries(data.records.map((r: {
      task: { id: string }; status: string; error?: string; model: string; raw: string | null; imageHash: string; parsed: string | null;
    }) => [r.task.id, r.status === 'provider_error'
      ? { state: 'error', message: r.error ?? 'Provider error.', runId, noKey: /API_KEY/.test(r.error ?? '') }
      : { state: 'done', result: { model: r.model, raw: r.raw ?? '', imageHash: r.imageHash, parsed: r.parsed,
          status: r.status as Verdict['status'], runId } }]));
  } catch (error) {
    return failAll(error instanceof Error ? error.message : 'The model request failed.');
  }
}

function runStatus(run: ModelRun | undefined) {
  if (!run) return { tone: 'idle', label: 'Not run' };
  if (run.state === 'loading') return { tone: 'idle', label: 'Running…' };
  if (run.state === 'error') return { tone: 'unavailable', label: 'Unavailable' };
  const { status, parsed } = run.result;
  return { tone: status, label: status === 'correct' ? 'Correct' : status === 'malformed' ? 'Malformed' : `Incorrect · ${parsed}` };
}

function pairStatus(a: ModelRun | undefined, b: ModelRun | undefined) {
  if (!a || !b) return { tone: 'idle', label: 'Not run' };
  if (a.state === 'loading' || b.state === 'loading') return { tone: 'idle', label: 'Running…' };
  if (a.state === 'error' || b.state === 'error') return { tone: 'unavailable', label: 'Unavailable · not scored' };
  return a.result.status === 'correct' && b.result.status === 'correct'
    ? { tone: 'correct', label: 'Pass · both match their verified answers' }
    : { tone: 'incorrect', label: 'Fail · at least one reply misses its verified answer' };
}

function validInteger(raw: string | null, max: number) {
  if (raw === null || !/^\d+$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) && value <= max ? value : null;
}

function imageUrl(seed: number, index: number) {
  return `/api/factory/image?seed=${seed}&index=${index}`;
}

function SeedPicker({ seed, onLoad }: { seed: number; onLoad: (seed: number) => void }) {
  const [draft, setDraft] = useState(String(seed));
  const [error, setError] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    const value = validInteger(draft.trim(), 4294967295);
    if (value === null) {
      setError('Use a whole number from 0 to 4294967295.');
      return;
    }
    setError('');
    setDraft(String(value));
    onLoad(value);
  }

  return (
    <form className="vf-seed" onSubmit={submit}>
      <label htmlFor="vf-seed">Experiment seed</label>
      <div className="vf-seed-field">
        <span aria-hidden="true">#</span>
        <input id="vf-seed" type="text" inputMode="numeric" value={draft} maxLength={14}
          aria-invalid={!!error} aria-describedby={error ? 'vf-seed-error' : undefined}
          onChange={(event) => { setDraft(event.target.value); setError(''); }} />
        <button type="submit" aria-label="Load seed" title="Load seed"><ArrowRight size={17} /></button>
      </div>
      {error && <p id="vf-seed-error" role="alert" className="vf-seed-error">{error}</p>}
    </form>
  );
}

function DashboardImage({ seed, index, title }: { seed: number; index: number; title: string }) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const src = imageUrl(seed, index);
  return (
    <div className="vf-image-stage" aria-busy={state === 'loading'}>
      {state === 'error' ? (
        <div className="vf-image-message" role="alert">
          <ImageIcon size={25} />
          <p>The dashboard image could not be loaded.</p>
          <button className="vf-button" onClick={() => { setState('loading'); setAttempt(attempt + 1); }}>
            <RotateCw size={14} /> Retry image
          </button>
        </div>
      ) : (
        <>
          {state === 'loading' && <p className="vf-image-message" role="status">Rendering dashboard…</p>}
          <a href={src} target="_blank" rel="noreferrer" title="Open full-size dashboard image" hidden={state === 'loading'}>
            <img src={attempt ? `${src}&retry=${attempt}` : src}
              alt={`${title} regional revenue dashboard for seed ${seed}. Open for full size.`}
              onLoad={() => setState('ready')} onError={() => setState('error')} />
          </a>
        </>
      )}
    </div>
  );
}

function ScoreDisplay({ verdict }: { verdict: Verdict }) {
  return (
    <div className="vf-score" data-verdict={verdict.status}>
      <b>{verdict.status === 'malformed' ? 'Malformed response' : verdict.status === 'correct' ? 'Correct' : 'Incorrect'}</b>
      {verdict.parsed !== null && <span>Parsed answer · {verdict.parsed}</span>}
    </div>
  );
}

function Evidence({ task, changes }: { task: Task; changes: CellChange[] }) {
  const proof = verify(task);
  const changed = (region: string, quarter: Quarter) => changes.find((c) => c.region === region && c.quarter === quarter);
  const cell = (region: string, quarter: Quarter, value: number) => {
    const change = changed(region, quarter);
    return change
      ? <td className="vf-changed" title={`Changed from ${change.from} in the original`}><s>{change.from}</s> {value}</td>
      : <td>{value}</td>;
  };
  return (
    <details className="vf-proof">
      <summary><span><Layers size={17} /> Verifier evidence</span><ChevronDown size={16} /></summary>
      <div className="vf-proof-body">
        <p className="vf-label">Verified answer</p><p className="vf-answer">{proof.answer}</p>
        {changes.map((c) => <p key={c.region + c.quarter} className="vf-change-note">Changed cell · {describeChange(c, task.target)}</p>)}
        <table>
          <caption>Revenue in $k · Target {task.target}</caption>
          <thead><tr><th scope="col">Region</th><th scope="col">Q1</th><th scope="col">Q2</th></tr></thead>
          <tbody>{task.rows.map((row) => (
            <tr key={row.region}><th scope="row">{row.region}</th>{cell(row.region, 'q1', row.q1)}{cell(row.region, 'q2', row.q2)}</tr>
          ))}</tbody>
        </table>
        <ul>{proof.evidence.map((line, i) => <li key={i}>{line}</li>)}</ul>
      </div>
    </details>
  );
}

type HumanResponse = { raw: string; verdict: Verdict | null };

function HumanCheck({ task, response, onChange }: {
  task: Task; response: HumanResponse; onChange: (response: HumanResponse) => void;
}) {
  const { raw, verdict } = response;
  return (
    <form className="vf-human" onSubmit={(event) => { event.preventDefault(); onChange({ raw, verdict: score(task, raw) }); }}>
      <label htmlFor="vf-response">Your response</label>
      <textarea id="vf-response" value={raw} rows={2} required
        onChange={(event) => onChange({ raw: event.target.value, verdict: null })} />
      <button className="vf-primary" disabled={!raw.trim()}><Check size={15} /> Check my answer</button>
      <div aria-live="polite">{verdict && <ScoreDisplay verdict={verdict} />}</div>
    </form>
  );
}

function Experiment({ seed, index, choose }: { seed: number; index: number; choose: (index: number) => void }) {
  const tasks = useMemo(() => generateSuite(seed), [seed]);
  const task = tasks[index];
  const [mode, setMode] = useState<'model' | 'human'>('model');
  const [runs, setRuns] = useState<Record<string, ModelRun>>({});
  const [responses, setResponses] = useState<Record<string, HumanResponse>>({});
  const run = runs[task.id];
  const savedRun = run?.state === 'done' ? run.result.runId : run?.state === 'error' ? run.runId : undefined;

  const [batchRunning, setBatchRunning] = useState(false);
  const answers = useMemo(() => tasks.map((t) => verify(t).answer), [tasks]);
  const dataChanges = useMemo(() => changedCells(tasks[0], tasks[2]), [tasks]);
  const evidenceChanges = task.family === 'both' && task.variant === 'data' ? dataChanges : [];

  async function evaluate() {
    const id = task.id;
    setRuns((items) => ({ ...items, [id]: { state: 'loading' } }));
    const result = await requestEvaluation(seed, index);
    setRuns((items) => ({ ...items, [id]: result }));
  }

  async function runAllThree() {
    setBatchRunning(true);
    const ids = pairVariants.map((i) => tasks[i].id);
    setRuns((items) => ({ ...items, ...Object.fromEntries(ids.map((id) => [id, { state: 'loading' } as ModelRun])) }));
    const results = await requestGroup(seed, pairVariants, ids);
    setRuns((items) => ({ ...items, ...results }));
    setBatchRunning(false);
  }

  function downloadTask() {
    const payload = { task, verifier: verify(task), image: imageUrl(seed, index),
      ...(run?.state === 'done' && { modelRun: run.result }) };
    const href = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = href;
    anchor.download = `${task.id}.json`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(href), 1000);
  }

  return (
    <div className="vf-workspace">
      <section className="vf-visual" aria-label="Dashboard comparison">
        <div className="vf-panel-heading">
          <span className="vf-label"><ImageIcon size={14} /> Model input</span>
          <a className="vf-text-link" href={imageUrl(seed, index)} download={`${task.id}.png`}><Download size={14} /> PNG</a>
        </div>
        <DashboardImage key={task.id} title={cases[index].title} seed={seed} index={index} />
        <div className="vf-selection">
          <h2>Matched variants</h2>
          <div className="vf-variants">
            {cases.slice(0, 3).map((item, i) => {
              const status = runStatus(runs[tasks[i].id]);
              return (
                <button key={item.title} className="vf-variant" aria-pressed={i === index} onClick={() => choose(i)}>
                  <span className="vf-thumbnail"><img src={imageUrl(seed, i)} alt="" /></span>
                  <span className="vf-variant-copy"><b>{item.title}</b><small>{item.detail}</small>
                    <span className="vf-variant-answer"><small>Verified answer</small>{answers[i]}</span>
                    <span className="vf-chip" data-tone={status.tone}>Model · {status.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="vf-pairs" aria-live="polite">
            <ul className="vf-diff">
              <li><b>Layout swap</b> Q1 and Q2 chart positions swapped; all rows unchanged.</li>
              <li><b>Data change</b> {dataChanges.length
                ? dataChanges.map((c) => describeChange(c, tasks[0].target)).join('; ')
                : 'No cell differs from the original.'}</li>
            </ul>
            <div className="vf-pair-results">
              {([['Layout pair', 1], ['Data pair', 2]] as const).map(([label, i]) => {
                const status = pairStatus(runs[tasks[0].id], runs[tasks[i].id]);
                return <p key={label}><span>{label}</span><span className="vf-chip" data-tone={status.tone}>{status.label}</span></p>;
              })}
            </div>
            <button className="vf-button vf-run-all" disabled={batchRunning} onClick={runAllThree}>
              {batchRunning ? <RotateCw className="vf-spin" size={14} /> : <Play size={14} />}
              {batchRunning ? 'Running all three…' : 'Run all three'}
            </button>
            {pairVariants.some((i) => { const r = runs[tasks[i].id]; return r?.state === 'error' && r.noKey; }) &&
              <p className="vf-notice" role="alert">No model key is configured on the local server, so no reply was scored.{' '}
                <Link className="vf-text-link" to="/factory/runs">Inspect saved runs instead <ArrowUpRight size={12} /></Link></p>}
          </div>
          <div className="vf-controls">
            <h2>Controls</h2>
            {cases.slice(3).map((item, i) => (
              <button className="vf-control" key={item.title} aria-pressed={i + 3 === index} onClick={() => choose(i + 3)}>{item.title}</button>
            ))}
          </div>
        </div>
      </section>

      <aside className="vf-review" aria-label="Task evaluation">
        <div className="vf-question-block">
          <span className="vf-label"><span className="vf-marker" /> {cases[index].title} · {task.family === 'both' ? 'Two-quarter reasoning' : 'Control'}</span>
          <h2>{task.question}</h2>
          <p>{formats[task.family]}</p>
        </div>
        <div className="vf-response-block">
          <div className="vf-mode" aria-label="Response source" role="group">
            <button aria-pressed={mode === 'model'} onClick={() => setMode('model')}>Vision model</button>
            <button aria-pressed={mode === 'human'} onClick={() => setMode('human')}>Human check</button>
          </div>
          {mode === 'model' ? (
            <div className="vf-model">
              <p>Send the dashboard image and question to the configured vision model. A reply can take up to two minutes; busy or rate-limited calls are retried automatically.</p>
              <button className="vf-primary" disabled={run?.state === 'loading' || batchRunning} onClick={evaluate}>
                {run?.state === 'loading' ? <RotateCw className="vf-spin" size={15} /> : <Play size={15} />}
                {run?.state === 'loading' ? 'Evaluating…' : run?.state === 'error' ? 'Retry model run' : run?.state === 'done' ? 'Run model again' : 'Run vision model'}
              </button>
              <div aria-live="polite">
                {run?.state === 'error' && <div className="vf-error"><b>Model unavailable · not scored</b><p>{run.message}</p>
                  {run.noKey && <p>Live scoring needs a key on the local server. <Link className="vf-text-link" to="/factory/runs">Open saved runs <ArrowUpRight size={12} /></Link></p>}
                </div>}
                {run?.state === 'done' && <div className="vf-result">
                  <ScoreDisplay verdict={run.result} />
                  <p className="vf-label">Raw reply · {run.result.model}</p><pre>{run.result.raw || '(empty reply)'}</pre>
                  <details><summary>Image hash</summary><code>{run.result.imageHash}</code></details>
                </div>}
                {savedRun && <Link className="vf-run-link" to={`/factory/runs?run=${encodeURIComponent(savedRun)}`}>
                  Inspect saved run <ArrowUpRight size={13} />
                </Link>}
              </div>
            </div>
          ) : <HumanCheck task={task} response={responses[task.id] ?? { raw: '', verdict: null }}
            onChange={(value) => setResponses((items) => ({ ...items, [task.id]: value }))} />}
        </div>
        <Evidence key={task.id} task={task} changes={evidenceChanges} />
        <div className="vf-metadata"><div><span className="vf-label">Task ID</span><code>{task.id}</code></div>
          <button type="button" className="vf-text-link" onClick={downloadTask} title="Download task and verifier evidence"><Download size={14} /> JSON</button>
        </div>
      </aside>
    </div>
  );
}

export default function FactoryPage() {
  const [params, setParams] = useSearchParams();
  const seed = validInteger(params.get('seed'), 4294967295) ?? 1;
  const index = validInteger(params.get('index'), cases.length - 1) ?? 0;
  function select(newSeed: number, newIndex: number) {
    setParams({ seed: String(newSeed), index: String(newIndex) }, { preventScrollReset: true });
  }
  return (
    <div className="vf">
      <nav className="vf-nav" aria-label="Picasso navigation">
        <div className="vf-nav-inner">
          <Link className="vf-brand" to="/"><span aria-hidden="true">P</span> Picasso</Link>
          <span aria-hidden="true" className="vf-slash">/</span><span className="vf-breadcrumb">Task Factory</span>
          <Link className="vf-saved" to="/factory/runs"><FileText size={15} /> Saved runs <ArrowUpRight size={14} /></Link>
        </div>
      </nav>
      <main className="vf-main">
        <header className="vf-header">
          <div><h1>Visual Task Factory</h1>
            <p>Test how a vision model reads regional revenue across two quarters.</p></div>
          <SeedPicker key={seed} seed={seed} onLoad={(next) => select(next, 0)} />
        </header>
        <Experiment seed={seed} index={index} choose={(next) => select(seed, next)} />
      </main>
    </div>
  );
}
