// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script, console2} from "forge-std/Script.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {CampaignToken} from "../src/CampaignToken.sol";
import {Escrow} from "../src/Escrow.sol";

/// @title DeployEscrow — a repeatable deployment script (Lesson 8 token Escrow)
/// @notice Deploys a `CampaignToken` (stand-in for a stable token) and an `Escrow` priced in it.
///         If `TOKEN` is set, reuses that token instead of deploying one.
/// @dev Config lookup order: `ESCROW_GOAL_<chainid>`, then `ESCROW_GOAL`, then the default
///      (same for `ESCROW_DAYS`). Anvil is 31337, Sepolia is 11155111.
///      Lives in the Lesson 8 project: copy to `lessons/08-token-standards/code/script/`.
///      Dry run (local):
///        anvil
///        forge script script/DeployEscrow.s.sol --rpc-url http://127.0.0.1:8545
///
///      Real deploy + verify (Sepolia):
///        forge script script/DeployEscrow.s.sol \
///          --rpc-url $SEPOLIA_RPC_URL \
///          --account deployer \
///          --broadcast \
///          --verify --etherscan-api-key $ETHERSCAN_API_KEY
contract DeployEscrow is Script {
    function run() external returns (IERC20 token, Escrow escrow) {
        // Config comes from the environment, per target network, with sane defaults.
        uint256 goal = _config("ESCROW_GOAL", 1_000 ether);
        uint256 durationDays = _config("ESCROW_DAYS", 7);
        address existing = vm.envOr("TOKEN", address(0));
        uint256 deadline = block.timestamp + durationDays * 1 days;

        // Everything between start/stop is broadcast as real transactions
        // (when --broadcast is set) signed by the chosen account.
        vm.startBroadcast();
        if (existing == address(0)) {
            token = new CampaignToken(1_000_000 ether);
        } else {
            token = CampaignToken(existing);
        }
        escrow = new Escrow(token, goal, deadline);
        vm.stopBroadcast();

        console2.log("Token at:", address(token));
        console2.log("Escrow at:", address(escrow));
        console2.log("Goal (token units):", goal);
        console2.log("Deadline:", deadline);
    }

    /// @dev Looks up `NAME_<chainid>` (e.g. `ESCROW_GOAL_11155111`), then `NAME`, then the default.
    function _config(string memory name, uint256 defaultValue) internal view returns (uint256) {
        uint256 generic = vm.envOr(name, defaultValue);
        string memory key = string.concat(name, "_", vm.toString(block.chainid));
        return vm.envOr(key, generic);
    }
}
