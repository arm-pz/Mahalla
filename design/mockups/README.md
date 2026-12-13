# Mahalla design directions

Nine live mockups, each a single HTML page with GSAP motion. Directions 6–9 add ScrollTrigger and parallax:

| Direction | Page |
| --- | --- |
| Jali light | `out/jali-light/index.html` |
| Saff | `out/saff/index.html` |
| Notice board | `out/notice-board/index.html` |
| Radar night | `out/radar-night/index.html` |
| Open ledger | `out/open-ledger/index.html` |
| The walk | `out/the-walk/index.html` |
| Lit windows | `out/lit-windows/index.html` |
| Forty | `out/forty/index.html` |
| Tasbih | `out/tasbih/index.html` |

Edit `common.mjs` (shared shell) or `d1.mjs`–`d9.mjs`, then rebuild:

```bash
node design/mockups/build.mjs
```

Run it from `design/mockups/`. Sample data is based on the app's demo notices and plans.
