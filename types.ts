
export enum TradeAction {
  BUY = 'BUY',
  SELL = 'SELL',
  HOLD = 'HOLD'
}

export interface MarketPoint {
  timestamp: number;
  price: number;
  volume: number;
}

export interface TechnicalIndicators {
  rsi: number;
  smaFast: number; // 7-period
  smaSlow: number; // 25-period
  bbUpper: number; // Bollinger Band Upper
  bbLower: number; // Bollinger Band Lower
  trend: 'UP' | 'DOWN' | 'SIDEWAYS';
  volatility: number;
}

export interface Trade {
  id: string;
  timestamp: number;
  action: TradeAction;
  price: number;
  amount: number;
  reason: string;
  profit?: number;
  isSimulation: boolean;
}

export interface AIStrategyResponse {
  action: TradeAction;
  confidence: number;
  reason: string;
  suggestedAmountPct: number;
}

export interface StrategyConfig {
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  tradingStyle: 'SCALPING' | 'SWING' | 'TREND_FOLLOWING' | 'MEAN_REVERSION' | 'MOMENTUM' | 'BREAKOUT';
  asset: string;
}

export interface Portfolio {
  balanceUsd: number; // Available Balance for trading
  assetHoldings: number; // Position Size (BTC)
  startBalance: number;
  totalEquity?: number; // Wallet Balance + Unrealized PnL (Futures specific)
  unrealizedPnL?: number; // Current open position PnL
}

export interface BinanceConfig {
  apiKey: string;
  apiSecret: string;
  isEnabled: boolean;
  leverage: number;
  useTestnet: boolean;
}
