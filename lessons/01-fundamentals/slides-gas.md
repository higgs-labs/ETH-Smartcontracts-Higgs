---
layout: section
---

# 9. Transaction fees

Free as speech, not as beer

---

# Running computers has a cost

Disk, memory, network

<v-clicks depth="3">

- Constraints:
  - Hundreds of computers running identical operations.
  - To increase participation, *regular* computers should be able to run.
- Enforce limit on per-minute capacity, loosely called **blockspace**.
  - Bitcoin: block size
  - Ethereum: [gas limit](https://ycharts.com/indicators/ethereum_average_gas_limit)
- What is constrained can be priced. Auctioned even: ⚖️
  - How much does a user want their tx to be in the next block, really?
  - How much does a validator want to collect the fee on a given tx?
- Price mechanism:
  - Bitcoin let's a tx add a crumb that the miner can collect.
  - Ethereum: user specifies max work & max price per unit of work.

</v-clicks>

<!--
- [click:2]
- [click] With these contraints, there are outcomes.
- [click:3]
- [click] Price mechanism: undefeated.
- Auction blockspace price. Very subjective.
- [click] Blockspace demand-side.
- [click] Blockspace supply-side.
- [click] Many ways to implement a price mechanism.
-->

---

# Gas

Ethereum's pricing mechanism

<v-clicks depth="2">

- Ethereum separates:
  - Computation effort: `gas` / `totalGas` ⛽️
  - Price per unit of effort: `gasPrice` / wei (or ETH) per gas 🏷️
- Computation [effort](https://ethereum.org/developers/docs/evm/opcodes/):
  - `ADD`: `3`, `MUL`: `5`, `PUSH`: `2` or `3`
  - `MSTORE`: `(new_mem_size_words ^ 2 // 512) + (3 * new_mem_size_words) - Cmem(old_state)`
  - `KECCAK256`: `30 + 6 * data_size_words + mem_expansion_cost`
  - `SSTORE`: more than `2_300`, up to `20_000`. But also has gas refund. 🙃
- Total cost: `gasPrice 🏷️ * totalGas ⛽️ = totalTxPrice 💰`.

</v-clicks>

<!--
- If it reminds you of US word for gasoline, that's on purpose
- [click:3]
- [click] Solidity hides these codes, but you need to know them.
- [click:4] Avoid optimising too early.
- [click] Units match.
-->

---

# Gas reflections

Keep these in mind

<v-clicks depth="2">

- You pay for what you use.
- Tx signer decides max gas ready to consume.
- Tx signer decides max gas price to use.
- By design: stops runaway loops when tx max gas is fully expended.
  - 1 attack vector: closed
- A single price for a combo of disk, cpu, memory → as much an art as a science. 👨‍🍳

</v-clicks>

---

# Gas **price** reflections

Keep these in mind

<v-clicks depth="3">

- Tx signer decides max gas price to pay.
- Protocol defines price **floor**.
  - Floor cost is burned: total ETH supply ↘️
  - → Macro incentive to slow usage when prolonged congestion.
- Market decides [price](https://etherscan.io/gastracker#heatmap_gasprice).
  - Observed price: gas prices that make it onto blockspace.
  - Congestion? → price ↗️. Free blockspace? → price ↘️.
- Gas priority fee is collected by validator: incentive to get ahead of others.
- Gas price attack vector:
  - On some tx, you may lose if another tx executes before yours. Think automated exchange.
    - Your tx on mempool: attacker sends interstitial tx with higher priority fee. Frontrunning.

</v-clicks>