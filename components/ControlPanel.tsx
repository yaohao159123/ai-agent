
import React from 'react';
import { StrategyConfig } from '../types';
import { Bot, Activity, Zap } from 'lucide-react';

interface ControlPanelProps {
  config: StrategyConfig;
  setConfig: React.Dispatch<React.SetStateAction<StrategyConfig>>;
  isRunning: boolean;
  onToggle: () => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({ config, setConfig, isRunning, onToggle }) => {
  return (
    <div className="bg-crypto-card p-6 rounded-xl border border-slate-700 shadow-lg">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <Bot className="text-crypto-accent" /> Neural Configuration
      </h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wider">Risk Profile</label>
          <div className="grid grid-cols-3 gap-2">
            {['LOW', 'MEDIUM', 'HIGH'].map((level) => (
              <button
                key={level}
                onClick={() => setConfig({ ...config, riskLevel: level as any })}
                className={`py-2 text-sm rounded-lg font-semibold transition-all ${
                  config.riskLevel === level 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' 
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
                disabled={isRunning}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wider">Active Strategy</label>
          <select
            value={config.tradingStyle}
            onChange={(e) => setConfig({ ...config, tradingStyle: e.target.value as any })}
            className="w-full bg-slate-800 text-white border border-slate-600 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-crypto-accent focus:border-transparent outline-none"
            disabled={isRunning}
          >
            <option value="SCALPING">Scalping (Short-term)</option>
            <option value="SWING">Swing Trading (Reversals)</option>
            <option value="TREND_FOLLOWING">Trend Following (MA Cross)</option>
            <option value="MEAN_REVERSION">Mean Reversion (Bollinger)</option>
            <option value="MOMENTUM">Momentum (Aggressive)</option>
            <option value="BREAKOUT">Breakout (Volatility)</option>
          </select>
        </div>

        <div>
           <label className="block text-xs font-medium text-slate-400 mb-1 uppercase tracking-wider">Target Asset</label>
           <div className="flex items-center gap-2 bg-slate-800 p-2 rounded-lg border border-slate-600">
             <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center font-bold text-white text-xs">
               BTC
             </div>
             <span className="font-mono text-sm text-white">Bitcoin / USDT (Futures)</span>
           </div>
        </div>

        <div className="pt-4">
          <button
            onClick={onToggle}
            className={`w-full py-3 rounded-lg font-bold text-white flex items-center justify-center gap-2 transition-all ${
              isRunning 
                ? 'bg-red-500 hover:bg-red-600 shadow-lg shadow-red-900/50' 
                : 'bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-900/50'
            }`}
          >
            {isRunning ? (
              <>
                <Activity className="w-5 h-5 animate-pulse" /> Stop Agent
              </>
            ) : (
              <>
                <Zap className="w-5 h-5" /> Deploy Agent
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
