// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/EethOptionsVault.sol";

contract DeployScript is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        // Mock addresses for Sepolia testnet
        // Replace with actual eETH and USDT addresses on Sepolia
        address eETH = address(0x1234567890123456789012345678901234567890);
        address USDT = address(0x0987654321098765432109876543210987654321);
        
        EethOptionsVault vault = new EethOptionsVault(eETH, USDT);
        
        console.log("EethOptionsVault deployed at:", address(vault));
        console.log("eETH address:", eETH);
        console.log("USDT address:", USDT);
        
        vm.stopBroadcast();
    }
}