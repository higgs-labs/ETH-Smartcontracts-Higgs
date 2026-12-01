# Lesson 2 — Why Ethereum, and the mental model

**Duration:** ~60 min
**Mode:** theory-forward + one hands-on moment
**Practice:** everyone leaves with a funded testnet wallet.

## Objective

Give developers the conceptual foundation *before* any tooling. By the end they can explain what a blockchain is in terms they already know (a replicated state machine with economic finality), and they each hold a wallet with test ETH.

## Learning outcomes

Attendees can:

- Describe accounts vs contracts, transactions, blocks, and gas.
- Explain the EVM as a shared "world computer" and why computation costs money.
- Situate Ethereum relative to Bitcoin and traditional backends.
- Safely operate a browser wallet and read a block explorer.

## Concept-before-tool

The only tool today is **MetaMask**, introduced at the end once the concepts (accounts, transactions, gas) are in place.

## Timing

| Time    | Segment | Notes |
| ------- | ------- | ----- |
| 0:00–0:05 | Framing | "You already know state machines and databases. A blockchain is a *replicated* one that strangers agree on without a central authority." |
| 0:05–0:20 | Core concepts | Accounts (EOA vs contract), transactions, blocks, state. Draw the state-transition diagram. |
| 0:20–0:35 | Gas & the EVM | Why every operation has a price; the EVM as a deterministic shared computer; miners/validators. |
| 0:35–0:45 | Where Ethereum fits | vs Bitcoin (programmable state), vs a normal backend (trust, immutability, cost, openness). Honest trade-offs. |
| 0:45–0:58 | Hands-on: wallet | Install MetaMask, save seed phrase safely, add Sepolia, hit a faucet. |
| 0:58–1:00 | Recap + take-home | |

## Talking points

- **Replicated state machine.** State = balances + contract storage. A transaction is a signed state-transition request. Every node re-executes it and must agree on the result — that agreement is consensus.
- **Determinism.** The EVM must produce the same result on every node, so there is no random, no wall-clock, no network I/O inside a contract.
- **Gas.** Computation and storage are metered and paid for in ETH. This both prevents infinite loops and prices scarce shared resources. Foreshadow: "this is why we obsess over storage writes later."
- **Immutability & finality.** Deployed code and past transactions don't change. This is the source of both the power and the danger (→ Lesson 7).
- **Honest trade-offs.** Slow, expensive, public by default. Worth it only when you need trust-minimization, censorship-resistance, or shared open state.

## Diagram (also in slides)

```mermaid
flowchart LR
  U[User / EOA] -- signs tx --> TX[Transaction]
  TX --> M[Mempool]
  M --> V[Validator]
  V -- executes on EVM --> S[(World State)]
  S --> B[Block]
  B --> C[(Chain, replicated across nodes)]
```

## Hands-on

1. Install MetaMask, create a **fresh** wallet, write the seed phrase on paper.
2. Add the Sepolia test network.
3. Request test ETH from a Sepolia faucet (share a currently-working faucet URL on the day — faucets rotate).
4. Find your own address on [Sepolia Etherscan](https://sepolia.etherscan.io/).

## Take-home

Send a small amount of test ETH to a neighbor, then find that transaction on the block explorer. Note the gas used and the block number. Come back able to answer: *what did you actually pay for?*

## Common pitfalls

- Reusing a real wallet — insist on a fresh one.
- Faucet rate limits — have a backup faucet and a pre-funded instructor wallet to top people up.
- Confusing the account address with a transaction hash on the explorer.

## Success check

Every attendee can point to their own funded address on the explorer.
