// For each ASIN: the book's details and estimates, and the day-by-day history of the metrics asked for.
import { Actor, log } from 'apify'
import { KDPTopError, client } from './kdptop.js'

await Actor.init()
try {
  const input = (await Actor.getInput()) || {}
  const kdp = client(input)
  const asinOf = (entry) => {
    const s = String(entry).trim()
    const m = /(?:\/dp\/|\/gp\/product\/|\/product\/)([A-Z0-9]{10})/i.exec(s) || /^([A-Z0-9]{10})$/i.exec(s)
    return m ? m[1].toUpperCase() : null
  }
  const given = (input.asins || []).map((x) => String(x).trim()).filter(Boolean)
  const asins = [...new Set(given.map(asinOf).filter(Boolean))].slice(0, 1000)
  const bad = given.filter((x) => !asinOf(x))
  if (!asins.length) throw new Error('Give at least one ASIN or Amazon book link.')
  if (bad.length) log.warning(`Not an ASIN or a book link, skipped: ${bad.slice(0, 10).join(', ')}`)
  const metrics = (input.metrics || ['rank']).filter((m) => ['rank', 'price', 'reviews', 'rating'].includes(m))
  const days = Math.min(365, Math.max(1, Number(input.days) || 90))
  const flat = !!input.oneRowPerDay && metrics.length > 0

  let done = 0
  const missed = []
  for (const asin of asins) {
    try {
      const b = await kdp.get(`/books/${asin}`, { days: Math.min(days, 30) })
      const history = {}
      for (const metric of metrics) {
        const h = await kdp.get(`/books/${asin}/history`, { metric, days })
        history[metric] = h.points || []
      }
      const s = b.sales || {}
      const head = {
        asin: b.asin, title: b.title, author: b.author, author_key: b.author_key, format: b.format, store: b.store,
        price: b.price, rating: b.rating, review_count: b.review_count, publication_date: b.publication_date,
        page_count: b.page_count, book_type: b.book_type, url: b.url, image_url: b.image_url,
      }
      if (flat) {
        const byDay = {}
        for (const [metric, points] of Object.entries(history)) {
          for (const p of points) {
            byDay[p.date] = byDay[p.date] || { asin: b.asin, title: b.title, date: p.date }
            byDay[p.date][metric] = p.value
            if (metric === 'rank') byDay[p.date].rank_inferred = !!p.inferred
          }
        }
        await Actor.pushData(Object.values(byDay).sort((x, y) => (x.date < y.date ? -1 : 1)))
      } else {
        await Actor.pushData({
          ...head,
          sales_rank: s.bsr ?? b.sales_rank, sales_rank_source: s.source,
          est_daily_sales: s.daily_units ?? b.est_daily_sales, est_monthly_units: s.monthly_units ?? b.est_monthly_units,
          est_monthly_units_low: s.monthly_units_lo, est_monthly_units_high: s.monthly_units_hi,
          est_monthly_revenue: s.monthly_revenue ?? b.est_monthly_revenue, estimate_confidence: s.confidence,
          best_rank_ever: b.best_rank_ever, first_seen_at: b.first_seen_at, first_best_seller_at: b.first_best_seller_at,
          lists: (b.rankings || []).map((r) => ({ category_id: r.node_id, category_path: r.path, list_type: r.list_type,
            latest_rank: (r.daily || []).length ? r.daily[r.daily.length - 1].rank : null })),
          history, history_points: Math.max(0, ...Object.values(history).map((p) => p.length)),
          sales_are_estimates: true,
        })
      }
      done += 1
      if (done % 25 === 0) log.info(`${done} of ${asins.length} books`)
    } catch (e) {
      if (e instanceof KDPTopError && e.status === 404) {
        missed.push(asin)
        continue
      }
      throw e
    }
  }
  if (missed.length) log.warning(`Not tracked by KDPTop: ${missed.join(', ')}`)
  await Actor.setValue('SUMMARY', { asked: asins.length, found: done, not_tracked: missed, skipped: bad })
  await Actor.exit(`${done} of ${asins.length} books${missed.length ? `, ${missed.length} not tracked` : ''}`)
} catch (e) {
  await Actor.fail(e.message || String(e))
}
