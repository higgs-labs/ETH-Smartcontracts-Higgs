---
theme: default
title: "Lesson 9 — Deployment and scripting"
info: |
  In-person Ethereum & Solidity course.
  Lesson 9: deploy the token Escrow with forge script, key safety, verification, and live cast interaction.
class: text-center
transition: slide-left
mdc: true
lineNumbers: true
---

# Deployment & scripting

### From your machine to a public chain

Lesson 9 · Ethereum & Solidity for developers

<!--
- Today we take the `Escrow` from Lesson 8 and put it on a public chain.
- Same project, same tests. New folder: `script/`.
- By the end, everybody has a verified address on Sepolia.
-->

---

# Where we left the Escrow

Lesson 8, ERC-20 version

<v-clicks>

- **Backers** pledge a stable token — `approve` then `pledge(amount)`
- **Constructor** takes three things — token, goal, deadline
- **Tests** pass on `forge test` — a chain that lives for one run
- Who else can use it? 🤔

</v-clicks>

<!--
- Quick recap: the Escrow now takes an `IERC20`, a goal in token units, and a deadline.
- Everything we ran so far lived inside Forge. Nobody else could see it.
- [click:4] Shout the answer. Nobody. That is today's problem.
- Public chain means the world can pledge. And the world can break it. Lesson 7 still applies.
-->

---

# Local vs public

anvil or Sepolia

<v-clicks>

- **Speed** — instant vs ~12s blocks
- **Cost** — free vs test ETH + gas
- **Persistence** — resets vs permanent
- **Audience** — you vs everyone

</v-clicks>

<div class="mt-6 text-red-500">Same commands, higher stakes. **Mistakes on a public chain are permanent.**</div>

<!--
- Same Foundry commands on both. Only the `--rpc-url` changes.
- anvil: we break it, we restart it.
- Sepolia: test ETH is free, but the history is not erasable.
- Mainnet is the same tooling with real money. We stay on Sepolia.
- Ask the room: who has already deployed with Remix in Lesson 3? Same idea, now scripted.
-->

---

# Staging vs prod

Where does a testnet fit?

<v-clicks>

- **Staging** — a dress rehearsal. Same code, same script, **testnet** 🎭
- **Prod** — mainnet. Real ETH, real users, no undo
- **Testnet** — a public chain with worthless coins. *Sepolia is ours.*
- **Flow** — anvil → Sepolia → mainnet
- Same script at each step. Only RPC URL, **keys** and env vars change ↗

</v-clicks>

<div class="mt-6 text-red-500">Testnet is not mainnet. **Never reuse a testnet key on mainnet.**</div>

<!--
- Software teams know this: dev, staging, prod. Blockchain has the same ladder.
- [click] Staging is where we find out the script works on a real network. Other people can see it, wallets and Etherscan work.
- [click] Prod is mainnet. Same tooling, real money, and the deploy cannot be undone.
- [click] A testnet is a public chain whose coins have no value. Sepolia is the one we use. Faucets hand out test ETH.
- [click] Local first, then testnet, then mainnet. Each step catches a different class of mistake.
- [click] The script does not change between steps. Only the config does. That is the point of scripting.
- Differences to mention: testnets already have tokens with open minting, so anyone can mint themselves some. No need to deploy our own mock. We pass its address to the script. On mainnet we point at the real token.
- Testnets get deprecated. Goerli is gone. Sepolia may be replaced one day, so check before the course.
- Ask the room: what bug would only show up on a testnet and not on anvil? Think RPC limits, block times, other users.
- Key hygiene: separate keys per environment. A leaked testnet key should cost nothing.
-->

---

# Why scripts?

Beyond `forge create`

<v-clicks>

- ~~One-off command~~ → **script**
- **Repeatable** — same result on anvil and Sepolia
- **Reviewable** — it's just Solidity, goes through a pull request
- **Wires** several contracts together
- `forge create` for a toy. Scripts to ship 🚢

</v-clicks>

