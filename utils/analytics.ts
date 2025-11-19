
import { MarketPoint, TechnicalIndicators } from '../types';

export const calculateSMA = (data: MarketPoint[], period: number): number => {
  if (data.length < period) return 0;
  const slice = data.slice(-period);
  const sum = slice.reduce((acc, curr) => acc + curr.price, 0);
  return sum / period;
};

export const calculateRSI = (data: MarketPoint[], period: number = 14): number => {
  if (data.length < period + 1) return 50;

  let gains = 0;
  let losses = 0;

  // Calculate initial average gain/loss
  for (let i = data.length - period; i < data.length; i++) {
    const difference = data[i].price - data[i - 1].price;
    if (difference >= 0) {
      gains += difference;
    } else {
      losses += Math.abs(difference);
    }
  }

  const avgGain = gains / period;
  const avgLoss = losses / period;

  if (avgLoss === 0) return 100;
  
  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
};

export const calculateBollingerBands = (data: MarketPoint[], period: number = 20, multiplier: number = 2) => {
  if (data.length < period) return { upper: 0, lower: 0 };
  
  const sma = calculateSMA(data, period);
  const slice = data.slice(-period);
  const squaredDiffs = slice.map(p => Math.pow(p.price - sma, 2));
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / period;
  const stdDev = Math.sqrt(variance);

  return {
    upper: sma + (stdDev * multiplier),
    lower: sma - (stdDev * multiplier)
  };
};

export const analyzeMarketMetrics = (history: MarketPoint[]): TechnicalIndicators => {
  const prices = history.map(p => p.price);
  // const currentPrice = prices[prices.length - 1];
  
  const rsi = calculateRSI(history, 14);
  const smaFast = calculateSMA(history, 7);
  const smaSlow = calculateSMA(history, 25);
  const bb = calculateBollingerBands(history, 20, 2);
  
  // Standard Deviation for volatility metric
  const mean = prices.reduce((a, b) => a + b, 0) / prices.length;
  const variance = prices.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / prices.length;
  const volatility = Math.sqrt(variance);

  let trend: 'UP' | 'DOWN' | 'SIDEWAYS' = 'SIDEWAYS';
  if (smaFast > smaSlow * 1.001) trend = 'UP';
  else if (smaFast < smaSlow * 0.999) trend = 'DOWN';

  return {
    rsi,
    smaFast,
    smaSlow,
    bbUpper: bb.upper,
    bbLower: bb.lower,
    trend,
    volatility
  };
};
