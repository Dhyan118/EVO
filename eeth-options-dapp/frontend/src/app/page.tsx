'use client';

import { useState, useEffect } from 'react';
import { useAccount, useBalance } from 'wagmi';
import { formatEther } from 'viem';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { fetchPrices, fetchQuote, fetchExplanation } from '@/lib/api';
import type { OptionType, Strike } from '@/types';

export default function TradingPage() {
  const { address, isConnected } = useAccount();
  const [optionType, setOptionType] = useState<OptionType>('covered_call');
  const [selectedStrike, setSelectedStrike] = useState<number>(0);
  const [amount, setAmount] = useState<string>('');
  const [expiry, setExpiry] = useState<string>('2025-11-28');
  const [strikes, setStrikes] = useState<Strike[]>([]);
  const [currentPrice, setCurrentPrice] = useState<number>(0);
  const [premium, setPremium] = useState<number>(0);
  const [apr, setApr] = useState<string>('0');
  const [explanation, setExplanation] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const { data: eethBalance } = useBalance({
    address,
    token: '0x35fA164735182de50811E8e2E824cFb9B6118ac2' as `0x${string}`,
  });

  const { data: usdtBalance } = useBalance({
    address,
    token: '0xdAC17F958D2ee523a2206206994597C13D831ec7' as `0x${string}`,
  });

  const loadPrices = async () => {
    try {
      const data = await fetchPrices();
      setCurrentPrice(data.currentPrice);
      
      const filteredStrikes = data.strikes
        .filter((s: any) => 
          (optionType === 'covered_call' && s.type === 'call') ||
          (optionType === 'cash_secured_put' && s.type === 'put')
        )
        .map((s: any) => ({ price: s.strike, apr: s.apr }));
      
      setStrikes(filteredStrikes);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Failed to fetch prices:', error);
    }
  };

  const loadQuote = async () => {
    if (!selectedStrike || !amount) return;

    try {
      const data = await fetchQuote({
        product: optionType,
        collateralAmount: parseFloat(amount),
        strikePrice: selectedStrike,
        expiryDate: expiry,
      });
      
      setPremium(data.premium);
      setApr(data.apr);
    } catch (error) {
      console.error('Failed to fetch quote:', error);
    }
  };

  const loadExplanation = async () => {
    if (!selectedStrike || !amount || !premium) return;

    setLoading(true);
    try {
      const daysToExpiry = Math.ceil(
        (new Date(expiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      );

      const tradeData = {
        product: optionType,
        underlying: 'eETH',
        collateral_token: optionType === 'covered_call' ? 'eETH' : 'USDT',
        collateral_amount: parseFloat(amount),
        premium_token: 'USDT',
        premium_amount: premium,
        strike_price: selectedStrike,
        current_price: currentPrice,
        expiry_date: expiry,
        days_to_expiry: daysToExpiry,
        apr: parseFloat(apr),
      };

      const data = await fetchExplanation(tradeData);
      setExplanation(data.explanation);
    } catch (error) {
      console.error('Failed to get explanation:', error);
    } finally {
      setLoading(false);
    }
  };

  const executeTrade = async () => {
    if (!selectedStrike || !amount) return;
    alert('Trade execution would happen here with wallet signature');
  };

  useEffect(() => {
    loadPrices();
    const interval = setInterval(loadPrices, 20000);
    return () => clearInterval(interval);
  }, [optionType]);

  useEffect(() => {
    loadQuote();
  }, [selectedStrike, amount, expiry, optionType]);

  useEffect(() => {
    if (premium > 0) {
      loadExplanation();
    }
  }, [premium]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-white">eETH Options Vault</h1>
          <ConnectButton />
        </div>

        {isConnected ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white/10 backdrop-blur-md rounded-2xl p-6">
              <div className="flex gap-4 mb-6">
                <button
                  onClick={() => setOptionType('covered_call')}
                  className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
                    optionType === 'covered_call'
                      ? 'bg-green-500 text-white'
                      : 'bg-white/20 text-gray-300 hover:bg-white/30'
                  }`}
                >
                  Covered Call
                </button>
                <button
                  onClick={() => setOptionType('cash_secured_put')}
                  className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
                    optionType === 'cash_secured_put'
                      ? 'bg-red-500 text-white'
                      : 'bg-white/20 text-gray-300 hover:bg-white/30'
                  }`}
                >
                  Cash Secured Put
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-white/10 rounded-lg p-4">
                  <p className="text-gray-400 text-sm">eETH Balance</p>
                  <p className="text-white text-xl font-bold">
                    {eethBalance ? formatEther(eethBalance.value).slice(0, 8) : '0.00'}
                  </p>
                </div>
                <div className="bg-white/10 rounded-lg p-4">
                  <p className="text-gray-400 text-sm">USDT Balance</p>
                  <p className="text-white text-xl font-bold">
                    {usdtBalance ? formatEther(usdtBalance.value).slice(0, 8) : '0.00'}
                  </p>
                </div>
              </div>

              <div className="bg-white/10 rounded-lg p-4 mb-6">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-gray-400 text-sm">Current eETH Price</p>
                    <p className="text-white text-2xl font-bold">
                      ${currentPrice.toFixed(2)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-400 text-xs">Last Updated</p>
                    <p className="text-white text-sm">
                      {lastUpdate.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <label className="text-white text-sm mb-2 block">Expiry Date</label>
                <select
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  className="w-full bg-white/20 text-white rounded-lg px-4 py-3 
                           focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="2025-11-15">Nov 15, 2025 (7 days)</option>
                  <option value="2025-11-22">Nov 22, 2025 (14 days)</option>
                  <option value="2025-11-28">Nov 28, 2025 (20 days)</option>
                  <option value="2025-12-08">Dec 08, 2025 (30 days)</option>
                </select>
              </div>

              <div className="mb-6">
                <label className="text-white text-sm mb-2 block">
                  Select Strike Price
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {strikes.map((strike) => (
                    <button
                      key={strike.price}
                      onClick={() => setSelectedStrike(strike.price)}
                      className={`p-4 rounded-lg transition-all ${
                        selectedStrike === strike.price
                          ? 'bg-purple-600 text-white ring-2 ring-purple-400'
                          : 'bg-white/20 text-gray-300 hover:bg-white/30'
                      }`}
                    >
                      <p className="font-bold text-lg">${strike.price}</p>
                      <p className="text-sm opacity-80">APR: {strike.apr}%</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <label className="text-white text-sm mb-2 block">
                  Collateral Amount ({optionType === 'covered_call' ? 'eETH' : 'USDT'})
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-white/20 text-white rounded-lg px-4 py-3 
                           placeholder-gray-400 focus:outline-none focus:ring-2 
                           focus:ring-purple-500"
                />
              </div>

              {premium > 0 && (
                <div className="bg-gradient-to-r from-purple-600/30 to-pink-600/30 
                              rounded-lg p-6 mb-6 border border-purple-500/50">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-gray-300 text-sm">Premium You'll Receive</p>
                      <p className="text-white text-2xl font-bold">
                        {premium.toFixed(2)} USDT
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-300 text-sm">Projected APR</p>
                      <p className="text-green-400 text-2xl font-bold">
                        {apr}%
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <button
                onClick={executeTrade}
                disabled={!selectedStrike || !amount || loading}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 
                         text-white font-bold py-4 px-8 rounded-lg text-lg
                         hover:from-purple-700 hover:to-pink-700 transition-all
                         disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Processing...' : 'Earn Premium Now'}
              </button>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6">
              <h2 className="text-2xl font-bold text-white mb-4">
                AI Trade Explainer
              </h2>
              
              {explanation ? (
                <div className="text-gray-300 space-y-4">
                  <div className="prose prose-invert max-w-none">
                    {explanation.split('\n').map((line, i) => (
                      <p key={i} className="mb-3">
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-gray-400 italic">
                  Select strike price and enter amount to see AI explanation
                </div>
              )}

              <div className="mt-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg">
                <p className="text-red-300 text-sm">
                  <strong>⚠️ Risk Warning:</strong> Options trading involves significant risk 
                  and may result in loss of your entire collateral. Only trade with funds 
                  you can afford to lose.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <h2 className="text-3xl font-bold text-white mb-4">
              Welcome to eETH Options Vault
            </h2>
            <p className="text-gray-300 mb-8">
              Connect your wallet to start earning premium on your eETH or USDT
            </p>
            <ConnectButton />
          </div>
        )}
      </div>
    </div>
  );
}