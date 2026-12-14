# Lesson 12 — EVM assembly & opcodes (bonus)

**Duration:** ~60 min · **Mode:** demo + live disassembly
**Practice:** disassemble a tiny contract and read its opcodes.
**Status:** **Bonus.** Optional, for the curious. Nothing later depends on it.

## Objective

Open the black box under Solidity. Show what the compiler actually produces:
a flat stream of **bytecode**, executed by a **stack machine** with a handful of
memory/storage/control opcodes. The goal is *literacy*, not fluency — attendees
should be able to read a short disassembly, recognize the common opcodes, and
understand where gas comes from. This demystifies "the EVM" that has been a box
in every diagram since Lesson 2.

## Learning outcomes

Attendees can:

- Describe the EVM as a **stack machine** and name its data locations (stack,
  memory, storage, calldata).
- Read a short disassembly and identify common opcodes (`PUSH`, `DUP`, `SWAP`,
  `ADD`, `MSTORE`, `SLOAD`, `SSTORE`, `JUMP`/`JUMPI`, `CALL`, `RETURN`, `REVERT`).
- Explain why storage (`SSTORE`/`SLOAD`) dominates gas cost, and connect that
  back to the gas intuition from earlier lessons.
- Read a small `assembly { }` (Yul) block in Solidity and say when inline
  assembly is (and isn't) worth it.

## Concept-before-tool

The "tool" is the EVM itself, viewed through a disassembler. Introduce each idea
by the question it answers:

- *"What does the compiler actually output?"* → **bytecode / opcodes**
- *"How does a machine with no registers compute?"* → **the stack**
- *"Where do variables live?"* → **memory vs storage vs calldata**
- *"Why is writing state so expensive?"* → **`SSTORE` gas semantics**
- *"Can I drop below Solidity?"* → **inline assembly (Yul)**

## Prerequisites

Comfortable with Solidity through Lesson 5, and the gas mental model from
Lessons 1–4. Foundry installed (we use `forge inspect` / `cast`). No new
install beyond the existing toolchain.

## Timing

| Time    | Segment | Notes |
| ------- | ------- | ----- |
| 0:00–0:05 | Why look under the hood | Every diagram had an "EVM" box; today we open it. |
| 0:05–0:15 | The stack machine | 1024-deep stack, word size, data locations. |
| 0:15–0:27 | The opcode families | Arithmetic, stack, memory, storage, control, calls. |
| 0:27–0:38 | Disassemble a tiny contract | `forge inspect` bytecode → read `PUSH/MSTORE/RETURN`. |
| 0:38–0:47 | Where gas comes from | `SSTORE` cold/warm, why storage dominates. |
| 0:47–0:55 | Inline assembly (Yul) | A small `assembly { }` block; when to use it. |
| 0:55–1:00 | Recap + take-home | Literacy, not fluency. |

## Talking points

- **The EVM is a stack machine.** No registers. Operands are pushed onto a
  stack (max depth 1024) and opcodes pop their inputs and push their outputs.
  The native word is **256-bit** (32 bytes) — chosen to fit a Keccak-256 hash
  and an address comfortably.
- **Four data locations, four cost profiles.**
  - **Stack** — free-ish, ephemeral, 1024 deep.
  - **Memory** — a linear byte array, cheap, wiped between calls; grows
    quadratically in cost.
  - **Storage** — the contract's persistent key→value map; **expensive**.
  - **Calldata** — read-only input to the call; cheapest to read.
- **Opcode families to recognize (not memorize):**
  - Arithmetic/logic: `ADD`, `MUL`, `SUB`, `DIV`, `LT`, `GT`, `EQ`, `AND`.
  - Stack plumbing: `PUSH1..PUSH32`, `DUP1..16`, `SWAP1..16`, `POP`.
  - Memory: `MLOAD`, `MSTORE`, `MSTORE8`.
  - Storage: `SLOAD`, `SSTORE`.
  - Control flow: `JUMP`, `JUMPI`, `JUMPDEST`, `PC`, `STOP`.
  - Environment: `CALLER` (`msg.sender`), `CALLVALUE` (`msg.value`),
    `CALLDATALOAD`, `SLOAD`.
  - Calls & termination: `CALL`, `STATICCALL`, `DELEGATECALL`, `RETURN`,
    `REVERT`.
- **Everything is a jump table.** A Solidity contract starts with a **function
  dispatcher**: it reads the first 4 bytes of calldata (the selector), compares
  against each function's selector, and `JUMPI`s to the matching code. Seeing
  this once explains "selectors" from the ABI concretely.
- **Gas lives in storage.** `SSTORE` is the headline cost: writing a slot from
  zero to non-zero is ~20,000 gas; a "warm" rewrite is far less. `SLOAD` has a
  cold/warm split too (EIP-2929). This is *why* the earlier advice — "minimize
  storage writes, cache in memory" — is true, now visible in the opcodes.
- **Inline assembly is Yul.** Solidity's `assembly { }` blocks are written in
  **Yul**, a small intermediate language with direct opcode access
  (`sload`, `mstore`, `calldataload`, …). It bypasses Solidity's safety checks
  (bounds, overflow, type system), so it's powerful and **dangerous**. Use it
  only for measured gas wins or things Solidity can't express — and comment
  heavily.
- **Framing:** the point is *literacy*. They will not write production assembly
  after one hour, and shouldn't. But they'll never again see "the EVM" as pure
  magic, and they'll read audit findings and gas reports with more confidence.

## The demo contract

A deliberately tiny contract so the disassembly is short and readable:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Tiny {
    uint256 public value; // one storage slot (slot 0)

    function set(uint256 v) external {
        value = v; // becomes SSTORE
    }

    function add(uint256 a, uint256 b) external pure returns (uint256) {
        return a + b; // ADD, MSTORE, RETURN — no storage
    }
}
```

Inspect its bytecode and opcodes with the existing Foundry toolchain:

```bash
# runtime bytecode
forge inspect Tiny bytecode

# human-readable opcodes (pipe through a disassembler, or use Remix's
# "Compilation Details → Assembly" view for a labelled listing)
cast disassemble $(forge inspect Tiny deployedBytecode)
```

Walk the class through the two functions:

- `add` — a pure stack computation: `CALLDATALOAD` the two args, `ADD`,
  `MSTORE` the result into memory, `RETURN`. **No storage touched.**
- `set` — `CALLDATALOAD` the arg, then `SSTORE` to slot 0. **One expensive
  write** — point at the gas.

## A minimal inline-assembly example

Show, don't dwell — this reads `msg.sender` via Yul purely to see opcodes
surface in Solidity:

```solidity
function rawCaller() external view returns (address who) {
    assembly {
        who := caller() // the CALLER opcode, directly
    }
}
```

Contrast with plain `msg.sender` (identical result) to make the point: assembly
is the same machine, one layer down — reach for it deliberately, not by default.

## Execution model (also in slides)

```mermaid
flowchart TD
  CD[calldata: selector + args] --> D{dispatcher}
  D -->|selector match| F[function body]
  F --> ST[stack ops: PUSH/DUP/ADD]
  F --> MEM[memory: MLOAD/MSTORE]
  F --> STO[storage: SLOAD/SSTORE]
  F --> OUT{RETURN / REVERT}
```

## Hands-on

Attendees compile the `Tiny` contract in Remix (or `forge`), open the
disassembly, and find: the four-byte selector compare in the dispatcher, one
`SSTORE` in `set`, and the absence of any `SSTORE` in `add`. Optional stretch:
add a second storage variable and watch a second slot appear.

## Take-home

Take your `Escrow` from Lesson 5, run `forge inspect Escrow deployedBytecode`,
and find one `SSTORE` corresponding to a state write (e.g. updating `pledges`).
Write one sentence connecting that opcode to the gas cost you'd pay for a pledge.

## Common pitfalls

- Trying to *memorize* opcodes. The goal is recognition and intuition.
- Believing inline assembly is "faster, so use it everywhere." It disables
  safety checks; the risk usually outweighs the gas saved.
- Confusing memory and storage. Memory is per-call scratch space; storage
  persists and costs 100–1000× more to write.

## Success check

Attendees can point at a short disassembly and correctly say "that's a storage
write," "that's the dispatcher," or "that's just stack arithmetic" — and explain
why the storage write is the expensive one.
