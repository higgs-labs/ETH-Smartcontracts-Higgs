# Lesson 11 — Capstone, ecosystem & what's next

**Duration:** ~60 min · **Mode:** guided capstone + tour
**Practice:** finalize and demo an end-to-end dApp.

## Objective

Consolidate everything into a small **capstone** each attendee can demo, then
give the full-stack-literacy overview that the strongest attendees are ready
for: the wider ecosystem (a framework for judging systems, L2s/rollups, oracles,
upgradeability), a short tour of advanced topics (MEV, zero-knowledge proofs,
account abstraction, MPC, formal verification), the responsibility that comes with deploying immutable code, and a concrete roadmap
for continued learning.

## Learning outcomes

Attendees can:

- Assemble contract + tests + verified deployment + front-end into one working
  dApp.
- Judge a chain, L2, or app on data availability, liveness, consistency,
  scalability, censorship resistance, decentralisation, and incentive alignment.
- Explain, at a high level, what rollups/L2s, oracles, and upgradeable proxies
  are and when to reach for them.
- Describe, at a high level, MEV, zero-knowledge proofs, ERC-4337 account
  abstraction, MPC wallets, and formal verification, and the problem each solves.
- Articulate the ethical weight of shipping immutable, money-handling code.
- Name concrete next steps to keep growing.

## Concept-before-tool

No new tool. This lesson is synthesis and horizon-expansion. Each ecosystem
concept is introduced by the limitation it addresses (L2 ← L1 cost; oracles ←
the EVM's isolation; proxies ← immutability; MEV ← public mempool ordering;
ZK ← cost of re-execution and lack of privacy; account abstraction and MPC ←
single-key wallets; formal verification ← immutable code), tying directly back
to earlier lessons.

## Timing

| Time    | Segment | Notes |
| ------- | ------- | ----- |
| 0:00–0:03 | How far you've come | From "what is a blockchain" to a shipped dApp. |
| 0:03–0:20 | Capstone build | Guided work time; instructors circulate. |
| 0:20–0:24 | The stack, end to end | The full diagram; every box maps to a lesson. |
| 0:24–0:38 | Ecosystem tour | Good-system properties, who is in control, trade-offs table, L2s/rollups, oracles, upgradeability. |
| 0:38–0:47 | Advanced topics | MEV, ZK (what and use cases), account abstraction, MPC, formal verification. Short each; skip or trim to fit. |
| 0:47–0:51 | Responsibility | Immutable, money-handling code; who gets hurt. |
| 0:51–0:55 | Roadmap | Where to go next; read real code. |
| 0:55–1:00 | Demos & wrap | A few quick attendee demos and the take-home. |

## Capstone brief

Combine the course's pieces into one coherent app. A good baseline:

- **Contract:** the `Escrow` (or `CampaignToken` + a guarded action), applying
  the security habits from Lesson 7 (checks-effects-interactions, pull-over-push).
- **Tests:** happy paths **and** revert paths (Lesson 6).
- **Deployment:** verified on Sepolia via a `forge script` (Lesson 9).
- **Front-end:** the minimal viem SPA reading, writing, and reacting to events
  (Lesson 10).

Strong attendees can extend: add the NFT badge, a withdrawal flow, or a live
event feed.

**Take-home:** pick one roadmap item, apply it to the capstone, and share the
repo or Sepolia address with the group.

## Talking points

- **The stack maps to the course.** Walk the diagram: SPA (L9) → wallet/RPC (L9)
  → contract (L2–L8) → EVM (L1) → Ethereum, with L2 and oracles as the two new
  boxes. This is the "full-stack literacy" payoff.
- **What makes a system good.** Seven properties to judge any chain, L2, or
  app, each with a way it breaks: data availability (data withholding),
  liveness (single sequencer down, Solana outages 2022), consistency (reorg
  double spend, Ethereum Classic 2020), scalability (CryptoKitties 2017).
- **Who is in control.** Censorship resistance (Tornado Cash / OFAC-compliant
  blocks, 2022), decentralisation (Ronin bridge, 5 of 9 keys, ~$600M, 2022),
  incentive alignment (sandwich attacks; Flashbots Protect as a defence).
  Prompt: which would you give up for cheaper fees?