<!--
- A deploy is a transaction that carries bytecode. Nothing magic.
- [click] A script is Solidity that sends those transactions.
- [click] Script is not deployed; its result is deployed.
- [click:2] Our Escrow needs a token address. So the deploy has two steps: token, then escrow.
- That is exactly where `forge create` gets painful. Copy-pasting addresses between commands.
-->

---

# A deploy script

Built step by step

````md magic-move [DeployEscrow.s.sol]
```solidity
contract DeployEscrow is Script {
    function run() external returns (Escrow escrow) {
    }
}
```
```solidity
contract DeployEscrow is Script {
    function run() external returns (Escrow escrow) {
        uint256 goal = vm.envOr("ESCROW_GOAL", uint256(1_000 ether));
        uint256 durationDays = vm.envOr("ESCROW_DAYS", uint256(7));
        uint256 deadline = block.timestamp + durationDays * 1 days;
    }
}
```
```solidity
contract DeployEscrow is Script {
    function run() external returns (Escrow escrow) {
        uint256 goal = vm.envOr("ESCROW_GOAL", uint256(1_000 ether));
        uint256 durationDays = vm.envOr("ESCROW_DAYS", uint256(7));
        uint256 deadline = block.timestamp + durationDays * 1 days;

        vm.startBroadcast();
        vm.stopBroadcast();
    }
}
```
```solidity
contract DeployEscrow is Script {
    function run() external returns (IERC20 token, Escrow escrow) {
        uint256 goal = vm.envOr("ESCROW_GOAL", uint256(1_000 ether));
        uint256 durationDays = vm.envOr("ESCROW_DAYS", uint256(7));
        uint256 deadline = block.timestamp + durationDays * 1 days;

        vm.startBroadcast();
        token = new CampaignToken(1_000_000 ether);
        escrow = new Escrow(token, goal, deadline);
        vm.stopBroadcast();
    }
}
```
```solidity
contract DeployEscrow is Script {
    function run() external returns (IERC20 token, Escrow escrow) {
        ...

        vm.startBroadcast();
        token = new CampaignToken(1_000_000 ether);
        escrow = new Escrow(token, goal, deadline);
        vm.stopBroadcast();

        console2.log("Token at:", address(token));
        console2.log("Escrow at:", address(escrow));
    }
}
```
````

<div v-if="$clicks <= 3">

- `Script` + `run()` — entry point

</div>
<v-clicks at="1">

- **Config** from the environment — `vm.envOr` with a default
- **Broadcast** — only calls in between become real transactions
- **Wire** — token first, its address into the Escrow
- **Log** — we need those addresses 📝

</v-clicks>

<!--
- Start with the empty shell. `Script` comes from forge-std, like `Test` did.
- [click] Constructor arguments come from the environment. Same script, different config per network. Nothing hard-coded.
- [click] `startBroadcast` / `stopBroadcast`. Outside, the script only simulates. Inside, with `--broadcast`, real transactions.
- [click] `CampaignToken` stands in for a stable token. On mainnet we would pass the address of a real one. We could read it from an env var too.
- Notice the escrow constructor gets the token address. That is the wiring.
- Who is the `beneficiary`? The constructor sets `msg.sender`. Under broadcast, that is the deployer account. Ask the room if that is what we want.
- [click] Log the addresses. We will need them for `cast` and for Lesson 10.
- Full script in `code/script/DeployEscrow.s.sol`.
-->

---

# Per-network config

One script, many chains

````md magic-move
```solidity
function run() external returns (CampaignToken token, Escrow escrow) {
    uint256 goal = vm.envOr("ESCROW_GOAL", 1_000 ether);
    uint256 durationDays = vm.envOr("ESCROW_DAYS", 7);
    ...
}
```
```solidity
function run() external returns (CampaignToken token, Escrow escrow) {
    uint256 goal = _config("ESCROW_GOAL", 1_000 ether);
    uint256 durationDays = _config("ESCROW_DAYS", 7);
    ...
}

function _config(string memory name, uint256 fallbackValue) internal view returns (uint256) {
    uint256 generic = vm.envOr(name, fallbackValue);
    string memory key = string.concat(name, "_", vm.toString(block.chainid));
    return vm.envOr(key, generic);
}
```
````

