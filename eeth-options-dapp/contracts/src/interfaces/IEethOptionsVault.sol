// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IEethOptionsVault {
    function getQuoteCoveredCall(
        uint256 amountEeth,
        uint256 strikePrice,
        uint256 currentPrice,
        uint256 daysToExpiry
    ) external pure returns (uint256 premium);
    
    function getQuoteCashSecuredPut(
        uint256 amountUSDT,
        uint256 strikePrice,
        uint256 currentPrice,
        uint256 daysToExpiry
    ) external pure returns (uint256 premium);
    
    function openCoveredCall(
        uint256 amountEeth,
        uint256 strikePrice,
        uint256 currentPrice,
        uint256 expiryTimestamp
    ) external returns (uint256 positionId);
    
    function openCashSecuredPut(
        uint256 amountUSDT,
        uint256 strikePrice,
        uint256 currentPrice,
        uint256 expiryTimestamp
    ) external returns (uint256 positionId);
    
    function getUserPositions(address user) external view returns (uint256[] memory);
}