- **Trade-offs table.** L1 vs a typical rollup on each property. Scalability is
  bought with weaker liveness and decentralisation, secured back by L1. Use it
  as a checklist: where does your capstone sit on each row?
- **L2s / rollups.** L1 is secure but slow and costly. Rollups (Optimism,
  Arbitrum, Base, zkSync) execute off-chain and settle to L1, giving much lower
  fees. Crucially: *same Solidity, same Foundry/viem tooling* — their skills
  transfer directly. Most new apps launch on an L2.
- **Oracles.** The EVM is deterministic and isolated (Lesson 2), so it can't see
  prices, randomness, or off-chain events. Oracles (e.g. Chainlink) bridge that.
  Stress: oracle data is untrusted input and price manipulation is a real attack
  class (Lesson 7).
- **Upgradeability.** Immutability is a feature, but proxies let you swap logic.
  Powerful and dangerous — storage-layout rules and admin-key risk. Prefer
  immutable when possible; if upgrading, use audited proxy patterns
  (OpenZeppelin), never home-grown. This adapts the online course's "upgradeable
  contract" module to a high-level treatment.
- **MEV.** The public mempool shows pending transactions, and whoever orders
  the block profits from the order. Front-running (Lesson 7) and sandwich
  attacks. Defences: tight slippage, private relays (Flashbots), commit-reveal.
- **Zero-knowledge proofs.** Prove a statement without revealing why:
  completeness, soundness, zero knowledge. SNARKs/STARKs are cheap to verify
  on-chain. Workflow: write a circuit (Circom, Noir, Cairo), generate a verifier
  contract, call `verify(proof, publicInputs)`. Use cases: privacy (Zcash,
  Tornado Cash), ZK rollups (zkSync, Starknet), identity.
- **Account abstraction (ERC-4337).** Wallet as a smart contract (`validateUserOp`)
  with no protocol change. UserOperations go to an alt-mempool, bundlers submit
  them to the EntryPoint, paymasters sponsor gas. Use cases: social recovery,
  passkeys, gasless onboarding, session keys, batching. Trade-offs: more gas,
  more code to audit, new infrastructure to trust.
- **MPC wallets.** The key is never in one place. Threshold signing (e.g. 2-of-3)
  yields a normal ECDSA signature, so it is invisible on-chain. Distinguish from
  Shamir backup, which recombines the key to sign. Trade-offs: heavy protocol and
  library bugs can leak the key.
- **Formal verification.** Prove a contract meets a specification for all inputs
  and states, not just tested ones. Tools: Certora Prover, Halmos, `solc`
  SMTChecker, hevm. The proof is only as good as the spec, and verified does not
  mean bug-free.
- **Ethics / responsibility.** Adapt the online course's ethics module: you can
  now deploy code that moves other people's money, permanently. Test, audit, be
  honest about risk, and design for the people who'd be hurt if it fails.
- **Roadmap.** Deeper Solidity and gas work; security tooling (`slither`,
  Damn Vulnerable DeFi, Ethernaut, audits); more standards (ERC-4626, ERC-1155,
  account abstraction / ERC-4337); scaling to an L2; and reading real, audited
  code (OpenZeppelin, Uniswap, Aave).

## The stack (also in slides)

```mermaid
flowchart LR
  UI[viem SPA] --> W[Wallet]
  UI --> RPC[RPC node]
  W --> C[Your contract]
  RPC --> C
  C --> EVM[EVM]
  EVM --> L1[(Ethereum L1)]
  L1 <-. cheaper execution .-> L2[(Rollups / L2)]
  OR[Oracles] -. real-world data .-> C
```

## Hands-on

Attendees finalize their capstone and, if time allows, present a 60–90 second
demo: connect wallet, trigger the on-chain action, show the UI update.

## Wrap-up

Everyone leaves with a working end-to-end dApp and a map of where to go next. The
strongest attendees leave with literacy across the whole stack.

## Success check

Each attendee (or team) demonstrates a working end-to-end dApp; the closing
recap maps every lesson onto the full stack.
