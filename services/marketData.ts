import { MarketPoint } from '../types';

const BINANCE_API = 'https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT';

export const fetchRealPrice = async (): Promise<number | null> => {
  try {
    const response = await fetch(BINANCE_API);
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    return parseFloat(data.price);
  } catch (error) {
    console.warn('Failed to fetch real price, falling back to simulation', error);
    return null;
  }
};

// Initial history filler using a rough estimate of current price to start the chart
export const generateBackfillHistory = async (count: number): Promise<MarketPoint[]> => {
  let startPrice = 95000; // Fallback default
  
  const realPrice = await fetchRealPrice();
  if (realPrice) startPrice = realPrice;

  const history: MarketPoint[] = [];
  const now = Date.now();

  // Generate a slightly noisy history leading up to the current price
  // so the chart isn't empty
  let currentSimPrice = startPrice;
  
  // Work backwards
  for (let i = count; i > 0; i--) {
    // Small random walk
    const change = currentSimPrice * 0.0005 * (Math.random() - 0.5);
    currentSimPrice -= change; // reverse logic since we are going back in time
    
    history.unshift({
      timestamp: now - i * 1000,
      price: parseFloat(currentSimPrice.toFixed(2)),
      volume: Math.random() * 10 + 5
    });
  }
  
  // Ensure the last point is the actual current price
  if (realPrice) {
      history[history.length - 1].price = realPrice;
  }

  return history;
};