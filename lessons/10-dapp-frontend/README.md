# Lesson 10 — Minimal dApp front-end

**Duration:** ~60 min · **Mode:** live-along, TypeScript
**Practice:** wire a Vite + viem SPA to the Sepolia contract and pledge from the UI.

## Objective

Deliver the headline outcome: **everyone ships a dApp.** Build a minimal
single-page app (Vite + TypeScript + [viem](https://viem.sh/)) that connects a
wallet, reads the campaign contract's state, sends a pledge transaction, and
reacts to events live. Deliberately minimal — no framework, no wallet-connect
library — so it fits one hour and a large room.

## Learning outcomes

Attendees can:

- Explain the roles of an RPC provider, the ABI, and a wallet in a dApp.
- Read contract state with a viem public client (free `view` calls).
- Send a transaction with a viem wallet client and wait for its receipt.
- Subscribe to contract events and update the UI.

## Concept-before-tool

The new tools are **viem** and **Vite**. Lean on the audience's TypeScript
fluency. Frame the concepts first:

- **RPC provider** — how your app reads the chain (a node's HTTP endpoint).
- **ABI** — the contract's typed interface; the same JSON `forge build` emitted.
- **Wallet** — holds keys and signs; the app never sees the private key.
- **Read vs write** — a `view` call is free; a state change is a signed
  transaction. (The same split from Lesson 3, now in TypeScript.)

Then introduce viem's two clients (public = read, wallet = sign/write).

## Timing

| Time    | Segment | Notes |
| ------- | ------- | ----- |
| 0:00–0:06 | What is a dApp? | Front-end + wallet + contract. The 4-step goal. |
| 0:06–0:14 | The two clients | public (read) vs wallet (sign/write); the mental model diagram. |
| 0:14–0:22 | The ABI | Where it comes from (`out/`), `as const` for types. |
| 0:22–0:32 | Read state | `readContract` for `goal` and `totalPledged`; `formatEther`. |
| 0:32–0:42 | Connect + write | `requestAddresses`, `writeContract`, `waitForTransactionReceipt`. |
| 0:42–0:50 | Events live | `watchContractEvent` on `Pledged`; ties back to `indexed`. |
| 0:50–0:57 | Run it | `npm run dev`, pledge from the browser, watch the total move. |
| 0:57–1:00 | Recap + take-home | |

## Talking points

- **The app never holds keys.** It asks the wallet to sign. `writeContract`
  triggers the MetaMask prompt; the user approves. This is the trust boundary.
- **Two clients, one split.** `publicClient.readContract` for `view` (free),
  `walletClient.writeContract` for state changes (a transaction). Same read/write
  distinction they've seen since Remix.
- **The ABI is the contract's type.** `as const` lets viem infer exact function
  names, argument types, and return types — real end-to-end type safety from
  Solidity to the UI. Point out this is the artifact `forge build` produced.
- **Units.** `parseEther("0.01")` → wei for sending; `formatEther(x)` → a
  human string for display. The decimals trap from Lesson 8, again.
- **Events close the loop.** `watchContractEvent` on `Pledged` is exactly why we
  marked `backer` as `indexed` in Lesson 5 — the app can filter and react.
- **Confirmation UX.** `waitForTransactionReceipt` is the "pending → confirmed"
  moment; surface it so users aren't left guessing.

## The code

A ready-to-run Vite app in [`code/`](./code/):

- [`index.html`](./code/index.html) — the minimal UI.
- [`src/clients.ts`](./code/src/clients.ts) — public + wallet clients.
- [`src/escrowAbi.ts`](./code/src/escrowAbi.ts) — the ABI + the deployed address
  (paste yours from Lesson 9).
- [`src/main.ts`](./code/src/main.ts) — read, connect, write, and watch events.

```bash
cd code
npm install
npm run dev
```

Then paste your verified Sepolia address into `escrowAbi.ts`.

## Mental model (also in slides)

```mermaid
flowchart LR
  UI[Your SPA] -->|read: view calls| PUB[Public client → RPC]
  UI -->|write: sign + send| WAL[Wallet client → MetaMask]
  WAL --> CH[(Escrow on Sepolia)]
  PUB --> CH
  CH -->|Pledged events| UI
```

## Hands-on

Run the app, connect MetaMask (Sepolia), pledge a small amount, approve in the
wallet, and watch `totalPledged` update after confirmation — and via the live
event handler.

## Take-home

Show "your pledge" using the `pledges(address)` getter for the connected
account. Stretch: render a live feed of recent `Pledged` events.

## Common pitfalls

- Wrong network in MetaMask (must be Sepolia to match the contract).
- Forgetting to paste the real deployed address into `escrowAbi.ts`.
- Sending a human number instead of wei — use `parseEther`.
- A flaky public RPC — suggest attendees use their own RPC URL for reliability.

## Success check

A browser app where an attendee connects their wallet and changes on-chain state
through the UI. **Everyone has now shipped a dApp end-to-end.**
