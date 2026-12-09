import {
  createPublicClient,
  createWalletClient,
  custom,
  http,
} from "viem";
import { sepolia } from "viem/chains";
import "viem/window"; // adds the window.ethereum type

// A PUBLIC client is read-only. It talks to an RPC node to read chain state.
// No wallet, no signing — this powers our `view` calls.
export const publicClient = createPublicClient({
  chain: sepolia,
  transport: http(), // uses a default public RPC; swap for your own for reliability
});

// A WALLET client can SIGN and SEND transactions. It wraps the injected
// provider (MetaMask). We create it lazily, after the user connects.
export function getWalletClient() {
  if (!window.ethereum) {
    throw new Error("No wallet found. Install MetaMask.");
  }
  return createWalletClient({
    chain: sepolia,
    transport: custom(window.ethereum),
  });
}
