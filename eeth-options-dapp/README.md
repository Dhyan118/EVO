# E.V.O
  Ether.fi Vault Options

> Rysk-style options vault for EtherFi's eETH with covered calls and cash-secured puts

## 🎯 Features

- **Covered Calls**: Lock eETH collateral, earn USDT premium upfront
- **Cash-Secured Puts**: Lock USDT collateral, earn USDT premium upfront
- **Real-time APR Calculations**: Live premium and APR quotes
- **AI Trade Explainer**: Claude-powered explanations for each trade
- **Live Price Updates**: Auto-refresh every 20 seconds via Tatum.io
- **Wallet Integration**: RainbowKit + wagmi for seamless Web3 UX

## 📦 Tech Stack

- **Smart Contracts**: Solidity 0.8.20 + Foundry
- **Backend**: Node.js + TypeScript + Express
- **Frontend**: Next.js 14 + React + TailwindCSS
- **Blockchain**: Tatum.io RPC (Sepolia testnet)
- **AI**: Claude API (Anthropic)
- **Wallet**: wagmi + viem + RainbowKit

## 🚀 Quick Start

### Prerequisites

```bash
# Install Foundry
curl -L https://foundry.paradigm.xyz | bash
foundryup

# Install Node.js dependencies
node --version  # v18+
npm --version   # or pnpm/yarn
```

### 1. Smart Contracts

```bash
cd contracts

# Install dependencies
forge install OpenZeppelin/openzeppelin-contracts

# Build
forge build

# Test
forge test

# Deploy to Sepolia (update .env first with your PRIVATE_KEY)
forge script script/Deploy.s.sol \
  --rpc-url $RPC_URL \
  --broadcast \
  --verify
```

**Important**: After deployment, copy the contract address and update:
- `backend/.env` → `CONTRACT_ADDRESS=<deployed_address>`
- `frontend/.env.local` → `NEXT_PUBLIC_CONTRACT_ADDRESS=<deployed_address>`

### 2. Backend API

```bash
cd backend

# Install dependencies
npm install

# Start development server
npm run dev

# Server runs on http://localhost:3001
```

### 3. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# App runs on http://localhost:3000
```

## 🔑 Environment Variables

### Contracts (`contracts/.env`)

```bash
PRIVATE_KEY=your_wallet_private_key
TATUM_API_KEY=t-691017c88b3751570bbc3f71-7a806e417584474db352c86c
ETHERSCAN_API_KEY=your_etherscan_key
RPC_URL=https://api.tatum.io/v3/blockchain/node/ethereum-sepolia/YOUR_TATUM_KEY
```

### Backend (`backend/.env`)

```bash
TATUM_API_KEY=t-691017c88b3751570bbc3f71-7a806e417584474db352c86c
CLAUDE_API_KEY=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
CONTRACT_ADDRESS=<deployed_contract_address>
RPC_URL=https://api.tatum.io/v3/blockchain/node/ethereum-sepolia/t-691017c88b3751570bbc3f71-7a806e417584474db352c86c
PORT=3001
```

### Frontend (`frontend/.env.local`)

```bash
NEXT_PUBLIC_CONTRACT_ADDRESS=<deployed_contract_address>
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=get_from_walletconnect_cloud
```

**Get WalletConnect Project ID**: https://cloud.walletconnect.com/

## 📊 APR Formula

```
APR = (premium_usdt / collateral_value_usd) × (365 / days_to_expiry) × 100
```

**For Covered Calls**:
```
collateral_value_usd = collateral_amount_eeth × current_price_usd
```

**For Cash-Secured Puts**:
```
collateral_value_usd = collateral_amount_usdt
```

## 🏗️ Project Structure

```
eeth-options-dapp/
├── contracts/              # Foundry smart contracts
│   ├── src/
│   │   ├── EethOptionsVault.sol
│   │   ├── interfaces/
│   │   └── libraries/
│   ├── script/Deploy.s.sol
│   ├── test/
│   └── foundry.toml
├── backend/               # Express API server
│   ├── src/
│   │   ├── app.ts
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── package.json
│   └── tsconfig.json
└── frontend/              # Next.js app
    ├── src/
    │   ├── app/
    │   ├── components/
    │   ├── hooks/
    │   ├── lib/
    │   └── types/
    ├── package.json
    └── next.config.mjs
```

## 🔒 Security Notes

⚠️ **IMPORTANT**: The API keys in this repo are for demonstration only. In production:

1. **Never commit real keys** to version control
2. **Rotate all keys** immediately after testing
3. **Use environment variables** for all secrets
4. **Deploy on testnet first** before mainnet
5. **Audit contracts** before production deployment
6. **Add rate limiting** to backend API
7. **Use proper access controls** on smart contracts

## 🧪 Testing

### Smart Contracts

```bash
cd contracts
forge test -vvv
```

### Backend

```bash
cd backend

# Test price endpoint
curl http://localhost:3001/api/prices

# Test quote endpoint
curl -X POST http://localhost:3001/api/quote \
  -H "Content-Type: application/json" \
  -d '{"product":"covered_call","collateralAmount":1,"strikePrice":3500,"expiryDate":"2025-11-28"}'
```

### Frontend

1. Connect wallet (Sepolia testnet)
2. Select option type (Covered Call / Cash-Secured Put)
3. Choose strike price
4. Enter collateral amount
5. View premium and APR
6. Read AI explanation
7. Execute trade

## 📝 API Endpoints

### `GET /api/prices`

Returns current eETH price and available strike prices with APRs.

### `POST /api/quote`

Calculates premium and APR for a specific trade.

**Request**:
```json
{
  "product": "covered_call",
  "collateralAmount": 1.0,
  "strikePrice": 3500,
  "expiryDate": "2025-11-28"
}
```

**Response**:
```json
{
  "premium": 45.67,
  "apr": "12.34",
  "currentPrice": 3377.75,
  "daysToExpiry": 20
}
```

### `POST /api/explain-trade`

Generates AI-powered explanation for a trade using Claude.

## 🚧 Roadmap

- [ ] Implement settlement logic in smart contracts
- [ ] Add position management dashboard
- [ ] Integrate Chainlink price oracles
- [ ] Add more expiry dates and strike prices
- [ ] Implement early close functionality
- [ ] Add historical APR charts
- [ ] Add TVL and protocol statistics
- [ ] Deploy to mainnet after audit

## 📄 License

MIT

## 🙏 Acknowledgments

- Inspired by [Rysk Finance](https://www.rysk.finance/)
- Built for [EtherFi](https://www.ether.fi/) eETH
- Powered by [Tatum.io](https://tatum.io/) and [Anthropic Claude](https://www.anthropic.com/)