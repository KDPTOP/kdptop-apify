# KDPTop Actors for Apify

Three Actors that read [KDPTop](https://kdptop.com/?utm_source=github&utm_medium=readme&utm_campaign=kdptop-apify)'s
daily tracking of Amazon.com book lists. They call the KDPTop API; they do not scrape Amazon.

| Actor | What it returns |
| --- | --- |
| [`amazon-book-category-bestsellers`](amazon-book-category-bestsellers) | Best Sellers / New Releases / Top 100 Free of any category, with sales estimates |
| [`amazon-book-sales-history`](amazon-book-sales-history) | A book's details, estimates and day-by-day rank, price and review history |
| [`amazon-kdp-new-release-breakouts`](amazon-kdp-new-release-breakouts) | New releases that already reached a Best Sellers list |

## Deploy

```bash
npm install -g apify-cli
apify login                       # token from https://console.apify.com/settings/integrations
cd amazon-book-category-bestsellers
apify push                        # builds the Actor in your account
```

Then in the Apify Console, for each Actor: **Source > Environment variables**, add `KDPTOP_CHANNEL_SECRET` and tick
**Secret**. Its value is the `APIFY_CHANNEL_SECRET` set on the KDPTop server. Without it the Actor asks the user for
their own KDPTop API key.

## How calls are counted

- With the channel secret: calls go to KDPTop's Apify channel and are capped per Apify account that started the
  run (5,000 calls a day, 120 a minute).
- With the user's own key (input `apiKey`): calls run under that member's KDPTop plan.

## Run one locally

```bash
cd amazon-book-category-bestsellers
npm install
mkdir -p storage/key_value_stores/default
echo '{"categories":["Cozy Mystery"],"apiKey":"<your KDPTop key>"}' > storage/key_value_stores/default/INPUT.json
APIFY_LOCAL_STORAGE_DIR=./storage npm start
```

`src/kdptop.js` is the same file in all three Actors.
