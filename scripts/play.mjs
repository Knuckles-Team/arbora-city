#!/usr/bin/env node
/**
 * `scripts/play.mjs` (CITY-PACKAGE-R009.4): agents drive a running game.
 *
 *   node scripts/play.mjs serve --url <page> [--headed]
 *   node scripts/play.mjs <verb> [json | file | selector]
 *
 * `serve` launches headless Chromium, opens the page, waits for
 * `window.arboraCityHandle` and listens on 127.0.0.1:5175 for one JSON command
 * per `POST /`. Every other verb sends one command and prints one JSON line.
 * `CITY_PLAY_PORT` overrides the port.
 */
import { createServer } from 'node:http'
import { statSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SOFTWARE_GL_ARGS } from './software-gl.mjs'

// spec: CITY-PACKAGE-R009.4
export const PLAY_PORT = 5175
export const CONSOLE_MAX = 500

/** Verb -> handle method. */
export const HANDLE_METHODS = {
  observe: 'observe',
  actions: 'describeActions',
  command: 'command',
  input: 'inputBatch',
  debug: 'debug',
  perf: 'getPerf',
  state: 'getState',
}
const TAKES_ARG = new Set(['command', 'input', 'debug'])
const FILE_VERBS = new Set(['capture', 'page', 'report'])
/** Verbs whose one argument is a raw CSS selector, not JSON (CITY-PACKAGE-R014.7). */
const SELECTOR_VERBS = new Set(['click', 'text'])
export const VERBS = [...Object.keys(HANDLE_METHODS), 'capture', 'page', 'click', 'text', 'report', 'console', 'stop']

const playPort = () => (process.env.CITY_PLAY_PORT === undefined ? PLAY_PORT : Number(process.env.CITY_PLAY_PORT))

/**
 * Start the play server. Resolves once the page holds the handle and the listener is up.
 * @param {{ url: string, headed?: boolean, port?: number, exitOnStop?: boolean }} options
 */
export async function startPlayServer({ url, headed = false, port = playPort(), exitOnStop = false }) {
  const { chromium } = await import('@playwright/test')
  // Headless runs render in software, so a host with no GPU still has WebGL (CITY-PACKAGE-R014.1).
  const browser = await chromium.launch({ headless: !headed, args: headed ? [] : SOFTWARE_GL_ARGS })
  const page = await browser.newPage({ acceptDownloads: true })
  /** @type {{ type: string, text: string }[]} */
  let messages = []
  const remember = (entry) => {
    messages.push(entry)
    if (messages.length > CONSOLE_MAX) messages = messages.slice(-CONSOLE_MAX)
  }
  page.on('console', (message) => remember({ type: message.type(), text: message.text() }))
  page.on('pageerror', (error) => remember({ type: 'pageerror', text: error.message }))
  await page.goto(url)
  await page.waitForFunction(() => Boolean(window.arboraCityHandle), undefined, { timeout: 60_000 })

  async function callHandle(method, arg, hasArg) {
    return page.evaluate(
      async ([name, value, withArg]) => {
        const handle = window.arboraCityHandle
        if (typeof handle?.[name] !== 'function') return { error: 'HANDLE_METHOD_MISSING', method: name }
        const result = await (withArg ? handle[name](value) : handle[name]())
        return { result: result === undefined ? null : result }
      },
      [method, arg ?? null, hasArg],
    )
  }

  /** Run one command; resolves with the JSON answer. */
  async function run(verb, arg) {
    if (verb in HANDLE_METHODS) return callHandle(HANDLE_METHODS[verb], arg, TAKES_ARG.has(verb))
    if (verb === 'capture') {
      if (typeof arg !== 'string') return { error: 'BAD_COMMAND', reason: 'capture needs a file path' }
      const canvas = page.locator('#city canvas').first()
      await canvas.screenshot({ path: arg })
      return { result: { file: arg, bytes: statSync(arg).size } }
    }
    if (verb === 'page') {
      if (typeof arg !== 'string') return { error: 'BAD_COMMAND', reason: 'page needs a file path' }
      await page.screenshot({ path: arg })
      return { result: { file: arg, bytes: statSync(arg).size } }
    }
    if (verb === 'click' || verb === 'text') {
      if (typeof arg !== 'string') return { error: 'BAD_COMMAND', reason: `${verb} needs a CSS selector` }
      const target = page.locator(arg)
      const count = await target.count()
      if (count !== 1) return { error: 'SELECTOR_NOT_UNIQUE', selector: arg, count }
      if (verb === 'click') {
        await target.click({ timeout: 10_000 })
        return { result: { clicked: arg } }
      }
      return { result: { text: await target.innerText({ timeout: 10_000 }) } }
    }
    if (verb === 'report') {
      if (typeof arg !== 'string') return { error: 'BAD_COMMAND', reason: 'report needs a file path' }
      const hasDispatch = await page.evaluate(() => typeof window.arboraCityHandle?.dispatch === 'function')
      if (!hasDispatch) return { error: 'HANDLE_METHOD_MISSING', method: 'dispatch' }
      try {
        const [download] = await Promise.all([
          page.waitForEvent('download', { timeout: 10_000 }),
          page.evaluate(() => window.arboraCityHandle.dispatch({ type: 'exportBugReport' })),
        ])
        await download.saveAs(arg)
        return { result: { file: arg, bytes: statSync(arg).size } }
      } catch (err) {
        return { error: 'REPORT_FAILED', reason: err instanceof Error ? err.message : String(err) }
      }
    }
    if (verb === 'console') {
      const out = messages
      messages = []
      return { result: out }
    }
    return { error: 'UNKNOWN_VERB', verb }
  }

  let closed = false
  async function close() {
    if (closed) return
    closed = true
    server.closeAllConnections?.()
    await new Promise((r) => server.close(() => r(undefined)))
    await browser.close()
  }

  const server = createServer((req, res) => {
    if (req.method !== 'POST' || (req.url ?? '/') !== '/') {
      res.writeHead(404, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: 'NOT_FOUND' }))
      return
    }
    let text = ''
    req.on('data', (chunk) => (text += chunk))
    req.on('end', async () => {
      let answer
      let verb
      try {
        const body = JSON.parse(text)
        verb = body.verb
        answer = verb === 'stop' ? { result: { stopped: true } } : await run(verb, body.arg)
      } catch (err) {
        answer = { error: 'COMMAND_FAILED', reason: err instanceof Error ? err.message : String(err) }
      }
      res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' })
      res.end(JSON.stringify(answer), () => {
        if (verb === 'stop') {
          void close().then(() => {
            if (exitOnStop) process.exit(0)
          })
        }
      })
    })
  })
  await new Promise((resolveListen, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', resolveListen)
  })
  return { page, browser, port, close }
}

