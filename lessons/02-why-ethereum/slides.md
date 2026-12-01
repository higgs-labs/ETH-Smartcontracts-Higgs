---
theme: default
title: "Lesson 2 — What is Ethereum, and the mental model"
info: |
  In-person Ethereum & Solidity course.
  Lesson 2: the conceptual foundation + your first wallet.
class: text-center
transition: slide-left
mdc: true
---

# What is Ethereum?

### And the mental model you already half-know

Lesson 2 · Ethereum & Solidity for developers

<!--
- Welcome back. Last lesson: hashes, signatures, Merkle trees, P2P, consensus.
- Today we glue them together. Ethereum is where they all meet.
- Hands-on at the end: everyone leaves with a wallet.
-->

---

# Recap

You already know most of these terms

A blockchain is a **replicated state machine**, a giant graph linked by hashes.

<v-clicks>

- **State** — balances and contract storage
- **Transition** — a signed transaction
- **Replication** — every node re-executes and must agree
- **Consensus** — strangers agree, no central authority

</v-clicks>

<!--
- Quick show of hands: who has used a state machine before? Everyone. Redux, a reducer, a DB transaction.
- [click] State. Think of it as one big key-value store.
- [click] Transition. Only a signed transaction moves it.
- [click] Replication. Not one server. Thousands of nodes redo the same work.
- [click] Consensus. That is lesson 1's last section. Strangers, no boss.
-->

---

# Accounts

<v-clicks>

- **EOA** — externally owned account. Controlled by a private key. *That's you.*
- **Contract account** — controlled by its code. A program living on-chain.
- Both have an address and a balance.

</v-clicks>

<div v-click class="mt-6 text-red-500">

Deploying a contract gives you **no implicit right** to its balance.

</div>

<!--
- Two kinds of account, one address space.
- [click] EOA: key pair. Lose the key, lose the account.
- [click] Contract: no key. Only its code decides what happens.
- [click] Both hold ETH.
- [click] Common misconception: the deployer is not the owner. Unless the code says so. Ask the room: who owns a contract with no owner logic?
-->

---

# A transaction is a state-transition request

```mermaid
%%{config: {"layout": "elk"}}%%
flowchart LR
  U[User / EOA] -- signs --> STX[Signed tx]
  STX -- sends into --> M[(Mempool)]
  M -- broadcast to --> V[Validators]
  V -- selected one executes --> VM[EVM]
  VM -- saves outcome in --> S[(World state)]
  S -- included in --> B[Block]
  B -- broadcast to --> C[(Chain, replicated)]
```

<v-clicks depth="2">

- Signed by your key → executed by everyone → agreed result becomes the new state.
- Mempool: waiting room for signed transactions not yet in a block.
  - It is public. Everyone sees your tx before it lands in a block.
  - Unless you use a dark pool. Private mempool, trust trade-off. Park it for now.

</v-clicks>

<!--
- Walk the diagram left to right. Every box was in lesson 1.
- Who sees my transaction before it is final? Everyone. Remember this for lesson 7.
-->

---

# The EVM

A state transition machine

<v-clicks>

- **Deterministic** — same input, same result on every node.
- No randomness, no wall-clock, no network calls inside a contract.
- Every operation has a **price** (gas), paid in fractions of ETH.

</v-clicks>

<div v-click class="mt-4">

Gas stops infinite loops *and* prices a shared, scarce resource.

</div>

<!--
- [click] Deterministic. Thousands of nodes must land on the same state.
- [click] So what can't you do? Shout the answer. Random numbers, time, HTTP calls.
- [click] Every opcode is metered.
- [click] Two jobs for gas: halting problem, and pricing.
- Not now: the Ethereum Virtual Machine is a stack machine. Lesson 12.
-->

---

# EVM internals

A peek, for later (→ Lesson 12)

<v-clicks>

- **Code** — loaded, then executed opcode by opcode.
- **Stack** — slots of 32 bytes.
- **Memory** — accessed by byte offset. Slots of 1 byte.
- **Storage** — accessed by key. Slots of 32 bytes. Persistent.

</v-clicks>

<!--
- Do not dwell. Just plant the words.
- [click] Code is immutable once deployed.
- [click] Stack: 32-byte words. Why 32? 256 bits, fits keccak256 and big numbers.
- [click] Memory: scratch space, wiped after the call.
- [click] Storage: the expensive one. We will obsess in Lesson 6.
-->

---

# A shared computer

<v-clicks>

- **One machine, many operators** — same EVM, same transactions, same state. EVMs have versions.
- **Shared state is the hard disk** — global, persistent, readable by anyone.
- **Anyone can submit a job** — a signed tx is a program invocation. You pay gas.
- **No owner, no off switch** — nobody pauses it, censors you, or edits your data.

