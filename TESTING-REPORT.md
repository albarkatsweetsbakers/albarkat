# Al Barkat Sweets & Bakers: testing report

Tested in headless Chromium (Playwright) against a local copy of the site. External hosts (Google Tag Manager, Google Maps) were blocked in the sandbox, so those were not exercised.

| Check | Result |
|---|---|
| Horizontal overflow, 7 pages x 13 widths (320, 360, 375, 390, 430, 600, 768, 900, 1024, 1280, 1366, 1440, 1920) | 0 failures |
| JavaScript console / page errors (same matrix) | 0 |
| Failed or 4xx local requests (same matrix) | 0 |
| Images that failed to decode after scrolling (same matrix) | 0 |
| Mobile menu opens and closes (button and Esc) | Pass |
| Prices: all 29 product prices on 4 pages compared with the original upload | Identical |
| Product names, images, titles, canonicals, meta descriptions vs original | Identical |
| WhatsApp links vs original | Identical, except the two "Confirm hours on WhatsApp" links that were replaced by the real hours |
| Opening hours text "Daily: 7:00 AM - 12:00 AM" | Present on all 7 pages (announce bar, footer; also homepage Visit block, contact Timings card) |
| Live open/closed status, Asia/Karachi | Verified at 06:59 closed, 07:00 open, 12:00 open, 23:59 open, 00:00 closed, 03:30 closed. Same result with the browser in New York, Karachi and Auckland |
| Quantity stepper | x3 appends "Quantity: 3" to the WhatsApp message; returning to 1 restores the original link exactly; price unchanged |
| Search | Filters cards, hides empty categories, keeps the search box visible, shows a WhatsApp prompt on no match |
| Schema.org | All JSON-LD parses. Bakery has openingHoursSpecification (all 7 days, 07:00 to 00:00). Product ItemList on sweets (8), cakes (8), bakery (4) |
| Sitemap URLs vs page canonicals | Match |
| Internal links, anchors, local assets | None missing |

## Notes
- Midnight: closes "00:00" ends the same calendar day, so no overnight split into the next day is needed.
- Product schema covers only items with a single stated price. Fruit Cake and Bread (two sizes) and the "Ask for price" items are not marked up, and no stock/availability is claimed.
- The status indicator follows the stated hours only. It does not know about holidays or special closures.
- Google Analytics (gtag) and Google Tag Manager both load on every page. If GTM also fires the same GA4 tag, visits may be counted twice. Left untouched.
