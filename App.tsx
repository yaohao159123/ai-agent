
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MarketPoint, StrategyConfig, Trade, TradeAction, Portfolio, TechnicalIndicators, BinanceConfig } from './types';
import { generateNextPrice } from './utils/marketSim';
import { generateBackfillHistory, fetchRealPrice } from './services/marketData';
import { analyzeMarketMetrics } from './utils/analytics';
import { analyzeMarketData } from './services/geminiService';
import { executeBinanceTrade, setBinanceLeverage, fetchBinanceAccountData } from './services/binanceExecution';
import PriceChart from './components/PriceChart';
import ControlPanel from './components/ControlPanel';
import TradeHistory from './components/TradeHistory';
import MetricsCard from './components/MetricsCard';
import SettingsModal from './components/SettingsModal';
import { Terminal, Wifi, WifiOff, Settings, ShieldCheck, Zap } from 'lucide-react';

const INITIAL_BALANCE = 10000;

const App: React.FC = () => {
  // ---------------- State ----------------
  const [history, setHistory] = useState<MarketPoint[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [lastAnalysisTime, setLastAnalysisTime] = useState(0);
  const [isThinking, setIsThinking] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'LIVE' | 'SIMULATED'>('SIMULATED');
  const [showSettings, setShowSettings] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [binanceConfig, setBinanceConfig] = useState<BinanceConfig>({
    apiKey: '',
    apiSecret: '',
    isEnabled: false,
    leverage: 20
  });
  
  const [config, setConfig] = useState<StrategyConfig>({
    riskLevel: 'MEDIUM',
    tradingStyle: 'SCALPING',
    asset: 'BTC'
  });

  const [portfolio, setPortfolio] = useState<Portfolio>({
    balanceUsd: INITIAL_BALANCE,
    assetHoldings: 0,
    startBalance: INITIAL_BALANCE,
    totalEquity: INITIAL_BALANCE,
    unrealizedPnL: 0
  });

  // Calculated Metrics
  const [indicators, setIndicators] = useState<TechnicalIndicators>({
    rsi: 50,
    smaFast: 0,
    smaSlow: 0,
    bbUpper: 0,
    bbLower: 0,
    trend: 'SIDEWAYS',
    volatility: 0
  });

  // Refs
  const portfolioRef = useRef(portfolio);
  const historyRef = useRef<MarketPoint[]>([]);
  const binanceConfigRef = useRef(binanceConfig);

  // Sync Refs
  useEffect(() => {
    portfolioRef.current = portfolio;
  }, [portfolio]);

  useEffect(() => {
    binanceConfigRef.current = binanceConfig;
  }, [binanceConfig]);

  useEffect(() => {
    historyRef.current = history;
    if (history.length > 0) {
      setIndicators(analyzeMarketMetrics(history));
    }
  }, [history]);

  // ---------------- Initialization ----------------
  useEffect(() => {
    const init = async () => {
      const data = await generateBackfillHistory(100);
      setHistory(data);
    };
    init();
  }, []);

  // ---------------- Account Sync Loop (Real Trading) ----------------
  useEffect(() => {
    if (!binanceConfig.isEnabled || !binanceConfig.apiKey) return;

    // Initial Setup
    const setup = async () => {
      await setBinanceLeverage(binanceConfig, config.asset);
    };
    setup();

    // Polling Function
    const syncAccount = async () => {
       const accountData = await fetchBinanceAccountData(binanceConfig, config.asset);
       
       if (accountData) {
          setPortfolio(prev => ({
             ...prev,
             balanceUsd: accountData.availableBalance, // For trading power
             assetHoldings: accountData.positionAmt,
             totalEquity: accountData.totalEquity,
             unrealizedPnL: accountData.unrealizedPnL,
             // If it's the first sync, maybe set startBalance to Equity so PnL chart is accurate for the session
             startBalance: prev.startBalance === INITIAL_BALANCE ? accountData.totalEquity : prev.startBalance
          }));
       }
    };

    syncAccount();
    const interval = setInterval(syncAccount, 3000); // Poll every 3 seconds
    return () => clearInterval(interval);
  }, [binanceConfig.isEnabled, binanceConfig.apiKey, binanceConfig.leverage, config.asset]);


  // ---------------- Market Data Loop ----------------
  useEffect(() => {
    const interval = setInterval(async () => {
      if (historyRef.current.length === 0) return;

      let newPrice: number | null = await fetchRealPrice();
      let isLive = true;

      if (!newPrice) {
        const lastPoint = historyRef.current[historyRef.current.length - 1];
        newPrice = generateNextPrice(lastPoint.price);
        isLive = false;
      }

      setConnectionStatus(isLive ? 'LIVE' : 'SIMULATED');

      const newPoint: MarketPoint = {
        timestamp: Date.now(),
        price: newPrice,
        volume: Math.random() * 100 
      };

      setHistory(prev => {
        const updated = [...prev, newPoint];
        if (updated.length > 200) updated.shift();
        return updated;
      });

    }, 2000);

    return () => clearInterval(interval);
  }, []);

  // ---------------- AI Trading Logic ----------------
  const executeTrade = useCallback(async (action: TradeAction, amountPct: number, reason: string, price: number) => {
    const currentPortfolio = portfolioRef.current;
    const bConfig = binanceConfigRef.current;
    
    // Safety: Prevent huge trades or tiny errors
    const safeAmountPct = Math.min(Math.max(amountPct, 0.01), 0.99);

    let quantityBTC = 0; 
    let marginUsed = 0;
    let newBalance = currentPortfolio.balanceUsd;
    let newHoldings = currentPortfolio.assetHoldings;
    let realizedProfit = 0;
    let executionSuccess = true;
    let isSimulated = !bConfig.isEnabled;

    // Leverage Calculation
    const leverage = bConfig.isEnabled ? bConfig.leverage : 20; 

    if (action === TradeAction.BUY) {
      marginUsed = currentPortfolio.balanceUsd * safeAmountPct;
      const positionValueUsd = marginUsed * leverage;
      quantityBTC = positionValueUsd / price;
      
      if (quantityBTC < 0.001) {
         if (currentPortfolio.balanceUsd > 10) {
             quantityBTC = 0.001; 
         } else {
             return; 
         }
      }
      
    } else if (action === TradeAction.SELL) {
      if (Math.abs(currentPortfolio.assetHoldings) > 0) {
         // Close Position (Simplified for Sim)
         // For real trading, we rely on the API execution to handle "ReduceOnly" logic or reverse position
         quantityBTC = Math.abs(currentPortfolio.assetHoldings) * safeAmountPct;
         if (Math.abs(currentPortfolio.assetHoldings) - quantityBTC < 0.001) {
             quantityBTC = Math.abs(currentPortfolio.assetHoldings);
         }
      } else {
         // Open Short
         marginUsed = currentPortfolio.balanceUsd * safeAmountPct;
         const positionValueUsd = marginUsed * leverage;
         quantityBTC = positionValueUsd / price;
         if (quantityBTC < 0.001) quantityBTC = 0.001;
      }
    } else {
      return; 
    }
    
    quantityBTC = Math.floor(quantityBTC * 1000) / 1000;
    if (quantityBTC <= 0) return;

    // CRITICAL: Check Minimum Notional for Binance (Must be >= 100 USDT)
    if (bConfig.isEnabled) {
      const notionalValue = quantityBTC * price;
      if (notionalValue < 100) {
        const msg = `Strategy Error: Calculated order value $${notionalValue.toFixed(2)} is below Binance minimum ($100). Trade aborted. Increase leverage or capital.`;
        console.warn(msg);
        setErrorMessage(msg);
        setTimeout(() => setErrorMessage(null), 6000);
        return;
      }
    }

    // 2. Execute Real Trade if Enabled
    if (bConfig.isEnabled) {
      const result = await executeBinanceTrade(
        bConfig, 
        config.asset, 
        action, 
        quantityBTC, 
        price
      );
      
      if (!result.success) {
        executionSuccess = false;
        setErrorMessage(`Execution Failed: ${result.message}`);
        setTimeout(() => setErrorMessage(null), 5000);
        return; 
      }
      isSimulated = false;
      // Note: State update for portfolio happens automatically via polling in real mode
    }

    // 3. Update Local Portfolio State (Only for Simulation Mode)
    // If Real mode is active, we wait for the poll to update the portfolio numbers
    if (isSimulated) {
        const tradeValue = quantityBTC * price;
        
        if (action === TradeAction.BUY) {
            newBalance -= (tradeValue / leverage); 
            newHoldings += quantityBTC;
        } else {
            if (currentPortfolio.assetHoldings > 0) {
                newBalance += (tradeValue / leverage);
                const avgEntry = price * 0.99; 
                realizedProfit = (price - avgEntry) * quantityBTC; 
                newBalance += realizedProfit;
                newHoldings -= quantityBTC;
            } else {
                newBalance -= (tradeValue / leverage);
                newHoldings -= quantityBTC; 
            }
        }

        setPortfolio({
          ...currentPortfolio,
          balanceUsd: newBalance,
          assetHoldings: newHoldings,
          totalEquity: newBalance + (newHoldings * price) // Approx for sim
        });
    }
    
    // Log Trade
    const newTrade: Trade = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      action,
      price,
      amount: quantityBTC,
      reason,
      profit: realizedProfit !== 0 ? realizedProfit : undefined,
      isSimulation: isSimulated
    };
    setTrades(prev => [...prev, newTrade]);

  }, [config.asset]);

  // AI Trigger
  useEffect(() => {
    if (!isRunning || isThinking || history.length < 30) return;

    const now = Date.now();
    if (now - lastAnalysisTime > 5000) {
      const runAI = async () => {
        setIsThinking(true);
        setLastAnalysisTime(now);
        
        const currentPrice = history[history.length - 1].price;
        const currentIndicators = analyzeMarketMetrics(history);

        const decision = await analyzeMarketData(
          history, 
          currentIndicators, 
          config, 
          portfolioRef.current.assetHoldings,
          portfolioRef.current.balanceUsd
        );

        if (decision.action !== TradeAction.HOLD) {
           if (decision.confidence > 0.65) {
             await executeTrade(decision.action, decision.suggestedAmountPct, decision.reason, currentPrice);
           }
        }

        setIsThinking(false);
      };
      runAI();
    }
  }, [isRunning, history, lastAnalysisTime, isThinking, config, executeTrade]);

  const currentPrice = history.length > 0 ? history[history.length - 1].price : 0;

  return (
    <div className="min-h-screen bg-crypto-bg text-crypto-text font-sans selection:bg-crypto-accent selection:text-crypto-bg pb-10 relative">
      
      <SettingsModal 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)} 
        config={binanceConfig}
        onSave={setBinanceConfig}
      />

      {/* Error Toast */}
      {errorMessage && (
        <div className="fixed bottom-4 right-4 z-[60] bg-red-900/90 border border-red-500 text-white px-6 py-4 rounded-lg shadow-2xl animate-bounce">
          <div className="font-bold flex items-center gap-2">
             <WifiOff size={18} /> Execution Error
          </div>
          <div className="text-sm mt-1">{errorMessage}</div>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-slate-800 bg-crypto-bg/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 rounded-lg shadow-lg shadow-indigo-500/30">
              <Terminal className="text-white w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              NeuroTrade <span className="text-crypto-accent font-mono">AI</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
             {binanceConfig.isEnabled && (
                <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border border-green-500/30 bg-green-900/20 text-green-400">
                    <ShieldCheck size={14} /> REAL FUTURES ACTIVE
                </div>
             )}
             {binanceConfig.isEnabled && (
                <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border border-yellow-500/30 bg-yellow-900/20 text-yellow-400">
                    <Zap size={14} /> {binanceConfig.leverage}x
                </div>
             )}

             <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${connectionStatus === 'LIVE' ? 'border-blue-500/30 bg-blue-500/10 text-blue-400' : 'border-orange-500/30 bg-orange-500/10 text-orange-400'}`}>
                {connectionStatus === 'LIVE' ? <Wifi size={14} /> : <WifiOff size={14} />}
                {connectionStatus === 'LIVE' ? 'LIVE DATA' : 'SIMULATION'}
             </div>

             <button 
                onClick={() => setShowSettings(true)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                title="API Configuration"
             >
               <Settings size={20} />
             </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        
        <MetricsCard portfolio={portfolio} currentPrice={currentPrice} indicators={indicators} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Chart */}
          <div className="lg:col-span-2 space-y-6">
            <PriceChart data={history} trades={trades} asset={config.asset} />
            <TradeHistory trades={trades} />
          </div>

          {/* Right Column: Controls */}
          <div className="space-y-6">
            <ControlPanel 
              config={config} 
              setConfig={setConfig} 
              isRunning={isRunning} 
              onToggle={() => setIsRunning(!isRunning)} 
            />
            
            {/* Info Panel */}
            <div className="bg-crypto-card p-6 rounded-xl border border-slate-700">
              <h4 className="text-sm font-bold text-slate-300 mb-3 uppercase tracking-wide">System Status</h4>
              <div className="space-y-3 text-sm font-mono text-slate-400">
                <div className="flex justify-between items-center p-2 bg-slate-800/50 rounded">
                  <span>Execution Mode:</span>
                  <span className={`font-bold ${binanceConfig.isEnabled ? 'text-green-400' : 'text-yellow-400'}`}>
                    {binanceConfig.isEnabled ? 'REAL (FUTURES)' : 'PAPER (Sim)'}
                  </span>
                </div>
                {binanceConfig.isEnabled && (
                  <div className="flex justify-between items-center p-2 bg-slate-800/50 rounded">
                    <span>Leverage:</span>
                    <span className="text-yellow-400 font-bold">{binanceConfig.leverage}x</span>
                  </div>
                )}
                <div className="flex justify-between items-center p-2 bg-slate-800/50 rounded">
                  <span>Strategy:</span>
                  <span className="text-white font-bold">{config.tradingStyle}</span>
                </div>
                {binanceConfig.isEnabled && (
                  <div className="flex justify-between items-center p-2 bg-slate-800/50 rounded">
                    <span>Position PnL:</span>
                    <span className={`font-bold ${portfolio.unrealizedPnL && portfolio.unrealizedPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {portfolio.unrealizedPnL ? portfolio.unrealizedPnL.toFixed(2) : '0.00'} USDT
                    </span>
                  </div>
                )}
              </div>
              
              <div className="mt-4 pt-4 border-t border-slate-700 text-[10px] text-slate-600 leading-relaxed">
                {binanceConfig.isEnabled 
                  ? "WARNING: Real Futures trading is enabled. High leverage trading involves significant risk of liquidation."
                  : "Simulation Mode. No real funds are at risk. Enable Real Trading in Settings to connect Binance Futures."}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
