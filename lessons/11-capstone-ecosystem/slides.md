---
theme: default
title: "Lesson 11 — Capstone, ecosystem & what's next"
info: |
  In-person Ethereum & Solidity course.
  Lesson 11: finish the capstone, tour the wider ecosystem, and map the road ahead.
class: text-center
transition: slide-left
mdc: true
---

# Capstone & the wider world

### Finish your dApp, then zoom out

Lesson 11 · Ethereum & Solidity for developers

<!--
- Last lesson. Two halves: we build, then we look around.
- First half is hands-on. Second half is a tour, no code.
-->

---

# Recap

Ten lessons later

<v-clicks>

- **Then** — "What even is a blockchain?" 🤔
- **The bricks** — hashes, keys, signatures, Merkle trees and the P2P network
- **Hands-on** — set up a wallet and sent your first transaction
- **Smart contract** — wrote, tested, secured, deployed, and verified a contract
- **Front-end** — reads, writes, reacts to events
- **Result** — you shipped a dApp 🚀

</v-clicks>

<!--
- Ask the room: what did you think a blockchain was in Lesson 1?
- [click] Let people shout their old answers. Keep it light.
- [click] Lesson 1: the building blocks. Hashes, keys, signatures, Merkle trees, P2P.
- [click] Lesson 2: wallet creation and sending a transaction.
- [click] Contract side: Solidity, Foundry tests, security, Sepolia, Etherscan verification.
- [click] Front-end side: viem, wallet, events.
- [click] Not a toy. It is on a public chain, anyone can call it.
-->

---

# Capstone

Bring the pieces together

<v-clicks>

- **Contract** — your `Escrow`, or `CampaignToken` + a guarded action
- **Tests** — happy paths **and** reverts
- **Deployment** — verified on Sepolia
- **Front-end** — minimal viem app
- **Demo** — short, at the end

</v-clicks>

<!--
- We circulate and help. Shout if stuck.
- [click] Pick one contract. Do not start a new one today.
- [click] Reverts matter as much as happy paths. What if `goal == 0`?
- [click] Verified means readable on Etherscan. Check it before demoing.
- [click] Minimal. Connect, read, write, show an event.
- [click] Two to three minutes each. Adjust to the number of people.
-->

---

# The stack, end to end

Every box is a lesson

```mermaid  {scale: 0.7}
flowchart LR
  UI[viem app] --> W[Wallet]
  UI --> RPC[RPC node]
  W --> C[Your contract]
  RPC --> C
  C --> EVM[EVM]
  EVM --> L1[(Ethereum L1)]
  L1 <-. cheaper execution .-> L2[(Rollups / L2)]
  OR[Oracles] -. real-world data .-> C
```

<v-click>

Two boxes you haven't done: **L2** and **oracles**.

</v-click>

<!--
- Trace a click in the UI down to L1. Ask the room to name the lesson for each box.
- Wallet signs, RPC node reads and relays.
- [click] Dotted lines are today's tour.
-->

---
layout: section
---

# Ecosystem

Beyond your contract

---

# What makes a system good?

Properties to judge any chain, L2 or app

<v-clicks depth="2">

- **Data availability** — can anyone fetch the data needed to verify state? 📦
  - *Attack:* operator posts a new state root but **withholds the data** → nobody can verify it, nobody can prove their balance to exit
- **Liveness** — does the system keep accepting and processing transactions?
  - *Problem:* single sequencer **goes down** → L2 frozen. Or a validator bug halts the whole chain (Solana outages, 2022)
- **Consistency** — do all nodes agree on one history? (finality)
  - *Attack:* merchant ships after 1 confirmation → chain **reorgs** → payment vanishes (double spend, Ethereum Classic 2020)
- **Scalability** — how many transactions per second, at what cost?
  - *Problem:* one hit game goes **viral** → blockspace full → fees ↗ (CryptoKitties, 2017)

</v-clicks>