</v-clicks>

<div v-click class="mt-6">

Catch: everyone re-runs *your* code. Compute is scarce and metered. And everyone can find your bug 🐛

</div>

<!--
- Think of it as a computer with thousands of operators and one logical state.
- [click] Versions: Shanghai, Cancun, Pectra. Opcodes get added. Compiler targets one.
- [click] Your data outlives your session. And it is public.
- [click] No login, no server to provision.
- [click] Agreement replaces administration.
- [click] That is why gas exists.
-->

---

# Gas

A preview

<v-clicks>

- Reading state: cheap.
- Writing state: expensive.
- We will obsess over storage writes later (→ Lesson 6).

</v-clicks>

<div v-click class="mt-8 opacity-70">

Rule of thumb: *compute off-chain, store the minimum on-chain.*

</div>

<!--
- Ask: which do you think costs more, an addition or a storage write? Shout the answer.
- A storage write is orders of magnitude pricier than an addition. Numbers in lesson 6.
- Why? Every node stores it forever.
-->

---

# Immutability & finality

<v-clicks>

- Deployed code doesn't change.
- Past transactions don't change.

</v-clicks>

<div v-click class="mt-6">

**Superpower** and **danger**. An unfixable bug is still unfixable. Because on-chain bugs are forever 💍 (→ Lesson 7)

</div>

<!--
- Superpower: users can trust the code will not change under them.
- Danger: you cannot patch.
- Pros / cons? Ask the room. Upgradeable proxies come later, with their own trade-offs.
-->

---

# Where Ethereum fits

| | Bitcoin | Ethereum | Normal backend |
| - | ------- | -------- | -------------- |
| Programmable state | limited | **yes** | yes |
| Trust-minimised | yes | yes | ~~yes~~ no |
| Cost | — | high | low |
| Public by default | yes | yes | no |

<div v-click class="mt-4">

Need trust-minimisation? Ethereum. Otherwise, a database will do.

</div>

<!--
- Genius idea, or bad idea? Put a blockchain under every app.
- Bad idea, mostly. You pay for replication and public visibility.
- Bitcoin: Script is deliberately limited. Ethereum: Turing-complete, metered by gas.
- Cost for Bitcoin: left out, not comparable on this axis.
-->

---
layout: section
---

# 1. Back to some details

Ethereum transactions

---

# What a transaction carries

