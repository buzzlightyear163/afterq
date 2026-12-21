/* Docs code samples (tab label, language, file name, source). */
export const CODE: Record<string, [string, string, string, string][]> = {
pqlaunch: [['TypeScript','ts','pq-launch.ts',
`// 1. Launch with your PQ vault as the metadata authority
const vault = pqGuardPda(wallet, sha256("AFTERQ/PQVAULT/seed" + falconPk));
await program.methods
  .createLaunch(name, symbol, uri, /* metadata_mode */ 1, /* sealed_slots */ 0)
  .accounts({ creator: wallet, mint, curve, pqUpdateAuthority: vault, /* ... */ })
  .signers([mintKeypair])
  .rpc();

// 2. Falcon-sign the logo's birth inscription (PQ-locked)
const msg = concat(utf8("AFTERQ/INSCRIBE/v1/"), home, sha256(logo), wallet);
const sig = falcon.sign(falconSk, msg);           // 666 bytes
await memo(index, \`aq1:ins:\${home}:\${hex(sha256(logo))}:image/webp:\${logo.length}:\${vault}:m=\${mint}\`);
await memo(index, \`aq1:insf:\${home.slice(0, 16)}:\${base64(sig)}\`);`]],
insgrammar: [['Memo grammar','sh','records',
`# content, signed by the fresh home key (one memo per 680 base64 chars)
aq1:img:<i>:<n>:<mime>:<base64 chunk>

# to the index address sha256("AFTERQ/inscriptions")
aq1:ins:<home>:<sha256>:<mime>:<bytes>:<vault|->[:m=<mint>][:c=<collection>]   genesis
aq1:insf:<home[0..16]>:<base64 Falcon-512 sig>                                   co-signature
aq1:col:<16 hex id>:<base64 {"name","desc","size"}>                              collection
aq1:inst:<home>:<seq>:<to>:<vault|->     aq1:instf:<home16>:<seq>:<sig>          transfer
aq1:insl:<home>:<seq>:<lamports>:<vault|->  aq1:inslf:<home16>:<seq>:<sig>       listing
aq1:insb:<home>:<seq>:<seller>           (same tx pays the seller)               buy
aq1:insx:<home>:<seq>                                                            cancel`]],
insverify: [['TypeScript','ts','verify.ts',
`const parts = await memosAt(home);                       // aq1:img chunks, any order
const bytes = base64Decode(sortByIndex(parts).join(""));
const cursed = hex(await sha256(bytes)) !== genesis.hash;

const { owner, active, falconKey } = await readVault(genesis.vault);
const ok = owner === genesis.creator && active &&
  falcon.verify(falconKey, base64Decode(fsig),
    concat(utf8("AFTERQ/INSCRIBE/v1/"), home, genesis.hash, genesis.creator));`]],
insreplay: [['TypeScript','ts','replay.ts',
`let owner = creator, seq = 0, listing = null;
for (const e of events.sort(bySlotThenIndex)) {
  if (e.kind === "transfer" && e.signer === owner && e.seq === seq + 1
      && (!pqLocked || falconOk(e))) { owner = e.to; seq = e.seq; listing = null; }
  if (e.kind === "list" && e.signer === owner && e.seq === seq + 1
      && (!pqLocked || falconOk(e))) listing = { price: e.price, seq: e.seq };
  if (e.kind === "cancel" && e.signer === owner && listing?.seq === e.seq) listing = null;
  if (e.kind === "buy" && listing?.seq === e.seq && e.seller === owner
      && paidTo(e.tx, owner) >= listing.price) { owner = e.signer; seq = e.seq; listing = null; }
}`]],
insmarket: [['TypeScript','ts','buy.ts',
`// One transaction: memo + payment. Atomic: both land or neither does.
const tx = new Transaction().add(
  memoIx(buyer, \`aq1:insb:\${home}:\${listing.seq}:\${listing.seller}\`),
  SystemProgram.transfer({ fromPubkey: buyer, toPubkey: INDEX, lamports: 0 }),  // tags the index
  SystemProgram.transfer({ fromPubkey: buyer, toPubkey: listing.seller, lamports: listing.price }),
);`]],
portfolio: [['TypeScript','ts','portfolio.ts',
`// Positions: Position { curve, owner, balance, bump } = 81 bytes, owner at offset 40
const positions = await connection.getProgramAccounts(AQ_CURVE, {
  filters: [{ dataSize: 81 }, { memcmp: { offset: 40, bytes: wallet.toBase58() } }],
});
// Sealed bids: Bid = 122 bytes, bidder at offset 40
const bids = await connection.getProgramAccounts(AQ_CURVE, {
  filters: [{ dataSize: 122 }, { memcmp: { offset: 40, bytes: wallet.toBase58() } }],
});
// Claimed coins already in the wallet
const tokens = await connection.getParsedTokenAccountsByOwner(wallet, { programId: TOKEN_PROGRAM_ID });`]],
install: [['npm','sh','terminal',
`npm install @solana/web3.js @coral-xyz/anchor`],['pnpm','sh','terminal',
`pnpm add @solana/web3.js @coral-xyz/anchor`]],
client: [['TypeScript','ts','client.ts',
`import { Connection } from "@solana/web3.js";
import { AfterQClient } from "./afterq-sdk";

const connection = new Connection("https://api.devnet.solana.com", "confirmed");

export const afterq = new AfterQClient({
  connection,
  wallet,            // any wallet-adapter compatible signer
  cluster: "devnet",
});`]],
launch: [['TypeScript','ts','launch.ts',
`import { LaunchMode, LAMPORTS_PER_SOL } from "./afterq-sdk";

const { mint, curve, birthCert } = await afterq.launch.create({
  name: "Void Protocol",
  symbol: "VOID",
  metadataUri: "https://arweave.net/your-metadata.json",
  mode: LaunchMode.Curve,
  sealedWindowSlots: 150,                    // ~60 s of hidden bids, one price
  graduationLamports: 85n * BigInt(LAMPORTS_PER_SOL),
  authorities: {
    metadata: "pq_guard",                // or "revoke"
    lp: "lock-to-pq-vault",                  // or "burn"
  },
});

console.log("mint", mint.toBase58());
console.log("birth certificate", birthCert.signature);`],['CLI','sh','terminal',
`afterq launch create \\
  --name "Void Protocol" --symbol VOID \\
  --metadata https://arweave.net/your-metadata.json \\
  --mode curve --sealed-slots 150 --graduate-at 85 \\
  --metadata-authority pq_guard --lp lock-to-pq-vault \\
  --cluster devnet`]],
buy: [['TypeScript','ts','buy.ts',
`import { bidCommitment, bucketFor } from "./afterq-sdk";

const amount = 2_500_000_000n;                            // 2.5 SOL, in lamports
const salt = crypto.getRandomValues(new Uint8Array(32));
const commitment = await bidCommitment(curve, wallet.publicKey, amount, salt);
const bucket = bucketFor(amount);                        // 1 = the 5 SOL escrow

// Send commit_bid(commitment, bucket). Keep amount and salt: reveal_bid needs both.`]],
watch: [['TypeScript','ts','events.ts',
`const stop = afterq.events.on("Graduated", (e) => {
  console.log("pool", e.pool.toBase58(), "tokens in LP", e.tokensLp);
});

afterq.events.on("Anchored", (e) => {
  console.log("Bitcoin-final at height", e.btcHeight);
});

// After graduation, move your curve balance into your wallet
await afterq.curve.claim(mint);`]],
badge: [['Rust','rust','programs/aq_curve/src/badge.rs',
`/// Called by finalize_launch. A coin gets the PQ-Safe flag only if this passes.
pub fn assert_pq_safe(mint: &Mint, meta: &Metadata, lp: &LpConfig, pq_auth: &Pubkey) -> Result<()> {
    require!(mint.mint_authority.is_none(), BadgeError::MintAuthorityPresent);
    require!(mint.freeze_authority.is_none(), BadgeError::FreezeAuthorityPresent);
    require!(
        meta.update_authority.is_none() || meta.update_authority == Some(*pq_auth),
        BadgeError::MetadataAuthorityClassical
    );
    match lp {
        LpConfig::Burn => {}
        LpConfig::Lock { fee_nft_owner } => {
            require!(is_pq_vault(fee_nft_owner), BadgeError::FeeNftClassical)
        }
    }
    Ok(())
}`]],
curveBuy: [['Rust','rust','programs/aq_curve/src/buy.rs',
`pub fn buy(ctx: Context<Buy>, sol_in: u64, min_out: u64) -> Result<()> {
    let curve = &mut ctx.accounts.curve;
    require!(curve.phase == Phase::Open, AfterQError::CurveNotOpen);

    // 1. Fee, rounded up in the protocol's favour
    let fee = mul_div_ceil(sol_in, curve.fee_bps as u64, 10_000)?;
    let sol_net = sol_in.checked_sub(fee).ok_or(AfterQError::MathOverflow)?;

    // 2. Constant product on virtual reserves: x * y = k
    let x0 = curve.virtual_sol as u128;
    let y0 = curve.virtual_tokens as u128;
    let k = x0.checked_mul(y0).ok_or(AfterQError::MathOverflow)?;
    let x1 = x0 + sol_net as u128;
    let y1 = (k + x1 - 1) / x1;                  // ceil: never give away a rounding unit
    let tokens_out = u64::try_from(y0 - y1).map_err(|_| AfterQError::MathOverflow)?;
    require!(tokens_out >= min_out, AfterQError::SlippageExceeded);

    // 3. SOL moves in; tokens stay in the vault as an internal balance
    transfer_lamports(&ctx.accounts.buyer, &ctx.accounts.sol_vault, sol_in)?;
    curve.virtual_sol = x1 as u64;
    curve.virtual_tokens = y1 as u64;
    curve.real_sol = curve.real_sol.checked_add(sol_net).ok_or(AfterQError::MathOverflow)?;
    curve.fees_accrued += fee;
    let pos = &mut ctx.accounts.position;
    pos.balance = pos.balance.checked_add(tokens_out).ok_or(AfterQError::MathOverflow)?;

    emit!(Trade { mint: curve.mint, buyer: ctx.accounts.buyer.key(), sol_in, tokens_out });
    if curve.real_sol >= curve.graduation_lamports {
        curve.phase = Phase::Graduating;
    }
    Ok(())
}`],['TypeScript','ts','sdk/quote.ts',
`// Mirrors the program's integer math exactly, so quotes never disagree
export function quoteBuy(c: CurveState, solIn: bigint) {
  const fee = (solIn * BigInt(c.feeBps) + 9_999n) / 10_000n;
  const net = solIn - fee;
  const k = c.virtualSol * c.virtualTokens;
  const x1 = c.virtualSol + net;
  const y1 = (k + x1 - 1n) / x1;
  return { tokensOut: c.virtualTokens - y1, fee, priceAfter: Number(x1) / Number(y1) };
}`]],
sealedCommit: [['TypeScript','ts','sealed.ts',
`import { bidCommitment, bucketFor } from "./afterq-sdk";

// 1. The bid: an amount in lamports and a random salt
const amount = 2_500_000_000n;
const salt = crypto.getRandomValues(new Uint8Array(32));

// 2. sha256(curve ‖ bidder ‖ amount ‖ salt) hides the amount
const commitment = await bidCommitment(curve, wallet.publicKey, amount, salt);

// 3. Escrow a fixed bucket so the deposit doesn't give the bid away
await program.methods
  .commitBid([...commitment], bucketFor(amount), Buffer.alloc(0))
  .accountsPartial({ bidder: wallet.publicKey, curve })
  .rpc();

// 4. After the window closes: post the amount and salt within 150 slots
await program.methods
  .revealBid(new BN(amount.toString()), [...salt])
  .accountsPartial({ curve, bid })
  .rpc();`]],
sealedSettle: [['Rust','rust','programs/aq_curve/src/instructions/sealed.rs',
`pub fn handle_settle_sealed(ctx: Context<SettleSealed>) -> Result<()> {
    let c = &mut ctx.accounts.curve;
    require!(c.phase == Phase::Sealed, CurveError::WrongPhase);
    require!(Clock::get()?.slot >= c.reveal_end_slot, CurveError::RevealNotOver);

    // One buy for the sum of every revealed bid
    if c.sealed_total > 0 {
        let q = math::quote_buy(c.virtual_sol, c.virtual_tokens, c.real_sol,
                                c.graduation_lamports, c.fee_bps, c.sealed_total)?;
        c.virtual_sol = q.new_virtual_sol;
        c.virtual_tokens = q.new_virtual_tokens;
        c.sealed_net = q.sol_net;
        c.sealed_fee = q.fee;
        c.sealed_tokens = q.tokens_out;      // claim_bid splits this by bid size
        c.sealed_graduates = q.graduates;
    }
    c.phase = if c.pending_claims > 0 { Phase::Settling } else { Phase::Open };
    // (event omitted)
    Ok(())
}`]],
graduate: [['Rust','rust','programs/aq_curve/src/graduate.rs',
`pub fn graduate(ctx: Context<Graduate>) -> Result<()> {
    let curve = &mut ctx.accounts.curve;
    require!(curve.phase == Phase::Graduating, AfterQError::WrongPhase);

    // Price continuity: the pool opens at the curve's final marginal price
    let sol_lp = curve.real_sol;
    let tokens_lp = mul_div(sol_lp, curve.virtual_tokens, curve.virtual_sol)?;
    let burn = curve.lp_reserve.checked_sub(tokens_lp).ok_or(AfterQError::LpReserveTooSmall)?;

    // CPMM orders the pair by mint address: token_0 < token_1
    let (amount_0, amount_1) = if ctx.accounts.wsol_mint.key() < curve.mint {
        (sol_lp, tokens_lp)
    } else {
        (tokens_lp, sol_lp)
    };

    // SOL was wrapped into the PDA's WSOL account earlier in this transaction
    let seeds: &[&[u8]] = &[b"curve", curve.mint.as_ref(), &[curve.bump]];
    raydium_cp_swap::cpi::initialize(
        CpiContext::new_with_signer(
            ctx.accounts.cpmm_program.to_account_info(),
            ctx.accounts.cpmm_initialize_accounts(),
            &[seeds],
        ),
        amount_0,
        amount_1,
        0, // open_time: tradable immediately
    )?;

    burn_from_vault(&ctx, burn, seeds)?;   // unused reserve never reaches the market
    curve.phase = Phase::Graduated;
    emit!(Graduated { mint: curve.mint, pool: ctx.accounts.pool_state.key(), sol_lp, tokens_lp, burned: burn });
    Ok(())
}`]],
pqauth: [['Rust','rust','programs/pq_guard/src/execute.rs',
`pub fn execute(ctx: Context<Execute>, falcon_sig: Vec<u8>, ix_data: Vec<u8>) -> Result<()> {
    let auth = &mut ctx.accounts.pq_guard;

    // 1. Classical half: the Ed25519 owner signs this transaction
    require_keys_eq!(ctx.accounts.owner.key(), auth.ed25519_owner, GuardError::WrongOwner);
    require!(ctx.accounts.owner.is_signer, GuardError::MissingSignature);

    // 2. Post-quantum half: Falcon-512 over (domain || nonce || hash(ix))
    let msg = [
        b"AFTERQ/PQAUTH/v1".as_ref(),
        &auth.nonce.to_le_bytes(),
        &hash(&ix_data).to_bytes(),
    ].concat();
    let pk = ctx.accounts.falcon_key.load()?;        // 897-byte key in its own account
    require!(falcon512::verify(&pk.bytes, &msg, &falcon_sig), GuardError::BadFalconSignature);

    // 3. Replay protection, then act as the authority through PDA seeds
    auth.nonce = auth.nonce.checked_add(1).ok_or(GuardError::NonceOverflow)?;
    let seeds: &[&[u8]] = &[b"pq_guard", auth.owner_id.as_ref(), &[auth.bump]];
    let target = decode_target_ix(&ix_data, ctx.remaining_accounts)?;
    invoke_signed(&target, ctx.remaining_accounts, &[seeds])?;
    Ok(())
}`]],
passkey: [['TypeScript','ts','vault/passkey.ts',
`// Derive a 32-byte key-encryption key from the passkey (WebAuthn PRF extension)
const assertion = (await navigator.credentials.get({
  publicKey: {
    challenge: crypto.getRandomValues(new Uint8Array(32)),
    allowCredentials: [{ id: credentialId, type: "public-key" }],
    userVerification: "required",
    extensions: { prf: { eval: { first: new TextEncoder().encode("afterq-falcon-kek-v1") } } },
  },
})) as PublicKeyCredential;

const prf = assertion.getClientExtensionResults().prf?.results?.first;
if (!prf) throw new Error("This authenticator doesn't support the PRF extension");

// Unwrap the Falcon secret key, sign once, then wipe it
const kek = await crypto.subtle.importKey("raw", prf, "AES-GCM", false, ["decrypt"]);
const sk = new Uint8Array(
  await crypto.subtle.decrypt({ name: "AES-GCM", iv: stored.iv }, kek, stored.wrappedKey),
);
const signature = falcon512.sign(sk, message);   // WASM build of a Falcon implementation
sk.fill(0);`]],
registry: [['TypeScript','ts','registry.ts',
`import { sha3_256 } from "@noble/hashes/sha3";

const pqPk = await vault.falconPublicKey();            // 897 bytes

const commit = {
  v: 1,
  kind: "PQ_COMMIT",
  owner: wallet.publicKey.toBase58(),
  pq_pk_hash: "sha3-256:" + Buffer.from(sha3_256(pqPk)).toString("hex"),
  scheme: "falcon-512",
};

const sig = await afterq.registry.commit(commit);     // signed by Ed25519, today
const receipt = await afterq.anchor.waitForBitcoin(sig, { confirmations: 6 });
console.log("Committed before Bitcoin block", receipt.btcHeight);`]],
hatch: [['Rust','rust','zkvm/guest/src/main.rs',
`// Proves "I know a seed that derives this Ed25519 public key" without
// revealing the seed. Recovering the private scalar from the public key
// (what a quantum computer can do) doesn't let anyone produce this proof.
#![no_main]
sp1_zkvm::entrypoint!(main);

pub fn main() {
    let entropy: Vec<u8> = sp1_zkvm::io::read();          // private: mnemonic entropy
    let path: Vec<u32> = sp1_zkvm::io::read();            // private: m/44'/501'/0'/0'
    let new_pq_key_hash: [u8; 32] = sp1_zkvm::io::read(); // public: migration target

    let seed = bip39::seed_from_entropy(&entropy, "");    // PBKDF2-HMAC-SHA512, 2048 rounds
    let sk = slip10::derive_ed25519(&seed, &path);        // HMAC-SHA512 chain
    let pubkey = ed25519::public_from_secret(&sk);        // clamp(SHA-512(sk)) * B

    sp1_zkvm::io::commit(&pubkey);           // public: the exposed Solana address
    sp1_zkvm::io::commit(&new_pq_key_hash);  // public: binds the proof to one target
}`]],
spv: [['Rust','rust','programs/btc_spv/src/header.rs',
`pub fn submit_header(ctx: Context<SubmitHeader>, raw: [u8; 80]) -> Result<()> {
    let chain = &mut ctx.accounts.btc_chain;
    let h = BlockHeader::parse(&raw)?;
    require!(h.prev_hash == chain.tip_hash, SpvError::NotOnTip);

    // Proof-of-work: double SHA-256, read as a little-endian 256-bit integer
    let first = hash(&raw);                              // sol_sha256 syscall
    let id = hash(first.as_ref()).to_bytes();
    require!(U256::from_little_endian(&id) <= bits_to_target(h.bits), SpvError::InsufficientWork);

    // Difficulty only changes every 2,016 blocks
    if (chain.tip_height + 1) % 2016 == 0 {
        require!(h.bits == chain.next_bits()?, SpvError::BadRetarget);
    } else {
        require!(h.bits == chain.tip_bits, SpvError::BadBits);
    }

    chain.push(id, &h)?;   // ring buffer; forks resolved by total work
    emit!(HeaderAccepted { height: chain.tip_height, hash: id });
    Ok(())
}`]],
zcash: [['TypeScript','ts','shield.ts',
`import { Keypair } from "@solana/web3.js";

// A fresh address, generated locally, never linked to your other wallets
const fresh = Keypair.generate();

const memo = afterq.shield.encodeDepositMemo({
  recipient: fresh.publicKey,
  app: { kind: "SEALED_BID", mint, ciphertext },   // optional app payload
});

// ZIP-321 payment URI: open it in any shielded Zcash wallet
const uri = afterq.shield.paymentUri({ amountZec: "12.5", memo });
// zcash:u1bridge...?amount=12.5&memo=<base64url>

const credit = await afterq.shield.waitForCredit(fresh.publicKey);
console.log("credited", credit.lamports, "at slot", credit.slot);`]],
envelope: [['TypeScript','ts','codec/envelope.ts',
`export const MAGIC = new Uint8Array([0x41, 0x46, 0x51]);   // "AFQ"

export enum Kind { BirthCert = 1, Graduation = 2, PqCommit = 3, AnchorRoot = 4, Post = 5 }

export function encodeEnvelope(kind: Kind, payload: Uint8Array, flags = 0): Uint8Array {
  if (payload.length > 0xffff) throw new Error("payload too large");
  const out = new Uint8Array(8 + payload.length);
  out.set(MAGIC, 0);
  out[3] = 1;                       // version
  out[4] = kind;
  out[5] = flags;                   // bit 0: CBOR payload, bit 1: encrypted
  out[6] = payload.length >> 8;     // big-endian length
  out[7] = payload.length & 0xff;
  out.set(payload, 8);
  return out;
}`]],
post: [['TypeScript','ts','chat/post.ts',
`import { PublicKey, SystemProgram, Transaction, TransactionInstruction } from "@solana/web3.js";
import { encode as cbor } from "cbor-x";

const MEMO_PROGRAM_ID = new PublicKey("MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr");
const board = afterq.chat.boardAddress(mint);

const body = encodeEnvelope(Kind.Post, cbor({ parent: replyTo ?? null, text: "gm" }), 0b01);

const tx = new Transaction().add(
  // Paying the board is what makes this post appear in getSignaturesForAddress(board)
  SystemProgram.transfer({ fromPubkey: wallet.publicKey, toPubkey: board, lamports: 5_000 }),
  new TransactionInstruction({
    programId: MEMO_PROGRAM_ID,
    keys: [{ pubkey: wallet.publicKey, isSigner: true, isWritable: false }],
    data: Buffer.from(body),
  }),
);
await wallet.sendTransaction(tx, connection);`]],
dm: [['TypeScript','ts','chat/dm.ts',
`import { ml_kem768 } from "@noble/post-quantum/ml-kem";
import { x25519 } from "@noble/curves/ed25519";
import { hkdf } from "@noble/hashes/hkdf";
import { sha256 } from "@noble/hashes/sha256";

// Post-quantum half: 1,088-byte ciphertext
const { cipherText, sharedSecret: ssPq } = ml_kem768.encapsulate(peer.mlkemPublicKey);

// Classical half
const eph = x25519.utils.randomPrivateKey();
const ssEc = x25519.getSharedSecret(eph, peer.x25519PublicKey);

// Both secrets feed the KDF: an attacker has to break ML-KEM *and* X25519
const root = hkdf(sha256, new Uint8Array([...ssEc, ...ssPq]), undefined, "afterq-dm-v1", 32);

// The ciphertext is split across two memos. Later messages ratchet from root
// with symmetric keys, so each fits in a single transaction.
await afterq.chat.sendHandshake(peer.address, { cipherText, ephemeral: x25519.getPublicKey(eph) });`]],
notary: [['TypeScript','ts','anchor/commit.ts',
`// Runs entirely in the browser. The file never leaves the device.
export async function commitFile(file: File) {
  const salt = crypto.getRandomValues(new Uint8Array(32));   // blocks guessing small files
  const data = new Uint8Array(await file.arrayBuffer());

  const buf = new Uint8Array(data.length + salt.length);
  buf.set(data);
  buf.set(salt, data.length);

  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", buf));
  return { digest, salt };   // keep the salt: you need it to prove the file later
}

const { digest, salt } = await commitFile(file);
const receipt = await afterq.anchor.submit(digest);`]],
receipt: [['JSON','ts','receipt.json',
`{
  "v": 1,
  "commitment": "sha256:5f1c...e09a",
  "leaf_index": 3,
  "merkle_path": ["9a41...", "c07e...", "11bd..."],
  "anchors": {
    "solana":  { "slot": 312449231, "signature": "4xQ...9Lm" },
    "zcash":   { "txid": "b7e1...", "height": 3012044 },
    "bitcoin": { "txid": "e3a9...", "height": 927120, "vout": 1, "confirmations": 6 }
  },
  "receipt_sig": { "scheme": "slh-dsa-sha2-128s", "bytes": 7856 }
}`]],
canaryClaim: [['Rust','rust','programs/canary/src/claim.rs',
`pub fn claim(ctx: Context<Claim>, rung: u8, k: [u8; 32]) -> Result<()> {
    let ladder = &mut ctx.accounts.ladder;
    let r = &mut ladder.rungs[rung as usize];
    require!(!r.broken, CanaryError::AlreadyClaimed);

    // The solver committed sha256(k || solver) earlier; check it, so a copied k is useless
    let c = &ctx.accounts.claim_commit;
    require!(hashv(&[&k, ctx.accounts.solver.key.as_ref()]).to_bytes() == c.digest, CanaryError::NoCommit);
    require!(Clock::get()?.slot >= c.slot + COMMIT_DELAY_SLOTS, CanaryError::TooEarly);

    // Toy curve for this rung. P came from hash-to-curve: nobody knows k unless they solved it.
    let curve = ToyCurve::from_params(&r.params);
    require!(curve.mul(&curve.generator(), &k) == r.target, CanaryError::WrongAnswer);

    r.broken = true;
    r.broken_slot = Clock::get()?.slot;
    ladder.highest_broken_bits = ladder.highest_broken_bits.max(r.bits);
    pay_bounty(&ctx, r.bounty_lamports)?;
    emit!(RungBroken { bits: r.bits, solver: ctx.accounts.solver.key() });
    Ok(())
}`]],
canaryRead: [['Rust','rust','your_program/src/lib.rs',
`// Refuse classical-only paths once the canary trips
require_keys_eq!(*ctx.accounts.canary_ladder.owner, CANARY_PROGRAM_ID, MyError::WrongCanary);
let ladder = Ladder::try_deserialize(&mut &ctx.accounts.canary_ladder.data.borrow()[..])?;

if ladder.highest_broken_bits > CLASSICAL_FRONTIER_BITS {
    require!(ctx.accounts.pq_signature_verified, MyError::PostQuantumRequired);
}`],['TypeScript','ts','status.ts',
`const { highestBrokenBits, rungs } = await afterq.canary.status();
if (highestBrokenBits > 120) {
  console.warn("Canary tripped: switch vaults to PQ-only");
}`]],
};
