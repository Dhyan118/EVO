// File: contracts/script/Deploy.s.sol
// (Replace all of your old code with this)
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/EethOptionsVault.sol";
import "../src/MockERC20.sol";

contract DeployScript is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        // This is the first Anvil account (0xf3...)
        address myTestWallet = vm.addr(deployerPrivateKey);

        vm.startBroadcast(deployerPrivateKey);

        // 1. Deploy Mock Tokens
        // Mock eETH (18 decimals)
        MockERC20 eETH = new MockERC20("Mock eETH", "eETH", 18);
        // Mock USDT (6 decimals)
        MockERC20 USDT = new MockERC20("Mock USDT", "USDT", 6);

        // 2. Deploy your Vault using the new MOCK addresses
        EethOptionsVault vault = new EethOptionsVault(address(eETH), address(USDT));

        // 3. Fund your test wallet
        eETH.mint(myTestWallet, 100 * 1e18); // Give 100 eETH
        USDT.mint(myTestWallet, 500_000 * 1e6); // Give 500,000 USDT

        vm.stopBroadcast();

        // 4. Print all the new addresses
        console.log("--------------------------------------------------");
        console.log("  LOCAL DEPLOYMENT SUCCESSFUL");
        console.log("--------------------------------------------------");
        console.log("  EethOptionsVault deployed at:", address(vault));
        console.log("  Mock eETH deployed at:       ", address(eETH));
        console.log("  Mock USDT deployed at:       ", address(USDT));
        console.log("  Test Wallet Funded:          ", myTestWallet);
        console.log("--------------------------------------------------");
    }
}