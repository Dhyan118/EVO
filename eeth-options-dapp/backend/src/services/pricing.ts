// Pricing service for market data
// Currently using mock data in app.ts

export class PricingService {
  async getCurrentPrice(asset: string): Promise<number> {
    // Mock implementation
    if (asset === 'eETH') {
      return 3377.75;
    }
    return 0;
  }
  
  generateStrikes(basePrice: number, count: number, isCall: boolean): any[] {
    const strikes = [];
    for (let i = 1; i <= count; i++) {
      const multiplier = isCall ? (1 + 0.05 * i) : (1 - 0.05 * i);
      const strike = Math.round(basePrice * multiplier);
      const mockAPR = (isCall ? 8 : 6) + Math.random() * (isCall ? 12 : 10);
      strikes.push({
        strike,
        type: isCall ? 'call' : 'put',
        apr: mockAPR.toFixed(2),
        moneyness: 'OTM'
      });
    }
    return strikes;
  }
}