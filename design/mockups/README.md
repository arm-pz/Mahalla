# Mahalla design directions

Five live mockups, each a single HTML page with GSAP motion:

| Direction | Page |
| --- | --- |
| Jali light | `out/jali-light/index.html` |
| Saff | `out/saff/index.html` |
| Notice board | `out/notice-board/index.html` |
| Radar night | `out/radar-night/index.html` |
| Open ledger | `out/open-ledger/index.html` |

Edit `common.mjs` (shared shell) or `d1.mjs`–`d5.mjs`, then rebuild:

```bash
node design/mockups/build.mjs
```

Run it from `design/mockups/`. Sample data is based on the app's demo notices and plans.