/** Send one command to the play server. Rejects with code PLAY_SERVER_DOWN when nothing listens. */
export async function sendCommand(verb, arg, port = playPort()) {
  let response
  try {
    response = await fetch(`http://127.0.0.1:${port}/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verb, arg }),
    })
  } catch {
    const error = new Error(`PLAY_SERVER_DOWN: nothing listens on 127.0.0.1:${port}; start it with: node scripts/play.mjs serve --url <page>`)
    error.code = 'PLAY_SERVER_DOWN'
    throw error
  }
  return response.json()
}

async function main(argv) {
  const [verb, ...rest] = argv
  if (verb === 'serve') {
    const at = rest.indexOf('--url')
    const url = at >= 0 ? rest[at + 1] : undefined
    if (!url) {
      process.stderr.write('BAD_COMMAND: serve needs --url <page>\n')
      process.exit(2)
    }
    const server = await startPlayServer({ url, headed: rest.includes('--headed'), exitOnStop: true })
    process.stdout.write(`${JSON.stringify({ serving: url, port: server.port })}\n`)
    return
  }
  if (!VERBS.includes(verb)) {
    process.stderr.write(`BAD_COMMAND: verbs are serve, ${VERBS.join(', ')}\n`)
    process.exit(2)
  }
  let arg
  if (rest[0] !== undefined) {
    if (FILE_VERBS.has(verb)) arg = resolve(rest[0])
    else if (SELECTOR_VERBS.has(verb)) arg = rest[0]
    else {
      try {
        arg = JSON.parse(rest[0])
      } catch {
        process.stderr.write(`BAD_COMMAND: ${verb} takes one JSON argument\n`)
        process.exit(2)
      }
    }
  }
  try {
    const answer = await sendCommand(verb, arg)
    process.stdout.write(`${JSON.stringify(answer)}\n`)
    process.exit(answer && answer.error ? 1 : 0)
  } catch (err) {
    process.stderr.write(`${err.message}\n`)
    process.exit(3)
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main(process.argv.slice(2))
