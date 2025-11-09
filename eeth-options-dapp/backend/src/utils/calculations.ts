export function calculateAPR(
  premiumUSDT: number,
  collateralValueUSD: number,
  daysToExpiry: number
): number {
  if (collateralValueUSD === 0 || daysToExpiry === 0) return 0;
  return (premiumUSDT / collateralValueUSD) * (365 / daysToExpiry) * 100;
}

export function calculatePremiumPercentage(
  premiumUSDT: number,
  collateralValueUSD: number
): number {
  if (collateralValueUSD === 0) return 0;
  return (premiumUSDT / collateralValueUSD) * 100;
}