
import React, { useState } from 'react';
import { BinanceConfig } from '../types';
import { X, Key, Shield, AlertTriangle, CheckCircle, Zap, TestTube } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: BinanceConfig;
  onSave: (config: BinanceConfig) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, config, onSave }) => {
  const [apiKey, setApiKey] = useState(config.apiKey);
  const [apiSecret, setApiSecret] = useState(config.apiSecret);
  const [isEnabled, setIsEnabled] = useState(config.isEnabled);
  const [leverage, setLeverage] = useState(config.leverage || 20);
  const [useTestnet, setUseTestnet] = useState(config.useTestnet || false);

  if (!isOpen) return null;

  const handleSave = () => {
    // Trim whitespace to prevent common copy-paste errors
    onSave({ 
      apiKey: apiKey.trim(), 
      apiSecret: apiSecret.trim(), 
      isEnabled, 
      leverage,
      useTestnet 
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-md shadow-2xl transform transition-all scale-100">
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Key className="text-crypto-accent" size={24} />
            Futures API Settings
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          
          <div className="bg-orange-900/20 border border-orange-800/50 rounded-lg p-4 space-y-2">
            <div className="flex items-start gap-3">
              <AlertTriangle className="text-orange-500 shrink-0 mt-0.5" size={18} />
              <div className="text-sm text-orange-200/80">
                <p className="font-bold text-orange-400 mb-1">Connection Troubleshooting</p>
                If you get "Invalid API-key or Permissions":
                <ul className="list-disc list-inside mt-1 space-y-1 text-xs">
                  <li>Ensure <b>"Enable Futures"</b> is checked in Binance API settings.</li>
                  <li>Ensure your <b>IP Address</b> is whitelisted (or use Unrestricted).</li>
                  <li>You MUST have opened/activated the Futures wallet on Binance.com at least once.</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {/* Testnet Toggle */}
            <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg border border-slate-700">
              <div className="flex items-center gap-2">
                <TestTube size={18} className={useTestnet ? "text-green-400" : "text-slate-500"} />
                <div>
                  <div className="text-sm font-medium text-white">Binance Futures Testnet</div>
                  <div className="text-[10px] text-slate-400">Use testnet.binancefuture.com (Safe Mode)</div>
                </div>
              </div>
              <button
                onClick={() => setUseTestnet(!useTestnet)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${useTestnet ? 'bg-green-500' : 'bg-slate-600'}`}
              >
                <span
                  className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${useTestnet ? 'translate-x-5' : 'translate-x-1'}`}
                />
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Binance API Key</label>
              <input
                type="text"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-crypto-accent focus:border-transparent outline-none font-mono text-sm"
                placeholder="Enter your API Key"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-400 mb-1">Binance Secret Key</label>
              <div className="relative">
                <input
                  type="password"
                  value={apiSecret}
                  onChange={(e) => setApiSecret(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-crypto-accent focus:border-transparent outline-none font-mono text-sm"
                  placeholder="Enter your Secret Key"
                />
                <Shield className="absolute right-3 top-2.5 text-slate-500" size={16} />
              </div>
            </div>

            <div>
               <label className="flex items-center justify-between text-sm font-medium text-slate-400 mb-2">
                 <span className="flex items-center gap-1"><Zap size={14} className="text-yellow-400"/> Leverage</span>
                 <span className="text-yellow-400 font-mono font-bold">{leverage}x</span>
               </label>
               <input 
                 type="range" 
                 min="1" 
                 max="125" 
                 step="1"
                 value={leverage}
                 onChange={(e) => setLeverage(parseInt(e.target.value))}
                 className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-crypto-accent"
               />
               <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                 <span>1x</span>
                 <span>20x</span>
                 <span>50x</span>
                 <span>125x</span>
               </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-slate-800 rounded-lg border border-slate-700">
              <div>
                <div className="font-medium text-white">Real Trading Mode</div>
                <div className="text-xs text-slate-400">Execute live Futures orders</div>
              </div>
              <button
                onClick={() => setIsEnabled(!isEnabled)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isEnabled ? 'bg-green-500' : 'bg-slate-600'}`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isEnabled ? 'translate-x-6' : 'translate-x-1'}`}
                />
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-slate-800 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-slate-300 hover:bg-slate-800 transition-colors">
            Cancel
          </button>
          <button 
            onClick={handleSave}
            className="px-6 py-2 bg-crypto-accent hover:bg-blue-500 text-white font-bold rounded-lg shadow-lg shadow-blue-900/20 transition-all flex items-center gap-2"
          >
            <CheckCircle size={18} />
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
