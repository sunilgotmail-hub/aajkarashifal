# AajKaRashifal — Starter Website

This is the first front-end version of AajKaRashifal.

## Files
- `index.html` — page structure and SEO basics
- `styles.css` — responsive visual design
- `script.js` — Hindi/English switch, zodiac cards, date and sample demo content

## Run locally
Open `index.html` in a modern browser. Internet is required for the Google Fonts; the rest is local.

## Publish free with Cloudflare Pages
1. Create a GitHub account and a new public repository named `aajkarashifal`.
2. Upload `index.html`, `styles.css`, and `script.js` to the repository root.
3. In Cloudflare Dashboard, open Workers & Pages → Create → Pages → Connect to Git.
4. Select the repository. Choose no framework.
5. Set build command blank and output directory `/` (or leave the static default if prompted).
6. Deploy. Cloudflare will provide a `*.pages.dev` address.

## Important: demo content
The horoscope text currently in `script.js` is illustrative placeholder content, not a live forecast. The API is not connected yet. Do not present this sample content as sourced daily predictions or apply for monetisation using thin/repetitive demo content.

## Next integration step
Before enabling automatic publishing, verify the chosen provider's current API endpoint, supported languages, attribution, caching, commercial-use terms, and rate limits. Then connect the source to a scheduled job and add a human-readable source/attribution note. Do not scrape another publisher's copyrighted horoscope text.
