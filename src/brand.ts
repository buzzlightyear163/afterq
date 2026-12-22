/** All brand strings live here, so a rebrand is a one-file change (see BRANDING_TODO.md). */
export const BRAND = {
  name: 'AFTERQ',
  word: 'AfterQ',
  ticker: '$AFTERQ',
  x: 'AfterQterminal',
  xUrl: 'https://x.com/AfterQterminal',
  site: 'afterq.fun',
  /** Contract address of $AFTERQ (pump.fun). */
  ca: 'tukp8gwbQYQLq3cWuF2URbjVeKcunSF4LWnNwsMpump',
  buyUrl: 'https://pump.fun/coin/tukp8gwbQYQLq3cWuF2URbjVeKcunSF4LWnNwsMpump',
  appHost: 'app.afterq.fun',
  github: 'https://github.com/', // TODO(branding): egen repo-länk
  /** Example coin shown inside the mockups. */
  demoCoin: 'VOID',
  demoCoinName: 'Void Protocol',
  /** 'AFQ' in hex: OP_RETURN prefix in the anchor chip and the memo envelope magic. */
  opPrefix: '414651',
} as const;
