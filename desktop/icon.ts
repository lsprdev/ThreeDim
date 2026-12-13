import { readFile } from 'node:fs/promises'
import { openBrowser } from '../studio/browser.ts'

const mark = await readFile(new URL('../studio/mark.svg', import.meta.url), 'utf8')
const browser = await openBrowser()
try {
  const page = await browser.newPage({ viewport: { width: 1024, height: 1024 } })
  await page.setContent(`<style>
 body{margin:75px;width:874px;height:874px;background:linear-gradient(155deg,#35353d,#121216 75%);border-radius:202px;
 box-shadow:inset 0 5px 8px #ffffff28,0 18px 26px #0004;display:grid;place-items:center}
 svg{width:767px;filter:drop-shadow(0 10px 14px #0005)}
 </style>${mark}`)
  await page.screenshot({ path: process.argv[2], omitBackground: true })
} finally {
  await browser.close()
}
