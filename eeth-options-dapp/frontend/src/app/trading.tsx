'use client';

import { useState, useEffect } from 'react';
import { useAccount, useBalance, useWriteContract } from 'wagmi';
import { formatEther, parseEther } from 'viem';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import Link from 'next/link';

// Contract addresses from deployment
const CONTRACTS = {
  eETH: '0x5FbDB2315678afecb367f032d93F642f64180aa3' as `0x${string}`,
  USDT: '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512' as `0x${string}`,
  VAULT: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0' as `0x${string}`,
};

const ERC20_ABI = [
  {
    "inputs": [{"name": "to", "type": "address"}, {"name": "amount", "type": "uint256"}],
    "name": "mint",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
] as const;

export default function TradingInterface() {
  const { address, isConnected } = useAccount();
  const [activeStrategy, setActiveStrategy] = useState(0);
  const [strikePrice, setStrikePrice] = useState(3800);
  const [daysToExpiry, setDaysToExpiry] = useState(30);
  const [ethAmount, setEthAmount] = useState(1.0);
  const [currentPrice, setCurrentPrice] = useState(3546.32);
  const [blockchainData, setBlockchainData] = useState({
    networkInfo: { chainId: '31337', blockNumber: 0, networkName: 'localhost' },
    vaultStats: { totalEethSupply: '0', totalUsdtSupply: '0', contractsDeployed: false },
    healthCheck: { eethContract: false, usdtContract: false, vaultContract: false, rpcConnection: false }
  });

  // Wallet balances
  const { data: ethBalance } = useBalance({ address });
  const { data: eethBalance } = useBalance({ address, token: CONTRACTS.eETH });
  const { data: usdtBalance } = useBalance({ address, token: CONTRACTS.USDT });

  // Contract interactions
  const { writeContract } = useWriteContract();

  // Fetch live price and blockchain data
  useEffect(() => {
    const fetchLiveData = async () => {
      try {
        // Fetch live price
        const priceResponse = await fetch('http://localhost:3001/api/prices');
        const priceData = await priceResponse.json();
        setCurrentPrice(priceData.currentPrice);

        // Fetch blockchain data if we have the service
        if (typeof window !== 'undefined' && address) {
          // Import blockchain service dynamically
          const { blockchainService } = await import('../lib/blockchainService');
          
          const [networkInfo, vaultStats, healthCheck] = await Promise.all([
            blockchainService.getNetworkInfo(),
            blockchainService.getVaultStats(),
            blockchainService.healthCheck()
          ]);

          setBlockchainData({ networkInfo, vaultStats, healthCheck });
        }
      } catch (error) {
        console.error('Failed to fetch live data:', error);
      }
    };

    // Fetch immediately
    fetchLiveData();
    
    // Then fetch every 30 seconds
    const interval = setInterval(fetchLiveData, 30000);
    
    return () => clearInterval(interval);
  }, [address]);

  // Calculate premium and APR based on inputs
  const premium = ethAmount * currentPrice * 0.05; // 5% base premium
  const apr = (premium / (ethAmount * currentPrice)) * (365 / daysToExpiry) * 100;

  const stakeEth = async () => {
    if (!address) return;
    try {
      await writeContract({
        address: CONTRACTS.eETH,
        abi: ERC20_ABI,
        functionName: 'mint',
        args: [address, parseEther(ethAmount.toString())],
      });
    } catch (error) {
      console.error('Staking failed:', error);
    }
  };

  const mintUsdt = async () => {
    if (!address) return;
    const usdtAmount = ethAmount * currentPrice;
    try {
      await writeContract({
        address: CONTRACTS.USDT,
        abi: ERC20_ABI,
        functionName: 'mint',
        args: [address, parseEther(usdtAmount.toString())],
      });
    } catch (error) {
      console.error('USDT minting failed:', error);
    }
  };

  const executeTrade = async () => {
    if (!address) return;
    if (activeStrategy === 0) {
      alert(`Opening Covered Call: ${ethAmount} eETH collateral, $${strikePrice} strike, ${premium.toFixed(2)} USDT premium`);
    } else {
      const usdtCollateral = ethAmount * strikePrice;
      alert(`Opening Cash Secured Put: ${usdtCollateral.toFixed(2)} USDT collateral, $${strikePrice} strike, ${premium.toFixed(2)} USDT premium`);
    }
  };

  if (!isConnected) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: 'var(--bg-primary)', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        flexDirection: 'column',
        gap: '2rem'
      }}>
        <h1 style={{ 
          fontFamily: 'var(--font-display)', 
          fontSize: '3rem', 
          color: 'var(--text-primary)',
          marginBottom: '1rem'
        }}>
          E.V.O Options Vault
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          Connect your wallet to start earning premium on your eETH or USDT
        </p>
        <ConnectButton />
      </div>
    );
  }

  const strategies = ['Covered Call', 'Cash Secured Put'];

  return (
    <>
      {/* Header with Network Selector */}
      <div className="header">
        <div className="header-content">
          <div className="logo" style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
            E.V.O Options
          </div>
          <div className="network-selector">
            <div className="network-dropdown">
              <div className="network-icon"></div>
              <span style={{ fontWeight: 600 }}>Hardhat</span>
              <span style={{ color: 'var(--text-tertiary)' }}>▼</span>
            </div>
            <div className="network-dropdown">
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                {ethBalance ? `${parseFloat(formatEther(ethBalance.value)).toFixed(3)} ETH` : '0 ETH'}
              </span>
            </div>
            <div className="network-dropdown">
              <span style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>Block:</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                {blockchainData.networkInfo.blockNumber}
              </span>
            </div>
            <Link href="/admin" className="network-dropdown" style={{ textDecoration: 'none', color: 'inherit' }}>
              <span style={{ fontWeight: 600 }}>Admin</span>
            </Link>
            <div className="network-dropdown" style={{ background: 'var(--gradient-primary)', color: 'var(--bg-primary)' }}>
              <ConnectButton />
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {/* Strategy Selection Tabs */}
        <div className="strategy-tabs">
          {strategies.map((strategy, index) => (
            <button 
              key={index}
              className={`strategy-tab ${activeStrategy === index ? 'active' : ''}`}
              onClick={() => setActiveStrategy(index)}
            >
              {strategy}
            </button>
          ))}
        </div>

        {/* Main Trading Interface */}
        <div className="trading-interface">
          {/* Left Column - Strategy Configuration */}
          <div className="option-strategy-card">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: 'var(--space-lg)' }}>
              {strategies[activeStrategy]} Strategy
            </h2>

            {/* Current Price Display */}
            <div className="price-display">
              <div className="price-label">Current ETH Price</div>
              <div className="price-value">
                ${currentPrice.toFixed(2)}
                <span className="price-change price-up">+2.45%</span>
              </div>
            </div>

            {/* Comprehensive Wallet & Blockchain Data */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
              <div style={{ background: 'var(--bg-input)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: 'var(--space-xs)' }}>ETH Balance</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {ethBalance ? parseFloat(formatEther(ethBalance.value)).toFixed(3) : '0.000'}
                </div>
                <div style={{ fontSize: '0.625rem', color: 'var(--text-tertiary)', marginTop: 'var(--space-xs)' }}>
                  ≈ ${ethBalance ? (parseFloat(formatEther(ethBalance.value)) * currentPrice).toFixed(0) : '0'} USD
                </div>
              </div>
              <div style={{ background: 'var(--bg-input)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: 'var(--space-xs)' }}>eETH Balance</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--accent-primary)' }}>
                  {eethBalance ? parseFloat(formatEther(eethBalance.value)).toFixed(3) : '0.000'}
                </div>
                <div style={{ fontSize: '0.625rem', color: 'var(--text-tertiary)', marginTop: 'var(--space-xs)' }}>
                  Collateral Available
                </div>
              </div>
              <div style={{ background: 'var(--bg-input)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-default)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginBottom: 'var(--space-xs)' }}>USDT Balance</div>
                <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--accent-success)' }}>
                  {usdtBalance ? parseFloat(formatEther(usdtBalance.value)).toFixed(2) : '0.00'}
                </div>
                <div style={{ fontSize: '0.625rem', color: 'var(--text-tertiary)', marginTop: 'var(--space-xs)' }}>
                  Put Collateral
                </div>
              </div>
            </div>

            {/* Blockchain Network Status */}
            <div style={{ background: 'var(--bg-input)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-lg)', border: '1px solid var(--border-default)' }}>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--space-sm)' }}>
                🔗 Blockchain Status
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 'var(--space-md)', fontSize: '0.75rem' }}>
                <div>
                  <span style={{ color: 'var(--text-tertiary)' }}>Network:</span>
                  <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                    {blockchainData.networkInfo.networkName} ({blockchainData.networkInfo.chainId})
                  </div>
                </div>
                <div>
                  <span style={{ color: 'var(--text-tertiary)' }}>Block:</span>
                  <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                    #{blockchainData.networkInfo.blockNumber}
                  </div>
                </div>
                <div>
                  <span style={{ color: 'var(--text-tertiary)' }}>Contracts:</span>
                  <div style={{ color: blockchainData.healthCheck.eethContract && blockchainData.healthCheck.usdtContract ? 'var(--accent-success)' : 'var(--accent-danger)' }}>
                    {blockchainData.healthCheck.eethContract && blockchainData.healthCheck.usdtContract ? '✅ Active' : '❌ Error'}
                  </div>
                </div>
                <div>
                  <span style={{ color: 'var(--text-tertiary)' }}>RPC:</span>
                  <div style={{ color: blockchainData.healthCheck.rpcConnection ? 'var(--accent-success)' : 'var(--accent-danger)' }}>
                    {blockchainData.healthCheck.rpcConnection ? '✅ Connected' : '❌ Offline'}
                  </div>
                </div>
              </div>
            </div>

            {/* Token Supply Statistics */}
            <div style={{ background: 'var(--bg-input)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-lg)', border: '1px solid var(--border-default)' }}>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--space-sm)' }}>
                📊 Token Supply Stats
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)', fontSize: '0.75rem' }}>
                <div>
                  <span style={{ color: 'var(--text-tertiary)' }}>Total eETH Supply:</span>
                  <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-primary)', fontWeight: 600 }}>
                    {parseFloat(blockchainData.vaultStats.totalEethSupply).toFixed(2)} eETH
                  </div>
                </div>
                <div>
                  <span style={{ color: 'var(--text-tertiary)' }}>Total USDT Supply:</span>
                  <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-success)', fontWeight: 600 }}>
                    {parseFloat(blockchainData.vaultStats.totalUsdtSupply).toFixed(2)} USDT
                  </div>
                </div>
              </div>
            </div>

            {/* Admin Link for Funding */}
            <div style={{ background: 'var(--bg-input)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-xl)', border: '1px solid var(--border-default)' }}>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: 'var(--space-sm)' }}>
                💡 Need more tokens for testing?
              </div>
              <Link href="/admin" style={{ 
                display: 'inline-block',
                padding: 'var(--space-sm) var(--space-md)', 
                background: 'var(--gradient-primary)', 
                color: 'var(--bg-primary)', 
                textDecoration: 'none', 
                borderRadius: 'var(--radius-sm)',
                fontWeight: 600,
                fontSize: '0.875rem'
              }}>
                Go to Admin Panel →
              </Link>
            </div>

            {/* Strike Price Selector */}
            <div className="input-slider-group">
              <div className="input-label">
                <span className="label-text">Strike Price</span>
                <span className="label-value">${strikePrice}</span>
              </div>
              <div className="modern-slider">
                <div className="slider-track">
                  <div className="slider-fill" style={{ width: `${((strikePrice - 3000) / (4500 - 3000)) * 100}%` }}>
                    <div className="slider-thumb"></div>
                  </div>
                </div>
              </div>
              <input
                type="range"
                min="3000"
                max="4500"
                step="50"
                value={strikePrice}
                onChange={(e) => setStrikePrice(Number(e.target.value))}
                style={{ 
                  position: 'absolute', 
                  width: '100%', 
                  height: '44px', 
                  opacity: 0, 
                  cursor: 'pointer',
                  marginTop: '-44px'
                }}
              />
            </div>

            {/* Expiry Date Selector */}
            <div className="input-slider-group">
              <div className="input-label">
                <span className="label-text">Days to Expiry</span>
                <span className="label-value">{daysToExpiry} Days</span>
              </div>
              <div className="modern-slider">
                <div className="slider-track">
                  <div className="slider-fill" style={{ width: `${((daysToExpiry - 7) / (90 - 7)) * 100}%` }}>
                    <div className="slider-thumb"></div>
                  </div>
                </div>
              </div>
              <input
                type="range"
                min="7"
                max="90"
                step="1"
                value={daysToExpiry}
                onChange={(e) => setDaysToExpiry(Number(e.target.value))}
                style={{ 
                  position: 'absolute', 
                  width: '100%', 
                  height: '44px', 
                  opacity: 0, 
                  cursor: 'pointer',
                  marginTop: '-44px'
                }}
              />
            </div>

            {/* Quantity Selector */}
            <div className="input-slider-group">
              <div className="input-label">
                <span className="label-text">ETH Amount</span>
                <span className="label-value">{ethAmount.toFixed(2)} ETH</span>
              </div>
              <div className="modern-slider">
                <div className="slider-track">
                  <div className="slider-fill" style={{ width: `${((ethAmount - 0.1) / (10 - 0.1)) * 100}%` }}>
                    <div className="slider-thumb"></div>
                  </div>
                </div>
              </div>
              <input
                type="range"
                min="0.1"
                max="10"
                step="0.1"
                value={ethAmount}
                onChange={(e) => setEthAmount(Number(e.target.value))}
                style={{ 
                  position: 'absolute', 
                  width: '100%', 
                  height: '44px', 
                  opacity: 0, 
                  cursor: 'pointer',
                  marginTop: '-44px'
                }}
              />
            </div>

            {/* Greeks Display */}
            <div className="greeks-grid">
              <div className="greek-item">
                <div className="greek-label">Delta</div>
                <div className="greek-value">0.45</div>
              </div>
              <div className="greek-item">
                <div className="greek-label">Gamma</div>
                <div className="greek-value">0.02</div>
              </div>
              <div className="greek-item">
                <div className="greek-label">Theta</div>
                <div className="greek-value">-8.5</div>
              </div>
              <div className="greek-item">
                <div className="greek-label">Vega</div>
                <div className="greek-value">12.3</div>
              </div>
              <div className="greek-item">
                <div className="greek-label">IV</div>
                <div className="greek-value">72%</div>
              </div>
            </div>

            {/* CTA Button */}
            <button className="cta-button" onClick={executeTrade}>
              Earn Premium Now
            </button>
          </div>

          {/* Right Column - Profit Analysis */}
          <div>
            <div className="option-strategy-card">
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', marginBottom: 'var(--space-lg)' }}>
                Potential Returns
              </h3>

              {/* Profit Display */}
              <div className="profit-display">
                <div className="profit-card">
                  <div className="profit-amount">${premium.toFixed(0)}</div>
                  <div className="profit-apr">APR: {apr.toFixed(1)}%</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 'var(--space-xs)' }}>
                    Premium Earned
                  </div>
                </div>
                <div className="profit-card">
                  <div className="profit-amount">${(ethAmount * currentPrice + premium).toFixed(0)}</div>
                  <div className="profit-apr">APR: {(apr * 1.2).toFixed(1)}%</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 'var(--space-xs)' }}>
                    If Called
                  </div>
                </div>
              </div>

              {/* Risk Warning */}
              <div className="risk-warning">
                <div className="risk-warning-content">
                  <div className="risk-warning-title">Risk Warning</div>
                  <div className="risk-warning-text">
                    Options trading involves significant risk and may result in loss of your entire collateral. 
                    Only trade with funds you can afford to lose. Past performance is not indicative of future results.
                  </div>
                </div>
              </div>
            </div>

            {/* AI Explanation */}
            <div className="ai-explanation">
              <div className="ai-header">
                <div className="ai-icon">✨</div>
                <div className="ai-title">AI Strategy Analysis</div>
                <div className="live-indicator"></div>
              </div>
              <div className="ai-content">
                <p style={{ marginBottom: 'var(--space-md)' }}>
                  <strong>{strategies[activeStrategy]} Strategy:</strong> 
                  {activeStrategy === 0 
                    ? ' This conservative strategy involves holding ETH and selling call options against it.'
                    : activeStrategy === 1
                    ? ' Earn premium by selling put options with USDT collateral.'
                    : ' Advanced options strategy for experienced traders.'
                  }
                </p>
                <p style={{ marginBottom: 'var(--space-md)' }}>
                  <strong>Best Market Conditions:</strong> Works best in neutral to slightly bullish markets with moderate volatility.
                </p>
                <p>
                  <strong>Your Setup:</strong> With ETH at ${currentPrice.toFixed(0)} and a strike at ${strikePrice}, you'll earn premium income while potentially 
                  capturing {((strikePrice - currentPrice) / currentPrice * 100).toFixed(1)}% upside if called away. The 72% IV suggests elevated premiums, making this an attractive entry point.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive P&L Chart */}
        <div className="chart-container">
          <div style={{ padding: 'var(--space-lg)' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', marginBottom: 'var(--space-lg)', color: 'var(--text-primary)' }}>
              Profit & Loss Chart - {strategies[activeStrategy]}
            </h3>
            
            {/* Chart Canvas */}
            <div style={{ 
              width: '100%', 
              height: '300px', 
              background: 'var(--bg-input)', 
              borderRadius: 'var(--radius-md)', 
              position: 'relative',
              border: '1px solid var(--border-default)',
              overflow: 'hidden'
            }}>
              {/* Grid Lines */}
              <svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0 }}>
                {/* Horizontal grid lines */}
                {[0, 1, 2, 3, 4].map(i => (
                  <line 
                    key={`h-${i}`}
                    x1="0" 
                    y1={`${i * 25}%`} 
                    x2="100%" 
                    y2={`${i * 25}%`} 
                    stroke="rgba(255,255,255,0.1)" 
                    strokeWidth="1"
                  />
                ))}
                {/* Vertical grid lines */}
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
                  <line 
                    key={`v-${i}`}
                    x1={`${i * 10}%`} 
                    y1="0" 
                    x2={`${i * 10}%`} 
                    y2="100%" 
                    stroke="rgba(255,255,255,0.1)" 
                    strokeWidth="1"
                  />
                ))}
                
                {/* P&L Line */}
                <path
                  d={(() => {
                    const points = [];
                    const minPrice = currentPrice * 0.7;
                    const maxPrice = currentPrice * 1.3;
                    const width = 100;
                    
                    for (let i = 0; i <= width; i++) {
                      const priceAtExpiry = minPrice + (maxPrice - minPrice) * (i / width);
                      let pnl = 0;
                      
                      if (activeStrategy === 0) { // Covered Call
                        const intrinsicValue = Math.max(0, priceAtExpiry - strikePrice);
                        pnl = premium - intrinsicValue + Math.min(0, priceAtExpiry - currentPrice);
                      } else { // Cash Secured Put
                        const intrinsicValue = Math.max(0, strikePrice - priceAtExpiry);
                        pnl = premium - intrinsicValue;
                      }
                      
                      const x = i;
                      const y = 50 - (pnl / (currentPrice * 0.2)) * 25; // Scale to chart
                      points.push(`${x},${Math.max(5, Math.min(95, y))}`);
                    }
                    
                    return `M ${points.join(' L ')}`;
                  })()}
                  stroke="var(--accent-primary)"
                  strokeWidth="3"
                  fill="none"
                />
                
                {/* Current Price Line */}
                <line 
                  x1="50%" 
                  y1="0" 
                  x2="50%" 
                  y2="100%" 
                  stroke="var(--accent-warning)" 
                  strokeWidth="2" 
                  strokeDasharray="5,5"
                />
                
                {/* Strike Price Line */}
                <line 
                  x1={`${50 + ((strikePrice - currentPrice) / currentPrice) * 50}%`}
                  y1="0" 
                  x2={`${50 + ((strikePrice - currentPrice) / currentPrice) * 50}%`}
                  y2="100%" 
                  stroke="var(--accent-danger)" 
                  strokeWidth="2" 
                  strokeDasharray="3,3"
                />
              </svg>
              
              {/* Chart Labels */}
              <div style={{ position: 'absolute', bottom: '10px', left: '10px', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                ${Math.round(currentPrice * 0.7)}
              </div>
              <div style={{ position: 'absolute', bottom: '10px', right: '10px', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                ${Math.round(currentPrice * 1.3)}
              </div>
              <div style={{ position: 'absolute', bottom: '10px', left: '48%', fontSize: '0.75rem', color: 'var(--accent-warning)' }}>
                Current: ${currentPrice.toFixed(0)}
              </div>
              <div style={{ position: 'absolute', top: '10px', left: `${48 + ((strikePrice - currentPrice) / currentPrice) * 50}%`, fontSize: '0.75rem', color: 'var(--accent-danger)' }}>
                Strike: ${strikePrice}
              </div>
            </div>
            
            {/* Chart Legend */}
            <div style={{ display: 'flex', gap: 'var(--space-lg)', marginTop: 'var(--space-md)', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                <div style={{ width: '16px', height: '3px', background: 'var(--accent-primary)' }}></div>
                <span style={{ color: 'var(--text-secondary)' }}>P&L at Expiry</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                <div style={{ width: '16px', height: '2px', background: 'var(--accent-warning)', opacity: 0.7 }}></div>
                <span style={{ color: 'var(--text-secondary)' }}>Current Price</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}>
                <div style={{ width: '16px', height: '2px', background: 'var(--accent-danger)', opacity: 0.7 }}></div>
                <span style={{ color: 'var(--text-secondary)' }}>Strike Price</span>
              </div>
            </div>
          </div>
        </div>

        {/* Active Positions Table */}
        <div className="positions-table">
          <div className="table-header">
            <div>Asset</div>
            <div>Type</div>
            <div>Strike</div>
            <div>Expiry</div>
            <div>P&L</div>
            <div>Action</div>
          </div>
          <div className="table-row">
            <div className="asset-info">
              <div className="asset-icon"></div>
              <span className="asset-symbol">ETH/USD</span>
            </div>
            <div>
              <span className="position-type type-call">CALL</span>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)' }}>${strikePrice}</div>
            <div>Dec 29</div>
            <div style={{ color: 'var(--accent-success)', fontFamily: 'var(--font-mono)' }}>+${premium.toFixed(0)}</div>
            <div>
              <button style={{ padding: 'var(--space-xs) var(--space-md)', background: 'var(--bg-secondary)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', cursor: 'pointer' }}>
                Manage
              </button>
            </div>
          </div>
          <div className="table-row">
            <div className="asset-info">
              <div className="asset-icon" style={{ background: 'linear-gradient(135deg, #F7931A 0%, #FFAD4E 100%)' }}></div>
              <span className="asset-symbol">BTC/USD</span>
            </div>
            <div>
              <span className="position-type type-put">PUT</span>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)' }}>$42,000</div>
            <div>Jan 15</div>
            <div style={{ color: 'var(--accent-danger)', fontFamily: 'var(--font-mono)' }}>-$125</div>
            <div>
              <button style={{ padding: 'var(--space-xs) var(--space-md)', background: 'var(--bg-secondary)', border: '1px solid var(--border-default)', borderRadius: 'var(--radius-sm)', color: 'var(--text-primary)', cursor: 'pointer' }}>
                Manage
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