<v-clicks at="1">

- **`block.chainid`** — the chain behind `--rpc-url`. *Anvil 31337, Sepolia 11155111.*
- **Suffix the name** — `ESCROW_GOAL_31337`, `ESCROW_GOAL_11155111`
- **Lookup order** — `NAME_<chainid>` → `NAME` → default in code
- Set only what differs 🪜

</v-clicks>

<!--
- Problem: anvil and Sepolia want different settings. One day on anvil, a week on Sepolia. One script.
- [click] `block.chainid` tells the script which chain the `--rpc-url` points to. No flag to forget.
- [click] We suffix the variable name with it. Same idea as `.env` files per network, but inside one `.env`.
- [click] Chain-specific first, then the plain name, then the default. Pull the lookup into one helper so `run()` stays readable.
- [click] Set only what differs. Everything else falls back.
- Ask the room: what happens on mainnet if nobody set anything? The default. Genius idea, or bad idea?
- Full script in `code/script/DeployEscrow.s.sol`.
-->

---

# Per-network token

Which token does the Escrow take?

````md magic-move
```solidity
vm.startBroadcast();
token = new CampaignToken(1_000_000 ether);
escrow = new Escrow(token, goal, deadline);
vm.stopBroadcast();
```
```solidity
vm.startBroadcast();
if (block.chainid == 31337) {
    token = new CampaignToken(1_000_000 ether);
} else {
    token = IERC20(vm.envAddress("TOKEN"));
}
escrow = new Escrow(token, goal, deadline);
vm.stopBroadcast();
```
```solidity
vm.startBroadcast();
if (block.chainid == 31337) {
    token = new CampaignToken(1_000_000 ether);
} else {
    token = IERC20(vm.envAddress("TOKEN"));
}
escrow = new Escrow(token, goal, deadline);
vm.stopBroadcast();
```
```solidity
vm.startBroadcast();
if (block.chainid == 31337) {
    token = new CampaignToken(1_000_000 ether);
} else {
    string memory key = string.concat("TOKEN_", vm.toString(block.chainid));
    token = IERC20(vm.envAddress(key));
}
escrow = new Escrow(token, goal, deadline);
vm.stopBroadcast();
```
````

- **Dev (anvil)** — nothing exists yet. Deploy a fresh `CampaignToken`.

<v-clicks at="1">

- **Testnet, mainnet** — the token already lives there. Address is a **parameter**.
- `vm.envAddress` — no default. Missing → script **reverts** 🙅
- Per chain: `TOKEN_11155111` for Sepolia, `TOKEN_1` for mainnet

</v-clicks>

<!--
- Same question as the goal and the days: what changes per network? The token does.
- On anvil we own the whole chain. Nobody deployed a token for us, so the script does. Fine to mint a million.
- [click] Dev branch: `block.chainid == 31337`. Fresh `CampaignToken`, address comes out of the script.
- Anywhere else we don't deploy a token. On Sepolia we use an existing testnet token, anyone can mint themselves some. On mainnet it is the real one. The address is an input.
- [click] `vm.envAddress` has no fallback on purpose. A default token address on mainnet is a bad idea. Better a loud failure than a silent wrong token.
- [click] Same suffix trick as before, so one `.env` holds every network. Only the chain id changes.
- Ask the room: why not default to deploying a new token everywhere? Pros / cons? Trade-offs?
- Hint: on mainnet nobody wants to pledge in `CampaignToken`. It is worth nothing.
- Check the address on the explorer before you broadcast. Wrong address, wrong token, no undo.
- Current `code/script/DeployEscrow.s.sol` uses an optional `TOKEN` instead. Align the script with this slide.
-->