<!--
- These are the questions to ask about any design, including your own.
- Each property comes with a way it breaks. Ask the room before each example: "How would you attack this?"
- [click] Data availability: if the data is hidden, nobody can check the state or exit. Rollups post data to L1 for this reason.
- [click] Example: the operator publishes a state root but keeps the transaction data. The root may be fraudulent and nobody can build a proof or challenge it. Users can't show their balance to withdraw. That's the data withholding attack.
- [click] Liveness: the chain keeps moving. A halted chain or a down sequencer means no transactions.
- [click] Example: one sequencer, one point of failure. If it goes offline, the L2 stops, even though L1 is fine. Escape hatches via L1 exist on some rollups (→ later slides). Whole L1s can halt too: Solana had several outages in 2022.
- [click] Consistency: everyone sees the same ledger. Reorgs and finality are the weak spot. L2 soft confirmation vs L1 finality.
- [click] Example: a merchant sees one confirmation and hands over the goods. Chain reorganises, the payment is not in the new history. Attacker keeps the coins and the goods. Ethereum Classic suffered 51% reorg attacks in 2020. Lesson: wait for finality on big amounts.
- [click] Scalability: throughput and fees. More throughput usually costs something below.
- [click] Example: CryptoKitties in 2017 clogged Ethereum. Demand above capacity → fee auction → ordinary users priced out. Price mechanism: undefeated.
- You are always in an auction, even if you do not want to be in.
-->

---

# Who is in control?

Properties about power, not performance

<v-clicks depth="2">

- **Censorship resistance** — can anyone block your transaction? 🚫
  - *Attack:* sanctioned address → relays and builders **drop its transactions** (Tornado Cash, 2022: most post-Merge blocks were OFAC-compliant)
- **Decentralisation** — how many independent parties run and validate it? Who holds the keys?
  - *Attack:* a few multisig signers get **phished** or coerced → bridge drained (Ronin, 2022: 5 of 9 keys, $600M)
