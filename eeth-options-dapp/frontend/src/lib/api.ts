const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function fetchPrices() {
  const res = await fetch(`${API_URL}/api/prices`);
  if (!res.ok) throw new Error('Failed to fetch prices');
  return res.json();
}

export async function fetchQuote(params: {
  product: string;
  collateralAmount: number;
  strikePrice: number;
  expiryDate: string;
}) {
  const res = await fetch(`${API_URL}/api/quote`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error('Failed to fetch quote');
  return res.json();
}

export async function fetchExplanation(tradeData: any) {
  const res = await fetch(`${API_URL}/api/explain-trade`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(tradeData),
  });
  if (!res.ok) throw new Error('Failed to fetch explanation');
  return res.json();
}