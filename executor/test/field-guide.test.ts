import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, realpathSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import puppeteer, { type Page } from 'puppeteer-core'

const guide = new URL('../Field-Guide.html', import.meta.url)
// The Studio installation receipt in docs/PROOF.md, independent of the guide.
const occurrence = 'hssx3xom9r03bwv66k8nr6eudrcl00'

async function walk(page: Page, width: number) {
  await page.setViewport({ width, height: 850 })
  await page.goto('about:blank')
  await page.goto(guide.href)
  const links = new Set<string>()
  async function read(selector: string) {
    await page.waitForSelector(selector, { visible: true })
    if (selector !== '#answer')
      await page.waitForFunction(
        (id) => {
          const rect = document.querySelector(id)?.getBoundingClientRect()
          return rect && rect.bottom > 0 && rect.top < innerHeight
        },
        {},
        selector,
      )
    const result = await page.$eval(selector, (el) => ({
      text: (el as HTMLElement).innerText.trim(),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      links: Array.from(document.links, (a) => a.href.split('#')[0]),
    }))
    assert.ok(result.text, selector)
    assert.ok(result.overflow <= 1, selector + ' overflows at ' + width + 'px')
    for (const link of result.links) links.add(link)
    return result.text
  }
  await page.keyboard.press('ArrowRight')
  const session = await read('#session')
  assert.match(session, /Ghostty/i)
  assert.match(session, /\bRex\b/i)
  assert.match(session, /\b(?:start|begin|pick up|resume)\b/i)
  assert.match(session, /\b(?:end|finish|wrap up|close|stop|done)\b/i)
  assert.doesNotMatch(session, /\b(?:const|cstl|rivet-unit)\b/i)
  const reference = '#session a[href="#route"]'
  await page.waitForSelector(reference, { visible: true })
  await page.focus(reference)
  await page.keyboard.press('Enter')
  await read('#route')
  await page.waitForSelector('select#entry', { visible: true })
  const agents = new Set<string>()
  for (const route of ['ghostty', 'rex-m5', 'ssh-hive', 'rex-hive', 'root', 'child', 'test', 'reporter']) {
    assert.deepEqual(await page.select('select#entry', route), [route])
    const answer = await read('#answer')
    if (route === 'ghostty' || route === 'rex-m5') assert.match(answer, /\bconst\s+resume/, route)
    else if (route === 'ssh-hive' || route === 'rex-hive') {
      assert.match(answer, /rivet-unit\s+status\s+constellation-s0-studio/, route)
      assert.ok(answer.includes('--occurrence') && answer.includes(occurrence), route)
    } else {
      agents.add(answer)
      if (route === 'child') {
        assert.match(answer, /unit_view/)
        assert.match(answer, /inherit|automatic|parent|explicit|pass(?:es|ed)? (?:down|along)/i)
      }
    }
  }
  assert.equal(agents.size, 4, 'Each Rivet role needs its own answer')
  for (const target of ['#bridge', '#architecture', '#usage', '#adoption', '#proof']) {
    const link = 'a[href="' + target + '"]'
    await page.waitForSelector(link, { visible: true })
    await page.focus(link)
    await page.keyboard.press('Enter')
    const text = await read(target)
    if (target === '#bridge') {
      for (const name of [/Ghostty/i, /\bRex\b/i, /Rivet/i]) assert.match(text, name)
      assert.match(text, /record|work ?unit|occurrence/i)
      assert.match(text, /\b(?:RPC|API)\b|direct (?:call|request)/i)
      assert.match(text, /terminal|status|pane|window|rexrc/i)
      const press = async (selector: string) => {
        await page.waitForSelector(selector, { visible: true })
        await page.focus(selector)
        await page.keyboard.press('Enter')
      }
      await press('#bridge a[href="#intake"]')
      const intake = await read('#intake')
      assert.match(intake, /propos|illustrat|preview|example|simulation|concept/i)
      for (const label of [/Made[ -]?Well/i, /Rivet/i, /\bMCP\b/i]) assert.match(intake, label)
      const choose = async (button: string, result = '#intake-result') => {
        await press(button)
        await page.$eval(result, (el) => el.scrollIntoView({ block: 'nearest' }))
        return read(result)
      }
      const later = await choose('#save-later')
      assert.match(later, /parked|saved/i)
      const now = await choose('#start-now')
      assert.match(now, /task|discovery/i)
      assert.notEqual(now, later)
      await press('#intake a[href="#trials"]')
      const trials = await read('#trials')
      assert.match(
        trials,
        /\b(?:no|nothing|never|not|without)\b[^.!?]{0,80}(?:dispatch|start|creat|sent|send|run|launch|queue)|(?:preview|simulation|rehearsal|illustration) only/i,
      )
      const answers = new Set<string>()
      for (const [level, subject] of [
        ['light', /\bRex\b/i],
        ['focused', /\bScrumble\b/i],
        ['deep', /sketch|diagram/i],
      ] as const) {
        const answer = await choose('#trial-' + level, '#trial-result')
        assert.match(answer, subject)
        if (level === 'deep') {
          assert.match(answer, /temporar|discard|clear|dismiss|vanish|disappear|throw away/i)
          assert.match(answer, /decision|insight|conclusion/i)
        }
        answers.add(answer)
      }
      assert.equal(answers.size, 3)
      await press('#trials a[href="#field"]')
      const field = await read('#field')
      const storage = () => page.evaluate(() => [JSON.stringify(localStorage), JSON.stringify(sessionStorage)])
      const before = await storage()
      await press('#make-sketch')
      await page.waitForSelector('#working-sketch', { visible: true })
      const initial = await page.$eval('#field-insight', (el) => (el as HTMLElement).innerText.trim())
      const adjusted = await choose('#adjust-sketch', '#field-insight')
      assert.notEqual(adjusted, initial)
      await press('#clear-sketch')
      await page.waitForSelector('#working-sketch', { hidden: true })
      await page.$eval('#field-insight', (el) => el.scrollIntoView({ block: 'nearest' }))
      assert.equal(await read('#field-insight'), adjusted)
      assert.deepEqual(await storage(), before)
      const previous = await page.evaluate(() =>
        document.querySelector<HTMLElement>('#field-preview')?.innerText.trim(),
      )
      const preview = await choose('#keep-insight', '#field-preview')
      assert.notEqual(preview, previous)
      assert.match(preview, /preview|simulat/i)
      assert.match(preview, /to[\s‐‑-]?do\b/i)
      assert.match(
        field + ' ' + preview,
        /\b(?:no|not|nothing|never|without)\b[^.!?]{0,80}(?:dispatch|launch|start|send|sent|creat|queued|leaves|saved|stored)/i,
      )
      assert.deepEqual(await storage(), before)
    }
  }
  for (const file of ['README.md', 'docs/ORIGIN.md', 'docs/ADOPTION.md', 'docs/PROOF.md']) {
    const target = new URL(file, guide)
    assert.ok(links.has(target.href) && existsSync(target), file)
  }
}

