import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, sep } from 'node:path'
import { test } from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import puppeteer, { type Page } from 'puppeteer-core'

const root = fileURLToPath(new URL('../', import.meta.url))

function alive(pid: number) {
  try {
    process.kill(pid, 0)
    return true
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ESRCH') return false
    throw err
  }
}

async function exercise(page: Page, url: string, width: number) {
  await page.setViewport({ width, height: 900 })
  await page.goto(url, { waitUntil: 'load' })
  const press = async (selector: string) => {
    await page.focus(selector)
    assert.ok(await page.$eval(selector, (el) => el === document.activeElement), selector)
    await page.keyboard.press('Enter')
  }
  const visible = async (selector: string) => {
    await page.waitForSelector(selector, { visible: true })
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    assert.ok(overflow <= 1, selector + ' overflows at ' + width + 'px by ' + overflow)
    return page.$eval(selector, (el) => (el as HTMLElement).innerText)
  }
  await visible('[data-step="0.2"]')
  await press('[data-phase="infinity"]')
  await press('[data-step="1.1"]')
  const guest = await visible('#detail')
  for (const label of [/guest[ -]?count/i, /planned/i, /accept|done when/i, /depend|requires|prerequisite/i])
    assert.match(guest, label)

  await press('[data-phase="studio"]')
  await press('[data-step="0.2"]')
  const studio = await visible('#detail')
  for (const label of [/verified/i, /occurrence/i, /evidence/i]) assert.match(studio, label)
  await press('[data-view="transfer"]')
  const transfer = await visible('#transfer')
  for (const label of [/infinity/i, /product/i, /release/i]) assert.match(transfer, label)

  await press('[data-view="effort"]')
  assert.match(await visible('#effort'), /invoice/i)
  const levels = [
    ['#overall', 'focused'],
    ['#discipline-ux', 'light'],
    ['#discipline-backend', 'deep'],
  ]
  for (const [selector, value] of levels) await page.select(selector, value)
  for (const [selector, value] of levels)
    assert.equal(await page.$eval(selector, (el) => (el as HTMLSelectElement).value), value)
  const effort = await visible('#effort')
  assert.match(effort, /duplicate/i)
  assert.match(
    effort,
    /no activation|nothing (?:is )?(?:run|execut|activat)|preview only|does not (?:run|execut|activat)/i,
  )
  await press('[data-view="plan"]')
  await visible('[data-step="0.2"]')
}

test('the independent local map supports keyboard navigation and effort previews on laptop and phone', async (t) => {
  const dir = mkdtempSync(join(realpathSync(tmpdir()), 'cstl-map-'))
  const home = join(dir, 'studio')
  const profile = join(dir, 'chrome')
  t.diagnostic('Private map directory ' + dir + ', browser profile ' + profile)
  t.after(() => {
    rmSync(dir, { recursive: true, force: true })
    assert.equal(existsSync(dir), false)
    t.diagnostic('Verified removal of ' + dir)
  })
  mkdirSync(home, { mode: 0o700 })
  const r = spawnSync(
    process.execPath,
    [
      '--permission',
      '--allow-fs-read=' + root,
      '--allow-fs-read=' + home,
      '--allow-fs-write=' + home,
      join(root, 'src/cli.ts'),
      'map',
      '--json',
    ],
    { cwd: home, encoding: 'utf8', timeout: 15000, env: { HOME: home, CSTL_HOME: home, PATH: home } },
  )
  assert.ifError(r.error)
  assert.equal(r.status, 0, r.stderr)
  assert.equal(alive(r.pid), false)
  const { path, generatedAt } = JSON.parse(r.stdout)
  assert.ok(Number.isFinite(Date.parse(generatedAt)))
  assert.ok(realpathSync(path).startsWith(home + sep))
  assert.equal(readdirSync(home, { recursive: true, withFileTypes: true }).filter((x) => x.isFile()).length, 1)
  t.diagnostic('Map CLI PID ' + r.pid + ' exited after generating ' + path)

  const url = pathToFileURL(path).href
  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    pipe: true,
    userDataDir: profile,
    timeout: 15000,
    env: { HOME: dir, TMPDIR: dir },
    args: [
      '--disable-background-networking',
      '--disable-component-update',
      '--disable-crash-reporter',
      '--host-resolver-rules=MAP * ~NOTFOUND',
    ],
  })
  const chrome = browser.process()
  const pids = new Set<number>()
  try {
    assert.ok(chrome?.pid)
    pids.add(chrome.pid)
    t.diagnostic('Chrome PID ' + chrome.pid)
    const [page] = await browser.pages()
    page.setDefaultTimeout(4000)
    await page.setOfflineMode(true)
    await page.setRequestInterception(true)
    const unexpected: string[] = []
    page.on('request', (request) => {
      if (request.url() === url) return void request.continue()
      unexpected.push(request.url())
      void request.abort()
    })
    page.on('pageerror', (err) => unexpected.push(String(err)))
    for (const width of [1440, 390, 320]) await exercise(page, url, width)
    assert.deepEqual(unexpected, [])
  } finally {
    try {
      const session = await browser.target().createCDPSession()
      const { processInfo } = await session.send('SystemInfo.getProcessInfo')
      for (const item of processInfo) if (item.id > 0) pids.add(item.id)
      t.diagnostic('Chrome process IDs ' + [...pids].join(', '))
      await session.detach()
    } finally {
      await browser.close()
      for (let i = 0; i < 60 && [...pids].some(alive); i++) await delay(50)
      assert.deepEqual([...pids].filter(alive), [])
      t.diagnostic('Verified all recorded Chrome processes exited')
    }
  }
})
