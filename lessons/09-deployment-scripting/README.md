# Lesson 9 — Deployment and scripting

**Duration:** ~60 min · **Mode:** live-along, local Foundry → Sepolia
**Practice:** deploy + verify the running contract on Sepolia; interact via `cast`.

## Objective

Go from a local chain to a public one, the right way. Cover repeatable
deployment scripts (`forge script`), safe key management, constructor args,
source verification on the explorer, and interacting with a live contract via
`cast`. This produces the deployed address the Lesson 10 front-end will target.

## Learning outcomes

Attendees can:

- Write a `forge script` deploy that reads config from the environment.
- Manage keys safely (encrypted keystore, `.env` in `.gitignore`, test wallet).
- Deploy to Sepolia with `--broadcast` and verify source with `--verify`.
- Read and write a live contract with `cast`.

## Concept-before-tool

The new tool is `forge script` (plus `cast wallet` for keystores). Frame it
first: *"A deployment is just a transaction that carries bytecode. A deploy
script is Solidity that sends those transactions — repeatable, reviewable, and
able to wire multiple contracts together. `vm.startBroadcast()` marks the calls
that become real transactions."* Then show the script.

## Timing

| Time    | Segment | Notes |
| ------- | ------- | ----- |
| 0:00–0:06 | Local vs public | anvil vs Sepolia: speed, cost, permanence, audience. |
| 0:06–0:14 | Why scripts | Over one-off `forge create`; env-driven, reviewable. |
| 0:14–0:24 | The deploy script | `run()`, `vm.envOr`, `startBroadcast`/`stopBroadcast`. |
| 0:24–0:34 | Key safety | Keystore via `cast wallet import`; `.env`/`.gitignore`; test wallet. |
| 0:34–0:46 | Deploy + verify | Dry-run on anvil, then `--broadcast --verify` to Sepolia. |
| 0:46–0:55 | Interact live | `cast call` / `cast send` against the Sepolia address. |
| 0:55–1:00 | Recap + take-home | |

## Talking points

- **A deploy is a transaction.** Same model as Lesson 3's Remix deploy, now
  scripted. `forge create` is fine for a toy; scripts are how real projects ship.
- **`vm.startBroadcast()` / `stopBroadcast()`.** Only calls between them are
  broadcast (when `--broadcast` is passed). Outside, the script just simulates.
- **Constructor args from env.** `ESCROW_GOAL` and `ESCROW_DAYS` (deadline = now + days) keep
  config out of code. A `_config` helper looks up `ESCROW_GOAL_<chainid>` first (anvil 31337, Sepolia 11155111),
  then `ESCROW_GOAL`, then the default, so the same script works on every network.
- **Key safety (dwell here).** Never commit keys; never hard-code them. Prefer
  an **encrypted keystore** (`cast wallet import deployer --interactive`) and
  deploy with `--account deployer`, so no plaintext key touches disk or shell
  history. `.env` goes in `.gitignore`. Use a **test-only** wallet for the course.
  This reinforces the security mindset from Lesson 7.
- **Verification.** `--verify` uploads source to the explorer so users see
  readable code and an interactable "Read/Write Contract" UI, not raw bytecode.
- **Testnet vs mainnet.** Same tooling; mainnet costs real money and mistakes are
  permanent. Gas, nonce, and confirmation times are real considerations now.

## The code

Foundry project in [`code/`](./code/):

- [`script/DeployEscrow.s.sol`](./code/script/DeployEscrow.s.sol) — the deploy script.
- [`.env.example`](./code/.env.example) — the config template (copy to `.env`,
  never commit the real one).

Assumes the Lesson 8 project (`Escrow.sol` + `CampaignToken.sol`, ERC-20 pledges) in `src/`: copy the script into `lessons/08-token-standards/code/script/`.

## The flow (also in slides)

```mermaid
flowchart LR
  W[Write deploy script] --> D[Dry run on anvil]
  D --> B[--broadcast to Sepolia]
  B --> V[--verify on Etherscan]
  V --> C[cast: read & write the live contract]
```

## Commands

```bash
# dry run against a local chain
anvil
forge script script/DeployEscrow.s.sol --rpc-url http://127.0.0.1:8545

# create a keystore account once
cast wallet import deployer --interactive

# deploy + verify on Sepolia
forge script script/DeployEscrow.s.sol \
  --rpc-url $SEPOLIA_RPC_URL \
  --account deployer --broadcast \
  --verify --etherscan-api-key $ETHERSCAN_API_KEY

# interact with the live contract
cast call <ESCROW> "goal()(uint256)" --rpc-url $SEPOLIA_RPC_URL
cast send <TOKEN> "approve(address,uint256)" <ESCROW> 10ether --account deployer --rpc-url $SEPOLIA_RPC_URL
cast send <ESCROW> "pledge(uint256)" 10ether --account deployer --rpc-url $SEPOLIA_RPC_URL
```

## Hands-on / take-home

Deploy your `Escrow` (or `CampaignToken`) to Sepolia with the script, verify it,
and read its state via `cast`. **Bring the deployed, verified address to Lesson
10** — the front-end builds directly on it.

## Common pitfalls

- Committing `.env` or a private key (add to `.gitignore` first).
- Missing `--broadcast` (script simulates but deploys nothing).
- Verification failing due to a compiler-version/optimizer mismatch — match
  `foundry.toml` to what you deployed.
- Using a real-funds wallet instead of a throwaway.

## Success check

A **verified** contract on Sepolia's explorer with readable source, interacted
with from the CLI.
