# REFERENCE_ANALYSIS – usedarkpool.com

Referens: https://usedarkpool.com/ (landning + docs) och https://app.usedarkpool.com/ (appen). Hela frontenden är en enda statisk HTML-fil (~1,1 MB: inline CSS 176 KB, markup, Falcon-WASM, X-Wing-lib, app-skript 490 KB) som byter vy med hash-routing (`#/docs/...`, `#/app/...`) och olika hostar.

## Routes
| Referens | Här |
|---|---|
| `/` (landning, ankare `#products #qday #decoder #protocol`) | `/` |
| `#/docs`, `#/docs/<slug>` (34 sektioner på en lång sida) | `/docs`, `/docs/:slug` |
| `app.` `/launch /trade /portfolio /vault /shield /qday /chat /inscribe /anchor /decode` | `/app/:view` |
| `app.` `/coin/<mint>` | `/coin/:mint` (Trade) |

## Layout & designsystem
- Mörkt, monokromt: `--bg #111113`, kort `#0e0e0f / #141416 / #1a1a1d`, ringar `rgba(255,255,255,.055/.09/.14)`, grönt `#3fd68b`, rött `#f2626f`, PQ-blått `#8cc8ff`.
- Typsnitt: Inter 400/500/600 + JetBrains Mono 400/500. Rubriker med grå gradient-text (`.grad`), tight letter-spacing.
- Container 1200 px, padding 40 px. Nav: fast topbar som blir frostat glas vid scroll.
- Brus-overlay (SVG feTurbulence) över hela sidan, rutnät i hero.
- Brytpunkter: 1480, 1280, 1200, 1100, 900, 860, 720, 640, 560 px. Mobil: navlänkar döljs, devices skalas, app-sidomeny blir bottenflik (`.mtab`).

## Komponenter
Topnav, hero med 3D-laptop + telefon (mus-parallax) + "Bitcoin-final"-chip, produktkort (`.pcard`) med spotlight, Q-Day-stege, Decoder, protokollkort med snurrande 3D-mynt, CTA-band, footer. Docs: topbar med sök, sidomeny, artikel, "On this page"-TOC med scroll-spy, kodblock med flikar/kopiera/syntax-färg, figurer, tabeller, callouts, FAQ (details). App: sidomeny, topbar med sök/nät/plånbok, 10 vyer.

## Animationer
Text-"decode"-effekt, live-areachart (canvas), candlesticks, förseglade bud som avslöjas, signaturflöde, Ghost-flöde, chattbubblor, Merkle-träd + bekräftelser, stege som fylls, reveal-on-scroll, myntrotation (CSS 3D), SMIL-prickar i arkitekturfiguren, bonding-curve-kalkylator, Pollard-rho-graf, storleksstaplar, byte-karta, sekvensdiagram.

## Funktioner / integrationer i referensen
Solana web3.js mot egen RPC-proxy (Render), egna Anchor-program (curve, PQ-auktoritet, BTC-SPV, registry), Raydium CPMM, Falcon-512 i WASM + passkeys (WebAuthn PRF), X-Wing-DM, OpenTimestamps, mempool.space/Blockstream (Q-Day), Blockchair (Zcash), TradingView lightweight-charts.