---

# Dry run

Before touching Sepolia

````md magic-move
```bash
anvil                                        # terminal 1
forge script script/DeployEscrow.s.sol \
  --rpc-url http://127.0.0.1:8545            # terminal 2, no --broadcast
...
== Return ==
token: contract CampaignToken 0x...          # simulated
escrow: contract Escrow 0x...
```
```bash
anvil                                        # terminal 1
forge script script/DeployEscrow.s.sol \
  --rpc-url http://127.0.0.1:8545 \          # terminal 2
  --broadcast
...
== Return ==
token: contract CampaignToken 0x...          # real
escrow: contract Escrow 0x...
```
````

- No `--broadcast` → **simulation** only

<v-clicks at="1">

- Add `--broadcast` → transactions on anvil
- Cheap to get wrong here. Not on Sepolia.

</v-clicks>

<!--
- Always rehearse on anvil first.
- Without `--broadcast`, Forge runs the script and shows what would happen. Nothing is sent.
- [click:2] Add the flag and see the transactions go through. Fine, it is a disposable chain.
- Live demo: run it, show the output, point at the gas estimates.
-->

---

# Key safety

The important slide

<div class="text-red-500 text-xl mt-4">

**Never commit a private key.** Never paste a real key in your terminal history.

</div>

<v-clicks>

- ~~`PRIVATE_KEY` in `.env`~~ → **encrypted keystore**
- `.env` goes in `.gitignore`. *Before* the first commit.
- **Test-only** wallet for the course. No real funds 🙅
- **Hardware wallet** — key never leaves the device. *Real funds? This.* 🔐

</v-clicks>

```bash
cast wallet import deployer --interactive   # once, asks key + password
forge script ... --account deployer         # no plaintext key
forge script ... --ledger                   # Ledger, confirm on device
forge script ... --trezor                   # Trezor, confirm on device
```

<!--
- Dwell here. This is the slide I want you to remember.
- [click] Bots scrape GitHub for private keys. Funds are gone in seconds.
- A key in shell history is a key on disk. `CTRL-R`
- `cast wallet import` encrypts the key with a password. You type the password when you deploy.
- [click:2] Use a throwaway wallet. Get test ETH from a faucet.
- [click] Hardware wallets: Forge signs through the device with `--ledger` or `--trezor`. The key never touches your laptop. You confirm each transaction on the device screen.
- Add `--sender <address>` if Forge needs to know which account to use. Mind the derivation path, `--mnemonic-derivation-path` or `--hd-paths`, if the address differs from what you expect.
- For mainnet, this is the way. For the course, the keystore is enough. Show of hands: who owns a Ledger or Trezor?
- This is the Lesson 7 mindset: assume somebody is looking.
- Ask the room: who has already committed a `.env`? Hands up, no shame.
-->

---

# Deploy + verify

On Sepolia

```bash
source .env && forge script script/DeployEscrow.s.sol \
  --rpc-url $SEPOLIA_RPC_URL \
  --account deployer \
  --broadcast \
  --verify --etherscan-api-key $ETHERSCAN_API_KEY
```

<v-clicks>

