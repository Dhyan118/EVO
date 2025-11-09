'use client';

import { useState, useEffect } from 'react';
import { useAccount, useWriteContract, useBalance } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { parseEther, formatEther } from 'viem';
import Link from 'next/link';

// Contract addresses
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

export default function AdminPage() {
  const { address, isConnected } = useAccount();
  const { writeContract } = useWriteContract();
  
  // Wallet balances
  const { data: ethBalance } = useBalance({ address });
  const { data: eethBalance } = useBalance({ address, token: CONTRACTS.eETH });
  const { data: usdtBalance } = useBalance({ address, token: CONTRACTS.USDT });
  
  // State
  const [ethPrice, setEthPrice] = useState(3546.32);
  const [eethMintAmount, setEethMintAmount] = useState(1);
  const [usdtMintAmount, setUsdtMintAmount] = useState(1000);
  const [callStrikes, setCallStrikes] = useState([3600, 3700, 3800, 3900, 4000]);
  const [putStrikes, setPutStrikes] = useState([3000, 3100, 3200, 3300, 3400]);
  const [volatility, setVolatility] = useState(72);

  // Fetch live price
  useEffect(() => {
    const fetchPrice = async () => {
      try {
        const response = await fetch('http://localhost:3001/api/prices');
        const data = await response.json();
        setEthPrice(data.currentPrice);
      } catch (error) {
        console.error('Failed to fetch price:', error);
      }
    };
    fetchPrice();
  }, []);

  const updatePrice = () => {
    alert(`ETH price updated to $${ethPrice}`);
  };

  const mintEeth = async () => {
    if (!address || eethMintAmount <= 0) return;
    
    try {
      await writeContract({
        address: CONTRACTS.eETH,
        abi: ERC20_ABI,
        functionName: 'mint',
        args: [address, parseEther(eethMintAmount.toString())],
      });
      alert(`Successfully minted ${eethMintAmount} eETH!`);
    } catch (error) {
      console.error('eETH minting failed:', error);
      alert('eETH minting failed. Check console for details.');
    }
  };

  const mintUsdt = async () => {
    if (!address || usdtMintAmount <= 0) return;
    
    try {
      await writeContract({
        address: CONTRACTS.USDT,
        abi: ERC20_ABI,
        functionName: 'mint',
        args: [address, parseEther(usdtMintAmount.toString())],
      });
      alert(`Successfully minted ${usdtMintAmount} USDT!`);
    } catch (error) {
      console.error('USDT minting failed:', error);
      alert('USDT minting failed. Check console for details.');
    }
  };

  const addCallStrike = () => {
    const newStrike = Math.round(ethPrice * 1.05);
    setCallStrikes([...callStrikes, newStrike]);
  };

  const addPutStrike = () => {
    const newStrike = Math.round(ethPrice * 0.95);
    setPutStrikes([...putStrikes, newStrike]);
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
          E.V.O Admin Panel
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          Connect your wallet to access admin functions
        </p>
        <ConnectButton />
      </div>
    );
  }

  return (
    <>
      {/* Header */}
      <div className="header">
        <div className="header-content">
          <div className="logo" style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
            E.V.O Admin Panel
          </div>
          <div className="network-selector">
            <div className="network-dropdown">
              <div className="network-icon"></div>
              <span style={{ fontWeight: 600 }}>Hardhat Local</span>
            </div>
            <div className="network-dropdown">
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                {ethBalance ? `${parseFloat(formatEther(ethBalance.value)).toFixed(3)} ETH` : '0 ETH'}
              </span>
            </div>
            <Link href="/" className="network-dropdown" style={{ textDecoration: 'none', color: 'inherit' }}>
              <span style={{ fontWeight: 600 }}>← Back to Trading</span>
            </Link>
            <ConnectButton />
          </div>
        </div>
      </div>

      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-xl)' }}>
          {/* Token Minting & Funding */}
          <div className="option-strategy-card">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: 'var(--space-lg)' }}>
              🪙 Token Minting & Funding
            </h2>
            
            {/* Current Balances */}
            <div style={{ background: 'var(--bg-input)', padding: 'var(--space-md)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-lg)', border: '1px solid var(--border-default)' }}>
              <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--space-sm)' }}>
                Your Current Balances
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-md)', fontSize: '0.75rem' }}>
                <div>
                  <span style={{ color: 'var(--text-tertiary)' }}>ETH:</span>
                  <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', fontWeight: 600 }}>
                    {ethBalance ? parseFloat(formatEther(ethBalance.value)).toFixed(3) : '0.000'}
                  </div>
                </div>
                <div>
                  <span style={{ color: 'var(--text-tertiary)' }}>eETH:</span>
                  <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-primary)', fontWeight: 600 }}>
                    {eethBalance ? parseFloat(formatEther(eethBalance.value)).toFixed(3) : '0.000'}
                  </div>
                </div>
                <div>
                  <span style={{ color: 'var(--text-tertiary)' }}>USDT:</span>
                  <div style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-success)', fontWeight: 600 }}>
                    {usdtBalance ? parseFloat(formatEther(usdtBalance.value)).toFixed(2) : '0.00'}
                  </div>
                </div>
              </div>
            </div>

            {/* Minting Controls */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-sm)' }}>
                  Mint eETH Amount
                </label>
                <input
                  type="number"
                  value={eethMintAmount}
                  onChange={(e) => setEethMintAmount(Number(e.target.value))}
                  style={{
                    width: '100%',
                    padding: 'var(--space-sm)',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-mono)'
                  }}
                  placeholder="1.0"
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-sm)' }}>
                  Mint USDT Amount
                </label>
                <input
                  type="number"
                  value={usdtMintAmount}
                  onChange={(e) => setUsdtMintAmount(Number(e.target.value))}
                  style={{
                    width: '100%',
                    padding: 'var(--space-sm)',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-mono)'
                  }}
                  placeholder="1000"
                />
              </div>
            </div>

            {/* Minting Buttons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
              <button 
                onClick={mintEeth}
                disabled={!address || eethMintAmount <= 0}
                style={{
                  padding: 'var(--space-md)',
                  background: eethMintAmount > 0 ? 'linear-gradient(135deg, #627EEA 0%, #8E9BE9 100%)' : 'var(--bg-secondary)',
                  color: 'white',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 600,
                  cursor: eethMintAmount > 0 ? 'pointer' : 'not-allowed',
                  opacity: eethMintAmount > 0 ? 1 : 0.5
                }}
              >
                Mint {eethMintAmount} eETH
              </button>
              <button 
                onClick={mintUsdt}
                disabled={!address || usdtMintAmount <= 0}
                style={{
                  padding: 'var(--space-md)',
                  background: usdtMintAmount > 0 ? 'linear-gradient(135deg, #26A17B 0%, #00D4AA 100%)' : 'var(--bg-secondary)',
                  color: 'white',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 600,
                  cursor: usdtMintAmount > 0 ? 'pointer' : 'not-allowed',
                  opacity: usdtMintAmount > 0 ? 1 : 0.5
                }}
              >
                Mint {usdtMintAmount} USDT
              </button>
            </div>

            {/* Quick Mint Presets */}
            <div style={{ marginBottom: 'var(--space-lg)' }}>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-sm)' }}>
                Quick Mint Presets:
              </div>
              <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                <button 
                  onClick={() => { setEethMintAmount(1); setUsdtMintAmount(3500); }} 
                  style={{ 
                    padding: 'var(--space-xs) var(--space-sm)', 
                    background: 'var(--bg-secondary)', 
                    border: '1px solid var(--border-default)', 
                    borderRadius: 'var(--radius-sm)', 
                    color: 'var(--text-primary)', 
                    cursor: 'pointer', 
                    fontSize: '0.75rem' 
                  }}
                >
                  1 eETH + 3.5K USDT
                </button>
                <button 
                  onClick={() => { setEethMintAmount(5); setUsdtMintAmount(17500); }} 
                  style={{ 
                    padding: 'var(--space-xs) var(--space-sm)', 
                    background: 'var(--bg-secondary)', 
                    border: '1px solid var(--border-default)', 
                    borderRadius: 'var(--radius-sm)', 
                    color: 'var(--text-primary)', 
                    cursor: 'pointer', 
                    fontSize: '0.75rem' 
                  }}
                >
                  5 eETH + 17.5K USDT
                </button>
                <button 
                  onClick={() => { setEethMintAmount(10); setUsdtMintAmount(35000); }} 
                  style={{ 
                    padding: 'var(--space-xs) var(--space-sm)', 
                    background: 'var(--bg-secondary)', 
                    border: '1px solid var(--border-default)', 
                    borderRadius: 'var(--radius-sm)', 
                    color: 'var(--text-primary)', 
                    cursor: 'pointer', 
                    fontSize: '0.75rem' 
                  }}
                >
                  10 eETH + 35K USDT
                </button>
              </div>
            </div>
          </div>

          {/* Price Management */}
          <div className="option-strategy-card">
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: 'var(--space-lg)' }}>
              📈 Price Management
            </h2>

            {/* Current Price Display */}
            <div className="price-display" style={{ marginBottom: 'var(--space-lg)' }}>
              <div className="price-label">Live ETH Price</div>
              <div className="price-value">
                ${ethPrice.toFixed(2)}
                <span className="price-change price-up">Live</span>
              </div>
            </div>

            {/* Price Override */}
            <div style={{ marginBottom: 'var(--space-lg)' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-sm)' }}>
                Override ETH Price (for testing)
              </label>
              <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                <input
                  type="number"
                  value={ethPrice}
                  onChange={(e) => setEthPrice(Number(e.target.value))}
                  style={{
                    flex: 1,
                    padding: 'var(--space-sm)',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-mono)'
                  }}
                  step="0.01"
                />
                <button 
                  onClick={updatePrice} 
                  style={{
                    padding: 'var(--space-sm) var(--space-md)',
                    background: 'var(--gradient-primary)',
                    color: 'var(--bg-primary)',
                    border: 'none',
                    borderRadius: 'var(--radius-sm)',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  Update
                </button>
              </div>
            </div>

            {/* Volatility Control */}
            <div style={{ marginBottom: 'var(--space-lg)' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-sm)' }}>
                Implied Volatility: {volatility}%
              </label>
              <input
                type="range"
                min="10"
                max="150"
                value={volatility}
                onChange={(e) => setVolatility(Number(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>

            {/* Strike Management */}
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--space-md)' }}>
                Strike Price Management
              </h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                <div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-sm)' }}>
                    Call Strikes
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-xs)', marginBottom: 'var(--space-sm)' }}>
                    {callStrikes.map((strike, index) => (
                      <span 
                        key={index}
                        style={{ 
                          padding: 'var(--space-xs) var(--space-sm)', 
                          background: 'var(--bg-secondary)', 
                          borderRadius: 'var(--radius-sm)', 
                          fontSize: '0.75rem',
                          fontFamily: 'var(--font-mono)',
                          color: 'var(--accent-primary)'
                        }}
                      >
                        ${strike}
                      </span>
                    ))}
                  </div>
                  <button 
                    onClick={addCallStrike}
                    style={{
                      padding: 'var(--space-xs) var(--space-sm)',
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-default)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                      fontSize: '0.75rem'
                    }}
                  >
                    + Add Call Strike
                  </button>
                </div>
                
                <div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-sm)' }}>
                    Put Strikes
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-xs)', marginBottom: 'var(--space-sm)' }}>
                    {putStrikes.map((strike, index) => (
                      <span 
                        key={index}
                        style={{ 
                          padding: 'var(--space-xs) var(--space-sm)', 
                          background: 'var(--bg-secondary)', 
                          borderRadius: 'var(--radius-sm)', 
                          fontSize: '0.75rem',
                          fontFamily: 'var(--font-mono)',
                          color: 'var(--accent-danger)'
                        }}
                      >
                        ${strike}
                      </span>
                    ))}
                  </div>
                  <button 
                    onClick={addPutStrike}
                    style={{
                      padding: 'var(--space-xs) var(--space-sm)',
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-default)',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                      fontSize: '0.75rem'
                    }}
                  >
                    + Add Put Strike
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contract Information */}
        <div className="option-strategy-card" style={{ marginTop: 'var(--space-xl)' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: 'var(--space-lg)' }}>
            🔗 Contract Information
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-lg)' }}>
            <div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: 'var(--space-sm)' }}>
                eETH Token Contract
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--accent-primary)', wordBreak: 'break-all' }}>
                {CONTRACTS.eETH}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: 'var(--space-sm)' }}>
                USDT Token Contract
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--accent-success)', wordBreak: 'break-all' }}>
                {CONTRACTS.USDT}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)', marginBottom: 'var(--space-sm)' }}>
                Options Vault Contract
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-primary)', wordBreak: 'break-all' }}>
                {CONTRACTS.VAULT}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