- **Incentive alignment** — does honest behaviour pay more than cheating? 💰
  - *Attack:* a validator reorders your swap → **sandwich**: buys before, sells after, you pay the difference (MEV)
  - *Defence:* private mempool, e.g. [Flashbots Protect](https://docs.flashbots.net/flashbots-protect/overview)

</v-clicks>
<div class="mt-6 text-red-500">

Which of these would you give up for cheaper fees?

</div>

<!--
- [click] Censorship resistance: a single sequencer or builder can refuse your transaction. Ask: is there a forced-inclusion path through L1?
- [click] Example: after the Tornado Cash sanctions in August 2022, a large share of Ethereum blocks came from OFAC-compliant relays that skipped sanctioned transactions. Nobody hacked anything. The chain kept running, your transaction just waited for a different builder. On a rollup with one sequencer it's worse: no other builder to wait for.
- [click] Decentralisation: count validators, sequencers, multisig signers, upgrade keys. Link to the Upgradeability slide.
- [click] Example: Ronin bridge, March 2022. Attacker got 5 of 9 validator keys, four of them at one company, plus one old allowlist permission. About $600M gone. The "decentralised" bridge was nine keys. Ask: how many keys would you need to steal on the contract we deployed?
- [click] Incentive alignment: staking and slashing, fees, MEV. Recall the Escrow: who gains by cheating?
- [click] Example: sandwich attack. Bot sees your big swap in the mempool, buys just before, sells just after. You get a worse price, the bot and the block producer split the profit. Nothing is broken in the protocol: cheating simply pays more than honesty. That's the incentive problem.
- [click] Defence: Flashbots started as a research group on MEV. Their MEV-Boost splits block production in two: builders assemble blocks, proposers pick the highest bid, relays sit in between.
  - That's why relays matter for censorship too. The Flashbots relay filtered OFAC-sanctioned transactions in 2022. Whoever runs the relay decides what gets in.
  - Flashbots Protect is the user-side fix: your swap skips the public mempool, so nobody can sandwich it. Ask: does that remove MEV, or just move who captures it?
- Let the room argue. Most designs trade one property for another.
-->

---

# Trade-offs in practice

Every design gives something up
| Property | L1 | Typical rollup |
| --- | --- | --- |
| Data availability | On-chain | Posted to L1 |
| Liveness | Thousands of validators | Often one sequencer |
| Consistency | Finality in minutes | Fast soft confirmation, slower L1 finality |
| Scalability | Limited | Much higher |
| Censorship resistance | Strong | Relies on forced inclusion via L1 |
| Decentralisation | High | Varies, often centralised operators |
| Incentives | Staking and fees | Fees, plus fraud or validity proofs |

<!--
- Generalisation, details vary per rollup and change over time. Check the L2BEAT-style risk pages before trusting one.
- Scalability is bought with weaker liveness and decentralisation, secured back by L1.
- Use this table as a checklist for the capstone: where does your app sit on each row?
-->

---

# Layer 2 & rollups

L1 is secure. Slow and expensive too.

<v-clicks>

- **Rollups** — Optimism, Arbitrum, Base, zkSync… execute off-chain, post data or proofs back to L1
- **Same Solidity** — same tools, same `forge`, same viem
- **Fees** — much lower ⛽
- **Where new apps go** — many deploy to an L2

</v-clicks>

<!--
- Remember gas from the early lessons. Congestion? → price ↗.
- [click] Rollup = run elsewhere, settle on L1. Security comes from L1.
- [click] Your skills carry over. Change the RPC URL and chain ID.
- [click] I won't quote fee numbers, they move. Check a block explorer today.
- [click] Trade-offs exist: bridges, withdrawal delays, different finality. Roadmap slide has it.
-->

---

# Oracles

The EVM can't see the outside world

<v-clicks>

- **Why** — determinism (→ Lesson 2). Every node must get the same result
- **Oracle** — brings off-chain data on-chain: prices, randomness, events. E.g. [Chainlink](https://chain.link)
- **Catch** — oracle data is **untrusted input**
- **Attack** — price manipulation (→ Lesson 7)

</v-clicks>

<div class="mt-6 text-red-500">

Who feeds the oracle? **Who checks them?**

</div>

<!--
- Ask: why can't a contract just call a weather API?
- [click] Nodes re-execute. A web call could return a different answer each time.
- [click] Oracle = someone posts the data in a transaction.
- [click] Treat it like user input. Validate, bound, don't trust a single spot price.
- [click] Recall the Lesson 7 attack class. Same mindset.
-->

---

# Upgradeability

Briefly

<v-clicks>

- **Code is immutable** — but logic can sit behind a **proxy** and be swapped
- **Powerful** — fix bugs after deploy
- **Dangerous** — storage layout rules, admin-key risk 🙅
- **Default** — immutable + well tested
- **If you must** — audited patterns (OpenZeppelin proxies). ~~Invent your own~~

</v-clicks>

<!--
- Genius idea, or bad idea? Let the room argue.
- [click] Proxy holds the storage, points at an implementation. Swap the pointer.
- [click] Good: bugs are fixable.
- [click] Bad: whoever holds the key can change the rules. Users must trust them. Storage slots must line up between versions.
- [click] Less moving parts, less to break.
- [click] Do not write this yourself. Not in a capstone.
-->

---

# Responsibility

You now deploy code that moves other people's money

<v-clicks>

- **Immutable bugs are permanent** — test and audit before real value 💍
- **Be honest** — tell users the risk
- **Think of the loser** — who gets hurt if it fails? Design so they don't

</v-clicks>

<!--
- Slow down here. No joke slide.
- [click] On-chain bugs are forever. Lesson 7 examples.
- [click] No guarantees you can't keep. Say "unaudited" when it is.
- [click] Ask the room: who is the loser in your capstone? What happens to their funds?
-->

---

# MEV

Maximal Extractable Value. Who orders the block?

<v-clicks>

- **Public mempool** — pending transactions are visible before they land
- **Ordering is power** — builders pick which transactions go in, and in what order
- **Front-running** — copy your trade, pay more gas, land first (→ Lesson 7)
- **Sandwich** — buy before your swap, sell after. Your price ↘ 🥪
- **Defences** — tight slippage, private relays ([Flashbots](https://docs.flashbots.net)), commit-reveal, dark pools

</v-clicks>

<!--
- Ask: if everyone can see your transaction before it lands, what could go wrong?
- [click] The mempool is public. Bots watch it all day, every transaction.
- [click] Whoever orders the block can profit from the order. That profit is MEV.
- [click] Same idea as the front-running we saw in Lesson 7. Here it's an industry.
- [click] Bot buys first, price goes up. Your swap fills at the worse price. Bot sells right after. You pay the difference.
- [click] Set tight slippage. Send sensitive transactions privately. Design contracts so ordering does not matter. Commit-reveal is the pattern for that.
- Link back to the capstone: does ordering matter in yours?
-->

---

# Zero-knowledge proofs — What

Prove a statement is true without revealing why.

<v-clicks>

- **Prover and verifier** — the prover convinces the verifier, and reveals nothing else
- **Completeness** — an honest prover with a true statement always convinces
- **Soundness** — a cheater cannot convince the verifier of a false statement
- **Zero knowledge** — the verifier learns nothing beyond "it's true"
- **SNARKs / STARKs** — short proofs, cheap to verify on-chain
- **On Ethereum** — write the circuit off-chain (Circom, Noir, Cairo), generate a verifier contract from it, then call `verify(proof, publicInputs)` from your Solidity code

</v-clicks>

<!--
- Classic example: Where's Waldo. Prove you found him without showing where.
- Or prove you solved Sudoku without disclosing your solution.
- [click] Two roles. The prover holds a secret, the verifier checks.
- [click] True statement, honest prover: always accepted.
- [click] False statement: rejected, except with negligible probability.
- [click] The proof leaks nothing about the secret itself.
- [click] Verifying is cheap even when producing the proof is heavy. That asymmetry is why rollups use it.
- [click] How do we use it on Ethereum? Three steps.
  - I write the statement as a circuit. Circom, Noir, Cairo. Think of it as the rules the secret must satisfy.
  - I generate the proof off-chain, with the secret as private input. The tooling (snarkjs, Barretenberg) also exports a Solidity verifier contract.
  - I deploy that verifier. My contract calls `verify(proof, publicInputs)` and acts on the boolean.
  - The secret never touches the chain. Only the proof and the public inputs do.
  - Verification costs gas, but Ethereum has precompiles for the pairing maths, so it stays affordable.
  - Ask the room: what would you prove without revealing it? Age over 18? Membership in a group? Balance above X?
-->

---

# Zero-knowledge proofs — Use cases

Where do we use them?

<v-clicks depth="2">

- **Privacy** — Zcash, Tornado Cash
  - *Shielded transfer: the network checks no coins are created, sees no amounts.*
- **ZK rollups** — zkSync, Starknet
  - *One proof says "these 1,000 transfers are valid". L1 checks the proof only.*
  - ZK-friendly hash functions.
- **Identity** — prove who you are without exposing the data
  - *"I am over 18" without showing a birth date. "I am in the allowlist" without revealing which address.*

</v-clicks>

<!--
- Ask: what would you want to prove without showing?
- [click] Hide amounts and parties, yet the network still checks the rules.
- [click] Example: a shielded Zcash transfer. The proof says inputs equal outputs and the coins were not already spent. Nobody sees who paid whom or how much.
- Tornado Cash did the same for ETH deposits and withdrawals. It got sanctioned, so privacy tools come with legal risk.
- [click] Link back to rollups earlier in this lesson: ZK rollups post a proof instead of replaying every transaction.
- [click] Example: a batch of 1,000 swaps on zkSync or Starknet. Ethereum verifies one small proof, not 1,000 transactions. That is the cheap verification from the previous slide.
- [click] Bitwise operation -> circuit expensive.
- [click] Prove "over 18" or "I hold this credential" without handing over the document.
- [click] Example: a bar checks your age. With ZK you show a proof from a government-signed credential, not your passport.
  - Example: an anonymous vote. Prove you are in the member list without saying which member you are.
-->

---

# Account abstraction — ERC-4337

Make the wallet a smart contract, without changing Ethereum itself.

<v-clicks>

- **The problem** — an EOA is one private key. Lose it and the funds are gone. It also needs ETH for gas and signs every action by hand
- **Smart account** — a contract wallet whose `validateUserOp` defines what counts as a valid signature
- **UserOperation** — a transaction-like object, sent to a separate alt-mempool instead of the public one. *Not a real transaction: no `from`, no ECDSA signature, no EOA sending it.*
- **Bundler** — collects UserOperations and submits them in one transaction to the singleton **EntryPoint** contract
- **Paymaster** — optional contract that pays the gas for the user, or accepts an ERC-20 instead of ETH
- **Use cases** — social recovery, passkeys, gasless onboarding, session keys, batched calls (approve + swap in one step)

</v-clicks>

<!--
- Ask: what happens if you lose your seed phrase today? Why must a new user buy ETH before doing anything?
- [click] An EOA has one rule: a valid ECDSA signature from one key. No recovery, no limits, no batching. Gas must be paid in ETH from that same address.
- [click] With a smart account, the wallet is code. You write the rules: multisig, passkey, spending limit, a recovery committee. The EntryPoint calls `validateUserOp` and the account decides.
  - The account is a contract, so it has its own ABI. After validation, the EntryPoint calls the account's `execute`-style function. ERC-4337 does not fix its name, each account picks its own (`execute`, `executeBatch`...).
  - Targets see normal calls with normal selectors, e.g. `transfer(address,uint256)`. The account is `msg.sender`.
- [click] A UserOperation is not a real transaction. The user signs it and sends it to a bundler. It has the usual fields (sender, calldata, gas limits, signature) plus paymaster data.
  - Differences from a regular transaction: a regular transaction is signed with ECDSA by an EOA, and the protocol checks it. A UserOperation has a `sender` that is a contract, and the signature is any bytes the account's `validateUserOp` accepts. Passkey, multisig, whatever you code.
  - It has no protocol-level type or gas price. The bundler, an EOA, wraps many of them in one real transaction and pays the gas upfront. The EntryPoint refunds it from the account or the paymaster.
  - Nonce is managed by the EntryPoint, not the protocol. It has parallel "keys", so ops can be ordered independently.
  - Ask: who is `msg.sender` inside the smart account? The EntryPoint, not the user.
- [click] A bundler is a normal EOA run by a service (Pimlico, Alchemy, Stackup). It bundles many UserOperations into one `handleOps` call on the EntryPoint. The EntryPoint validates each one, executes it, and refunds the bundler.
- [click] A paymaster is a contract that agrees to cover gas. An app can sponsor its users, or let them pay in USDC. The user never needs ETH.
- [click] Social recovery: friends or a guardian can rotate your key. Passkeys: sign with Face ID, no seed phrase. Session keys: a game signs small actions for you within limits. Batching: one click for approve plus swap.
- Key point: no protocol change. It is all contracts, so it works on Ethereum and on most L2s today. EIP-7702 (Pectra) also lets an EOA temporarily act as a smart account.
- Trade-offs: higher gas per operation, more contract code to audit, and the bundler and paymaster are new infrastructure to trust.
- Link back to the capstone: could a paymaster sponsor your users' first transaction?
-->

---

# Multi-party computation (MPC)

Several parties compute a result together. No one sees the others' inputs.

<v-clicks>

- **The idea** — each party holds a secret share. Together they compute a function, and only the output is revealed
- **MPC wallet** — the private key is never in one place. It is split into shares held by different devices or servers
- **Threshold signing (TSS)** — e.g. 2-of-3 shares produce one normal ECDSA signature. The full key is never rebuilt
- **Not Shamir backup** — Shamir splits an existing key for backup, but the key is recombined to sign. MPC never recombines it
- **On-chain** — the signature looks like any EOA signature. Ethereum sees no difference
- **Use cases** — custody (Fireblocks, Coinbase), wallets without a seed phrase, recovery by re-sharing
- **Trade-offs** — heavy protocol, more infrastructure, and a bug in the library can leak the key

</v-clicks>

<!--
- Ask: where is your private key today? One phone, one piece of paper. One theft and it is gone.
- [click] Classic example: three people compute their average salary without telling each other their salary.
- [click] With a seed phrase, the key exists whole at creation and at every signing. In MPC it is generated in shares and never exists whole.
- [click] Example: phone share + cloud share + backup share. Any two sign together. Lose the phone and the other two re-share new shares without changing the address.
- [click] Shamir's Secret Sharing (SLIP-39, Trezor Shamir Backup) is different. The key is generated whole, split for backup, and rebuilt on one device to sign. That device is a single point of failure while signing. MPC protects signing, Shamir protects the backup.
- [click] Contrast with multisig or smart accounts: those are on-chain, visible, cost more gas and need contract support. MPC is off-chain and works on any chain with a normal key.
- [click] Fireblocks, Coinbase and many embedded wallets use it. Link to account abstraction: both fix "one key, one point of failure", one on-chain, one off-chain.
- [click] You rely on the provider's implementation. Several TSS libraries have had serious vulnerabilities.
-->

---

# Formal verification

Prove a contract is correct for all inputs, not just the ones you tested.

<v-clicks>

- **The idea** — write intended behaviour as mathematical specification, then have tool prove code satisfies it
- **Testing vs proving** — a test checks one input and a fuzzer checks many. A proof covers every input and every state
- **Specification** — properties such as "total supply never changes on transfer" or "only the owner can pause". The proof is only as good as this spec
- **Invariants** — conditions that must hold after every call. The same idea as Foundry invariant tests, but proved instead of sampled
- **Tools** — SMT solvers (Z3) behind Certora Prover, Halmos and the `solc` SMTChecker, plus symbolic execution (Halmos, hevm) and proof assistants (Coq, Lean)
- **Why Ethereum** — code is immutable, public and holds real value, so a bug cannot be patched and is costly. Contracts are small and deterministic, which makes proofs feasible
- **Limits** — a wrong or incomplete spec proves nothing useful. Proofs can time out on loops and complex maths, and they assume the compiler and EVM are correct

</v-clicks>

<!--
- Ask: your tests pass. How sure are you that no input breaks the Escrow? What would it take to be certain?
- [click] Formal means the claim is a theorem. A solver searches for a counterexample, and if none can exist, the property holds.
- [click] Example: a fuzzer runs 10,000 random amounts and finds nothing. A prover reasons over all $2^{256}$ values at once.
- [click] Writing the spec is the hard part. Example for the Escrow: "funds can only leave to the beneficiary or the backer, never to a third party" and "the contract balance is never below what is owed".
- [click] Link to Foundry: an invariant test samples random call sequences. A formal invariant is proved for every possible sequence.
- [click] Certora is used by Aave, Compound and Uniswap. Halmos lets you reuse Foundry tests as symbolic tests, so it is the easiest first step. The SMTChecker ships with `solc` and checks `assert` and overflow.
  - Ethereum itself is verified too: the deposit contract was formally verified, and parts of the Beacon Chain spec were verified in Dafny.
- [click] Immutability is the key reason. A web service can hotfix, a deployed contract usually cannot. The EVM is also deterministic with a small instruction set, so it is a good fit for tools.
- [click] Verified does not mean bug-free. It means the code matches the spec. Audits, tests and formal proofs complement each other.
- Link back to the capstone: write one property for your contract in plain English. Could you turn it into a Foundry invariant, then into a Halmos test?
-->

---

# What's next

A roadmap

<v-clicks>

- **Deepen Solidity** — patterns, gas optimisation, invariant and fuzz testing
- **Security** — `slither`, [Damn Vulnerable DeFi](https://www.damnvulnerabledefi.xyz), [Ethernaut](https://ethernaut.openzeppelin.com), audit write-ups
- **Standards** — ERC-4626 vaults, ERC-1155, account abstraction (ERC-4337)
- **Scaling** — deploy to an L2, learn its bridge model
- **Read real code** — OpenZeppelin, Uniswap, Aave. Public and audited

</v-clicks>

<!--
- Pick one. Do not try all five.
- [click] Foundry already has fuzzing. Invariants are the next step.
- [click] Security challenges are the fastest way to learn how things break.
- [click] ERC-4626 is a good one: you know ERC-20 and vault logic already.
- [click] Redeploy your capstone on an L2. Cheap and instructive.
- [click] Reading is the best free course.
-->

---
layout: center
---

## Take-home

Demo time. Show us what you built.

<v-clicks>

1. Pick **one** item from the roadmap
2. Apply it to your capstone
3. Share the repo or Sepolia address with the group

</v-clicks>

Then go build the next one 🚀

<!--
- Demos first. Short, live, on Sepolia.
- Ask each person: what broke? What would you change first?
- Close the course. Thank everyone.
- Take-home is optional, but keep in touch: share what you build.
-->
