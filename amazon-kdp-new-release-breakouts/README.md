# Amazon KDP New Release Breakouts

Find **new books that already reached an Amazon Best Sellers list**: released in the last 1 to 90 days, with
estimated sales, reviews, price, the category they ranked best in and the **author's track record**, so you can
tell a one-off from an author who keeps landing hits.

This Actor does not scrape Amazon when you run it. It reads [KDPTop](https://kdptop.com/?utm_source=apify&utm_medium=actor&utm_campaign=breakouts)'s
daily tracking of the New Releases and Best Sellers lists of about 11,000 Amazon.com book categories.

## What you can do with it

- **Spot trends early:** which new books broke into Best Sellers this week, and in which niches.
- **Find beatable niches:** filter to self-published books with few reviews that still made the list.
- **Weekly trend report:** schedule it and send the dataset to Sheets, Slack or email.
- **Study launches:** see how many days a book took from release to Best Sellers.

## Input

Every field is optional. With an empty input you get the 100 best-ranked breakouts of the last 30 days.

| Field | What it is |
| --- | --- |
| **Released within (days)** | 1 to 90. |
| **Store** | Books (print), Kindle Store or both. |
| **Inside a category** | A category name, id or Amazon Best Sellers link. |
| **Writing directions** | Codes such as `cozy_mystery`, `romantasy`, `kids_coloring`, separated by commas. |
| **Book types** | Codes such as `coloring`, `word_search`, `picture_book`. |
| **Self-published only** | Only KDP and independent authors. |
| **At most this many ratings** | Books that broke in without a pile of reviews. |
| **Lowest / highest price** | In USD. |
| **Order by** | Best list rank, estimated sales, newest on Best Sellers, newest release or number of ratings. |
| **Books to return** | 1 to 2,000. |

```json
{
  "days": 30,
  "store": "kindle",
  "direction": "cozy_mystery",
  "indieOnly": true,
  "maxReviews": 200,
  "sort": "sales",
  "maxItems": 200
}
```

## Output

One item per book:

```json
{
  "asin": "B0H6R3KYY7",
  "store": "kindle",
  "title": "Murder at the Lighthouse Bakery",
  "author": "Jane Example",
  "format": "Kindle Edition",
  "price": 3.99,
  "rating": 4.5,
  "review_count": 86,
  "best_rank": 4,
  "path": "Kindle Store > Kindle eBooks > Mystery, Thriller & Suspense > Mystery > Cozy > Culinary",
  "first_new_release_at": "2026-11-08",
  "first_best_seller_at": "2026-11-12",
  "best_days": 17,
  "publisher_kind": "indie",
  "sales_rank": 1840,
  "est_daily_sales": 96.2,
  "est_monthly_units": 2886,
  "est_monthly_revenue": 11515,
  "publication_date": "2026-11-06",
  "author_key": "B00EXAMPLE",
  "author_track": { "books": 14, "bestseller_books": 9, "breakouts_30d": 2 },
  "url": "https://www.amazon.com/dp/B0H6R3KYY7",
  "sales_are_estimates": true
}
```

This sample is made up to show the fields. `est_*` fields are estimates worked out from Amazon sales rank, not
sales reported by Amazon or a publisher.

## Good to know

- US store (Amazon.com) only.
- "Breakout" here means: first seen on a New Releases list inside the window, and since then on a Best Sellers list.
- The run's `SUMMARY` record has the number of books matching your filters, which can be more than you asked for.

## More from the same data

- [Amazon Book Category Best Sellers](https://apify.com/kdptop/amazon-book-category-bestsellers): any category's list with sales estimates.
- [Amazon Book Details & Sales History](https://apify.com/kdptop/amazon-book-sales-history): rank, price and review history for any ASIN.
- The full API, an MCP server for AI assistants and free widgets: [kdptop.com/docs/api](https://kdptop.com/docs/api?utm_source=apify&utm_medium=actor&utm_campaign=breakouts).

KDPTop is not affiliated with Amazon. Questions: support@kdptop.com.
