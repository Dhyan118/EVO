// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
// THIS IS THE FIX: The path changed from 'security/' to 'utils/' in OpenZeppelin v5
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract EethOptionsVault is ReentrancyGuard, Ownable {
    IERC20 public immutable eETH;
    IERC20 public immutable USDT;
    
    uint256 public constant PRICE_DECIMALS = 8;
    uint256 public constant BASIS_POINTS = 10000;
    uint256 public positionCounter;
    
    struct Position {
        address owner;
        bool isCoveredCall;
        uint256 collateralAmount;
        uint256 strikePrice;
        uint256 premium;
        uint256 expiry;
        bool isActive;
        bool isSettled;
    }
    
    mapping(uint256 => Position) public positions;
    mapping(address => uint256[]) public userPositions;
    
    event CoveredCallOpened(
        uint256 indexed positionId,
        address indexed owner,
        uint256 collateralAmount,
        uint256 strikePrice,
        uint256 premium,
        uint256 expiry
    );
    
    event CashSecuredPutOpened(
        uint256 indexed positionId,
        address indexed owner,
        uint256 collateralAmount,
        uint256 strikePrice,
        uint256 premium,
        uint256 expiry
    );
    
    constructor(address _eETH, address _USDT) Ownable(msg.sender) {
        eETH = IERC20(_eETH);
        USDT = IERC20(_USDT);
    }
    
    function getQuoteCoveredCall(
        uint256 amountEeth,
        uint256 strikePrice,
        uint256 currentPrice,
        uint256 daysToExpiry
    ) public pure returns (uint256 premium) {
        uint256 moneyness = (strikePrice * 100) / currentPrice;
        uint256 timeFactor = daysToExpiry > 30 ? 500 : 200;
        
        if (moneyness > 110) {
            premium = (amountEeth * currentPrice * timeFactor) / (BASIS_POINTS * 10**8);
        } else {
            premium = (amountEeth * currentPrice * (timeFactor + 300)) / (BASIS_POINTS * 10**8);
        }
        
        return premium;
    }
    
    function getQuoteCashSecuredPut(
        uint256 amountUSDT,
        uint256 strikePrice,
        uint256 currentPrice,
        uint256 daysToExpiry
    ) public pure returns (uint256 premium) {
        uint256 moneyness = (strikePrice * 100) / currentPrice;
        uint256 timeFactor = daysToExpiry > 30 ? 400 : 150;
        
        if (moneyness < 90) {
            premium = (amountUSDT * timeFactor) / BASIS_POINTS;
        } else {
            premium = (amountUSDT * (timeFactor + 250)) / BASIS_POINTS;
        }
        
        return premium;
    }
    
    function openCoveredCall(
        uint256 amountEeth,
        uint256 strikePrice,
        uint256 currentPrice,
        uint256 expiryTimestamp
    ) external nonReentrant returns (uint256 positionId) {
        require(amountEeth > 0, "Invalid amount");
        require(expiryTimestamp > block.timestamp, "Invalid expiry");
        
        uint256 daysToExpiry = (expiryTimestamp - block.timestamp) / 1 days;
        uint256 premium = getQuoteCoveredCall(amountEeth, strikePrice, currentPrice, daysToExpiry);
        
        require(eETH.transferFrom(msg.sender, address(this), amountEeth), "Transfer failed");
        require(USDT.transfer(msg.sender, premium), "Premium transfer failed");
        
        positionId = ++positionCounter;
        positions[positionId] = Position({
            owner: msg.sender,
            isCoveredCall: true,
            collateralAmount: amountEeth,
            strikePrice: strikePrice,
            premium: premium,
            expiry: expiryTimestamp,
            isActive: true,
            isSettled: false
        });
        
        userPositions[msg.sender].push(positionId);
        
        emit CoveredCallOpened(positionId, msg.sender, amountEeth, strikePrice, premium, expiryTimestamp);
    }
    
    function openCashSecuredPut(
        uint256 amountUSDT,
        uint256 strikePrice,
        uint256 currentPrice,
        uint256 expiryTimestamp
    ) external nonReentrant returns (uint256 positionId) {
        require(amountUSDT > 0, "Invalid amount");
        require(expiryTimestamp > block.timestamp, "Invalid expiry");
        
        uint256 daysToExpiry = (expiryTimestamp - block.timestamp) / 1 days;
        uint256 premium = getQuoteCashSecuredPut(amountUSDT, strikePrice, currentPrice, daysToExpiry);
        
        require(USDT.transferFrom(msg.sender, address(this), amountUSDT), "Transfer failed");
        require(USDT.transfer(msg.sender, premium), "Premium transfer failed");
        
        positionId = ++positionCounter;
        positions[positionId] = Position({
            owner: msg.sender,
            isCoveredCall: false,
            collateralAmount: amountUSDT,
            strikePrice: strikePrice,
            premium: premium,
            expiry: expiryTimestamp,
            isActive: true,
            isSettled: false
        });
        
        userPositions[msg.sender].push(positionId);
        
        emit CashSecuredPutOpened(positionId, msg.sender, amountUSDT, strikePrice, premium, expiryTimestamp);
    }
    
    function getUserPositions(address user) external view returns (uint256[] memory) {
        return userPositions[user];
    }
}
