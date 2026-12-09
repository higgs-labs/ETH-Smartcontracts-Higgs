import { formatEther, formatUnits, getContract, parseUnits } from "viem";
import { publicClient, getWalletClient } from "./clients";
import { erc20Abi } from "./erc20Abi";
import { escrowAbi, ESCROW_ADDRESS } from "./escrowAbi";

// --- Grab UI elements --------------------------------------------------------
const connectBtn = document.querySelector<HTMLButtonElement>("#connect")!;
const pledgeBtn = document.querySelector<HTMLButtonElement>("#pledge")!;
const amountInput = document.querySelector<HTMLInputElement>("#amount")!;
const accountEl = document.querySelector<HTMLSpanElement>("#account")!;
const tokenEl = document.querySelector<HTMLSpanElement>("#token")!;
const goalEl = document.querySelector<HTMLSpanElement>("#goal")!;
const totalEl = document.querySelector<HTMLSpanElement>("#total")!;
const statusEl = document.querySelector<HTMLParagraphElement>("#status")!;

let account: `0x${string}` | undefined;

// --- READ: view calls via the public client (free, no wallet) ----------------
async function refreshState() {
  const [goal, total, tokenAddress] = await Promise.all([
    publicClient.readContract({
      address: ESCROW_ADDRESS,
      abi: escrowAbi,
      functionName: "goal",
    }),
    publicClient.readContract({
      address: ESCROW_ADDRESS,
      abi: escrowAbi,
      functionName: "totalPledged",
    }),
    publicClient.readContract({
      address: ESCROW_ADDRESS,
      abi: escrowAbi,
      functionName: "token",
    }),
  ]);
  const [symbol, decimals] = await Promise.all([
    publicClient.readContract({ address: tokenAddress, abi: erc20Abi, functionName: "symbol" }),
    publicClient.readContract({ address: tokenAddress, abi: erc20Abi, functionName: "decimals" }),
  ]);
  tokenEl.textContent = `${symbol} (${tokenAddress})`;
  goalEl.textContent = `${formatUnits(goal, decimals)} ${symbol}`;
  totalEl.textContent = `${formatUnits(total, decimals)} ${symbol}`;
}

// --- CONNECT: ask the wallet for accounts ------------------------------------
async function connect() {
  const wallet = getWalletClient();
  const [addr] = await wallet.requestAddresses();
  account = addr;
  accountEl.textContent = addr;
  pledgeBtn.disabled = false;
}

// --- WRITE: send a transaction through the wallet client ---------------------
async function pledge() {
  if (!account) return;
  const wallet = getWalletClient();

  try {
    const tokenAddress = await publicClient.readContract({
      address: ESCROW_ADDRESS,
      abi: escrowAbi,
      functionName: "token",
    });
    const decimals = await publicClient.readContract({ address: tokenAddress, abi: erc20Abi, functionName: "decimals" });
    const amount = parseUnits(amountInput.value, decimals);
    const allowance = await publicClient.readContract({
      address: tokenAddress, abi: erc20Abi,
      functionName: "allowance", args: [account, ESCROW_ADDRESS],
    });

    if (allowance < amount) {
      statusEl.textContent = "Confirm in your wallet...";
      const approveHash = await wallet.writeContract({
        account, address: tokenAddress, abi: erc20Abi,
        functionName: "approve", args: [ESCROW_ADDRESS, amount],
      });
      statusEl.textContent = `Sent ${approveHash}. Waiting for confirmation...`;
      await publicClient.waitForTransactionReceipt({ hash: approveHash });
    }    
    statusEl.textContent = "Confirm in your wallet...";
    const pledgeHash = await wallet.writeContract({
      account,
      address: ESCROW_ADDRESS,
      abi: escrowAbi,
      functionName: "pledge",
      args: [amount],
    });

    statusEl.textContent = `Sent ${pledgeHash}. Waiting for confirmation...`;
    await publicClient.waitForTransactionReceipt({ hash: pledgeHash });
    statusEl.textContent = "Pledge confirmed!";
    await refreshState();
  } catch (err) {
    statusEl.textContent = `Error: ${(err as Error).message}`;
  }
}

// --- WRITE (OOP style): same as pledge(), using viem's `getContract` ---------
async function pledge_oop() {
  if (!account) return;
  const wallet = getWalletClient();

  try {
    const escrow = getContract({
      address: ESCROW_ADDRESS,
      abi: escrowAbi,
      client: { public: publicClient, wallet },
    });
    const token = getContract({
      address: await escrow.read.token(),
      abi: erc20Abi,
      client: { public: publicClient, wallet },
    });

    const decimals = await token.read.decimals();
    const amount = parseUnits(amountInput.value, decimals);

    if ((await token.read.allowance([account, ESCROW_ADDRESS])) < amount) {
      statusEl.textContent = "Confirm in your wallet...";
      const approveHash = await token.write.approve([ESCROW_ADDRESS, amount], { account });
      statusEl.textContent = `Sent ${approveHash}. Waiting for confirmation...`;
      await publicClient.waitForTransactionReceipt({ hash: approveHash });
    }

    statusEl.textContent = "Confirm in your wallet...";
    const pledgeHash = await escrow.write.pledge([amount], { account });
    statusEl.textContent = `Sent ${pledgeHash}. Waiting for confirmation...`;
    await publicClient.waitForTransactionReceipt({ hash: pledgeHash });
    statusEl.textContent = "Pledge confirmed!";
    await refreshState();
  } catch (err) {
    statusEl.textContent = `Error: ${(err as Error).message}`;
  }
}

// --- LISTEN: react to on-chain events (the payoff of Lesson 4's `indexed`) ---
publicClient.watchContractEvent({
  address: ESCROW_ADDRESS,
  abi: escrowAbi,
  eventName: "Pledged",
  onLogs: (logs) => {
    for (const log of logs) {
      const { backer, amount } = log.args;
      statusEl.textContent = `New pledge: ${backer} → ${formatEther(amount!)} ETH`;
    }
    refreshState();
  },
});

connectBtn.addEventListener("click", connect);
pledgeBtn.addEventListener("click", pledge);
refreshState();
