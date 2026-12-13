import { chromium, type Page } from 'playwright-core'
import { existsSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

function executable() {
  if (process.env.THREEDIM_CHROMIUM) return process.env.THREEDIM_CHROMIUM
  if (process.platform !== 'darwin' || existsSync(chromium.executablePath())) return
  const base = join(homedir(), 'Library/Caches/ms-playwright')
  if (!existsSync(base)) return
  const names = readdirSync(base).filter(x => /^chromium_headless_shell-\d+$/.test(x))
  return names
    .sort((a, b) => b.localeCompare(a, undefined, { numeric: true }))
    .map(x => join(base, x, 'chrome-headless-shell-mac-' + process.arch, 'chrome-headless-shell'))
    .find(file => existsSync(file))
}

export function openBrowser(metal = false) {
  return chromium.launch({
    executablePath: executable(),
    args: metal
      ? ['--use-gl=angle', '--use-angle=metal', '--ignore-gpu-blocklist']
      : ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  })
}

export async function seek(page: Page, frame: number) {
  await page.evaluate(n => {
    const slider = document.querySelector<HTMLInputElement>('#scrub')!
    slider.valueAsNumber = n
    slider.dispatchEvent(new Event('input'))
    if (slider.valueAsNumber !== n) throw Error('Quadro fora da duração do plano')
  }, frame)
}
