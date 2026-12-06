import assert from 'node:assert/strict'
import test from 'node:test'
import { chartConfigs, dashboardSpec, dashboardSvg, renderPng } from '../scripts/factory-image.mjs'

const base = {
  target: 100,
  quarters: ['q1', 'q2'],
  rows: [
    { region: 'North', q1: 104, q2: 102 },
    { region: 'East', q1: 98, q2: 108 },
    { region: 'South', q1: 112, q2: 100 },
    { region: 'West', q1: 101, q2: 95 },
  ],
}

test('chart configs preserve quarter order and each region/value pair', () => {
  const charts = chartConfigs(base)
  for (const [index, quarter] of base.quarters.entries()) {
    assert.equal(charts[index].type, 'bar')
    assert.equal(charts[index].id, quarter)
    assert.deepEqual(charts[index].data, base.rows.map(row => ({ label: row.region, value: row[quarter] })))
  }
  assert.deepEqual(chartConfigs({ ...base, quarters: ['q2', 'q1'] }), charts.toReversed())
})

test('visible chart text includes every label, explicit units, target and locked scale', () => {
  const svg = dashboardSvg(base)
  const labels = Array.from(svg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g), match => match[1])
  assert.ok(labels.some(label => label.includes('thousands of dollars ($k)')))
  for (const chart of chartConfigs(base)) {
    const start = labels.indexOf(chart.title)
    const nextChart = labels.indexOf('Q2 revenue', start + 1)
    const panel = labels.slice(start, nextChart === -1 ? undefined : nextChart)
    assert.match(panel.join(' '), /Target \$100k/)
    for (const tick of [0, 30, 60, 90, 120]) assert.ok(panel.includes(String(tick)))
    for (const point of chart.data) {
      const index = panel.indexOf(point.label)
      assert.notEqual(index, -1)
      assert.equal(panel[index + 1], String(point.value))
    }
  }
  assert.equal(dashboardSpec.axisMax, 120)
})

test('PNG bytes replay exactly, depend only on visible inputs and change with each manipulation', async () => {
  const png = await renderPng(base)
  assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  assert.equal(png.readUInt32BE(16), dashboardSpec.width)
  assert.equal(png.readUInt32BE(20), dashboardSpec.height)
  const controls = { ...base, seed: 923, question: 'Hidden question', answer: 'Secret', variant: 'control' }
  assert.deepEqual(await renderPng(controls), png)
  assert.notDeepEqual(await renderPng({ ...base, quarters: ['q2', 'q1'] }), png)
  const edit = structuredClone(base)
  edit.rows[0].q2 = 99
  assert.notDeepEqual(await renderPng(edit), png)
})
