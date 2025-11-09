export type OptionType = 'covered_call' | 'cash_secured_put';

export interface Strike {
  price: number;
  apr: string;
  strike?: number;
  type?: string;
  moneyness?: string;
}

export interface PriceData {
  currentPrice: number;
  lastUpdate: string;
  strikes: Strike[];
}

export interface QuoteData {
  premium: number;
  apr: string;
  currentPrice: number;
  daysToExpiry: number;
}

export interface TradeData {
  product: string;
  underlying: string;
  collateral_token: string;
  collateral_amount: number;
  premium_token: string;
  premium_amount: number;
  strike_price: number;
  current_price: number;
  expiry_date: string;
  days_to_expiry: number;
  apr: number;
}