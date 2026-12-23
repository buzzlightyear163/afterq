/* Generated from the reference markup (renamed + rewritten copy). Figures are driven by figures.ts. */
import { BRAND } from '../../brand';
import Ladder from '../../components/Ladder';
import Code from './Code';

export default function DocsArticle() {
  return (
    <>


      
      <section className="dsec" id="d-intro">
        <div className="crumbs">Docs <svg width="10" height="10"><use href="#i-chev" transform="rotate(-90 12 12)" /></svg> Getting started</div>
        <h1><span className="grad">AFTERQ documentation</span></h1>
        <p className="lede">AFTERQ is a Solana terminal for launching, trading and holding coins, designed so the pieces that matter keep working once large quantum computers arrive. Solana executes everything. Zcash offers a private way in. Bitcoin's proof-of-work holds timestamps that a quantum attacker can't rewrite.</p>
        <div className="callout"><svg><use href="#i-info" /></svg><div><b>Status: preview build.</b> The programs described here are launches (<code>aq_curve</code>), the PQ vault (<code>pq_guard</code>), the Bitcoin light client (<code>btc_spv</code>) and the key registry (<code>registry</code>). In this build the app runs in demo mode, and nothing has had an external audit. Anything marked as a design, like the Ghost bridge, isn't live.</div></div>
        <div className="cards3">
          <a className="mcard2" href="/docs/quickstart"><svg><use href="#i-launch" /></svg><b>Quickstart</b><span>Launch a coin and place a sealed buy in five short steps.</span></a>
          <a className="mcard2" href="/docs/threat"><svg><use href="#i-vault" /></svg><b>Threat model</b><span>What a quantum computer really breaks on Solana, and what it leaves alone.</span></a>
          <a className="mcard2" href="/docs/sdk"><svg><use href="#i-code" /></svg><b>SDK reference</b><span>Every client method, its parameters and what it returns.</span></a>
        </div>
        <h3 id="intro-principles">Three design rules</h3>
        <ol>
          <li><b>Nobody snipes you.</b> A launch can start with a sealed window: bids stay hidden, then every revealed bid fills at the same single price.</li>
          <li><b>You can show up with no history.</b> Ghost entry puts funds on a fresh Solana address with no on-chain link to where they came from.</li>
          <li><b>A quantum computer can't break what we control.</b> Mint authorities are revoked, admin keys need a Falcon-512 signature on top of Ed25519, and timestamps settle on Bitcoin.</li>
        </ol>
        <h3 id="intro-scope">What "post-quantum" means here</h3>
        <p>We call it <b>PQ-hardened</b>, never quantum-proof. Every Solana transaction is still signed with Ed25519, and Raydium upgrades its programs with keys we don't hold. AfterQ removes or hardens each classical key <i>within its own scope</i> and spells out where that scope stops. Every assumption is listed on the <a className="lnk" href="/docs/security">Security &amp; trust</a> page.</p>
      </section>

      
      <section className="dsec" id="d-architecture">
        <div className="eyebrow2"><i></i>Getting started</div>
        <h2>Architecture</h2>
        <p>AfterQ has three layers. Every user action happens on Solana. Zcash and Bitcoin sit below it, and users never have to leave Solana to use them: Solana <b>reads</b> them through on-chain light clients and <b>writes</b> to them through anchors.</p>
        <div className="fig fig-grid arch" data-fig="arch">
          <div className="fig-body">
            <svg viewBox="0 0 760 392" id="archSvg" role="img" aria-label="Solana execution layer above Zcash and Bitcoin">
              <defs>
                <linearGradient id="gS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1c1c1f" /><stop offset="1" stopColor="#121214" /></linearGradient>
                <linearGradient id="gZ" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1813" /><stop offset="1" stopColor="#121211" /></linearGradient>
                <linearGradient id="gB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1c1712" /><stop offset="1" stopColor="#121110" /></linearGradient>
              </defs>
              <rect x="20" y="14" width="720" height="160" rx="16" fill="url(#gS)" stroke="rgba(255,255,255,.14)" />
              <text x="42" y="44" fill="#fff" fontSize="16" fontWeight="500">Solana</text>
              <text x="106" y="44" fill="rgba(255,255,255,.4)" fontSize="12">execution · every user action</text>
              <g fontSize="11.5" textAnchor="middle" fill="rgba(255,255,255,.85)">
                <g><rect x="42" y="60" width="88" height="30" rx="8" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.1)" /><text x="86" y="79">Launch</text></g>
                <g><rect x="138" y="60" width="88" height="30" rx="8" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.1)" /><text x="182" y="79">Trade</text></g>
                <g><rect x="234" y="60" width="88" height="30" rx="8" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.1)" /><text x="278" y="79">Vault</text></g>
                <g><rect x="330" y="60" width="88" height="30" rx="8" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.1)" /><text x="374" y="79">Shield</text></g>
                <g><rect x="426" y="60" width="88" height="30" rx="8" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.1)" /><text x="470" y="79">Chat</text></g>
                <g><rect x="522" y="60" width="88" height="30" rx="8" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.1)" /><text x="566" y="79">Anchor</text></g>
                <g><rect x="618" y="60" width="100" height="30" rx="8" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.1)" /><text x="668" y="79">Q-Day</text></g>
              </g>
              <g fontSize="11.5" textAnchor="middle">
                <rect x="42" y="112" width="210" height="42" rx="10" fill="rgba(244,183,40,.06)" stroke="rgba(244,183,40,.3)" /><text x="147" y="138" fill="#f4d58a">zec_client · FlyClient</text>
                <rect x="276" y="112" width="210" height="42" rx="10" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.18)" /><text x="381" y="138" fill="#fff">registry · anchor roots</text>
                <rect x="510" y="112" width="208" height="42" rx="10" fill="rgba(247,147,26,.06)" stroke="rgba(247,147,26,.3)" /><text x="614" y="138" fill="#f9c27e">btc_spv · header chain</text>
              </g>
              <path id="pz" d="M147 266 V154" stroke="rgba(244,183,40,.35)" strokeDasharray="4 5" fill="none" />
              <path id="pbo" d="M560 154 V266" stroke="rgba(255,255,255,.3)" strokeDasharray="4 5" fill="none" />
              <path id="pbi" d="M668 266 V154" stroke="rgba(247,147,26,.35)" strokeDasharray="4 5" fill="none" />
              <g fontSize="11" fill="rgba(255,255,255,.55)" fontFamily="JetBrains Mono, monospace">
                <text x="160" y="214">shielded deposits + proofs ↑</text>
                <text x="452" y="214" textAnchor="end">↓ roots out</text>
                <text x="680" y="214">↑ headers</text>
              </g>
              <circle r="4.5" fill="#f4b728" /><animateMotion dur="2.6s" repeatCount="indefinite"><mpath href="#pz" /></animateMotion>
              <circle r="4.5" fill="#fff" /><animateMotion dur="2.2s" begin="-1.6s" repeatCount="indefinite"><mpath href="#pbo" /></animateMotion>
              <circle r="4.5" fill="#f7931a" /><animateMotion dur="2.4s" begin="-1.3s" repeatCount="indefinite"><mpath href="#pbi" /></animateMotion>
              <rect x="20" y="266" width="340" height="112" rx="16" fill="url(#gZ)" stroke="rgba(244,183,40,.25)" />
              <text x="42" y="296" fill="#fff" fontSize="16" fontWeight="500">Zcash</text>
              <text x="100" y="296" fill="rgba(255,255,255,.4)" fontSize="12">privacy</text>
              <text x="42" y="322" fill="rgba(255,255,255,.6)" fontSize="12">Orchard notes · 512 B encrypted memos</text>
              <text x="42" y="342" fill="rgba(255,255,255,.6)" fontSize="12">Bridge viewing key is public</text>
              <g id="zcBlocks"></g>
              <rect x="400" y="266" width="340" height="112" rx="16" fill="url(#gB)" stroke="rgba(247,147,26,.25)" />
              <text x="422" y="296" fill="#fff" fontSize="16" fontWeight="500">Bitcoin</text>
              <text x="486" y="296" fill="rgba(255,255,255,.4)" fontSize="12">time &amp; finality</text>
              <text x="422" y="322" fill="rgba(255,255,255,.6)" fontSize="12">32-byte roots in OP_RETURN</text>
              <g id="btcBlocks"></g>
            </svg>
          </div>
          <div className="fig-cap"><span><b>Figure 1.</b> How data flows between the layers. Users stay on Solana the whole time.</span><span>live</span></div>
        </div>
        <div className="tablewrap"><table className="dtable">
          <thead><tr><th>Component</th><th>Lives on</th><th>Job</th></tr></thead>
          <tbody>
            <tr><td><code>aq_curve</code></td><td>Solana</td><td>Bonding curve, sealed window, graduation into Raydium CPMM.</td></tr>
            <tr><td><code>pq_guard</code></td><td>Solana</td><td>Acts as a mint, metadata or upgrade authority, but only with Ed25519 and Falcon-512 signatures together.</td></tr>
            <tr><td><code>pq_vault</code></td><td>Solana</td><td>Smart wallet with the same hybrid rule, plus a PQ-only mode.</td></tr>
            <tr><td><code>registry</code></td><td>Solana</td><td>Post-quantum key commitments and anchor roots.</td></tr>
            <tr><td><code>btc_spv</code></td><td>Solana</td><td>Bitcoin header chain, so Solana can verify its own anchors.</td></tr>
            <tr><td>Relayers</td><td>Off-chain</td><td>Post headers and anchors. They are permissionless and can only affect liveness, never correctness.</td></tr>
          </tbody>
        </table></div>
      </section>

      
      <section className="dsec" id="d-quickstart">
        <div className="eyebrow2"><i></i>Getting started</div>
        <h2>Quickstart</h2>
        <p>A complete launch from start to finish: create the coin, place a sealed buy, then watch it graduate to Raydium.</p>
        <div className="steps">
          <div className="step2"><h4 id="qs-install">Set up</h4><p>Install the Solana libraries the programs use. The <a className="lnk" href={BRAND.github} target="_blank" rel="noopener">source lives on GitHub</a>.</p><Code id="install" /></div>
          <div className="step2"><h4 id="qs-client">Create a client</h4><p>Any wallet-adapter signer will do. Try one small launch first so you see the whole flow end to end.</p><Code id="client" /></div>
          <div className="step2"><h4 id="qs-launch">Launch a coin</h4><p>In one transaction this mints the full supply into the program's vault, revokes the mint and freeze authorities and writes the birth certificate memo.</p><Code id="launch" /></div>
          <div className="step2"><h4 id="qs-buy">Place a sealed buy</h4><p>While the window is sealed you post a hash of your bid, so the amount stays private. Keep the amount and the salt: revealing the bid after the window closes needs both.</p><Code id="buy" /></div>
          <div className="step2"><h4 id="qs-watch">Watch it graduate</h4><p>Anyone can trigger graduation once the threshold is hit; no permission is needed. The SDK emits events as each step happens.</p><Code id="watch" /></div>
        </div>
        <div className="callout tip"><svg><use href="#i-bulb" /></svg><div><b>Curve buys don't sit in your wallet yet.</b> The program holds them as internal balances until graduation, and then you call <code className="i">claim</code>. The <a className="lnk" href="/docs/graduation">graduation page</a> explains how this stops a pool-squatting attack.</div></div>
      </section>

      
      <section className="dsec" id="d-threat">
        <div className="eyebrow2"><i></i>Core concepts</div>
        <h2>Threat model</h2>
        <p>With Shor's algorithm, a large fault-tolerant quantum computer can work out an elliptic-curve private key from its public key. That takes down Ed25519, secp256k1, X25519 and BLS. Hash functions are a different story: Grover's algorithm only halves their strength, so SHA-256 keeps roughly 128 bits of security, which is <b>not</b> a practical break.</p>
        <h3 id="threat-exposed">Every Solana address is exposed</h3>
        <p>Older Bitcoin address types hash the public key, so it stays hidden until the coins are spent. Solana works differently: <b>an address is the raw Ed25519 public key</b>. Every wallet, mint authority and program upgrade authority has already published its public key on-chain.</p>
        <h3 id="threat-hndl">Harvest now, decrypt later</h3>
        <p>Anything encrypted on a blockchain is public and stays there forever. An attacker can store ciphertext now and decrypt it the day a quantum computer exists. Encrypted on-chain messages are about the worst case for this.</p>
        <div className="fig fig-grid" data-fig="hndl">
          <div className="fig-body hndl">
            <div className="pkt a">enc(X25519) · DM posted on-chain</div>
            <div className="vault">archived by an adversary</div>
            <div className="track"></div>
            <div className="tick" style={{left:'10%'}}><b></b>Today</div>
            <div className="tick" style={{left:'45%'}}><b></b>Years pass</div>
            <div className="tick qd" style={{left:'80%'}}><b></b>Q-day (date unknown)</div>
            <div className="pkt b">plaintext recovered</div>
          </div>
          <div className="fig-cap"><span><b>Figure 2.</b> Encryption that relies only on elliptic curves comes with an expiry date.</span><span>loops</span></div>
        </div>
        <h3 id="threat-matrix">What's at risk, and what AfterQ does</h3>
        <div className="tablewrap"><table className="dtable">
          <thead><tr><th>Asset</th><th>Quantum attack</th><th>AfterQ mitigation</th></tr></thead>
          <tbody>
            <tr><td>Mint / freeze authority</td><td>Forge a signature, mint unlimited supply</td><td>Revoked at creation. No key exists to steal.</td></tr>
            <tr><td>Metadata / upgrade authority</td><td>Rewrite metadata or upgrade a program to drain it</td><td>Held by <code>pq_guard</code>: Ed25519 and Falcon-512 together.</td></tr>
            <tr><td>LP fee NFT</td><td>Steal fee income after graduation</td><td>Held in a <code>pq_vault</code>.</td></tr>
            <tr><td>User wallets</td><td>Drain any address</td><td>PQ vaults plus pre-commitments in the migration registry.</td></tr>
            <tr><td>Encrypted DMs</td><td>Harvest now, decrypt later</td><td>Hybrid X25519 + ML-KEM-768.</td></tr>
            <tr><td>Timestamps</td><td>Forge an alternate history from validator signatures</td><td>Roots anchored to Bitcoin proof-of-work.</td></tr>
            <tr><td>Sealed bids</td><td>Read a bid early</td><td>Low risk: bids are hidden by salted SHA-256 commitments, and secrecy only needs to last minutes.</td></tr>
          </tbody>
        </table></div>
      </section>

      
      <section className="dsec" id="d-badge">
        <div className="eyebrow2"><i></i>Core concepts</div>
        <h2>The PQ-Safe badge</h2>
        <p>A coin only gets the badge when no classical key controls anything it relies on. The check happens inside <code className="i">finalize_launch</code>, so the program enforces the badge instead of the creator simply claiming it.</p>
        <div className="tablewrap"><table className="dtable">
          <thead><tr><th>Item</th><th>Must be</th></tr></thead>
          <tbody>
            <tr><td>Mint authority</td><td>None (revoked)</td></tr>
            <tr><td>Freeze authority</td><td>None (revoked)</td></tr>
            <tr><td>Metadata update authority</td><td>None, or the coin's <code>pq_guard</code> PDA</td></tr>
            <tr><td>LP position</td><td>Burned, or locked with the fee NFT held in a <code>pq_vault</code></td></tr>
          </tbody>
        </table></div>
        <Code id="badge" />
        <div className="callout warn"><svg><use href="#i-alert" /></svg><div><b>Scope.</b> The badge only covers what the coin itself controls. Raydium upgrades its CPMM program with its own keys, which we don't control, and the coin page notes this next to the badge.</div></div>
      </section>

      
      <section className="dsec" id="d-curve">
        <div className="eyebrow2"><i></i>Launch</div>
        <h2>Bonding curve</h2>
        <p>The curve is a constant-product market built on <b>virtual reserves</b>. It begins with <code className="i">x₀ = 30 SOL</code> and <code className="i">y₀ = 1.073B</code> tokens of virtual liquidity, so the starting price is above zero and climbs smoothly as SOL flows in.</p>
        <div className="formula">x · y = k &nbsp;&nbsp;·&nbsp;&nbsp; tokens_out = y₀ − ⌈k / (x₀ + Δx)⌉ &nbsp;&nbsp;·&nbsp;&nbsp; price = x / y<span className="c">Δx is SOL in after the fee. The division rounds up, so rounding always favours the curve.</span></div>
        <div className="fig" data-fig="calc">
          <div className="fig-body calc">
            <div>
              <div className="fld"><label>Already raised <span id="cRaisedO">20 SOL</span></label><div className="slider"><input type="range" id="cRaised" min="0" max="80" step="1" defaultValue="20" /></div></div>
              <div className="fld"><label>Your buy <span id="cBuyO">5 SOL</span></label><div className="slider"><input type="range" id="cBuy" min="0.1" max="30" step="0.1" defaultValue="5" /></div></div>
              <canvas id="cCanvas"></canvas>
            </div>
            <div className="out">
              <div><small>Tokens out</small><b id="cOut">—</b></div>
              <div><small>Average price</small><b id="cAvg">—</b></div>
              <div><small>Price after</small><b id="cAfter">—</b></div>
              <div><small>Price impact</small><b id="cImpact">—</b></div>
              <div><small>Fee (1%)</small><b id="cFee">—</b></div>
            </div>
          </div>
          <div className="fig-cap"><span><b>Figure 3.</b> A live quote computed with the program's own integer math.</span><span>interactive</span></div>
        </div>
        <h3 id="curve-program">On-chain: <code className="i">buy</code></h3>
        <p>Curve buys are recorded as an internal balance. No SPL transfer takes place until graduation.</p>
        <Code id="curveBuy" />
      </section>

      
      <section className="dsec" id="d-modes">
        <div className="eyebrow2"><i></i>Launch</div>
        <h2>Launch modes</h2>
        <p>Every coin starts identically: 1B tokens minted into the curve's vault, mint authority revoked and freeze authority never set. The mode decides who gets to buy first and who controls the metadata.</p>
        <div className="tablewrap"><table className="dtable">
          <thead><tr><th>Mode</th><th>First buyers</th><th>Metadata authority</th><th>Birth inscription</th></tr></thead>
          <tbody>
            <tr><td><b>Open curve</b></td><td>Anyone, from slot 0, on <code>x·y=k</code></td><td>Immutable, pq_guard or creator</td><td>Ed25519</td></tr>
            <tr><td><b>Sealed batch auction</b></td><td>Hidden bids, one price for everyone</td><td>Immutable, pq_guard or creator</td><td>Ed25519</td></tr>
            <tr><td><b>Post-quantum launch</b></td><td>Open, or sealed if you tick the option</td><td><b>Your PQ vault</b> (forced, <code>metadata_mode = 1</code>)</td><td><b>Falcon-512 signed, PQ-locked</b></td></tr>
            <tr><td><b>Ghost launch</b></td><td>Zcash Orchard entry onto fresh addresses</td><td colSpan={2}>Coming soon</td></tr>
          </tbody>
        </table></div>
        <h3 id="modes-pq">Post-quantum launch</h3>
        <p>A post-quantum launch only proceeds if your wallet has an <b>active</b> PQ vault and its Falcon key is in this browser. It then runs three steps in order:</p>
        <ol className="dlist">
          <li><code>create_launch</code> runs with <code>metadata_mode = 1</code> and your vault set as the Metaplex update authority. The program confirms the vault is active and stores <code>pq_safe = true</code>. Any later change to the name, symbol or image needs your wallet's Ed25519 signature <i>plus</i> a 666-byte Falcon-512 signature checked on-chain (~650k compute units).</li>
          <li>The logo turns into a numbered <a href="/docs/inscriptions">inscription</a> tied to the mint, with a Falcon-512 signature over its hash. That makes it <b>PQ-locked</b>: it can only be moved or sold with your vault's signature.</li>
          <li>The next inscription batch anchors it on Bitcoin.</li>
        </ol>
        <Code id="pqlaunch" />
        <div className="callout"><svg><use href="#i-info" /></svg><div><b>Why this matters after Q-day.</b> An attacker who derives your Ed25519 key from your public address could rewrite a normal coin's metadata and point it to a scam site. A post-quantum launch also demands a Falcon-512 signature, and no known quantum algorithm can forge one.</div></div>
      </section>

      <section className="dsec" id="d-sealed">
        <div className="eyebrow2"><i></i>Launch</div>
        <h2>Sealed window</h2>
        <p>Snipers win in the very first block, where bots fight inside Jito bundles. AfterQ takes that block away. For the first <code className="i">sealed_slots</code> (up to 1,500, roughly ten minutes) buying is closed. Bidders post a hash of their bid instead. Once the window closes they reveal, and all revealed bids fill together in a single batch at one price.</p>
        <div className="fig fig-grid" data-fig="sealed">
          <div className="fig-body sealfig">
            <div className="lane"><div className="lh"><b>Hidden bids</b><span id="sRound">window open</span></div><div id="sChips"></div></div>
            <div className="lane"><div className="lh"><b>One batch buy</b><span id="sClear">waiting</span></div><div className="bars" id="sBars"></div></div>
          </div>
          <div className="fig-cap"><span><b>Figure 4.</b> Bids stay hidden until the window closes, then all fill at one price. A bid that never gets revealed receives no tokens and gets 99% of its escrow back.</span><span>loops</span></div>
        </div>
        <h3 id="sealed-bundles">No sniping, no bundles</h3>
        <p>A bundle is a set of transactions that land together in a fixed order, typically the launch plus buys from several wallets, so an insider fills at the lowest price before anyone else can react. A sealed launch removes that edge:</p>
        <ul>
          <li><b>Nothing to bundle.</b> <code className="i">buy</code> is rejected while the window is sealed, so a buy packed together with <code className="i">create_launch</code> fails. The creator doesn't get a dev buy either.</li>
          <li><b>Order is irrelevant.</b> Every revealed bid fills in one batch buy at one average price. The first bidder pays exactly what the last one pays.</li>
          <li><b>Nothing to copy.</b> Only each bid's hash goes on-chain, and escrows come in fixed 1, 5 or 25 SOL sizes, so bots can't read a bid and trade against it.</li>
        </ul>
        <p>A bidder can still use several wallets, but each one pays the same price as everyone else. This protection applies to the sealed window; after it settles, the coin trades on the open curve.</p>
        <h3 id="sealed-why">Revealing a bid</h3>
        <p>Once the window closes there are 150 slots, about 60 seconds, to post the amount and salt behind each hash. The app stores them in the browser you bid from, so <b>return to that browser and press Reveal my bid</b>. The program checks that they match the hash and fit inside the escrow.</p>
        <p>A bidder can decide not to reveal. That costs 1% of the escrow and earns no tokens. The program can also take a timelock ciphertext with each bid, letting anyone reveal it once a drand round is published, but the app doesn't use that yet.</p>
        <h3 id="sealed-client">Client: commit a bid</h3>
        <Code id="sealedCommit" />
        <h3 id="sealed-settle">Program: settle the window</h3>
        <Code id="sealedSettle" />
        <div className="formula">tokens = window_tokens × bid ÷ Σ revealed bids<span className="c">One curve buy for the total, split by bid size, so everyone pays the same average price. If the total would overfill the curve, every bid is scaled down equally and the rest is refunded.</span></div>
        <p>After that anyone can call <code className="i">claim_bid</code> for each bid, which credits the tokens and returns any unused escrow. Trading opens once the last one is paid out.</p>
        <div className="callout warn"><svg><use href="#i-alert" /></svg><div><b>Missed reveals.</b> A bid not revealed in time gets no tokens, and its escrow comes back minus 1% when <code className="i">claim_bid</code> runs. Escrow can never get stuck waiting on a bidder: when the reveal phase ends, any wallet can settle the window and pay every bid out.</div></div>
      </section>

      
      <section className="dsec" id="d-graduation">
        <div className="eyebrow2"><i></i>Launch</div>
        <h2>Graduation to Raydium CPMM</h2>
        <p>As soon as the SOL raised hits the threshold, the curve freezes and anyone can call <code className="i">graduate</code>. It creates a Raydium CPMM pool through a CPI, with the curve's PDA as signer, in Raydium's 1% fee tier.</p>
        <h3 id="grad-lock">LP lock and fee income</h3>
        <p>The LP isn't burned. Right after graduation a second permissionless instruction, <code className="i">lock_lp</code>, moves all LP tokens into Raydium's LP lock (Burn &amp; Earn). Nobody can ever withdraw that liquidity, just as with a burn, but the lock mints a fee key NFT that collects the LP share of the pool's trading fees. The NFT goes to the AFTERQ fee wallet, so the protocol keeps earning after a coin leaves the curve: roughly 0.84% of every pool trade at the 1% tier, with the remaining 0.16% going to Raydium.</p>
        <p>The lock only ever pays out fees that have been earned. Trying to collect more simply pays the earned fees and nothing else, so the locked liquidity stays in the pool permanently. The site's Admin card shows what each fee key can collect and collects it in one click.</p>
        <h3 id="grad-squat">The pool-squatting attack</h3>
        <p>As far as we understand Raydium's CPMM, a pool address is derived from <code className="i">["pool", amm_config, token_0, token_1]</code>, so each token pair can only have one pool per fee tier. If buyers held real tokens before graduation, an attacker could create that pool first, at an absurd price, for about 0.15 SOL.</p>
        <div className="fig" data-fig="race">
          <div className="fig-body race">
            <div className="lane" id="raceA"><h4>Tokens in wallets <span className="tagpill bad">vulnerable</span></h4>
              <div className="rstep"><i>1</i>Buyers receive SPL tokens on the curve</div>
              <div className="rstep"><i>2</i>Attacker creates the CPMM pool at 100× price</div>
              <div className="rstep"><i>3</i><code className="i">graduate()</code> tries to create the pool</div>
              <div className="rstep"><i>4</i>Pool already exists: graduation fails</div>
            </div>
            <div className="lane" id="raceB"><h4>Internal balances <span className="tagpill ok">AfterQ</span></h4>
              <div className="rstep"><i>1</i>Buyers receive balances inside the program</div>
              <div className="rstep"><i>2</i>Attacker holds no tokens, so can't fund a pool</div>
              <div className="rstep"><i>3</i><code className="i">graduate()</code> creates the pool atomically</div>
              <div className="rstep"><i>4</i>Users <code className="i">claim</code>, tokens reach wallets</div>
            </div>
          </div>
          <div className="fig-cap"><span><b>Figure 5.</b> Holding tokens inside the program until graduation closes the attack.</span><span>loops</span></div>
        </div>
        <h3 id="grad-price">Price continuity</h3>
        <p>The pool has to open at the curve's final price, otherwise the first trader arbitrages the gap away from holders.</p>
        <div className="formula">tokens_lp = sol_raised × y_virtual_end / x_virtual_end<span className="c">Any reserve left after this is burned, so unused tokens never reach the market.</span></div>
        <Code id="graduate" />
        <div className="tablewrap"><table className="dtable">
          <thead><tr><th>LP option</th><th>Fees</th><th>PQ-Safe</th></tr></thead>
          <tbody>
            <tr><td>Lock (Burn &amp; Earn), fee NFT → <code>pq_vault</code></td><td>Collected by the vault</td><td>Yes</td></tr>
            <tr><td>Burn LP tokens</td><td>None</td><td>Yes</td></tr>
            <tr><td>Lock, fee NFT → creator wallet</td><td>Collected by an Ed25519 key</td><td>No</td></tr>
          </tbody>
        </table></div>
      </section>

      
      <section className="dsec" id="d-pqauth">
        <div className="eyebrow2"><i></i>Security</div>
        <h2>pq_guard</h2>
        <p><code className="i">pq_guard</code> is a program-derived address you can set as any Solana authority: token metadata, a program's upgrade authority, a protocol admin. It only acts when a transaction carries <b>both</b> an Ed25519 signature from the owner and a <b>Falcon-512</b> signature over the action.</p>
        <h3 id="pqauth-fit">Fitting Falcon into one transaction</h3>
        <p>A Solana transaction is limited to 1,232 bytes. A Falcon-512 public key takes 897 bytes, so it lives in a separate account. The roughly 666-byte signature goes into the instruction data.</p>
        <div className="fig" data-fig="txbar">
          <div className="fig-body">
            <div className="txbar" id="txbar">
              <span data-w="65" style={{background:'#c7a6ff'}}>sig</span>
              <span data-w="228" style={{background:'#8ec5ff'}}>header + 7 account keys</span>
              <span data-w="32" style={{background:'#ffd6a5'}}>hash</span>
              <span data-w="14" style={{background:'#9a9aa0'}}>CU</span>
              <span data-w="666" style={{background:'#3fd68b'}}>Falcon-512 signature · 666 B</span>
              <span data-w="27" style={{background:'#e0e0e4'}}>ix</span>
            </div>
            <div className="txlegend"><span>0 B</span><span id="txUsed">used —</span><span>1,232 B limit</span></div>
          </div>
          <div className="fig-cap"><span><b>Figure 6.</b> Estimated layout of an <code>execute</code> transaction, with about 200 bytes left over.</span><span>estimate</span></div>
        </div>
        <Code id="pqauth" />
        <div className="callout"><svg><use href="#i-info" /></svg><div><b>Open question: compute.</b> Falcon verification is pure integer math (an NTT modulo 12,289), so it can run inside a Solana program. It hasn't been benchmarked against the compute budget yet, and that benchmark is first in the build plan.</div></div>
      </section>

      
      <section className="dsec" id="d-vault">
        <div className="eyebrow2"><i></i>Security</div>
        <h2>Vault &amp; passkeys</h2>
        <p>Wallet extensions can only hold Ed25519 keys. AfterQ stores the Falcon key in the browser, encrypted with a key derived from your <b>passkey</b> via the WebAuthn PRF extension. There's no second seed phrase to manage, and signing takes one tap.</p>
        <Code id="passkey" />
        <h3 id="vault-modes">Modes</h3>
        <div className="tablewrap"><table className="dtable">
          <thead><tr><th>Mode</th><th>Needs</th><th>When</th></tr></thead>
          <tbody>
            <tr><td>Hybrid</td><td>Ed25519 + Falcon-512</td><td>Default</td></tr>
            <tr><td>PQ-only</td><td>Falcon-512, and Ed25519 can no longer authorize anything on its own</td><td>Set automatically when the canary trips, or manually by the owner</td></tr>
          </tbody>
        </table></div>
        <div className="callout warn"><svg><use href="#i-alert" /></svg><div><b>Losing the passkey.</b> If every device holding the passkey is gone, the Falcon key goes with it. Register at least two passkeys, or export an encrypted Falcon key backup during setup.</div></div>
      </section>

      
      <section className="dsec" id="d-registry">
        <div className="eyebrow2"><i></i>Security</div>
        <h2>Migration registry</h2>
        <p>Once Q-day comes, an Ed25519 signature no longer proves you own an address, because an attacker can produce one as well. The registry offers two ways to prove ownership that a quantum attacker can't fake.</p>
        <h3 id="registry-commit">1. Commit now</h3>
        <p>Inscribe <code className="i">sha3-256(falcon_public_key)</code> today, sign it with your Ed25519 key and anchor it on Bitcoin. Hashes hold up against quantum computers, and the Bitcoin anchor proves the commitment existed before any quantum attack was possible.</p>
        <Code id="registry" />
        <h3 id="registry-hatch">2. Escape hatch: prove the seed</h3>
        <p>An Ed25519 private scalar comes from hashing a seed. A quantum attacker can recover the scalar from the public key but can't run the hashes backwards to find the seed. A zero-knowledge proof that you know the seed behind an address is therefore a proof of ownership that stays quantum-safe.</p>
        <Code id="hatch" />
        <div className="callout warn"><svg><use href="#i-alert" /></svg><div><b>The verifier has to stay post-quantum.</b> Wrapping a zkVM proof in Groth16 makes it cheap to verify on Solana, but Groth16 depends on elliptic-curve pairings that a quantum computer breaks. The escape hatch must verify a hash-based STARK directly, which costs far more compute.</div></div>
      </section>

      
      <section className="dsec" id="d-bitcoin">
        <div className="eyebrow2"><i></i>Cross-chain</div>
        <h2>Bitcoin anchoring</h2>
        <p>Every few blocks the anchor relayer gathers new commitments (birth certificates, graduations, PQ commitments, notary hashes) into a Merkle tree and writes the 32-byte root into a Bitcoin <code className="i">OP_RETURN</code>. The <code className="i">btc_spv</code> program then checks that transaction on Solana, so any Solana program can ask whether something is Bitcoin-final.</p>
        <div className="fig fig-grid" data-fig="merkle">
          <div className="fig-body">
            <div className="mtree" id="mtree"></div>
            <div className="btcblk" id="btcRow"></div>
            <p style={{textAlign:'center', fontSize:'12.5px', margin:'12px 0 0', color:'var(--fg-3)'}} id="mStatus">batching leaves…</p>
          </div>
          <div className="fig-cap"><span><b>Figure 7.</b> A leaf's Merkle path up to the root, followed by six confirmations on top of the anchor block.</span><span>loops</span></div>
        </div>
        <h3 id="bitcoin-why">Why Bitcoin, specifically</h3>
        <p>Solana's history rests on validators' Ed25519 signatures, which a quantum attacker could forge to present a different history. Bitcoin's history rests on accumulated proof-of-work, and quantum computers get at most a square-root speedup on hashing, nowhere near enough to redo it. That makes Bitcoin anchors the only timestamps in the system you can still trust after Q-day.</p>
        <h3 id="bitcoin-spv">Program: accept a header</h3>
        <Code id="spv" />
      </section>

      
      <section className="dsec" id="d-zcash">
        <div className="eyebrow2"><i></i>Cross-chain</div>
        <h2>Zcash shield</h2>
        <p>A user sends shielded ZEC to the bridge's Orchard address, with the Solana address to credit inside the encrypted memo. The bridge <b>publishes its incoming viewing key</b>: anyone can decrypt the deposits it receives, but Orchard hides the inputs, so nobody learns who sent them.</p>
        <div className="fig" data-fig="seq">
          <div className="fig-body">
            <div className="seq">
              <div className="actor">User</div><div className="actor">Zcash</div><div className="actor">Relayer</div><div className="actor">Solana</div>
              <div className="life" id="seqLife">
                <i className="v" style={{left:'12.5%'}}></i><i className="v" style={{left:'37.5%'}}></i><i className="v" style={{left:'62.5%'}}></i><i className="v" style={{left:'87.5%'}}></i>
                <div className="msg2" style={{top:'36px', left:'12.5%', width:'25%'}}><span>Orchard note + memo</span></div>
                <div className="msg2" style={{top:'86px', left:'37.5%', width:'25%'}}><span>block · note commitment</span></div>
                <div className="msg2" style={{top:'136px', left:'62.5%', width:'25%'}}><span>FlyClient headers</span></div>
                <div className="msg2 pr" style={{top:'186px', left:'62.5%', width:'25%'}}><span>inclusion + decryption proof</span></div>
                <div className="msg2 rev" style={{top:'236px', left:'12.5%', width:'75%'}}><span>credit to a fresh address</span></div>
              </div>
            </div>
          </div>
          <div className="fig-cap"><span><b>Figure 8.</b> The deposit sequence. The proof (green) is what lets Solana trust the deposit.</span><span>loops</span></div>
        </div>
        <h3 id="zcash-client">Client: make a deposit</h3>
        <Code id="zcash" />
        <h3 id="zcash-proof">What the proof says</h3>
        <ol>
          <li>Note commitment <code className="i">cm</code> sits in the Orchard tree at the anchor of block <code className="i">B</code>.</li>
          <li>Block <code className="i">B</code> is part of the header chain stored in <code className="i">zec_client</code>.</li>
          <li>Under the bridge's public viewing key, the note ciphertext decrypts to value <code className="i">v</code> and memo <code className="i">m</code>.</li>
          <li><code className="i">cm</code> hasn't been credited yet. The program keeps track of credited commitments, so no deposit can be claimed twice.</li>
        </ol>
        <div className="callout"><svg><use href="#i-info" /></svg><div><b>Withdrawals</b> back to shielded ZEC are signed by a FROST threshold committee over RedPallas. That is a t-of-n trust assumption, and like any elliptic-curve signing it isn't quantum-safe.</div></div>
      </section>

      
      <section className="dsec" id="d-memo">
        <div className="eyebrow2"><i></i>Data</div>
        <h2>Memo format</h2>
        <p>Every AfterQ record on-chain is a memo. The <b>v0</b> records the decoder accepts are UTF-8 JSON, so they're easy to read. <b>v1</b> wraps payloads in an 8-byte binary envelope that lets indexers filter memos without parsing them.</p>
        <div className="fig" data-fig="bytes">
          <div className="fig-body">
            <div className="bytes" id="bytes"></div>
            <div className="flegend" id="flegend"></div>
          </div>
          <div className="fig-cap"><span><b>Figure 9.</b> A 40-byte v1 <code>ANCHOR_ROOT</code> memo. Hover a field.</span><span>interactive</span></div>
        </div>
        <Code id="envelope" />
        <div className="tablewrap"><table className="dtable">
          <thead><tr><th>Kind</th><th>Code</th><th>Payload</th></tr></thead>
          <tbody>
            <tr><td><code>BIRTH_CERT</code></td><td><code>0x01</code></td><td>Mint, supply, curve params, authority config</td></tr>
            <tr><td><code>GRADUATION</code></td><td><code>0x02</code></td><td>Pool, SOL and tokens deposited, LP handling, fee NFT owner</td></tr>
            <tr><td><code>PQ_COMMIT</code></td><td><code>0x03</code></td><td>Owner, hash of the PQ public key, scheme</td></tr>
            <tr><td><code>ANCHOR_ROOT</code></td><td><code>0x04</code></td><td>32-byte Merkle root</td></tr>
            <tr><td><code>POST</code></td><td><code>0x05</code></td><td>CBOR: parent signature, text or content hash</td></tr>
          </tbody>
        </table></div>
      </section>

      
      <section className="dsec" id="d-chat">
        <div className="eyebrow2"><i></i>Data</div>
        <h2>Chat &amp; DMs</h2>
        <p>Every coin gets a board. A post is a small SOL transfer to the board's address together with a memo. The Memo program needs every account passed to it to sign, so the transfer is what ties the post to the board, and <code className="i">getSignaturesForAddress(board)</code> returns the full feed.</p>
        <Code id="post" />
        <h3 id="chat-dm">Post-quantum DMs</h3>
        <p>DMs use a hybrid handshake in the style of Signal's PQXDH: secrets from both X25519 and ML-KEM-768 go into the key derivation, so an attacker has to break both. The handshake happens once per conversation, after which a symmetric ratchet keeps every message small enough for a single transaction.</p>
        <Code id="dm" />
        <div className="callout"><svg><use href="#i-info" /></svg><div><b>Moderation.</b> Nothing on-chain can be removed. Clients subscribe to label lists (published as memos too) and filter what they display, the same approach as Bluesky's labelers.</div></div>
      </section>

      <section className="dsec" id="d-inscriptions">
        <div className="eyebrow2"><i></i>Inscriptions</div>
        <h2>Inscriptions</h2>
        <p>An inscription is an image or a text stored directly on Solana and given a permanent number based on when it landed. There's no inscription program: it's all memos, and every client rebuilds the same numbering from the chain.</p>
        <ol className="dlist">
          <li><b>Content.</b> The bytes are base64-encoded and cut into 680-character memos, each signed by a fresh "home" key so it fits a single 1,232-byte transaction. The home address is the inscription's identity.</li>
          <li><b>Genesis.</b> The creator posts the hash, type and size to the shared index address. The first genesis for a given home wins.</li>
          <li><b>Falcon-512 (optional).</b> The creator's PQ vault signs <code>"AFTERQ/INSCRIBE/v1/" ‖ home ‖ sha256 ‖ creator</code>. The 666-byte signature fits in one memo.</li>
          <li><b>Numbering.</b> Genesis records are ordered by <code>(slot, index in block)</code>, and #1 is the earliest.</li>
        </ol>
        <Code id="insgrammar" />
        <h3 id="ins-verify">Verified in your browser</h3>
        <p>Each tile is rebuilt from its memos and hashed again. If the SHA-256 doesn't match the genesis, the tile is marked <b>cursed</b>. Falcon signatures are verified in under a millisecond with the same <code>fn-dsa</code> verifier the on-chain program uses, compiled to WebAssembly.</p>
        <Code id="insverify" />
        <h3 id="ins-cols">Collections and coin births</h3>
        <p>A <b>collection</b> is a record with a name, a description and a fixed size. Only its creator can add to it, members are numbered <code>#k of size</code> in order, and anything beyond the size is ignored. A <b>coin birth</b> is a launched coin's logo, inscribed automatically with <code>m=&lt;mint&gt;</code> so the coin page and the inscription link to each other.</p>
        <h3 id="ins-chat">In chat</h3>
        <p>Typing <code>ins#12</code> in any post turns it into a link plus a card showing the art, owner, badges and collection.</p>
      </section>

      <section className="dsec" id="d-ownership">
        <div className="eyebrow2"><i></i>Inscriptions</div>
        <h2>Ownership &amp; transfers</h2>
        <p>An inscription starts out owned by its creator. Ownership changes are memos as well, and every client replays them in slot order under the same rules, so everyone agrees on the owner without needing a program.</p>
        <Code id="insreplay" />
        <h3 id="own-pq">PQ-locked inscriptions</h3>
        <p>When the genesis has a valid Falcon-512 signature, the inscription is <b>PQ-locked</b>. A transfer or sale listing only counts if an active vault owned by the sender also signs it with Falcon-512, over <code>"AFTERQ/INSCRIPTION-TRANSFER/v1/" ‖ home ‖ seq ‖ from ‖ to</code>. After Q-day, a forged Ed25519 signature on its own can't move it.</p>
        <div className="callout"><svg><use href="#i-info" /></svg><div><b>Ignored, not hidden.</b> Records that break the rules remain visible in an inscription's history, flagged "ignored" with the reason (not sent by the owner, out of order, missing Falcon signature).</div></div>
      </section>

      <section className="dsec" id="d-market">
        <div className="eyebrow2"><i></i>Inscriptions</div>
        <h2>Marketplace</h2>
        <p>Owners can list an inscription at a fixed SOL price. Buying is <b>a single transaction</b> that pays the seller and records the purchase, so the buyer can't claim without paying and the seller can't get paid without handing over the piece.</p>
        <Code id="insmarket" />
        <div className="tablewrap"><table className="dtable">
          <thead><tr><th>Rule</th><th>Effect</th></tr></thead>
          <tbody>
            <tr><td>Listing <code>seq</code> must be the next transfer number</td><td>A listing goes stale automatically after any transfer or sale</td></tr>
            <tr><td>Buy must pay the seller at least the price</td><td>Read from the transaction's System Program transfers</td></tr>
            <tr><td>PQ-locked pieces need a Falcon-signed listing</td><td>Over <code>"AFTERQ/INSCRIPTION-LIST/v1/" ‖ home ‖ seq ‖ seller ‖ price</code></td></tr>
            <tr><td>Two buys in one block</td><td>The first in block order wins; the app re-checks the listing right before you sign</td></tr>
          </tbody>
        </table></div>
        <div className="callout warn"><svg><use href="#i-alert" /></svg><div><b>No escrow program yet.</b> Payment and claim are atomic, but a second buyer racing the first in the same block still pays. A later version will move listings into an escrow program so the losing buy fails instead.</div></div>
      </section>

      <section className="dsec" id="d-insbtc">
        <div className="eyebrow2"><i></i>Inscriptions</div>
        <h2>Bitcoin-ordered proofs</h2>
        <p>Anyone can anchor the current order to Bitcoin. The app builds a manifest of #1…#N (number, home, hash, creator, genesis signature), hashes it and sends the digest to two OpenTimestamps calendars. Their receipt is stored on Solana, and within a few hours it is committed into a Bitcoin block.</p>
        <ol className="dlist">
          <li><b>Anchor:</b> <code>aq1:btca:&lt;N&gt;:&lt;sha256(manifest)&gt;:&lt;base64 OTS receipt&gt;</code></li>
          <li><b>Confirm:</b> every visitor upgrades the receipt from the calendars and checks the result of the path against the block header's merkle root from mempool.space or Blockstream.</li>
          <li><b>Seal:</b> once it's confirmed, anyone can press <b>Store proof on Solana</b>. The proof is trimmed to its Bitcoin branch (~700 bytes) and written as <code>aq1:btcp</code> memos, so it no longer relies on the calendars.</li>
        </ol>
        <p>Download the manifest and the <code>.ots</code> file from the Inscriptions screen and run <code>ots verify</code> to check it without any AFTERQ code at all.</p>
      </section>

      <section className="dsec" id="d-portfolio">
        <div className="eyebrow2"><i></i>Inscriptions</div>
        <h2>Portfolio</h2>
        <p>The Portfolio screen reads your holdings straight from RPC with filters, so it works for any wallet without an indexer:</p>
        <Code id="portfolio" />
        <p><b>Claim all</b> groups every <code>claim</code> (graduated coins still on the curve) and <code>claim_bid</code> (settled sealed bids) into as few transactions as possible.</p>
      </section>

      
      <section className="dsec" id="d-notary">
        <div className="eyebrow2"><i></i>Data</div>
        <h2>Anchor (notary)</h2>
        <p>The file stays on your device. Only a <b>salted</b> SHA-256 hash gets submitted. Without the salt, someone could guess a short document ("contract-v3.pdf", a yes or no) by hashing candidates until one matches.</p>
        <Code id="notary" />
        <h3 id="notary-receipt">Receipt</h3>
        <p>The receipt upgrades as each anchor lands. To verify it later you need three things: the file, the salt and the receipt.</p>
        <Code id="receipt" />
      </section>

      
      <section className="dsec" id="d-canary">
        <div className="eyebrow2"><i></i>Q-Day</div>
        <h2>Quantum canary</h2>
        <p>The canary is a ladder of bounties, each one an elliptic-curve discrete-log puzzle that gets larger with every rung. Every target point comes from hash-to-curve, so <b>nobody knows the answer</b>, us included. Classical attacks take about 2<sup>n/2</sup> operations, and the classical record is around 117 bits, so a claim well beyond that rung points to a quantum computer or a classical breakthrough. Either way, it's time to migrate.</p>
        <div className="fig" data-fig="rho">
          <div className="fig-body rho"><canvas id="rhoC"></canvas></div>
          <div className="fig-cap"><span><b>Figure 10.</b> Classical cost of breaking each rung (Pollard's rho, log scale).</span><span>animated</span></div>
        </div>
        <div className="fig" data-fig="ladder"><div className="fig-body"><Ladder id="dLadder" /></div><div className="fig-cap"><span><b>Figure 11.</b> The current ladder.</span><span>live</span></div></div>
        <h3 id="canary-claim">Program: claim a rung</h3>
        <Code id="canaryClaim" />
        <div className="callout warn"><svg><use href="#i-alert" /></svg><div><b>Claims use commit-reveal.</b> A solution posted in plain view could be copied by anyone watching the network and submitted first. Solvers first commit <code className="i">sha256(k ‖ solver)</code> and reveal <code className="i">k</code> once the commitment is final.</div></div>
        <h3 id="canary-integrate">Use the signal in your program</h3>
        <Code id="canaryRead" />
      </section>

      
      <section className="dsec" id="d-sdk">
        <div className="eyebrow2"><i></i>Reference</div>
        <h2>SDK</h2>
        <p>Every method returns a promise and throws a typed <code className="i">AfterQError</code>. SOL amounts can be plain numbers; lamport and token amounts are <code className="i">bigint</code>.</p>
        <div className="tablewrap"><table className="dtable">
          <thead><tr><th>Method</th><th>Does</th><th>Returns</th></tr></thead>
          <tbody>
            <tr><td><code>launch.create(opts)</code></td><td>Mints, revokes, writes the birth certificate</td><td><code>{'{'} mint, curve, birthCert {'}'}</code></td></tr>
            <tr><td><code>curve.quoteBuy(mint, sol)</code></td><td>Exact quote using program math</td><td><code>{'{'} tokensOut, fee, priceAfter {'}'}</code></td></tr>
            <tr><td><code>curve.buy / sell(opts)</code></td><td>Trades on the open curve</td><td><code>signature</code></td></tr>
            <tr><td><code>bidCommitment(curve, bidder, amount, salt)</code></td><td>The hash that hides a sealed bid</td><td><code>Uint8Array</code></td></tr>
            <tr><td><code>curve.claim(mint)</code></td><td>Moves your balance to your token account after graduation</td><td><code>signature</code></td></tr>
            <tr><td><code>vault.create(opts)</code></td><td>Creates a PQ vault and registers a passkey</td><td><code>{'{'} vault, falconPk {'}'}</code></td></tr>
            <tr><td><code>vault.transfer(opts)</code></td><td>Hybrid-signed transfer</td><td><code>signature</code></td></tr>
            <tr><td><code>registry.commit(commit)</code></td><td>Inscribes a PQ key commitment</td><td><code>signature</code></td></tr>
            <tr><td><code>anchor.submit(digest)</code></td><td>Queues a hash for the next anchor batch</td><td><code>Receipt</code></td></tr>
            <tr><td><code>anchor.waitForBitcoin(sig, opts)</code></td><td>Resolves once the root has N confirmations</td><td><code>{'{'} btcHeight, txid {'}'}</code></td></tr>
            <tr><td><code>shield.paymentUri(opts)</code></td><td>Builds a ZIP-321 URI with the encrypted memo</td><td><code>string</code></td></tr>
            <tr><td><code>chat.post(mint, text)</code></td><td>Posts to a coin's board</td><td><code>signature</code></td></tr>
            <tr><td><code>canary.status()</code></td><td>Reads the ladder</td><td><code>{'{'} highestBrokenBits, rungs {'}'}</code></td></tr>
            <tr><td><code>events.on(name, fn)</code></td><td>Subscribes to program events</td><td><code>unsubscribe()</code></td></tr>
          </tbody>
        </table></div>
      </section>

      
      <section className="dsec" id="d-instructions">
        <div className="eyebrow2"><i></i>Reference</div>
        <h2>Program instructions</h2>
        <div className="tablewrap"><table className="dtable">
          <thead><tr><th>Instruction</th><th>Program</th><th>Signer</th><th>Notes</th></tr></thead>
          <tbody>
            <tr><td><code>create_launch</code></td><td>aq_curve</td><td>Creator</td><td>Mints the supply to the vault and revokes the mint and freeze authorities</td></tr>
            <tr><td><code>commit_bid</code></td><td>aq_curve</td><td>Bidder</td><td>Escrows 1, 5 or 25 SOL and stores the bid's hash</td></tr>
            <tr><td><code>reveal_bid</code></td><td>aq_curve</td><td>Anyone with the amount and salt</td><td>Checks them against the hash, within 150 slots of the window closing</td></tr>
            <tr><td><code>settle_sealed</code></td><td>aq_curve</td><td>Anyone</td><td>One batch buy for every revealed bid</td></tr>
            <tr><td><code>claim_bid</code></td><td>aq_curve</td><td>Anyone</td><td>Pays out one bid: its tokens plus unused escrow</td></tr>
            <tr><td><code>buy</code> / <code>sell</code></td><td>aq_curve</td><td>Trader</td><td>Uses internal balances</td></tr>
            <tr><td><code>graduate</code></td><td>aq_curve</td><td>Anyone</td><td>CPI into CPMM <code>initialize</code></td></tr>
            <tr><td><code>lock_lp</code></td><td>aq_curve</td><td>Anyone</td><td>Locks the LP in Raydium's LP lock; the fee key NFT goes to the fee wallet</td></tr>
            <tr><td><code>claim</code></td><td>aq_curve</td><td>Holder</td><td>Internal balance to SPL account</td></tr>
            <tr><td><code>execute</code></td><td>pq_guard</td><td>Owner (Ed25519 + Falcon)</td><td>Acts as authority through PDA seeds</td></tr>
            <tr><td><code>rotate_falcon_key</code></td><td>pq_guard</td><td>Owner (both)</td><td>Replaces the 897-byte key account</td></tr>
            <tr><td><code>commit</code></td><td>registry</td><td>Owner</td><td>Records <code>sha3(pq_pk)</code></td></tr>
            <tr><td><code>submit_header</code></td><td>btc_spv</td><td>Anyone</td><td>Checks proof-of-work and difficulty</td></tr>
            <tr><td><code>credit_deposit</code></td><td>zec_client</td><td>Anyone</td><td>Verifies the deposit proof and credits once per commitment</td></tr>
            <tr><td><code>commit_claim</code> / <code>claim</code></td><td>canary</td><td>Solver</td><td>Two-step to prevent front-running</td></tr>
          </tbody>
        </table></div>
      </section>

      
      <section className="dsec" id="d-errors">
        <div className="eyebrow2"><i></i>Reference</div>
        <h2>Errors</h2>
        <div className="tablewrap"><table className="dtable">
          <thead><tr><th>Code</th><th>Name</th><th>Meaning</th></tr></thead>
          <tbody>
            <tr><td><code>6000</code></td><td><code>CurveNotOpen</code></td><td>Trading before the sealed window clears, or after graduation</td></tr>
            <tr><td><code>6001</code></td><td><code>SlippageExceeded</code></td><td>Output below <code>min_out</code></td></tr>
            <tr><td><code>6002</code></td><td><code>MathOverflow</code></td><td>Checked arithmetic failed</td></tr>
            <tr><td><code>6003</code></td><td><code>WrongPhase</code></td><td>Instruction not valid in the current phase</td></tr>
            <tr><td><code>6004</code></td><td><code>LpReserveTooSmall</code></td><td>Curve parameters leave too few tokens for price continuity</td></tr>
            <tr><td><code>6014</code></td><td><code>WindowClosed</code></td><td>Bidding on a sealed window that has closed</td></tr>
            <tr><td><code>6015</code></td><td><code>NotRevealPhase</code></td><td>Revealing before the window closes, or after the 150 slots</td></tr>
            <tr><td><code>6016</code></td><td><code>RevealNotOver</code></td><td>Settling before the reveal phase ends</td></tr>
            <tr><td><code>6017</code></td><td><code>BadReveal</code></td><td>Amount and salt don't match the bid's hash, or it was already revealed</td></tr>
            <tr><td><code>6018</code></td><td><code>BidExceedsEscrow</code></td><td>Revealed amount is larger than the escrow</td></tr>
            <tr><td><code>6019</code></td><td><code>BadBucket</code></td><td>Escrow must be 1, 5 or 25 SOL</td></tr>
            <tr><td><code>6020</code></td><td><code>TooManyBids</code></td><td>The window already has 200 bids</td></tr>
            <tr><td><code>6024</code></td><td><code>BidTooSmall</code></td><td>Bids must be at least 0.01 SOL</td></tr>
            <tr><td><code>6100</code></td><td><code>MintAuthorityPresent</code></td><td>PQ-Safe check failed</td></tr>
            <tr><td><code>6101</code></td><td><code>MetadataAuthorityClassical</code></td><td>Metadata authority is an Ed25519 key</td></tr>
            <tr><td><code>6200</code></td><td><code>BadFalconSignature</code></td><td>Falcon-512 verification failed</td></tr>
            <tr><td><code>6201</code></td><td><code>PostQuantumRequired</code></td><td>Vault is in PQ-only mode</td></tr>
            <tr><td><code>6300</code></td><td><code>InsufficientWork</code></td><td>Bitcoin header hash is above its target</td></tr>
            <tr><td><code>6301</code></td><td><code>AlreadyCredited</code></td><td>Zcash note commitment was already credited</td></tr>
          </tbody>
        </table></div>
      </section>

      
      <section className="dsec" id="d-limits">
        <div className="eyebrow2"><i></i>Reference</div>
        <h2>Sizes &amp; limits</h2>
        <p>Post-quantum keys and signatures are big, and that is the main engineering constraint of the whole system: nearly every design choice in these docs comes down to a byte count.</p>
        <div className="fig" data-fig="sizes">
          <div className="fig-body szwrap" id="szwrap">
            <div className="szlimit" id="szlimit"><span>1,232 B tx limit</span></div>
            <div id="szrows"></div>
          </div>
          <div className="fig-cap"><span><b>Figure 12.</b> Sizes in bytes compared with Solana's transaction limit. Bars that run past the axis are cut off.</span><span>animated</span></div>
        </div>
        <div className="tablewrap"><table className="dtable">
          <thead><tr><th>Limit</th><th>Value</th><th>Effect on AfterQ</th></tr></thead>
          <tbody>
            <tr><td>Solana transaction</td><td>1,232 B</td><td>Falcon keys live in accounts; ML-KEM handshakes span two memos</td></tr>
            <tr><td>Compute per transaction</td><td>1.4M CU max</td><td>Falcon verify must fit; STARK verification may need several transactions</td></tr>
            <tr><td>Zcash memo</td><td>512 B per output</td><td>Deposit memo carries the address plus a small app payload</td></tr>
            <tr><td>Bitcoin anchor</td><td>32–40 B used</td><td>One root per batch</td></tr>
            <tr><td>Sealed window</td><td>1,500 slots, 200 bids</td><td>About ten minutes at most, then 150 slots to reveal</td></tr>
          </tbody>
        </table></div>
      </section>

      
      <section className="dsec" id="d-security">
        <div className="eyebrow2"><i></i>Resources</div>
        <h2>Security &amp; trust</h2>
        <div className="tablewrap"><table className="dtable">
          <thead><tr><th>Assumption</th><th>If it fails</th><th>Quantum-safe?</th></tr></thead>
          <tbody>
            <tr><td>Sealed bidders reveal in time</td><td>That bid gets no tokens and 99% of its escrow back; other bids still fill</td><td>Yes (SHA-256)</td></tr>
            <tr><td>At least one honest relayer</td><td>Liveness only: anchors and credits are delayed</td><td>n/a</td></tr>
            <tr><td>FROST committee, t-of-n honest</td><td>Withdrawals from Bitcoin or Zcash could be stolen</td><td>No</td></tr>
            <tr><td>Groth16 wrapper soundness</td><td>False deposit or clearing proofs</td><td>No; the escape hatch uses STARKs instead</td></tr>
            <tr><td>Raydium CPMM program</td><td>Pool logic changed by Raydium's upgrade keys</td><td>Outside our scope</td></tr>
            <tr><td>Falcon-512 and SLH-DSA</td><td>A cryptanalytic break</td><td>Believed so (NIST-selected)</td></tr>
          </tbody>
        </table></div>
      </section>

      
      <section className="dsec" id="d-faq">
        <div className="eyebrow2"><i></i>Resources</div>
        <h2>FAQ</h2>
        <details className="faq"><summary>Is AfterQ quantum-proof?<svg><use href="#i-chev" /></svg></summary><div className="a">No. Solana's own transaction signatures are Ed25519, which is outside our control. AfterQ hardens every key within its scope and states where that scope ends, so "PQ-hardened" is the honest term.</div></details>
        <details className="faq"><summary>Why Raydium CPMM instead of Raydium's LaunchLab?<svg><use href="#i-chev" /></svg></summary><div className="a">Running our own curve gives us control of the sealed window, the authorities and graduation. With LaunchLab we would have had to wrap logic we can't change.</div></details>
        <details className="faq"><summary>Can I transfer tokens before graduation?<svg><use href="#i-chev" /></svg></summary><div className="a">No. Curve balances stay inside the program until graduation, which is what blocks the pool-squatting attack. You can still buy and sell on the curve whenever you like.</div></details>
        <details className="faq"><summary>What happens if I don't reveal my sealed bid?<svg><use href="#i-chev" /></svg></summary><div className="a">The bid receives no tokens, and the escrow comes back minus 1% when the window pays out. You get about 60 seconds after the window closes, in the same browser you bid from.</div></details>
        <details className="faq"><summary>Who pays for Bitcoin anchors?<svg><use href="#i-chev" /></svg></summary><div className="a">Protocol fees cover it. A single small Bitcoin transaction anchors a whole batch of commitments, no matter how many it holds.</div></details>
        <details className="faq"><summary>Does the Shield make me anonymous?<svg><use href="#i-chev" /></svg></summary><div className="a">It cuts the on-chain link between your shielded ZEC and the Solana address you receive on. It won't protect you from timing analysis, reused addresses or how you spend the funds afterwards.</div></details>
        <details className="faq"><summary>Why not just use ML-DSA for everything?<svg><use href="#i-chev" /></svg></summary><div className="a">An ML-DSA-44 signature is 2,420 bytes, roughly double Solana's entire transaction limit. Falcon-512 is the only NIST post-quantum signature that fits into one transaction alongside everything else.</div></details>
      </section>

      
      <section className="dsec" id="d-glossary">
        <div className="eyebrow2"><i></i>Resources</div>
        <h2>Glossary</h2>
        <dl className="gl">
          <dt>CPMM</dt><dd>Raydium's constant-product market maker, where coins move when they graduate.</dd>
          <dt>drand</dt><dd>A distributed randomness beacon whose rounds can also serve as timelock decryption keys.</dd>
          <dt>tlock</dt><dd>Encryption to a future drand round. The program accepts it for sealed bids, but the app doesn't use it yet.</dd>
          <dt>Falcon-512</dt><dd>A lattice-based post-quantum signature scheme with signatures of about 666 bytes.</dd>
          <dt>ML-KEM</dt><dd>NIST's lattice-based key-encapsulation standard (FIPS 203), previously called Kyber.</dd>
          <dt>SLH-DSA</dt><dd>Hash-based signatures (FIPS 205), previously SPHINCS+. Large, but they rely on nothing except hashes.</dd>
          <dt>Q-day</dt><dd>The day a quantum computer can break the elliptic-curve keys in use today. Nobody knows when it comes.</dd>
          <dt>HNDL</dt><dd>Harvest now, decrypt later: collecting ciphertext today in order to decrypt it after Q-day.</dd>
          <dt>SPV</dt><dd>Simplified payment verification: checking Bitcoin transactions using only block headers.</dd>
          <dt>FlyClient</dt><dd>A light client that checks a random sample of headers against a history commitment.</dd>
          <dt>Orchard</dt><dd>Zcash's current shielded pool.</dd>
          <dt>FROST</dt><dd>Threshold Schnorr signing, where t of n parties produce a single signature.</dd>
          <dt>PDA</dt><dd>Program-derived address: an account that only a program can sign for.</dd>
          <dt>Birth certificate</dt><dd>The memo recording a coin's launch terms, anchored on Bitcoin.</dd>
        </dl>
      </section>

      
      <section className="dsec" id="d-terms">
        <div className="eyebrow2"><i></i>Legal</div>
        <h2>Terms of Service</h2>
        <p>Last updated 21 December 2026. These terms apply to afterqterminal.fun and afterq.fun. Using either means you accept them; if you don't, please don't use the site.</p>
        <h3 id="terms-what">What AFTERQ is</h3>
        <p>AFTERQ is an interface to programs on the Solana blockchain. You connect your own wallet and approve every transaction yourself. We never hold your funds or keys, and once the network confirms a transaction we can't reverse, cancel or refund it.</p>
        <h3 id="terms-you">Your responsibilities</h3>
        <ul>
          <li>Keep your wallet, passkeys, recovery files and any key stored in this browser safe. We have no way to recover them.</li>
          <li>Review every transaction before you sign it.</li>
          <li>Only use AFTERQ if you're an adult and it's legal where you live. Your taxes are your own responsibility.</li>
          <li>Don't use it to break the law, mislead people, infringe anyone's rights, or attack or disrupt the service.</li>
        </ul>
        <h3 id="terms-coins">Coins and other people's content</h3>
        <p>Anyone can launch a coin, post in chat or create an inscription, and we don't review, endorse or guarantee any of it. Badges like PQ-Safe describe how a coin is configured on-chain, not whether it's worth buying. Coins can lose all their value.</p>
        <h3 id="terms-fees">Fees</h3>
        <p>The bonding curve charges the fee shown before you sign, currently 1% of the SOL traded. Solana, Raydium and other services add their own fees. Sealed bids that aren't revealed lose 1% of their escrow. Fees may change; the app always shows the current one.</p>
        <h3 id="terms-risk">Risk and liability</h3>
        <p>Our programs and their post-quantum features are experimental and haven't been externally audited. Everything is provided as is, with no warranties. To the extent the law allows, we aren't liable for losses from using the service, including bugs, market moves, network outages, lost keys or third-party services. Nothing here is financial, legal or tax advice, and nothing in these terms takes away rights the law says can't be taken away.</p>
        <h3 id="terms-changes">Changes</h3>
        <p>We can change or shut down the site at any time and may update these terms by posting a new version here. The on-chain programs remain usable without this site. Questions: <a className="lnk" href="https://x.com/AfterQ" target="_blank" rel="noopener">@AfterQ on X</a>.</p>
      </section>

      
      <section className="dsec" id="d-privacy">
        <div className="eyebrow2"><i></i>Legal</div>
        <h2>Privacy Policy</h2>
        <p>Last updated 21 December 2026. AFTERQ has no accounts. We never ask for your name or email, and the site runs no ads, analytics or tracking cookies.</p>
        <h3 id="privacy-browser">What stays in your browser</h3>
        <p>The app keeps settings and working data in your browser's local storage: which wallet you connected, sealed-bid secrets, unfinished uploads, your encrypted vault key, chat data and the keys of any Ghost wallets you create. Anyone with access to this browser profile may be able to read them, and clearing site data erases them, so back up your keys first.</p>
        <h3 id="privacy-chain">What is public</h3>
        <p>Whatever you send to a blockchain is public and permanent, including trades, launches, revealed bids, public chat posts, inscriptions and anchors. Direct messages are encrypted, but the transactions carrying them are public. We can't edit or delete anything on a blockchain.</p>
        <h3 id="privacy-server">What our server sees</h3>
        <p>Our API forwards requests to Solana and serves market data, so it sees your IP address and the wallet or coin addresses you look up. IP addresses are kept in memory only, to rate-limit visitors. Our hosting provider may keep its own access logs.</p>
        <h3 id="privacy-third">Other services</h3>
        <p>Your browser also talks to a few services directly, and they can see your IP address and the request:</p>
        <ul>
          <li>None for fonts or code: both ship with the site itself.</li>
          <li>mempool.space and Blockstream, for Bitcoin data such as the Q-Day bounties and any Bitcoin address you look up.</li>
          <li>OpenTimestamps, which only ever receives a hash when you anchor something.</li>
          <li>Wherever coin creators host their images and metadata.</li>
          <li>Your wallet provider, under its own privacy policy.</li>
        </ul>
        <h3 id="privacy-questions">Changes and questions</h3>
        <p>Any changes will be posted on this page. Questions: <a className="lnk" href="https://x.com/AfterQ" target="_blank" rel="noopener">@AfterQ on X</a>.</p>
        <div className="pager"><a href="/docs/intro"><small>Back to</small><b>Introduction</b></a><a href="/app"><small>Ready?</small><b>Open the app →</b></a></div>
      </section>
    
    </>
  );
}
