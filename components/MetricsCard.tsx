
import React from 'react';
import { Portfolio, TechnicalIndicators } from '../types';
import { TrendingUp, DollarSign, Activity, BarChart2, Briefcase } from 'lucide-react';

interface MetricsCardProps {
  portfolio: Portfolio;
  currentPrice: number;
  indicators: TechnicalIndicators;
}

const MetricsCard: React.FC<MetricsCardProps> = ({ portfolio, currentPrice, indicators }) => {
  // If totalEquity is explicitly provided (Futures mode), use it.
  // Otherwise fallback to simulation math: Balance + (Holdings * Price)
  const totalValue = portfolio.totalEquity !== undefined 
    ? portfolio.totalEquity 
    : portfolio.balanceUsd + (portfolio.assetHoldings * currentPrice);
    
  const pnl = totalValue - portfolio.startBalance;
  
  // Determine RSI color
  const getRsiColor = (rsi: number) => {
    if (rsi > 70) return 'text-red-400'; // Overbought
    if (rsi < 30) return 'text-green-400'; // Oversold
    return 'text-blue-400'; // Neutral
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
      {/* Portfolio Value */}
      <div className="bg-crypto-card p-4 rounded-xl border border-slate-700 shadow-lg flex items-center gap-4">
        <div className="p-3 bg-blue-500/20 rounded-lg text-blue-400">
          <DollarSign size={20} />
        </div>
        <div>
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">Total Equity</div>
          <div className="text-xl font-mono font-bold text-white">
            ${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      {/* Position */}
      <div className="bg-crypto-card p-4 rounded-xl border border-slate-700 shadow-lg flex items-center gap-4">
        <div className={`p-3 rounded-lg ${portfolio.assetHoldings !== 0 ? 'bg-purple-500/20 text-purple-400' : 'bg-slate-800 text-slate-500'}`}>
          <Briefcase size={20} />
        </div>
        <div>
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">Position (BTC)</div>
          <div className="text-xl font-mono font-bold text-white">
            {portfolio.assetHoldings.toFixed(3)}
          </div>
        </div>
      </div>

      {/* PnL */}
      <div className="bg-crypto-card p-4 rounded-xl border border-slate-700 shadow-lg flex items-center gap-4">
        <div className={`p-3 rounded-lg ${pnl >= 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
          <TrendingUp size={20} />
        </div>
        <div>
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">PnL (Session)</div>
          <div className={`text-xl font-mono font-bold ${pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {pnl >= 0 ? '+' : ''}{pnl.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Technicals: RSI */}
      <div className="bg-crypto-card p-4 rounded-xl border border-slate-700 shadow-lg flex items-center gap-4">
        <div className="p-3 bg-slate-800 rounded-lg text-slate-300">
          <Activity size={20} />
        </div>
        <div>
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">RSI (14)</div>
          <div className={`text-xl font-mono font-bold ${getRsiColor(indicators.rsi)}`}>
            {indicators.rsi.toFixed(1)}
            <span className="text-xs ml-1 font-normal text-slate-500">
              {indicators.rsi > 70 ? 'O.B.' : indicators.rsi < 30 ? 'O.S.' : 'Neut'}
            </span>
          </div>
        </div>
      </div>

      {/* Technicals: Trend */}
      <div className="bg-crypto-card p-4 rounded-xl border border-slate-700 shadow-lg flex items-center gap-4">
        <div className="p-3 bg-slate-800 rounded-lg text-slate-300">
          <BarChart2 size={20} />
        </div>
        <div>
          <div className="text-[10px] text-slate-400 uppercase tracking-wider">Trend Strength</div>
          <div className="flex flex-col">
             <span className={`text-lg font-bold font-mono ${indicators.trend === 'UP' ? 'text-green-400' : indicators.trend === 'DOWN' ? 'text-red-400' : 'text-yellow-400'}`}>
               {indicators.trend}
             </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MetricsCard;
