
import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot,
  ReferenceArea
} from 'recharts';
import { MarketPoint, Trade, TradeAction } from '../types';

interface PriceChartProps {
  data: MarketPoint[];
  trades: Trade[];
  asset: string;
}

const PriceChart: React.FC<PriceChartProps> = ({ data, trades, asset }) => {
  // Filter recent trades to show on chart
  const chartStartTime = data.length > 0 ? data[0].timestamp : 0;
  const visibleTrades = trades.filter(t => t.timestamp >= chartStartTime);

  return (
    <div className="w-full h-[400px] bg-crypto-card rounded-xl p-4 border border-slate-700 shadow-lg relative">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-crypto-text flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-crypto-success animate-pulse"></span>
          {asset}/USDT Live Market
        </h3>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis 
            dataKey="timestamp" 
            tickFormatter={(ts) => new Date(ts).toLocaleTimeString([], { hour12: false, minute:'2-digit', second:'2-digit' })}
            stroke="#64748b"
            fontSize={12}
            minTickGap={30}
            type="number"
            domain={['auto', 'auto']}
          />
          <YAxis 
            domain={['auto', 'auto']}
            stroke="#64748b"
            fontSize={12}
            tickFormatter={(val) => `$${val.toLocaleString()}`}
            width={60}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9' }}
            labelFormatter={(label) => new Date(label).toLocaleString()}
            formatter={(value: number) => [`$${value.toFixed(2)}`, 'Price']}
          />
          <Line 
            type="monotone" 
            dataKey="price" 
            stroke="#38bdf8" 
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          
          {/* Visualize Trades on the Chart */}
          {visibleTrades.map((trade) => (
            <ReferenceDot
              key={trade.id}
              x={trade.timestamp}
              y={trade.price}
              r={5}
              fill={trade.action === TradeAction.BUY ? '#10b981' : '#ef4444'}
              stroke="#fff"
              strokeWidth={2}
              isFront={true}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PriceChart;
