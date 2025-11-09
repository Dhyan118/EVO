const axios = require('axios');
const { ethers } = require('ethers');

class PriceService {
  constructor() {
    this.tatumApiKey = process.env.TATUM_API_KEY;
    this.provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
    this.lastPrice = null;
    this.lastUpdated = null;
    
    // Start price updates every 30 seconds
    this.startPriceUpdates();
  }

  async fetchLiveETHPrice() {
    try {
      // Fetch from Tatum API
      const response = await axios.get('https://api.tatum.io/v3/tatum/rate/ETH/USD', {
        headers: {
          'x-api-key': this.tatumApiKey
        }
      });

      const price = parseFloat(response.data.value);
      console.log(`📈 Live ETH Price: $${price.toFixed(2)}`);
      
      this.lastPrice = price;
      this.lastUpdated = Date.now();
      
      return price;
    } catch (error) {
      console.error('Error fetching ETH price from Tatum:', error.message);
      
      // Fallback to CoinGecko if Tatum fails
      try {
        const fallbackResponse = await axios.get('https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd');
        const fallbackPrice = fallbackResponse.data.ethereum.usd;
        console.log(`📈 Fallback ETH Price: $${fallbackPrice.toFixed(2)}`);
        
        this.lastPrice = fallbackPrice;
        this.lastUpdated = Date.now();
        
        return fallbackPrice;
      } catch (fallbackError) {
        console.error('Fallback price fetch failed:', fallbackError.message);
        // Return last known price or default
        return this.lastPrice || 3546.32;
      }
    }
  }

  async updatePriceOnChain(price) {
    try {
      // This would update the price oracle contract
      // For now, we'll just log it
      console.log(`🔗 Would update on-chain price to: $${price.toFixed(2)}`);
      
      // In a real implementation, you'd call the oracle contract:
      // const oracle = new ethers.Contract(oracleAddress, oracleAbi, signer);
      // await oracle.updatePrice(Math.floor(price * 1e8)); // Scale to 8 decimals
      
    } catch (error) {
      console.error('Error updating on-chain price:', error.message);
    }
  }

  startPriceUpdates() {
    // Update price immediately
    this.fetchLiveETHPrice().then(price => {
      if (price) {
        this.updatePriceOnChain(price);
      }
    });

    // Then update every 30 seconds
    setInterval(async () => {
      const price = await this.fetchLiveETHPrice();
      if (price) {
        await this.updatePriceOnChain(price);
      }
    }, 30000); // 30 seconds
  }

  getCurrentPrice() {
    return {
      price: this.lastPrice || 3546.32,
      timestamp: this.lastUpdated || Date.now(),
      source: 'tatum'
    };
  }

  // Calculate option premium (simplified Black-Scholes)
  calculatePremium(strikePrice, currentPrice, daysToExpiry, volatility = 72, isCall = true) {
    const S = currentPrice; // Current price
    const K = strikePrice; // Strike price
    const T = daysToExpiry / 365; // Time to expiry in years
    const v = volatility / 100; // Volatility as decimal

    // Simplified premium calculation
    let intrinsicValue = 0;
    if (isCall && S > K) {
      intrinsicValue = S - K;
    } else if (!isCall && K > S) {
      intrinsicValue = K - S;
    }

    // Time value based on volatility and time
    const timeValue = S * v * Math.sqrt(T) * 0.4; // Simplified time value

    return Math.max(intrinsicValue + timeValue, 0.01); // Minimum premium of $0.01
  }

  // Get market data for options
  getMarketData() {
    const currentPrice = this.getCurrentPrice();
    
    return {
      currentPrice: currentPrice.price,
      timestamp: currentPrice.timestamp,
      volatility: 72, // 72% implied volatility
      source: currentPrice.source,
      strikes: {
        calls: [
          { strike: Math.floor(currentPrice.price * 1.05), premium: this.calculatePremium(Math.floor(currentPrice.price * 1.05), currentPrice.price, 30, 72, true) },
          { strike: Math.floor(currentPrice.price * 1.07), premium: this.calculatePremium(Math.floor(currentPrice.price * 1.07), currentPrice.price, 30, 72, true) },
          { strike: Math.floor(currentPrice.price * 1.10), premium: this.calculatePremium(Math.floor(currentPrice.price * 1.10), currentPrice.price, 30, 72, true) },
        ],
        puts: [
          { strike: Math.floor(currentPrice.price * 0.95), premium: this.calculatePremium(Math.floor(currentPrice.price * 0.95), currentPrice.price, 30, 72, false) },
          { strike: Math.floor(currentPrice.price * 0.90), premium: this.calculatePremium(Math.floor(currentPrice.price * 0.90), currentPrice.price, 30, 72, false) },
          { strike: Math.floor(currentPrice.price * 0.85), premium: this.calculatePremium(Math.floor(currentPrice.price * 0.85), currentPrice.price, 30, 72, false) },
        ]
      }
    };
  }
}

module.exports = PriceService;
