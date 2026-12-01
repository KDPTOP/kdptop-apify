# Amazon Book Details & Sales History (BSR, price, reviews)

Give it ASINs and get, for each book: its details, **estimated copies sold a day and a month**, the Best Sellers
lists it is on, and the **day-by-day history** of its sales rank (BSR), price, number of ratings and star rating.

This Actor does not scrape Amazon when you run it. It reads [KDPTop](https://kdptop.com/?utm_source=apify&utm_medium=actor&utm_campaign=sales-history)'s
daily tracking of more than 15 million Amazon.com books, so history is there from the first run: you do not need
to have been collecting it yourself.

## What you can do with it

- **Competitor tracking:** follow rival books' rank and price, and see when a promotion moved them.
- **Launch analysis:** chart how a book climbed after release and how fast reviews came in.
- **Portfolio reports:** estimated sales for your whole catalogue in one table.
- **Price research:** see what a price change did to a book's rank.

## Input

| Field | What it is |
| --- | --- |
| **Books** | ASINs or Amazon book links, up to 1,000 per run. |
| **History to include** | Any of sales rank, price, number of ratings, star rating. Empty for details and estimates only. |
| **Days of history** | 1 to 365. |
| **One row per book and day** | A flat table for spreadsheets and charts instead of one item per book. |

```json
{
  "asins": ["B0CRQHRDK1", "https://www.amazon.com/dp/B0H6R3KYY7"],
  "metrics": ["rank", "price"],
  "days": 90
}
```

## Output

One item per book:

```json
{
  "asin": "B0CRQHRDK1",
  "title": "The Most Wonderful Crime of the Year: A Novel",
  "author": "Ally Carter",
  "format": "Kindle Edition",
  "price": 2.99,
  "rating": 4.3,
  "review_count": 18421,
  "sales_rank": 212,
  "sales_rank_source": "observed",
  "est_daily_sales": 410.5,
  "est_monthly_units": 12315,
  "est_monthly_units_low": 3700,
  "est_monthly_units_high": 20900,
  "est_monthly_revenue": 36822,
  "lists": [{ "category_path": "Kindle Store > ... > Cozy", "list_type": "best", "latest_rank": 1 }],
  "history": {
    "rank": [{ "date": "2026-09-02", "value": 1840, "inferred": false }, { "date": "2026-09-03", "value": 1502, "inferred": false }],
    "price": [{ "date": "2026-09-02", "value": 9.99 }, { "date": "2026-11-20", "value": 2.99 }]
  },
  "history_points": 90,
  "sales_are_estimates": true
}
```

With **One row per book and day** on, each item is `{ asin, title, date, rank, rank_inferred, price, reviews, rating }`.

The numbers in this sample are for illustration. `est_*` fields are estimates worked out from Amazon sales rank,
not sales reported by Amazon or a publisher. A rank with `inferred: true` was worked out from a list position on a
day the book's page was not read.

## Good to know

- US store (Amazon.com) only.
- A book KDPTop does not track yet is listed under `not_tracked` in the run's `SUMMARY` record. Books appear in
  KDPTop once they have been on an Amazon list or have been looked up.
- Each book takes one call plus one per history series, about half a second each.

## More from the same data

- [Amazon Book Category Best Sellers](https://apify.com/kdptop/amazon-book-category-bestsellers): any category's list with sales estimates.
- [Amazon KDP New Release Breakouts](https://apify.com/kdptop/amazon-kdp-new-release-breakouts): new books that already reached a Best Sellers list.
- The full API, an MCP server for AI assistants and free widgets: [kdptop.com/docs/api](https://kdptop.com/docs/api?utm_source=apify&utm_medium=actor&utm_campaign=sales-history).

KDPTop is not affiliated with Amazon. Questions: support@kdptop.com.
