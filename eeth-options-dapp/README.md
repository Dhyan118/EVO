# E.V.O.
  Ether.fi Vault Options

> E.V.O. - Rysk-style options vault for EtherFi's eETH with covered calls and cash-secured puts

## 🎯 Features

- **Covered Calls**: Lock eETH collateral, earn USDT premium upfront
- **Cash-Secured Puts**: Lock USDT collateral, earn USDT premium upfront
- **Real-time APR Calculations**: Live premium and APR quotes
- **AI Trade Explainer**: Claude-powered explanations for each trade
- **Live Price Updates**: Auto-refresh every 20 seconds via Tatum.io
- **Wallet Integration**: RainbowKit + wagmi for seamless Web3 UX

## 📦 Tech Stack

- **Smart Contracts**: Solidity 0.8.20 + Hardhat
- **Backend**: Node.js + TypeScript + Express
- **Frontend**: Next.js 14 + React + TailwindCSS
- **Blockchain**: Local Hardhat Network + Tatum.io RPC
- **AI**: Claude API (Anthropic)
- **Wallet**: wagmi + viem + RainbowKit

## 🚀 Quick Start

### Prerequisites

```bash
# Install Node.js (v18+)
node --version  # v18+
npm --version   # or pnpm/yarn

# Install Hardhat globally (optional)
npm install -g hardhat
```

### 1. Start Local Blockchain

```bash
cd contracts

# Install dependencies
npm install

# Start Hardhat local network
npm run node
```

### 2. Deploy Smart Contracts

```bash
# In a new terminal, deploy to local network
cd contracts
npm run deploy:local
```

**Note**: Contract addresses are automatically updated in configuration files after deployment.

### 3. Backend API

```bash
cd backend

# Install dependencies
npm install

# Start development server
npm run dev

# Server runs on http://localhost:3001
```

### 4. Frontend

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
# For local development, these are pre-configured
PRIVATE_KEY=0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
TATUM_API_KEY=t-691017c88b3751570bbc3f71-4fbf4419b8fa4cbe95638f55
ETHERSCAN_API_KEY=your_etherscan_key
RPC_URL=http://127.0.0.1:8545
```

### Backend (`backend/.env`)

```bash
TATUM_API_KEY=t-691017c88b3751570bbc3f71-4fbf4419b8fa4cbe95638f55
CLAUDE_API_KEY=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
CONTRACT_ADDRESS=0xa513E6E4b8f2a923D98304ec87F64353C4D5C853
RPC_URL=http://127.0.0.1:8545
PORT=3001
EETH_ADDRESS=0x5FC8d32690cc91D4c39d9d3abcBD16989F875707
USDT_ADDRESS=0x0165878A594ca255338adfa4d48449f69242Eb8F
```

### Frontend (`frontend/.env.local`)

```bash
NEXT_PUBLIC_CONTRACT_ADDRESS=0xa513E6E4b8f2a923D98304ec87F64353C4D5C853
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=demo_project_id
NEXT_PUBLIC_EETH_ADDRESS=0x5FC8d32690cc91D4c39d9d3abcBD16989F875707
NEXT_PUBLIC_USDT_ADDRESS=0x0165878A594ca255338adfa4d48449f69242Eb8F
NEXT_PUBLIC_CHAIN_ID=31337
NEXT_PUBLIC_RPC_URL=http://127.0.0.1:8545
```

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

## 🔧 Local Development Setup

### MetaMask Configuration

1. **Add Hardhat Network to MetaMask:**
   - **Network Name**: `Hardhat Local`
   - **RPC URL**: `http://127.0.0.1:8545`
   - **Chain ID**: `31337`
   - **Currency Symbol**: `ETH`

