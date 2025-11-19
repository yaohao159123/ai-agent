import { MarketPoint } from '../types';

// Random Walk Generator
export const generateNextPrice = (currentPrice: number, volatility: number = 0.002): number => {
  const change = currentPrice * volatility * (Math.random() - 0.5);
  return currentPrice + change;
};

export const generateInitialHistory = (count: number, startPrice: number): MarketPoint[] => {
  const history: MarketPoint[] = [];
  let price = startPrice;
  const now = Date.now();

  for (let i = count; i > 0; i--) {
    price = generateNextPrice(price);
    history.push({
      timestamp: now - i * 1000,
      price: parseFloat(price.toFixed(2)),
      volume: Math.random() * 100
    });
  }
  return history;
};