The sender signs over [these fields](https://etherscan.io/tx/0x3eed2ba3a1783a437f77731d0657e31505d5447b0abdb268d28a9b4b70dfdea2). Tamper with one, the signature breaks.

| Field | What it says |
| ----- | ------------ |
| `to` | recipient address, or empty to **deploy** |
| `value` | ETH to transfer, in wei |
| `data` | calldata. Which function, which arguments |
| gas fields | `gasLimit` and the price per unit the sender accepts |
| `nonce` | sender's sequence number. Stops replay |
| `v, r, s` | the ECDSA signature |

<div class="mt-4 opacity-70">

Fields are **RLP-encoded**, `keccak256`-hashed, and *that* hash is signed. Tx hash on Etherscan = `keccak256(RLP(tx))`.

</div>

<!--
- Show a real transaction on Etherscan. Quick tour of the fields.
- `to` empty: contract creation. Data is then the init code.
- `value` in wei. 1 ETH = 10^18 wei.
- `data`: first 4 bytes pick the function. Lesson 5.
- Ties back to lesson 1: hash, then sign. Same recipe.
- RLP: just a serialisation format. No need to learn it.
-->

---

# Nonce

Ordering and replay protection

Every EOA has a counter (`txCount`). It goes `+= 1` per transaction sent.

<v-clicks>

- **Strict order** — nonce 0, then 1, then 2.
- **No replay** — once nonce 5 is mined, another "nonce 5" is rejected.
- **No Gap** — send nonce 7 before 6? 7 sits **stuck** until 6 arrives. 🪜
- **Batching** — clients read the nonce from state. Batches need an explicit counter.

</v-clicks>

<div v-click class="mt-4">

A single order of events *per account*, no central clock.

</div>

<!--
- Beginners think there can be only one transaction per block. Wrong, one per nonce, many per block.
- [click] Think of it as a sequence number in a TCP stream.
- [click] Replay: same signed bytes sent twice. Rejected.
- [click] Stuck txs: classic MetaMask support question. Fix: send the missing nonce, or replace it.
- [click] If you fire ten txs from a script, fetch the nonce once and increment yourself.
-->

---

# Gas

Paying for the work

A transaction consumes resources on all nodes. Who pays?

<v-clicks>

- **Gas amount** — fixed by the work done. Same opcodes, same gas. Not subjective.
- **Max gas price** — what the sender offers per unit. Pure finance. Set by the market.
- **Cost** = gas × price, capped by the sender's `gasLimit`.

</v-clicks>

<div v-click class="mt-4 text-red-500">

Out of gas? The tx **reverts**. Gas spent is **not refunded**. Why?

</div>

<!--
- [click] Gas amount: you cannot haggle with the EVM.
- [click] Price: congestion? → price ↗. Free space? → price ↘. Price mechanism: undefeated.
- Details, for later: part of the price is burned, part is a tip to incentivise the validator.
- [click] Cost: limit protects the sender from runaway loops.
- [click] Why no refund? DoS protection. Otherwise spam costs nothing: run work, fail, get paid back.
- Shout the answer before revealing.
-->

---

# Transaction vs message

<v-clicks>

- **Transaction** — from an **EOA**. The *only* thing that starts execution. Signed and gossiped.
- **Message** — one contract calling another *during* execution. Never signed. Never in the mempool.

</v-clicks>

```mermaid
flowchart LR
  EOA[EOA<br/>signs] -->|transaction| C1[Contract A]
  C1 -->|message| C2[Contract B]
  C2 -->|message| C3[Contract C]
```

<div v-click class="mt-4">

One signature, whole cascade. So `tx.origin` ≠ `msg.sender`.

</div>

<!--
- Also called an internal transaction. A misnomer, no signature, no mempool.
- This is an intra-EVM concern.
- [click] Transaction: human, key, signature.
- [click] Message: contract to contract.
- tx.origin: the EOA that signed. msg.sender: whoever called this step.
- Never use tx.origin for auth. Lesson 7.
-->

---

# Atomicity

All or nothing

```mermaid
flowchart LR
  S[Start] --> A[Transfer value]
  A --> B[Call contract A]
  B --> C[Contract A calls B]
  C -->|revert| R[Revert ALL state]
  C -->|success| OK[Commit ALL state]
```

<v-clicks>

- **Revert** — state rolls back to before the tx. Except gas.
- **Cascade** — inner call reverts? Outer changes are undone too.
- **One outcome** — fully applied, or not at all.

</v-clicks>

<!--
- A tx is one indivisible step. Consensus (lesson 1) then locks it into the chain.
- [click] Think of a database transaction. Same idea.
- [click] Holds across the whole message chain.
- [click] Only one outcome is ever recorded.
- Side note: a contract can catch an inner revert and carry on. Rarely, and only when you know what you are doing.
-->

---

# Life of a transaction

```mermaid
flowchart LR
  SIGN[EOA signs<br/>keccak256 of RLP tx] -->|gossip| POOL[(Mempool)]
  POOL --> PICK[Proposer picks it]
  PICK --> EXEC[EVM executes<br/>atomically]
  EXEC --> BLK[Included in block<br/>under Merkle root]
  BLK --> FIN[Confirmations<br/>then finality]
```

<v-clicks>

1. **Sign** — RLP-encoded fields, private key.
2. **Broadcast** — tx floods the P2P network into the mempool.
3. **Execute & include** — proposer runs it in the EVM, packs it in a block under the Merkle root.
4. **Confirm** — each block on top makes it harder to reverse, until final.

</v-clicks>

<!--
- Every primitive from lesson 1 shows up in this one journey.
- [click] Sign: hash and ECDSA.
- [click] Broadcast: P2P.
- [click] Execute: Merkle root of the state and the txs.
- [click] Confirm: consensus.
- A transaction is where they all meet.
-->

---
layout: center
---

# Hands-on: your first wallet

<v-clicks>

1. Install **MetaMask**. Fresh wallet!
2. Write the seed phrase **on paper**.
3. Add the **Sepolia** test network.
4. Get test ETH from a faucet.
5. Find yourself on [sepolia.etherscan.io](https://sepolia.etherscan.io).

</v-clicks>

<div v-click class="mt-6 text-red-500">

Never share the seed phrase. **Not even with me.**

</div>

<!--
- Fresh wallet. Not your real one.
- Seed phrase on paper. Not a screenshot, not a notes app.
- Sepolia: test network, ETH is free and worthless.
- Faucet: if one is dry, try another. Walk the room.
- Etherscan: paste your address. Show balance and the faucet tx.
-->

---
layout: center
---

# Hands-on: send

1. Send test ETH to a neighbour.
2. Find the transaction on the explorer.

**What did you actually pay for?**

<!--
- Hint: look at gas used, gas price, and the fee line.
- Next lesson: we write and deploy our first contract.
-->
