import { fileURLToPath } from 'node:url'
import { renderAsync } from '@resvg/resvg-js'
import { dashboardSvg } from '../src/factory/image.ts'

export { chartConfigs, dashboardSpec, dashboardSvg } from '../src/factory/image.ts'

const font = {
  loadSystemFonts: false,
  defaultFontFamily: 'Bitstream Vera Sans',
  fontFiles: ['Vera.ttf', 'VeraBd.ttf'].map(name =>
    fileURLToPath(new URL(`./factory-image-fonts/${name}`, import.meta.url))),
}

export async function renderPng(task) {
  const image = await renderAsync(dashboardSvg(task), { font })
  return image.asPng()
}
