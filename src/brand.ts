/** All brand strings live here, so a rebrand is a one-file change (see BRANDING_TODO.md). */
export const BRAND = {
  name: 'AFTERQ',
  word: 'AfterQ',
  ticker: '$AFTERQT',
  x: 'AfterQterminal',
  xUrl: 'https://x.com/AfterQterminal',
  site: 'afterqterminal.fun',
  /** Contract address of $AFTERQT. */
  ca: 'AsVKP1mwNa9YJ7xwmzfkXWLQ27LN1RxZdAYWRkWyT1PV',
  buyUrl: 'https://jup.ag/swap/SOL-AsVKP1mwNa9YJ7xwmzfkXWLQ27LN1RxZdAYWRkWyT1PV',
  appHost: 'afterqterminal.fun/app',
  github: 'https://github.com/', // TODO(branding): egen repo-länk
  /** Example coin shown inside the mockups. */
  demoCoin: 'VOID',
  demoCoinName: 'Void Protocol',
  /** 'AFQ' in hex: OP_RETURN prefix in the anchor chip and the memo envelope magic. */
  opPrefix: '414651',
} as const;
