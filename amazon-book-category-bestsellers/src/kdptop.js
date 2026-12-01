// How an Actor reads KDPTop. Two ways in:
//   1. the Actor's own channel (default): the secret KDPTOP_CHANNEL_SECRET is an environment variable of the Actor
//      on Apify, never part of the input; KDPTop counts the calls per Apify account that started the run;
//   2. the user's own KDPTop API key (input `apiKey`): the calls run under their KDPTop plan instead.
import { Actor, log } from 'apify'

const BASE = (process.env.KDPTOP_BASE_URL || 'https://kdptop.com/api/v1').replace(/\/+$/, '')
// The channel allows 120 calls a minute for a run; stay well under it.
const GAP_MS = 550
let last = 0

export class KDPTopError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function client(input = {}) {
  const key = (input.apiKey || '').trim()
  const secret = process.env.KDPTOP_CHANNEL_SECRET
  if (!key && !secret) {
    throw new Error('This Actor is not connected to KDPTop yet. Enter your own KDPTop API key in the input '
      + '(free key: https://kdptop.com/developer?utm_source=apify).')
  }
  const headers = { Accept: 'application/json', 'User-Agent': 'kdptop-apify/1.0' }
  if (key) headers.Authorization = `Bearer ${key}`
  else {
    headers['X-KDPTop-Channel'] = 'apify'
    headers['X-KDPTop-Channel-Secret'] = secret
    headers['X-KDPTop-Channel-User'] = Actor.getEnv().userId || 'unknown'
  }

  async function call(method, path, { query, body } = {}, attempt = 1) {
    const wait = last + GAP_MS - Date.now()
    if (wait > 0) await new Promise((r) => setTimeout(r, wait))
    last = Date.now()
    const url = new URL(BASE + path)
    for (const [k, v] of Object.entries(query || {})) if (v != null && v !== '') url.searchParams.set(k, String(v))
    const res = await fetch(url, {
      method,
      headers: body ? { ...headers, 'Content-Type': 'application/json' } : headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(45000),
    })
    const text = await res.text()
    let data = null
    try {
      data = text ? JSON.parse(text) : null
    } catch { /* an error page from a proxy */ }
    if (res.ok) return data
    const d = data && data.detail
    const message = typeof d === 'string' ? d : (d && d.message) || `HTTP ${res.status}`
    // A minute's limit or a restart on our side: wait and try again, three times at most.
    if ((res.status === 429 || res.status >= 502) && attempt < 4 && !/daily|allowance/i.test(message)) {
      const pause = Math.min(90, Number(res.headers.get('retry-after')) || 15 * attempt)
      log.warning(`KDPTop answered ${res.status}; trying again in ${pause}s`)
      await new Promise((r) => setTimeout(r, pause * 1000))
      return call(method, path, { query, body }, attempt + 1)
    }
    throw new KDPTopError(res.status, message)
  }

  return { get: (path, query) => call('GET', path, { query }), post: (path, body) => call('POST', path, { body }) }
}
