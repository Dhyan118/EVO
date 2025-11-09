// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

contract PriceOracle is Ownable {
    uint256 public ethPrice;
    uint256 public lastUpdated;
    uint256 public volatility; // Implied volatility in basis points (e.g., 7200 = 72%)
    
    event PriceUpdated(uint256 newPrice, uint256 timestamp);
    event VolatilityUpdated(uint256 newVolatility, uint256 timestamp);
    
    constructor(uint256 _initialPrice) Ownable(msg.sender) {
        ethPrice = _initialPrice; // Initial price in USD (scaled by 1e8)
        volatility = 7200; // 72% initial volatility
        lastUpdated = block.timestamp;
    }
    
    function updatePrice(uint256 _newPrice) external onlyOwner {
        ethPrice = _newPrice;
        lastUpdated = block.timestamp;
        emit PriceUpdated(_newPrice, block.timestamp);
    }
    
    function updateVolatility(uint256 _newVolatility) external onlyOwner {
        volatility = _newVolatility;
        emit VolatilityUpdated(_newVolatility, block.timestamp);
    }
    
    function getPrice() external view returns (uint256) {
        return ethPrice;
    }
    
    function getPriceWithTimestamp() external view returns (uint256 price, uint256 timestamp) {
        return (ethPrice, lastUpdated);
    }
    
    function getVolatility() external view returns (uint256) {
        return volatility;
    }
    
    // Calculate option premium using simplified Black-Scholes
    function calculatePremium(
        uint256 strikePrice,
        uint256 timeToExpiry, // in days
        bool isCall
    ) external view returns (uint256) {
        // Simplified premium calculation
        // In production, this would use proper Black-Scholes formula
        
        uint256 intrinsicValue = 0;
        if (isCall && ethPrice > strikePrice) {
            intrinsicValue = ethPrice - strikePrice;
        } else if (!isCall && strikePrice > ethPrice) {
            intrinsicValue = strikePrice - ethPrice;
        }
        
        // Time value based on volatility and time to expiry
        uint256 timeValue = (ethPrice * volatility * timeToExpiry) / (365 * 10000);
        
        return intrinsicValue + timeValue;
    }
    
    // Get current market data
    function getMarketData() external view returns (
        uint256 currentPrice,
        uint256 currentVolatility,
        uint256 timestamp
    ) {
        return (ethPrice, volatility, lastUpdated);
    }
}
