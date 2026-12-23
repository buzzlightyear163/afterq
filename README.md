# AFTERQ

Lokal klon av **https://usedarkpool.com/** (landning, docs och appen på app.usedarkpool.com), ombyggd i Vite + React + TypeScript och ommärkt till **AFTERQ ($AFTERQT)**. Samma funktion och narrativ: *Solanas första post-quantum terminal*. Exekvering på Solana, privacy via Zcash och finality på Bitcoin.

## Starta

**Enklast:** dubbelklicka på `start.bat`. Första gången installeras paketen (kräver [Node.js LTS](https://nodejs.org)), sedan öppnas sajten på http://127.0.0.1:5173.

Manuellt:
```
npm install
npm run dev        # utvecklingsserver
npm run build      # produktionsbygge till dist/
npm run preview    # testa bygget lokalt
```

Deploy: projektet fungerar direkt på Vercel (`vercel.json` skickar alla sidor till `index.html`).

## Routes
| Route | Innehåll |
|---|---|
| `/` | Landningssidan: hero, produktkort med livedemos, Q-Day-stege, Decoder, Protocol, CTA, footer |
| `/docs`, `/docs/:slug` | Dokumentationen, 34 sektioner (intro … privacy) med sök, TOC, scroll-spy och interaktiva figurer |
| `/app/launch` | Skapa en launch (5 steg, lägen, auktoriteter, PQ-Safe-badge, live preview) + lista över launches |
| `/app/trade`, `/coin/:mint` | Terminal: marknader, TradingView-chart, trades/holders/curve/about, köp/sälj med riktig curve-matematik |
| `/app/portfolio` | Innehav, vault, sealed bids, inscriptions |
| `/app/vault` | PQ-vault: setup i 4 steg, insättning/uttag, PQ-only-läge, exposure scan |
| `/app/shield` | Ghost: färsk adress, spara nyckel, ankomst-tidslinje |
| `/app/qday` | Q-Day-monitor (läser Bitcoin-pusslen live, annars snapshot) |
| `/app/chat` | Rum per coin + General, posta |
| `/app/inscribe` | Inscriptions: galleri, filter, inscribe bild/text, Bitcoin-ankring |
| `/app/anchor` | Hasha en fil (riktig salted SHA-256 i webbläsaren) + kvitto-nivåer |
| `/app/decode` | Decoder: memos (JSON, `aq1:`), AQ1-envelope, bytes, signaturer/adresser |

Kortkommandon i appen: `L T P V S Q C I A D`. `/` fokuserar sök i docs.

## Projektstruktur
```
src/
  brand.ts            alla namn, handle, domän, länkar (byt här vid rebrand)
  App.tsx             router (docs + app laddas lazy)
  components/         Sprite (ikoner + logga), TopNav, Footer, Ladder, WalletMenu …
  layouts/AppShell    appens sidomeny, topbar, mobilflikar
  pages/              Home, Docs
  sections/home/      Hero, Products (alla demos), Protocol, CtaBand
  sections/docs/      DocsArticle (genererad från referensens markup, omskriven text), Code, figures.ts, codeSamples.ts
  sections/app/       Launch, Trade, Portfolio, Vault, Ghost, QDay, Chat, Inscribe, Anchor, Decoder
  hooks/              useWallet, useQday, useReveal
  lib/                fx (decode-effekt, charts), memo (decoder), qday
  data/               demo.ts (demo-coins + curve-matematik), docsNav.json
  styles/             referensens designsystem uppdelat: base, home, app, docs, app-tools
public/
  favicon.svg
  api/qday.json       snapshot av Q-Day-stegen (fallback)
```

## Dependencies
react, react-dom, react-router-dom, lightweight-charts (TradingView-chart i Trade), @fontsource/inter + @fontsource/jetbrains-mono (lokala typsnitt).

## Responsivt
Samma brytpunkter som referensen (1480/1280/1200/1100/900/720/640/560 px). Verifierat på 390, 768, 1280 och 1440 px: mobilmeny i docs, bottenflikar i appen, staplade kort och skalade devices i hero.

## Plånbok
"Connect wallet" upptäcker Phantom, Solflare och Backpack (bara anslutning/adress). Utan plånbok finns **"Use a demo wallet"** som skapar en låtsasadress i webbläsaren så att alla flöden går att testa.

## Mockat (TODO(backend))
Inga program är deployade, så appen kör i **demo-läge**:
- Launch, köp/sälj, vault-setup/insättning/uttag, chat-inlägg och inscriptions simuleras lokalt (inga transaktioner skickas).
- Marknader, trades, holders och portfolio är demo-data (`src/data/demo.ts`). Curve-matematiken (x·y=k, 30 SOL / 1.073B virtuellt, 1 % avgift, graduation vid 85 SOL) är riktig.
- Decoder läser memos och envelopes på riktigt men hämtar inte transaktioner från Solana.
- Anchor räknar en riktig salted SHA-256; själva ankringen till Solana/Zcash/Bitcoin är simulerad.
- Q-Day läser Bitcoin-pusslen live från mempool.space/Blockstream när det går, annars visas `public/api/qday.json`.

Sök efter `TODO(backend)` i koden för alla ställen som behöver riktiga integrationer.

## Rebranding
Ändra `src/brand.ts` (namn, ticker, handle, domän, GitHub, demo-coin). Loggan är `#i-mark` i `src/components/Sprite.tsx` och `public/favicon.svg`. Se `BRANDING_TODO.md`.

## Ersatt jämfört med referensen
Namn, logga, all copy (omskriven med samma innebörd), programnamn i docs (`aq_curve`, `pq_guard`, `aq1:`), exempelcoins och coin-avatarer. Referensens "live på mainnet"-påstående är ersatt med en ärlig preview-status. Se `REFERENCE_ANALYSIS.md` för analysen av originalet.