- `--broadcast` — **really** send the transactions
- `--verify` — upload source to [Etherscan](https://sepolia.etherscan.io)
- Etherscan explorer shows **readable code**, not just bytecode
- Verify the **token** and the **escrow** 🔍
- Log goes into `broadcast/**/run-latest.json`

</v-clicks>

<!--
- Without `--broadcast`, we only simulate. A classic: the script "worked" and nothing is on chain.
- Verification: Etherscan recompiles our source and compares with the on-chain bytecode.
- Match solc version and optimizer in `foundry.toml`. A mismatch is the usual failure.
- Show Etherscan: Read Contract, Write Contract tabs.
- Trust: users can read what they are about to send tokens to.
- Live demo: deploy, open the two addresses.
-->

---

# The flow

Putting it together

```mermaid
flowchart LR
  W[Write script] --> D[Dry run on anvil]
  D --> B[--broadcast to Sepolia]
  B --> V[--verify on Etherscan]
  V --> C[cast: read & write]
```

<!--
- Same loop every time. Write, rehearse, broadcast, verify, poke it.
- Next slide is the poking.
-->

---

# What goes in Git
Commit the recipe, not the secrets
<div class="grid grid-cols-2 gap-8">
<div>

### ✅ Commit
<v-clicks>

- `src/`, `test/`, `script/`
- `foundry.toml`, `remappings.txt`
- `.env.example` with **empty / demo** values
- `.gitignore`
- Final **testnet / mainnet** addresses, in the README or a `deployments/` file

</v-clicks>
</div>
<div>

### 🚫 Don't commit
<v-clicks>

- `.env` and any file holding keys or API keys
- **Keystores** and private keys, even for testnet
- `broadcast/*/31337/`: local **anvil** deployments, the addresses are gone when anvil restarts
- `cache/` and `out/` build output

</v-clicks>
</div>
</div>
<!--
- Rule of thumb: if it grants access, or anyone can regenerate it, do not commit it.
- A leaked key stays in Git history after you delete the file. Bots scan GitHub within seconds. Rotate the key, do not just remove it.
- `.env.example` documents which variables are needed without exposing values.
- `broadcast/` on a real network is useful: it records addresses and tx hashes, to be used by the GUI. Anvil runs (chain id 31337) are throwaway, so ignore `broadcast/31337`.
- The anvil default keys are public, so not secret. Keep the habit of never committing a key anyway.
- `lib/` is a git submodule when installed with `forge install`: commit the reference, not the files.
- Quick check: `git status` before every commit, and `git log -p -S PRIVATE_KEY` if unsure.
-->
---

# Talk to the live contract

`call` vs `send`, again (→ Lesson 4)

````md magic-move
```bash
cast call <ESCROW> "goal()(uint256)" --rpc-url $SEPOLIA_RPC_URL     # read, free
```
```bash
cast call <ESCROW> "goal()(uint256)" --rpc-url $SEPOLIA_RPC_URL     # read, free
cast send <ESCROW> "pledge(uint256)" 10ether \                      # write → tx → gas
  --account deployer --rpc-url $SEPOLIA_RPC_URL
```
```bash
cast call <ESCROW> "goal()(uint256)" --rpc-url $SEPOLIA_RPC_URL     # read, free
cast send <TOKEN> "approve(address,uint256)" <ESCROW> 10ether \     # write → tx → gas
  --account deployer --rpc-url $SEPOLIA_RPC_URL     
cast send <ESCROW> "pledge(uint256)" 10ether \
  --account deployer --rpc-url $SEPOLIA_RPC_URL
```
````

- **Read** — `call`, no gas

<v-clicks at="1">

- **Write** — `send`, signed, costs gas
- Pledging takes **two** transactions. Why? 🤔

</v-clicks>

<!--
- Same `call` / `send` split as Lesson 4. Now against a public address.
- [click] Does not work: no approve
- [click] Shout the answer. ERC-20: `approve` first, then the Escrow pulls with `transferFrom`.
- Forgot the approve? The pledge reverts. Show it, read the error.
- Not the target of `approve`: TOKEN
- You also need tokens first: the deployer owns the `CampaignToken`, so `mint` to yourself.
- Check `totalPledged()` and `pledges(<you>)` afterwards.
-->

---
layout: center
---

## Take-home

1. Write `script/DeployEscrow.s.sol` in the Lesson 8 project
2. Dry run on anvil
3. Deploy to **Sepolia**, **verify** both contracts
4. `approve` + `pledge` with `cast`, then read `totalPledged()`

Bring the **deployed Escrow address** to **Lesson 10** — we build a UI on top of it.

<!--
- Hardest part is usually the keystore and the faucet. Start there.
- Verification fails? Check solc version and optimizer first.
- Send me the address if you get stuck.
-->
