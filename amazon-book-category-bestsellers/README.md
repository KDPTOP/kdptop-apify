# Amazon Book Category Best Sellers (with sales estimates)

Get the **Best Sellers**, **New Releases** or **Top 100 Free** list of any Amazon Books or Kindle Store category,
with each book's price, reviews, sales rank and **estimated copies sold a month**.

This Actor does not scrape Amazon when you run it. It reads [KDPTop](https://kdptop.com/?utm_source=apify&utm_medium=actor&utm_campaign=category-bestsellers)'s
tracking of about 11,000 Amazon.com book categories, refreshed every day. That makes it fast (a few seconds a
category), steady (no blocks, no proxies, no captchas) and able to go back in time: ask for a list as it was on
any tracked day.

## What you can do with it

- **KDP niche research:** see what sells in a category, at what price and with how many reviews, before you write.
- **Track a category:** schedule a daily run and watch books enter and leave the top 100.
- **Compare niches:** run many categories at once and compare median price, reviews and estimated sales.
- **Feed a spreadsheet or dashboard:** export to CSV, Excel, JSON or Google Sheets.

## Input

| Field | What it is |
| --- | --- |
| **Categories** | Names (`Cozy Mystery`), Amazon category ids (`7538396011`) or links to an Amazon Best Sellers page. Up to 200 per run. |
| **Store** | For names: Books (print) or Kindle Store. The same name often exists in both. |
| **List** | Best Sellers, New Releases or Top 100 Free (Kindle only). |
| **Books per category** | 1 to 100. |
| **As of date** | Optional `YYYY-MM-DD` for a past day's list. |

```json
{
  "categories": ["Cozy Mystery", "7538396011", "https://www.amazon.com/Best-Sellers-Books-Coloring-Books-Grown-Ups/zgbs/books/11357541011"],
  "store": "books",
  "listType": "best",
  "maxBooksPerCategory": 50
}
```

## Output

One item per book:

```json
{
  "category": "Cozy",
  "category_path": "Books > Mystery, Thriller & Suspense > Mystery > Cozy",
  "category_id": 7538396011,
  "list_type": "best",
  "captured_at": "2026-11-30T04:01:43Z",
  "rank": 1,
  "prev_rank": 2,
  "asin": "B0CRQHRDK1",
  "title": "The Most Wonderful Crime of the Year: A Novel",
  "author": "Ally Carter",
  "format": "Kindle Edition",
  "price": 2.99,
  "rating": 4.3,
  "review_count": 18421,
  "sales_rank": 212,
  "est_daily_sales": 410.5,
  "est_monthly_units": 12315,
  "est_monthly_revenue": 36822,
  "publication_date": "2024-09-24",
  "url": "https://www.amazon.com/dp/B0CRQHRDK1",
  "image_url": "https://m.media-amazon.com/images/I/....jpg",
  "sales_are_estimates": true
}
```

The numbers in this sample are for illustration. `est_*` fields are estimates worked out from Amazon sales rank,
not sales reported by Amazon or a publisher.

## Good to know

- US store (Amazon.com) only.
- A category given by name is matched to the closest Amazon category; the run log shows which one was picked.
  For an exact match use the category id.
- Categories that are not found are listed in the run's `SUMMARY` record, and the run continues.

## More from the same data

- [Amazon Book Details & Sales History](https://apify.com/kdptop/amazon-book-sales-history): rank, price and review history for any ASIN.
- [Amazon KDP New Release Breakouts](https://apify.com/kdptop/amazon-kdp-new-release-breakouts): new books that already reached a Best Sellers list.
- The full API, an MCP server for AI assistants and free widgets: [kdptop.com/docs/api](https://kdptop.com/docs/api?utm_source=apify&utm_medium=actor&utm_campaign=category-bestsellers).

KDPTop is not affiliated with Amazon. Questions: support@kdptop.com.