function alive(pid: number) {
  try {
    process.kill(pid, 0)
    return true
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ESRCH') return false
    throw err
  }
}

test('the local field guide routes M5, Hive and Rivet readers to the right next action and references offline', async (t) => {
  const dir = mkdtempSync(join(realpathSync(tmpdir()), 'cstl-guide-'))
  const profile = join(dir, 'chrome')
  t.diagnostic('Private Chrome profile ' + profile)
  t.after(() => {
    rmSync(dir, { recursive: true, force: true })
    assert.equal(existsSync(dir), false)
    t.diagnostic('Verified removal of ' + dir)
  })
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
  const pids = new Set<number>()
  const failures: string[] = []
  const trace: Promise<string>[] = []
  try {
    const pid = browser.process()?.pid
    assert.ok(pid)
    pids.add(pid)
    t.diagnostic('Chrome PID ' + pid)
    const [page] = await browser.pages()
    page.setDefaultTimeout(4000)
    await page.setOfflineMode(true)
    await page.setRequestInterception(true)
    page.on('request', (req) => {
      if (req.url().startsWith(new URL('.', guide).href) || req.url().startsWith('data:'))
        return void req.continue()
      failures.push('Blocked request ' + req.url())
      void req.abort()
    })
    page.on('response', (res) =>
      trace.push(
        res
          .text()
          .then(
            (text) => text.slice(0, 120),
            () => '(unavailable)',
          )
          .then((text) => res.url() + ' ' + res.status() + ' ' + text),
      ),
    )
    page.on('console', (msg) => trace.push(Promise.resolve(msg.text())))
    page.on('pageerror', (err) => failures.push(String(err)))
    for (const width of [1440, 390]) await walk(page, width)
    assert.deepEqual(failures, [])
  } catch (error) {
    t.diagnostic([...(await Promise.all(trace)), ...failures].join('\n'))
    throw error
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
