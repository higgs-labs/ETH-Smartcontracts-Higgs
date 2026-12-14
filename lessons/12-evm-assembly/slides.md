---
theme: default
title: "Lesson 12 — EVM assembly & opcodes (bonus)"
info: |
  In-person Ethereum & Solidity course.
  Bonus Lesson 12: open the EVM black box — the stack machine, its opcodes,
  where gas comes from, and a taste of inline assembly (Yul).
class: text-center
transition: slide-left
mdc: true
---

# EVM assembly & opcodes

### Opening the black box — a bonus lesson

Lesson 12 (bonus) · Ethereum & Solidity for developers

---

## Why look under the hood?

Every diagram since Lesson 2 had a box labelled **EVM**.

Today we open it.

- Not to write production assembly.
- To gain **literacy**: read a disassembly, recognize the opcodes,
  and finally *see* where gas comes from.

---

## The EVM is a stack machine

- **No registers.** Operands live on a **stack** (max depth 1024).
- Opcodes **pop** their inputs and **push** their outputs.
- Native word: **256-bit** (32 bytes) — fits a hash or an address.

```text
PUSH1 0x03      stack: [3]
PUSH1 0x04      stack: [3, 4]
ADD             stack: [7]
```

---

## Four places data lives

| Location   | Lifetime        | Cost      |
| ---------- | --------------- | --------- |
| Stack      | this computation | ~free    |
| Memory     | one call        | cheap     |
| Calldata   | one call (read-only) | cheapest to read |
| **Storage**| **forever**     | **expensive** |

The whole game of gas optimization is: *stay out of storage.*

---

## Opcode families (recognize, don't memorize)

- **Arithmetic:** `ADD` `MUL` `SUB` `DIV` `LT` `GT` `EQ`
- **Stack:** `PUSH1..32` `DUP1..16` `SWAP1..16` `POP`
- **Memory:** `MLOAD` `MSTORE`
- **Storage:** `SLOAD` `SSTORE`
- **Control:** `JUMP` `JUMPI` `JUMPDEST` `STOP`
- **Env:** `CALLER` `CALLVALUE` `CALLDATALOAD`
- **Calls / end:** `CALL` `DELEGATECALL` `RETURN` `REVERT`

---

## Every call starts at the dispatcher

```mermaid
flowchart TD
  CD[calldata: 4-byte selector + args] --> D{dispatcher}
  D -->|selector match| F[function body]
  D -->|no match| R[REVERT]
  F --> OUT{RETURN / REVERT}
```

Reads the first **4 bytes** of calldata, compares against each function's
selector, `JUMPI`s to the match. That's what the ABI "selector" *is*.

---

## A tiny contract

```solidity
contract Tiny {
    uint256 public value;                 // storage slot 0

    function set(uint256 v) external {
        value = v;                        // → SSTORE
    }

    function add(uint256 a, uint256 b)
        external pure returns (uint256) {
        return a + b;                     // → ADD, MSTORE, RETURN
    }
}
```

```bash
forge inspect Tiny deployedBytecode
cast disassemble <bytecode>
```

---

## Two functions, two worlds

**`add`** — pure stack work:

```text
CALLDATALOAD  ; a
CALLDATALOAD  ; b
ADD
MSTORE        ; into memory
RETURN
```

**`set`** — touches storage:

```text
CALLDATALOAD  ; v
PUSH1 0x00    ; slot
SSTORE        ; 💸 the expensive one
```

---

## Where the gas goes

- `SSTORE` zero → non-zero: **~20,000 gas**
- `SSTORE` warm rewrite: much less
- `SLOAD` cold vs warm split (EIP-2929)
- Stack & memory ops: **single-digit** gas each

<div class="mt-4 text-amber-400">

This is *why* "minimize storage writes, cache in memory" is the rule —
now you can see it in the opcodes.

</div>

---

## Dropping below Solidity: Yul

`assembly { }` blocks are written in **Yul**, with direct opcode access:

```solidity
function rawCaller() external view returns (address who) {
    assembly {
        who := caller()   // the CALLER opcode, directly
    }
}
```

Same result as `msg.sender` — one layer down.

---

## When to reach for assembly

- ✅ A **measured** gas win in a hot path.
- ✅ Something Solidity genuinely can't express.
- ❌ "It feels faster." (It disables bounds, overflow, and type checks.)

Powerful and **dangerous**. Comment heavily. Reach for it deliberately.

---
layout: center
---

## Take-home

Run `forge inspect Escrow deployedBytecode` on your Lesson 5 contract.
Find one `SSTORE` behind a state write.

Write **one sentence** connecting that opcode to the gas a pledge costs.

Literacy, not fluency. The box is no longer magic. 🔍
