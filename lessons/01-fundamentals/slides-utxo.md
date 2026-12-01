---
layout: section
---

# 8. UTXO vs Account models

How state is stored

---

# The statement: *Alice has 1 Coin*

How do we encode this?

<v-clicks depth="3">

- A blockchain is a replicated state machine.
- How is the state stored?
- Blockchains split along [2 models](https://www.alchemy.com/docs/utxo-vs-account-models):
  - **UTXO** — unspent transaction output:
    - Closest analogy: the bank note. 💵
    - Bitcoin, Litecoin, Dogecoin, Corda, Cardano.
    - Let's expand your horizon.
  - **Account** — a table of balances:
    - Closest analogy: the bank account. 🏦
    - Ethereum, Solana, Ripple.
    - You will deal with it a lot.

</v-clicks>

<!--
- [click] A blockchain is a replicated state machine. Every node holds the same state.
- [click] So how do we store "Alice has 1 Coin"?
- [click] Two families. Shout out which chains you know and which family you think they belong to.
- [click] UTXO first. Think bank note. Bitcoin is the famous one. Corda is the one I worked with.
- [click:4] Account model second. Think bank account. This is Ethereum, the one we spend the course on.
- We cover UTXO to expand your horizon, and because it makes the account model easier to appreciate.
-->

---

# UTXO: anatomy

```mermaid
graph LR
  subgraph UTXO
    S[Statement]
    UM[Unlock mechanism]
  end
```

<v-clicks depth="2">

- **Bank note** — *This is 1 dollar* // *Unlocked by bearer*.
  - The note is not destroyed.
- **Bitcoin** — *This is 1* // *Unlocked by Alice signing this hash*.
  - Unspent output becomes spent → destroyed.
- **Corda** — *Alice accepts selling to Bob her share 0x1234 of 0x5678 for at least 4321 of token 0x90ab* // *Unlocked by Alice signing this hash, and the contract approves the transition*.
  - Unspent output becomes spent → destroyed.

</v-clicks>

<!--
- Two parts: a statement, and a way to unlock it.
- [click] The bank note. Statement: this is 1 dollar. Unlock: whoever holds it. Spending it does not destroy it, it changes hands.
- [click:3] Bitcoin. Statement: this is 1. Unlock: Alice signs this hash. Once spent, the output is gone for good.
- [click] Corda. The statement can be richer than an amount. Here it is a sale acceptance. The unlock needs Alice's signature, and the transaction must satisfy the smart contract governing sale-acceptance states.
- [click] Ask: what do the three have in common? A fact, plus a condition to consume it.
-->

---

# UTXO: transaction

Alice sends 0.6 BTC to Bob

```mermaid
---
config:
  flowchart:
    nodeSpacing: 10
---
graph LR
  UTXO1["UTXO 1: 0.5 BTC<br/>Signed by Alice"] 
  UTXO2["UTXO 2: 0.3 BTC<br/>Signed by Alice"]
  TX["Bitcoin Tx"]
        
  %% Inputs
  UTXO1 -->|Spent as Input 0| TX
  UTXO2 -->|Spent as Input 1| TX
  %% Outputs
  TX -->|Output 0| UTXO3["UTXO 3: 0.6 BTC<br/>Signable by Bob"]
  TX -->|Output 1| UTXO4["UTXO 4: 0.19 BTC<br/>Signable by Alice"]
  TX -.->|Missing difference| Fee["What happens here?<br>0.01 BTC"]
   
  style UTXO1 fill:#f9f,stroke:#333,stroke-width:2px
  style UTXO2 fill:#f9f,stroke:#333,stroke-width:2px
  style UTXO3 fill:#bbf,stroke:#333,stroke-width:2px
  style UTXO4 fill:#bbf,stroke:#333,stroke-width:2px
  style Fee fill:#ddd,stroke:#333,stroke-dasharray: 5 5
  style TX fill:#f96,stroke:#333,stroke-width:2px
```

<v-clicks>

- **Conservation** — the protocol checks $sumSpent \overset{?}{=} sumCreated$.
- No blocks on the diagram. Not needed to explain.
- **Fee** — the crumb purposely left out by the tx creator. 🪙

</v-clicks>

<!--
- A 0.5 BTC bank note. And a 0.3 BTC bank note. Both Alice's.
- She wants to pay Bob 0.6. Neither note is enough alone, so she spends both.
- Like paying with notes: you get change back. Output 1 is her change.
- Ask: the outputs add up to 0.79. Where is the missing 0.01? Shout the answer.
- [click] The protocol checks that what goes in matches what comes out.
- [click] Notice there are no blocks yet.
- [click] The fee is the difference, left out on purpose. Now let's put this into blocks.
-->

---

# UTXO: transaction in blocks

```mermaid
---
config:
  flowchart:
    nodeSpacing: 20
---
graph LR
    subgraph "Block X < N"
        UTXO1["UTXO 1: 0.5 BTC<br/>Signable by Alice"] 
    end

    subgraph "Block Y < N"
        UTXO2["UTXO 2: 0.3 BTC<br/>Signable by Alice"]
    end

    subgraph Block N 
        TX["Bitcoin Transaction<br>(Total: 0.8 BTC)"]
        
        %% Inputs
        S01["UTXO 1's<br/>Alice Signature"] -->|Input 1| TX
        UTXO1 -->|Spent by<br/>Signature| S01
        S02["UTXO 2's<br/>Alice Signature"] -->|Input 2| TX
        UTXO2 -->|Spent by<br/>Signature| S02
        
        %% Outputs
        TX -->|Output 1| UTXO3["UTXO 3: 0.6 BTC<br/>Signable by Bob"]
        TX -->|Output 2| UTXO4["UTXO 4: 0.19 BTC<br/>Signable by Alice"]
        Th[Thin air] -->|Fee| Fee["UTXO 5: 0.01 BTC<br/>Signable by Miner"]
    end

    style UTXO1 fill:#f9f,stroke:#333,stroke-width:2px
    style UTXO2 fill:#f9f,stroke:#333,stroke-width:2px
    style UTXO3 fill:#bbf,stroke:#333,stroke-width:2px
    style UTXO4 fill:#bbf,stroke:#333,stroke-width:2px
    style Fee fill:#ddd,stroke:#333,stroke-dasharray: 5 5
    style TX fill:#f96,stroke:#333,stroke-width:2px
```

<v-clicks depth="2">

- Inputs may even come from the same block.
- **Fee** — becomes a new output for the miner.
- **Signatures** — only Alice signed both inputs.
  - 2 signatures, same *"address"*.
  - Not always like this.
  - Mixing addresses → tracking, deanonymising.

</v-clicks>

<!--
- Same transaction, now placed in block N. The inputs come from earlier blocks, X and Y.
- [click] The unspent output can come from the same block too.
- [click] The fee now has a home: a fifth output, signable by the miner. It appears from thin air in the diagram, because the difference is not claimed by anyone else.
- [click] Both inputs were signed by Alice.
- [click] Each input needs its own signature. Here both are Alice's.
- [click:2] If the inputs belonged to different people, we could link their addresses together. Tracking, deanonymising. Which leads to the next slide.
-->

---

# UTXO: mixer

```mermaid
---
config:
  flowchart:
    nodeSpacing: 20
    rankSpacing: 20
---
graph LR
  UTXO1["0.5 BTC Signed by Alice1"] 
  UTXO2["0.5 BTC Signed by Bob1"]
  UTXO3["0.5 BTC Signed by Carol1"]
  TX["Bitcoin Tx"]
        
  %% Inputs
  UTXO1 --> TX
  UTXO2 --> TX
  UTXO3 --> TX
  %% Outputs
  TX --> UTXO4["0.495 BTC Signable by Alice2"]
  TX --> UTXO5["0.495 BTC Signable by Bob2"]
  TX --> UTXO6["0.495 BTC Signable by Carol2"]
   
  style UTXO1 fill:#f9f,stroke:#333,stroke-width:2px
  style UTXO2 fill:#f9f,stroke:#333,stroke-width:2px
  style UTXO3 fill:#f9f,stroke:#333,stroke-width:2px
  style UTXO4 fill:#bbf,stroke:#333,stroke-width:2px
  style UTXO5 fill:#bbf,stroke:#333,stroke-width:2px
  style UTXO6 fill:#bbf,stroke:#333,stroke-width:2px
  style TX fill:#f96,stroke:#333,stroke-width:2px
```

<v-clicks>

- Who's who? 😷 Anonymiser.
- **Difficulty** — coordinate and collect signatures from separate parties.
- **Risk** — association with shady input addresses.

</v-clicks>

<!--
- Three people each bring 0.5 BTC. Three outputs of equal value come out, to fresh addresses.
- [click] From outside, which output is whose? Can't tell. Everyone paid a small fee, hence 0.495.
- [click] Catch: all three must sign the same transaction. They must find each other and coordinate. That's the hard part.
- [click] Ask: would you trust a stranger to swap bank notes with?
-->

---

# UTXO: Corda example

Alice & Bob trade

```mermaid { scale: 0.7 }
---
config:
  flowchart:
    nodeSpacing: 10
    rankSpacing: 40
    scale: 0.7
---
graph LR
  UTXO1["Alice accepts to sell<br/>share 0x01 of 0x02<br/>for 400 tokens of 0x03"] 
  UTXO2["Ali owns share 0x01 of 0x02"]
  UTXO3["Bob owns 500 tokens 0x03"]
  UTXO4["Bob accepts to buy<br/>share 0x01 of 0x02<br/>for 400 tokens of 0x03"] 
  TX["Corda Tx"]
        
  %% Inputs
  UTXO1 --> TX
  UTXO2 --> TX
  UTXO3 --> TX
  UTXO4 --> TX
  %% Outputs
  TX --> UTXO5["Alice owns<br/>400 tokens 0x03"]
  TX --> UTXO6["Bob owns<br/>share 0x01 of 0x02"]
  TX --> UTXO7["Bob owns<br/>100 tokens 0x03"]
   
  style UTXO1 fill:#f9f,stroke:#333,stroke-width:2px
  style UTXO2 fill:#f9f,stroke:#333,stroke-width:2px
  style UTXO3 fill:#f9f,stroke:#333,stroke-width:2px
  style UTXO4 fill:#f9f,stroke:#333,stroke-width:2px
  style UTXO5 fill:#bbf,stroke:#333,stroke-width:2px
  style UTXO6 fill:#bbf,stroke:#333,stroke-width:2px
  style UTXO7 fill:#bbf,stroke:#333,stroke-width:2px
  style TX fill:#f96,stroke:#333,stroke-width:2px
```

<v-clicks>

- **Flows** — coordinate the parties.
- **Accept state** — created *by hand*, consumed in automation.
- Recipient signs → no dumping on unsuspecting victims.
- Note how the states state facts.
- Smart contract(s) allow or **reject** the transaction.

</v-clicks>

<!--
- Alice sells a share for 400 tokens. Bob buys it. Four inputs, three outputs.
- Bob had 500 tokens, so he gets 100 back as change. Same idea as Bitcoin.
- [click] Coordination between the parties is done by flows.
- [click] The accept state is created by hand, then consumed automatically.
- [click] Sometimes receiving something toxic can be bad, or be a tax event. That's why we ask the recipient to sign.
- [click] Every state is a fact. "Bob owns 100 tokens."
- [click] Here the smart contract does not create an output state. It takes inputs and outputs.
-->

---

# Account model: anatomy

- **ETH** — native balance.
  | Owner | ETH balance |
  | -------- | --------- |
  | Alice | 1 |
  | Bob | 2 |

<div v-if="$nav.clicks == 1">

- **Token `0x01`** — balance kept by the token contract.
  | Owner | 0x01 balance |
  | -------- | --------- |
  | Alice | 1.2 |
  | Bob | 1 |

</div>
<v-click at="2">

- **Allowance** — owner lets a *spender* spend `0x01`.
  | Owner | Spender | 0x01 allowance |
  | -------- | --------- | --------- |
  | Alice | Carol | 10 |
  | Bob | Dave | 100 |

</v-click>

<!--
- The account model is a set of tables. First: ETH balances. Alice 1, Bob 2.
- [click] Each token contract keeps its own table. Alice has 1.2 of token 0x01.
- [click] Even permissions are stored as rows. Alice accepts that Carol spends up to 10 of her tokens. Compare with the Corda accept state: a fact, stored account-like.
- Ask: where is the "state" in UTXO, versus here? Here it is rows being edited.
-->

---

# Account model: transaction

<v-clicks depth="2">

- **Contains**
  - From: Alice
  - To: Token `0x01` smart contract
  - CallData: `'please send 1 token to Bob'`
  - Signature: by Alice
- **Notice**
  - No mention or knowledge of Alice's balance.
  - An *ask* to act, ~~assured~~ **no guaranteed** outcome.

</v-clicks>

<!--
- [click] Compare with UTXO. Here the tx is a message: from, to, call data, signature.
- It goes to the token smart contract, not to Bob.
- [click:5] Notice what is missing. Nothing says what Alice owns, or what Bob will own.
- It is an ask. The contract decides. What if Alice has 0 tokens? The tx can still be included, and fail.
-->

---

# Account model: transaction in a block

```mermaid
---
config:
  flowchart:
    nodeSpacing: 20
---
graph LR
  STATEIN["State before Tx:
  - Alice has 2 tokens
  - Bob has 1 token"] 
  STATEOUT["State after Tx:
  - Alice has 1 token
  - Bob has 2 tokens"] 
  BALIN["ETH balances before Tx:
  - Alice has 0.5 ETH"]

  subgraph TX[Ethereum Tx]
    DATAIN["Alice: please send 1 token to Bob"]
  end

  subgraph EVM
    SC["Token 0x01<br/>smart contract
    - Check balance
    - do + & -"]
  end

  %% Inputs
  STATEIN -->|Input state| EVM
  DATAIN -->|Input data| SC
  EVM -->|Output state| STATEOUT
  EVM -->|Emission| RECEIPT["Receipt, log"]
  EVM -.->|Compute<br/>metered| GAS["Gas calculation"]
  BALIN --->|Input state| GAS
  GAS -->|Output state| BALOUT

  BALOUT["ETH balances after Tx:
  - Alice has 0.4 ETH
  - Miner has 0.1 ETH"]
   
  style DATAIN fill:#f9f,stroke:#333,stroke-width:2px
  style TX fill:#f96,stroke:#333,stroke-width:2px
```

<v-clicks>

- State changes **during** the tx.
- **Smart contract** — its code decides what changes.
- **EVM** — has inputs and outputs too.

</v-clicks>

<!--
- Start from the left: state before. Alice has 2 tokens, Bob 1.
- The tx carries only the ask: "please send 1 token to Bob".
- Both go into the EVM, where the token contract runs. It checks the balance, then does the plus and the minus.
- [click] State after: Alice 1, Bob 2. The state was edited in place.
- [click] The code decides, not the tx. Different code, different outcome.
- [click] The EVM takes state and data in, and gives state, receipts and logs out.
- Gas: compute is metered. Alice pays in ETH, here 0.1, and the miner receives it. We come back to gas in next fundamental chapter.
-->