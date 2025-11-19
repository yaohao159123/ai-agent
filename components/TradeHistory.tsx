import React from 'react';
import { Trade, TradeAction } from '../types';
import { ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

interface TradeHistoryProps {
  trades: Trade[];
}

const TradeHistory: React.FC<TradeHistoryProps> = ({ trades }) => {
  return (
    <div className="bg-crypto-card rounded-xl border border-slate-700 flex flex-col h-[400px] shadow-lg">
      <div className="p-4 border-b border-slate-700">
        <h3 className="text-lg font-semibold text-crypto-text">AI Execution Log</h3>
      </div>
      <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
        {trades.length === 0 ? (
          <div className="text-slate-500 text-center mt-10 text-sm italic">
            Waiting for AI analysis...
          </div>
        ) : (
          <div className="space-y-2">
            {trades.slice().reverse().map((trade) => (
              <div 
                key={trade.id} 
                className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg border border-slate-800 hover:border-slate-600 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {trade.action === TradeAction.BUY ? (
                    <ArrowUpCircle className="text-crypto-success w-5 h-5" />
                  ) : (
                    <ArrowDownCircle className="text-crypto-danger w-5 h-5" />
                  )}
                  <div>
                    <div className={`font-bold text-sm ${trade.action === TradeAction.BUY ? 'text-crypto-success' : 'text-crypto-danger'}`}>
                      {trade.action} @ ${trade.price.toFixed(2)}
                    </div>
                    <div className="text-xs text-slate-400">
                      {new Date(trade.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
                <div className="text-right max-w-[120px]">
                   <div className="text-xs text-slate-300 truncate font-mono" title={trade.reason}>
                    "{trade.reason}"
                   </div>
                   {trade.profit !== undefined && (
                     <div className={`text-xs font-bold ${trade.profit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                       {trade.profit >= 0 ? '+' : ''}{trade.profit.toFixed(2)} USD
                     </div>
                   )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TradeHistory;