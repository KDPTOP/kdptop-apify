// The Best Sellers / New Releases / Top 100 Free list of each category asked for, one dataset item per book.
import { Actor, log } from 'apify'
import { KDPTopError, client } from './kdptop.js'

await Actor.init()
try {
  const input = (await Actor.getInput()) || {}
  const kdp = client(input)
  const wanted = [...new Set((input.categories || []).map((c) => String(c).trim()).filter(Boolean))].slice(0, 200)
  if (!wanted.length) throw new Error('Give at least one category: a name, an Amazon category id or a Best Sellers link.')
  const listType = ['best', 'new', 'free'].includes(input.listType) ? input.listType : 'best'
  const limit = Math.min(100, Math.max(1, Number(input.maxBooksPerCategory) || 100))
  const store = input.store === 'kindle' ? 'kindle' : 'books'
  const date = /^\d{4}-\d{2}-\d{2}$/.test(input.date || '') ? input.date : undefined

  // "7538396011", ".../zgbs/books/7538396011", ".../bestsellers/digital-text/157305011/ref=..." or a name
  const nodeOf = async (entry) => {
    if (/^\d{3,15}$/.test(entry)) return Number(entry)
    const inUrl = /^https?:\/\//i.test(entry) ? entry.split(/[?#]/)[0].match(/\/(\d{3,15})(?=\/|$)/g) : null
    if (inUrl) return Number(inUrl[inUrl.length - 1].slice(1))
    const found = await kdp.get('/categories/search', { q: entry, store, limit: 5 })
    const hit = (found.items || [])[0]
    if (!hit) return null
    log.info(`"${entry}" -> ${hit.path || hit.name} (${hit.node_id})`)
    return hit.node_id
  }

  let books = 0
  const missed = []
  for (const entry of wanted) {
    try {
      const node = await nodeOf(entry)
      if (!node) {
        missed.push(entry)
        log.warning(`No Amazon category matches "${entry}"`)
        continue
      }
      const list = await kdp.get(`/lists/${node}/${listType}`, { limit, date })
      const cat = list.category || {}
      const rows = (list.items || []).map((b) => ({
        category: cat.name, category_path: cat.path, category_id: cat.node_id, store: cat.store,
        list_type: list.list_type, captured_at: list.captured_at, list_url: list.amazon_url,
        rank: b.rank, prev_rank: b.prev_rank, asin: b.asin, title: b.title, author: b.author, format: b.format,
        price: b.price, rating: b.rating, review_count: b.review_count, sales_rank: b.sales_rank,
        est_daily_sales: b.est_daily_sales, est_monthly_units: b.est_monthly_units, est_monthly_revenue: b.est_monthly_revenue,
        publication_date: b.publication_date, page_count: b.page_count, book_type: b.book_type, age_band: b.age_band,
        first_seen_at: b.first_seen_at, first_best_seller_at: b.first_best_seller_at, best_rank_ever: b.best_rank_ever,
        author_key: b.author_key, url: b.url, image_url: b.image_url, sales_are_estimates: true,
      }))
      await Actor.pushData(rows)
      books += rows.length
      log.info(`${cat.name || node}: ${rows.length} books (${list.list_type}, ${String(list.captured_at).slice(0, 10)})`)
    } catch (e) {
      if (e instanceof KDPTopError && e.status === 404) {
        missed.push(entry)
        log.warning(`"${entry}": ${e.message}`)
        continue
      }
      throw e
    }
  }
  await Actor.setValue('SUMMARY', { categories: wanted.length, not_found: missed, books })
  const note = missed.length ? `, ${missed.length} not found` : ''
  await Actor.exit(`${books} books from ${wanted.length - missed.length} categories${note}`)
} catch (e) {
  await Actor.fail(e.message || String(e))
}
