export const VAULT_ADDRESS = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000') as `0x${string}`;

export const VAULT_ABI = [
  {
    "inputs": [
      { "internalType": "uint256", "name": "amountEeth", "type": "uint256" },
      { "internalType": "uint256", "name": "strikePrice", "type": "uint256" },
      { "internalType": "uint256", "name": "currentPrice", "type": "uint256" },
      { "internalType": "uint256", "name": "daysToExpiry", "type": "uint256" }
    ],
    "name": "getQuoteCoveredCall",
    "outputs": [{ "internalType": "uint256", "name": "premium", "type": "uint256" }],
    "stateMutability": "pure",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "amountUSDT", "type": "uint256" },
      { "internalType": "uint256", "name": "strikePrice", "type": "uint256" },
      { "internalType": "uint256", "name": "currentPrice", "type": "uint256" },
      { "internalType": "uint256", "name": "daysToExpiry", "type": "uint256" }
    ],
    "name": "getQuoteCashSecuredPut",
    "outputs": [{ "internalType": "uint256", "name": "premium", "type": "uint256" }],
    "stateMutability": "pure",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "amountEeth", "type": "uint256" },
      { "internalType": "uint256", "name": "strikePrice", "type": "uint256" },
      { "internalType": "uint256", "name": "currentPrice", "type": "uint256" },
      { "internalType": "uint256", "name": "expiryTimestamp", "type": "uint256" }
    ],
    "name": "openCoveredCall",
    "outputs": [{ "internalType": "uint256", "name": "positionId", "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "amountUSDT", "type": "uint256" },
      { "internalType": "uint256", "name": "strikePrice", "type": "uint256" },
      { "internalType": "uint256", "name": "currentPrice", "type": "uint256" },
      { "internalType": "uint256", "name": "expiryTimestamp", "type": "uint256" }
    ],
    "name": "openCashSecuredPut",
    "outputs": [{ "internalType": "uint256", "name": "positionId", "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "function"
  }
] as const;