2. **Import Test Account:**
   - **Private Key**: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`
   - **Address**: `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`

3. **Setup Test Tokens:**
   ```bash
   cd contracts
   node scripts/setup-account0.js
   ```

### Available Test Accounts

Hardhat provides 10 pre-funded accounts with 10,000 ETH each:
- Account 0: `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` (Deployer)
- Account 1: `0x70997970C51812dc3A010C7d01b50e0d17dc79C8`
- Account 2: `0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC`
- ... (see `node scripts/get-private-keys.js` for all accounts)

## 🏗️ Project Structure

```
eeth-options-dapp/
├── contracts/              # Hardhat smart contracts
│   ├── src/                # Contract source files
│   ├── scripts/            # Deployment & utility scripts
│   ├── test/               # Contract tests
│   ├── hardhat.config.js   # Hardhat configuration
│   └── package.json
├── backend/               # Express API server
│   ├── src/
│   │   ├── app.ts         # Main server file
│   │   ├── routes/        # API routes
│   │   ├── services/      # Business logic
│   │   └── utils/         # Utility functions
│   ├── package.json
│   └── tsconfig.json
└── frontend/              # Next.js app
    ├── src/
    │   ├── app/           # App router pages
    │   ├── components/    # React components
    │   ├── hooks/         # Custom hooks
    │   ├── lib/           # Utility libraries
    │   └── types/         # TypeScript types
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
npx hardhat test
```

### Network Status

```bash
cd contracts
node scripts/network-debug.js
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

1. Connect wallet (Hardhat Local Network)
2. Import test account with provided private key
3. Select option type (Covered Call / Cash-Secured Put)
4. Choose strike price
5. Enter collateral amount
6. View premium and APR
7. Read AI explanation
8. Execute trade

### Complete Application Test

```bash
# Test all endpoints
cd backend
npm test  # If test scripts are available

# Or manual testing
curl http://localhost:3001/api/prices
curl -X POST http://localhost:3001/api/quote -H "Content-Type: application/json" -d '{"product":"covered_call","collateralAmount":1,"strikePrice":3800,"expiryDate":"2025-12-09"}'
```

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

## 🔧 Troubleshooting

### Common Issues

**1. "Smart contracts not deployed" error:**
```bash
# Redeploy contracts
cd contracts
npm run deploy:local
```

**2. "Zero balances" in frontend:**
- Ensure MetaMask is connected to Hardhat network (Chain ID: 31337)
- Import the correct test account private key
- Run the token setup script:
  ```bash
  cd contracts
  node scripts/setup-account0.js
  ```

**3. "Network connection failed":**
- Ensure Hardhat node is running: `npm run node`
- Check RPC URL: `http://127.0.0.1:8545`
- Verify no other services are using port 8545

**4. "Backend API errors":**
- Restart backend server: `npm run dev`
- Check environment variables in `backend/.env`
- Verify contract addresses match deployment

**5. Node.js compatibility warnings:**
- Hardhat may show warnings with Node.js v23+
- These are non-critical and don't affect functionality
- Consider using Node.js v18 or v20 for best compatibility

## 🚧 Roadmap

### Phase 1: Core Functionality ✅
- [x] Smart contract deployment system
- [x] Local development environment
- [x] Frontend wallet integration
- [x] Backend API with price feeds
- [x] Options premium calculations
- [x] AI-powered trade explanations

### Phase 2: Enhanced Features
- [ ] Implement settlement logic in smart contracts
- [ ] Add position management dashboard
- [ ] Real-time position tracking
- [ ] Historical trade data
- [ ] Advanced risk metrics

### Phase 3: Production Ready
- [ ] Integrate Chainlink price oracles
- [ ] Add more expiry dates and strike prices
- [ ] Implement early close functionality
- [ ] Add historical APR charts
- [ ] Add TVL and protocol statistics
- [ ] Comprehensive testing suite
- [ ] Security audit
- [ ] Deploy to testnet
- [ ] Deploy to mainnet after audit

### Phase 4: Advanced Features
- [ ] Multi-asset support
- [ ] Automated market making
- [ ] Yield farming integration
- [ ] Mobile app development
- [ ] Advanced analytics dashboard

## 📄 License

MIT

## 🙏 Acknowledgments

- Inspired by [Rysk Finance](https://www.rysk.finance/)
- E.V.O. built for [EtherFi](https://www.ether.fi/) eETH
- Powered by [Tatum.io](https://tatum.io/) and [Anthropic Claude](https://www.anthropic.com/)