import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { ethers } from 'ethers';
import Anthropic from '@anthropic-ai/sdk';
import axios from 'axios';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const TATUM_API_KEY = process.env.TATUM_API_KEY!;
const CLAUDE_API_KEY = process.env.CLAUDE_API_KEY!;
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000';

// Use local RPC for blockchain data
const RPC_URL = process.env.RPC_URL || 'http://127.0.0.1:8545';
const provider = new ethers.JsonRpcProvider(RPC_URL);

const anthropic = new Anthropic({ apiKey: CLAUDE_API_KEY });

// Live price cache
let cachedPrice = 3546.32;
let lastPriceUpdate = 0;

const CONTRACT_ABI = [
  "function getQuoteCoveredCall(uint256 amountEeth, uint256 strikePrice, uint256 currentPrice, uint256 daysToExpiry) view returns (uint256)",
  "function getQuoteCashSecuredPut(uint256 amountUSDT, uint256 strikePrice, uint256 currentPrice, uint256 daysToExpiry) view returns (uint256)",
];

const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

function calculateAPR(premiumUSDT: number, collateralValue: number, daysToExpiry: number): number {
  return (premiumUSDT / collateralValue) * (365 / daysToExpiry) * 100;
}

async function getCurrentPrice(): Promise<number> {
  const now = Date.now();
  
  // Cache price for 30 seconds to avoid too many API calls
  if (now - lastPriceUpdate < 30000 && cachedPrice) {
    return cachedPrice;
  }

  try {
    // Fetch live ETH price from Tatum API
    const response = await axios.get('https://api.tatum.io/v3/tatum/rate/ETH/USD', {
      headers: {
        'x-api-key': TATUM_API_KEY
      }
    });

    const price = parseFloat(response.data.value);
    console.log(`📈 Live ETH Price: $${price.toFixed(2)}`);
    
    cachedPrice = price;
    lastPriceUpdate = now;
    
    return price;
  } catch (error) {
    console.error('Error fetching ETH price from Tatum:', error);
    
    // Fallback to CoinGecko if Tatum fails
    try {
      const fallbackResponse = await axios.get('https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd');
      const fallbackPrice = fallbackResponse.data.ethereum.usd;
      console.log(`📈 Fallback ETH Price: $${fallbackPrice.toFixed(2)}`);
      
      cachedPrice = fallbackPrice;
      lastPriceUpdate = now;
      
      return fallbackPrice;
    } catch (fallbackError) {
      console.error('Fallback price fetch failed:', fallbackError);
      // Return cached price or default
      return cachedPrice || 3546.32;
    }
  }
}

app.post('/api/quote', async (req, res) => {
  try {
    const { product, collateralAmount, strikePrice, expiryDate } = req.body;

    const currentPrice = await getCurrentPrice();
    const daysToExpiry = Math.ceil((new Date(expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

    let premium: bigint;
    let collateralValueUSD: number;

    if (product === 'covered_call') {
      const amountWei = ethers.parseEther(collateralAmount.toString());
      const strikePriceScaled = ethers.parseUnits(strikePrice.toString(), 8);
      const currentPriceScaled = ethers.parseUnits(currentPrice.toString(), 8);
      
      premium = await contract.getQuoteCoveredCall(amountWei, strikePriceScaled, currentPriceScaled, daysToExpiry);
      collateralValueUSD = collateralAmount * currentPrice;
    } else {
      const amountUSDT = ethers.parseUnits(collateralAmount.toString(), 6);
      const strikePriceScaled = ethers.parseUnits(strikePrice.toString(), 8);
      const currentPriceScaled = ethers.parseUnits(currentPrice.toString(), 8);
      
      premium = await contract.getQuoteCashSecuredPut(amountUSDT, strikePriceScaled, currentPriceScaled, daysToExpiry);
      collateralValueUSD = collateralAmount;
    }

    const premiumUSDT = Number(ethers.formatUnits(premium, 6));
    const apr = calculateAPR(premiumUSDT, collateralValueUSD, daysToExpiry);

    res.json({ premium: premiumUSDT, apr: apr.toFixed(2), currentPrice, daysToExpiry });
  } catch (error) {
    console.error('Quote error:', error);
    res.status(500).json({ error: 'Failed to get quote' });
  }
});

app.post('/api/explain-trade', async (req, res) => {
  try {
    const trade = req.body;
    
    if (!trade.product || !trade.collateral_amount || !trade.strike_price) {
      return res.status(400).json({ error: 'Invalid trade data' });
    }

    const prompt = `You are a DeFi options expert. Explain this ${trade.product.replace('_', ' ')} trade in simple terms.

TRADE DETAILS:
- Product: ${trade.product.replace('_', ' ')}
- Underlying: ${trade.underlying}
- Collateral: ${trade.collateral_amount} ${trade.collateral_token}
- Premium received: ${trade.premium_amount} ${trade.premium_token}
- Strike price: $${trade.strike_price}
- Current price: $${trade.current_price}
- Expiry: ${trade.expiry_date} (${trade.days_to_expiry} days)
- APR: ${trade.apr}%

Please explain:
1. IN ONE SENTENCE: What is the user doing?
2. WHAT HAPPENS NOW: Explain the immediate premium receipt
3. IF PRICE BELOW STRIKE AT EXPIRY: What happens to their position?
4. IF PRICE ABOVE STRIKE AT EXPIRY: What happens to their position?
5. APR CALCULATION: Show the math step-by-step using the actual numbers
6. RISK vs REWARD: Brief summary in 2-3 sentences

Format your response clearly with these exact headings. Use simple language a beginner can understand.`;

    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }],
    });

    const explanation = response.content[0].type === 'text' ? response.content[0].text : 'Unable to generate explanation';
    res.json({ explanation });
  } catch (error) {
    console.error('Explain error:', error);
    res.status(500).json({ error: 'Failed to generate explanation' });
  }
});

app.get('/api/prices', async (req, res) => {
  try {
    const currentPrice = await getCurrentPrice();
    const strikes = [];
    const basePrice = currentPrice;
    
    for (let i = 1; i <= 3; i++) {
      const strike = Math.round(basePrice * (1 + 0.05 * i));
      const mockAPR = 8 + Math.random() * 12;
      strikes.push({ strike, type: 'call', apr: mockAPR.toFixed(2), moneyness: 'OTM' });
    }
    
    for (let i = 1; i <= 3; i++) {
      const strike = Math.round(basePrice * (1 - 0.05 * i));
      const mockAPR = 6 + Math.random() * 10;
      strikes.push({ strike, type: 'put', apr: mockAPR.toFixed(2), moneyness: 'OTM' });
    }
    
    res.json({ currentPrice, lastUpdate: new Date().toISOString(), strikes });
  } catch (error) {
    console.error('Price feed error:', error);
    res.status(500).json({ error: 'Failed to get prices' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on port ${PORT}`);
  console.log(`📡 RPC: ${RPC_URL.substring(0, 50)}...`);
  console.log(`🤖 Claude API: Connected`);
  console.log(`📝 Contract: ${CONTRACT_ADDRESS}`);
});