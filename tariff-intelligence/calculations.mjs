// Illustrative ad valorem duty comparison, not a tariff determination.
export function calculateTariffs({ value, originalRate, correctedRate, volume }) {
  if (![value, originalRate, correctedRate, volume].every(Number.isFinite) ||
      value < 0 || value > 1e12 || originalRate < 0 || originalRate > 1000 ||
      correctedRate < 0 || correctedRate > 1000 || volume < 0 || volume > 1e6 || !Number.isInteger(volume)) {
    throw new RangeError('Enter a valid shipment value, rates from 0 to 1,000%, and a whole monthly shipment volume.');
  }
  const original = value * originalRate / 100;
  const corrected = value * correctedRate / 100;
  const savings = original - corrected;
  return { original, corrected, savings, annual: savings * volume * 12,
    reduction: original > 0 ? savings / original * 100 : null };
}
