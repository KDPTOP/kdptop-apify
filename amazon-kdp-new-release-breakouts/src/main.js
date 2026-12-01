// New releases that already reached a Best Sellers list, paged until `maxItems`.
import { Actor, log } from 'apify'
import { KDPTopError, client } from './kdptop.js'

await Actor.init()
try {
  const input = (await Actor.getInput()) || {}
  const kdp = client(input)
  const want = Math.min(2000, Math.max(1, Number(input.maxItems) || 100))
  const text = (v) => String(v || '').replace(/\s+/g, '').toLowerCase() || undefined
  const money = (v) => (/^\d+(\.\d{1,2})?$/.test(String(v || '')) ? Number(v) : undefined)

  let rootId
  const cat = String(input.category || '').trim()
  if (cat) {
    const inUrl = /^https?:\/\//i.test(cat) ? cat.split(/[?#]/)[0].match(/\/(\d{3,15})(?=\/|$)/g) : null
    if (/^\d{3,15}$/.test(cat)) rootId = Number(cat)
    else if (inUrl) rootId = Number(inUrl[inUrl.length - 1].slice(1))
    else {
      const found = await kdp.get('/categories/search', { q: cat, store: input.store || undefined, limit: 5 })
      const hit = (found.items || [])[0]
      if (!hit) throw new Error(`No Amazon category matches "${cat}"`)
      log.info(`"${cat}" -> ${hit.path || hit.name} (${hit.node_id})`)
      rootId = hit.node_id
    }
  }
  const query = {
    days: Math.min(90, Math.max(1, Number(input.days) || 30)),
    sort: ['best_rank', 'sales', 'first_best_at', 'first_new_release_at', 'review_count'].includes(input.sort) ? input.sort : 'best_rank',
    store: ['books', 'kindle'].includes(input.store) ? input.store : undefined,
    root_id: rootId, direction: text(input.direction), book_type: text(input.bookType),
    indie: input.indieOnly ? true : undefined,
    max_reviews: Number.isInteger(input.maxReviews) ? input.maxReviews : undefined,
    min_price: money(input.minPrice), max_price: money(input.maxPrice),
  }

  let got = 0
  let offset = 0
  let total = null
  while (got < want && offset != null) {
    let page
    try {
      page = await kdp.get('/breakouts', { ...query, limit: Math.min(100, want - got), offset })
    } catch (e) {
      if (e instanceof KDPTopError && e.status === 422 && (query.direction || query.book_type)) {
        const dirs = await kdp.get('/directions').catch(() => null)
        const codes = dirs ? (dirs.items || dirs.directions || dirs).map((d) => d.code).filter(Boolean) : []
        throw new Error(`${e.message}${codes.length ? `. Writing direction codes: ${codes.join(', ')}` : ''}`)
      }
      throw e
    }
    total = page.total
    const rows = (page.items || []).map((b) => ({ ...b, sales_are_estimates: true }))
    if (!rows.length) break
    await Actor.pushData(rows)
    got += rows.length
    offset = page.next_offset
    log.info(`${got} of ${Math.min(want, total ?? want)} books`)
  }
  await Actor.setValue('SUMMARY', { returned: got, matching: total, filters: query })
  await Actor.exit(`${got} breakout books${total != null && total > got ? ` of ${total} matching` : ''}`)
} catch (e) {
  await Actor.fail(e.message || String(e))
}
