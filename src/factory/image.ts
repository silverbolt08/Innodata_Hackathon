import type { ChartConfig } from '../types/index.ts'
import type { Task } from './types.ts'

type VisibleTask = Pick<Task, 'rows' | 'quarters' | 'target'>

export const dashboardSpec = {
  version: '1',
  width: 1104,
  height: 432,
  axisMin: 0,
  axisMax: 120,
  unit: '$k',
} as const

export function chartConfigs(task: VisibleTask): ChartConfig[] {
  return task.quarters.map(quarter => ({
    type: 'bar',
    id: quarter,
    title: `${quarter.toUpperCase()} revenue`,
    color: quarter === 'q1' ? '#315e88' : '#287067',
    data: task.rows.map(row => ({ label: row.region, value: row[quarter] })),
  }))
}

function xmlText(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

const plotX = 102
const plotWidth = 322
const scale = (value: number) => (value / dashboardSpec.axisMax) * plotWidth

function quarterCard(chart: ChartConfig, target: number, x: number) {
  const top = 75
  const bottom = 259
  const rowHeight = (bottom - top) / chart.data.length
  const grid = [0, 30, 60, 90, 120].map(tick => {
    const x = plotX + scale(tick)
    return `<line x1="${x}" x2="${x}" y1="${top}" y2="${bottom}" stroke="#dee4e7"/>
      <text x="${x}" y="285" font-size="15" text-anchor="middle" fill="#465966">${tick}</text>`
  }).join('\n')
  const bars = chart.data.map((point, index) => {
    const center = top + rowHeight * (index + 0.5)
    return `<rect x="${plotX}" y="${center - 11}" width="${scale(point.value)}" height="22" rx="2" fill="${chart.color}"/>
      <text x="22" y="${center + 6}" font-size="18">${xmlText(point.label)}</text>
      <text x="494" y="${center + 6}" font-size="19" text-anchor="end" font-weight="bold">${point.value}</text>`
  }).join('\n')
  const targetX = plotX + scale(target)
  return `<g transform="translate(${x} 98)">
    <rect x="0.5" y="0.5" width="519" height="309" rx="12" fill="#ffffff" stroke="#cbd5d9"/>
    <text x="22" y="42" font-size="25" font-weight="bold">${xmlText(chart.title)}</text>
    <line x1="337" x2="362" y1="35" y2="35" stroke="#904725" stroke-width="2" stroke-dasharray="5 4"/>
    <text x="372" y="41" font-size="16" fill="#76381d">Target $${target}k</text>
    <line x1="22" x2="498" y1="59" y2="59" stroke="#dce3e6"/>
    ${grid}
    ${bars}
    <line x1="${targetX}" x2="${targetX}" y1="${top}" y2="${bottom}" stroke="#ffffff" stroke-width="4" stroke-dasharray="5 4"/>
    <line x1="${targetX}" x2="${targetX}" y1="${top}" y2="${bottom}" stroke="#904725" stroke-width="2" stroke-dasharray="5 4"/>
  </g>`
}

/** The same SVG supplies the saved charts and the PNG sent to the provider. */
export function dashboardSvg(task: VisibleTask) {
  const cards = chartConfigs(task).map((chart, index) => quarterCard(chart, task.target, 24 + 536 * index))
  const { width, height } = dashboardSpec
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <rect width="${width}" height="${height}" fill="#f3f6f6"/>
    <g font-family="Bitstream Vera Sans" fill="#173443">
      <text x="24" y="48" font-size="32" font-weight="bold">Regional revenue</text>
      <text x="25" y="76" font-size="17" fill="#465966">Revenue in thousands of dollars ($k)</text>
      ${cards.join('\n')}
    </g>
  </svg>`
}
