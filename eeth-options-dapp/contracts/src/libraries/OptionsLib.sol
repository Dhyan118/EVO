// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

library OptionsLib {
    uint256 constant BASIS_POINTS = 10000;
    
    function calculateMoneyness(
        uint256 strikePrice,
        uint256 currentPrice
    ) internal pure returns (uint256) {
        return (strikePrice * 100) / currentPrice;
    }
    
    function isOTM(
        uint256 strikePrice,
        uint256 currentPrice,
        bool isCall
    ) internal pure returns (bool) {
        if (isCall) {
            return strikePrice > currentPrice;
        } else {
            return strikePrice < currentPrice;
        }
    }
}