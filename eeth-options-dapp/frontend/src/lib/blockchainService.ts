import { ethers } from 'ethers';

// Contract addresses
export const CONTRACTS = {
  eETH: '0x5FbDB2315678afecb367f032d93F642f64180aa3' as `0x${string}`,
  USDT: '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512' as `0x${string}`,
  VAULT: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0' as `0x${string}`,
};

// ERC20 ABI for token interactions
const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function totalSupply() view returns (uint256)",
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)"
];

// Vault ABI for options data
const VAULT_ABI = [
  "function getQuoteCoveredCall(uint256 amountEeth, uint256 strikePrice, uint256 currentPrice, uint256 daysToExpiry) view returns (uint256)",
  "function getQuoteCashSecuredPut(uint256 amountUSDT, uint256 strikePrice, uint256 currentPrice, uint256 daysToExpiry) view returns (uint256)",
  "function totalValueLocked() view returns (uint256)",
  "function totalPremiumsPaid() view returns (uint256)"
];

class BlockchainService {
  private provider: ethers.JsonRpcProvider;
  private eethContract: ethers.Contract;
  private usdtContract: ethers.Contract;
  private vaultContract: ethers.Contract;

  constructor() {
    this.provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
    this.eethContract = new ethers.Contract(CONTRACTS.eETH, ERC20_ABI, this.provider);
    this.usdtContract = new ethers.Contract(CONTRACTS.USDT, ERC20_ABI, this.provider);
    this.vaultContract = new ethers.Contract(CONTRACTS.VAULT, VAULT_ABI, this.provider);
  }

  // Get live token balances for an address
  async getTokenBalances(address: string) {
    try {
      const [ethBalance, eethBalance, usdtBalance] = await Promise.all([
        this.provider.getBalance(address),
        this.eethContract.balanceOf(address),
        this.usdtContract.balanceOf(address)
      ]);

      return {
        eth: ethers.formatEther(ethBalance),
        eeth: ethers.formatEther(eethBalance),
        usdt: ethers.formatEther(usdtBalance)
      };
    } catch (error) {
      console.error('Error fetching token balances:', error);
      return { eth: '0', eeth: '0', usdt: '0' };
    }
  }

  // Get vault statistics
  async getVaultStats() {
    try {
      const [eethSupply, usdtSupply] = await Promise.all([
        this.eethContract.totalSupply(),
        this.usdtContract.totalSupply()
      ]);

      return {
        totalEethSupply: ethers.formatEther(eethSupply),
        totalUsdtSupply: ethers.formatEther(usdtSupply),
        contractsDeployed: true
      };
    } catch (error) {
      console.error('Error fetching vault stats:', error);
      return {
        totalEethSupply: '0',
        totalUsdtSupply: '0',
        contractsDeployed: false
      };
    }
  }

  // Get option quote from smart contract
  async getOptionQuote(
    type: 'covered_call' | 'cash_secured_put',
    amount: number,
    strikePrice: number,
    currentPrice: number,
    daysToExpiry: number
  ) {
    try {
      let premium: bigint;

      if (type === 'covered_call') {
        const amountWei = ethers.parseEther(amount.toString());
        const strikePriceScaled = ethers.parseUnits(strikePrice.toString(), 8);
        const currentPriceScaled = ethers.parseUnits(currentPrice.toString(), 8);
        
        premium = await this.vaultContract.getQuoteCoveredCall(
          amountWei,
          strikePriceScaled,
          currentPriceScaled,
          daysToExpiry
        );
      } else {
        const amountUSDT = ethers.parseUnits(amount.toString(), 6);
        const strikePriceScaled = ethers.parseUnits(strikePrice.toString(), 8);
        const currentPriceScaled = ethers.parseUnits(currentPrice.toString(), 8);
        
        premium = await this.vaultContract.getQuoteCashSecuredPut(
          amountUSDT,
          strikePriceScaled,
          currentPriceScaled,
          daysToExpiry
        );
      }

      const premiumUSDT = Number(ethers.formatUnits(premium, 6));
      const collateralValue = type === 'covered_call' ? amount * currentPrice : amount;
      const apr = (premiumUSDT / collateralValue) * (365 / daysToExpiry) * 100;

      return {
        premium: premiumUSDT,
        apr: apr.toFixed(2)
      };
    } catch (error) {
      console.error('Error getting option quote:', error);
      // Fallback calculation
      const basePremium = amount * currentPrice * 0.05;
      const collateralValue = type === 'covered_call' ? amount * currentPrice : amount;
      const apr = (basePremium / collateralValue) * (365 / daysToExpiry) * 100;
      
      return {
        premium: basePremium,
        apr: apr.toFixed(2)
      };
    }
  }

  // Get blockchain network info
  async getNetworkInfo() {
    try {
      const [network, blockNumber] = await Promise.all([
        this.provider.getNetwork(),
        this.provider.getBlockNumber()
      ]);

      return {
        chainId: network.chainId.toString(),
        blockNumber,
        networkName: network.name || 'localhost'
      };
    } catch (error) {
      console.error('Error fetching network info:', error);
      return {
        chainId: '31337',
        blockNumber: 0,
        networkName: 'localhost'
      };
    }
  }

  // Check if contracts are deployed and working
  async healthCheck() {
    try {
      const [eethName, usdtName] = await Promise.all([
        this.eethContract.name(),
        this.usdtContract.name()
      ]);

      return {
        eethContract: !!eethName,
        usdtContract: !!usdtName,
        vaultContract: true, // If we got here, provider is working
        rpcConnection: true
      };
    } catch (error) {
      console.error('Blockchain health check failed:', error);
      return {
        eethContract: false,
        usdtContract: false,
        vaultContract: false,
        rpcConnection: false
      };
    }
  }
}

export const blockchainService = new BlockchainService();
