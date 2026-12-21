# BRANDING_TODO

Allt varumärkesrelaterat ligger i `src/brand.ts`. Ändra där så slår det igenom på hela sajten.

## Behöver bekräftas / bytas
- [ ] **X-handle**: placeholder `@AfterQ` (`BRAND.x`, `BRAND.xUrl`). Byt till riktigt konto.
- [ ] **Domän**: placeholder `afterq.fun` / `app.afterq.fun` (`BRAND.site`, `BRAND.appHost`). Används i Terms/Privacy i docs.
- [ ] **GitHub-länk**: placeholder `https://github.com/` (`BRAND.github`). Visas i footer och docs Quickstart.
- [ ] **Logga**: pixel-"Q" (ring av 8 rutor + svans) i `src/components/Sprite.tsx` (`#i-mark`) och `public/favicon.svg`. Egen kodad, ingen bild.
- [ ] **Pfp / banner för X**: inte gjorda i det här bygget.
- [ ] **CA**: ingen kontraktsadress på sajten än.

## Ersatt jämfört med referensen
- Namn DARKPOOL → **AFTERQ**, alla texter omskrivna med samma narrativ (post-quantum terminal på Solana, Zcash-privacy, Bitcoin-finality).
- Programnamn i docs: `terminal_curve` → `aq_curve`, `pq_authority` → `pq_guard`, memo-prefix `trm1:` → `aq1:`, envelope-magic "TRM" → "AFQ".
- Exempelcoin NULL → **VOID** (Void Protocol). Demo-coins: VOID, QBIT, NTT, WOTS, KCAT, SPHX, HNDL, SHRL.
- Riktiga memecoin-loggor (BONK/WIF/POPCAT/MEW) i Portfolio-kortet → egna gradient-avatarer.
- Referensens livestatus ("Live on Solana mainnet, four programs deployed") → ärlig status: **preview / demo-läge**.
- Typsnitt (Inter, JetBrains Mono) laddas lokalt via `@fontsource` i stället för Google Fonts.

## När riktiga program finns (TODO(backend))
- Uppdatera status-callouten i docs (Introduction) och nätverkspillret "Demo" i appen.
- Koppla Launch/Trade/Vault/Chat/Inscriptions/Decoder till riktiga transaktioner (se README → Mockat).
