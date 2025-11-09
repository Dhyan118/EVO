// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/EethOptionsVault.sol";

contract EethOptionsVaultTest is Test {
    EethOptionsVault public vault;
    address eETH = address(0x1);
    address USDT = address(0x2);
    
    function setUp() public {
        vault = new EethOptionsVault(eETH, USDT);
    }
    
    function testGetQuoteCoveredCall() public {
        uint256 premium = vault.getQuoteCoveredCall(
            1 ether,
            350000000000,
            337775000000,
            20
        );
        assertGt(premium, 0);
    }
    
    function testGetQuoteCashSecuredPut() public {
        uint256 premium = vault.getQuoteCashSecuredPut(
            1000 * 10**6,
            320000000000,
            337775000000,
            20
        );
        assertGt(premium, 0);
    }
}