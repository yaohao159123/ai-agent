
import { BinanceConfig, TradeAction } from '../types';
import { signRequest } from '../utils/cryptoUtils';

// URLs
const MAINNET_URL = 'https://fapi.binance.com';
const TESTNET_URL = 'https://testnet.binancefuture.com';

const getBaseUrl = (config: BinanceConfig) => config.useTestnet ? TESTNET_URL : MAINNET_URL;

export const setBinanceLeverage = async (config: BinanceConfig, symbol: string): Promise<boolean> => {
  if (!config.isEnabled || !config.apiKey || !config.apiSecret) return false;

  try {
    const endpoint = '/fapi/v1/leverage';
    const timestamp = Date.now();
    
    // recvWindow=10000 allows for 10 seconds of clock drift/network delay
    const params = `symbol=${symbol}USDT&leverage=${config.leverage}&timestamp=${timestamp}&recvWindow=10000`;
    const signature = await signRequest(params, config.apiSecret);
    
    const baseUrl = getBaseUrl(config);
    const response = await fetch(`${baseUrl}${endpoint}?${params}&signature=${signature}`, {
      method: 'POST',
      headers: { 'X-MBX-APIKEY': config.apiKey }
    });

    if (response.ok) {
      console.log(`Leverage set to ${config.leverage}x for ${symbol}`);
      return true;
    }
    return false;
  } catch (e) {
    console.error("Failed to set leverage", e);
    return false;
  }
};

export const executeBinanceTrade = async (
  config: BinanceConfig,
  symbol: string, 
  action: TradeAction,
  quantity: number, 
  price?: number 
): Promise<{ success: boolean; id?: string; message?: string }> => {
  if (!config.isEnabled || !config.apiKey || !config.apiSecret) {
    return { success: false, message: 'Binance API not configured' };
  }

  try {
    const endpoint = '/fapi/v1/order';
    const timestamp = Date.now();
    
    const params: Record<string, string> = {
      symbol: `${symbol}USDT`,
      side: action,
      type: 'MARKET',
      quantity: quantity.toFixed(3),
      timestamp: timestamp.toString(),
      recvWindow: '10000' // Important for preventing timing errors
    };

    const queryString = new URLSearchParams(params).toString();
    const signature = await signRequest(queryString, config.apiSecret);
    const finalQuery = `${queryString}&signature=${signature}`;

    const baseUrl = getBaseUrl(config);
    const response = await fetch(`${baseUrl}${endpoint}?${finalQuery}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'X-MBX-APIKEY': config.apiKey
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.msg || 'Binance execution failed');
    }

    return { success: true, id: data.orderId?.toString() };

  } catch (error: any) {
    console.error("Binance Trade Error:", error);
    if (error.message && error.message.includes('Failed to fetch')) {
       return { 
         success: false, 
         message: "CORS Error: Browser blocked request. Try running in a local container or use Testnet." 
       };
    }
    return { success: false, message: error.message };
  }
};

export const fetchBinanceAccountData = async (
  config: BinanceConfig, 
  symbol: string
): Promise<{ availableBalance: number; totalEquity: number; positionAmt: number; unrealizedPnL: number } | null> => {
  if (!config.isEnabled || !config.apiKey || !config.apiSecret) return null;

  try {
    const timestamp = Date.now();
    // Added recvWindow to GET request as well
    const queryString = `timestamp=${timestamp}&recvWindow=10000`;
    const signature = await signRequest(queryString, config.apiSecret);
    
    const baseUrl = getBaseUrl(config);
    const response = await fetch(`${baseUrl}/fapi/v2/account?${queryString}&signature=${signature}`, {
      headers: { 'X-MBX-APIKEY': config.apiKey }
    });

    if (!response.ok) return null;
    
    const data = await response.json();
    
    const usdtAsset = data.assets.find((a: any) => a.asset === 'USDT');
    const position = data.positions.find((p: any) => p.symbol === `${symbol}USDT`);
    
    if (!usdtAsset) return null;

    return {
      availableBalance: parseFloat(usdtAsset.availableBalance),
      totalEquity: parseFloat(usdtAsset.walletBalance) + parseFloat(usdtAsset.unrealizedProfit),
      unrealizedPnL: parseFloat(usdtAsset.unrealizedProfit),
      positionAmt: position ? parseFloat(position.positionAmt) : 0
    };

  } catch (error) {
    console.error("Failed to sync Binance account data", error);
    return null;
  }
};

export const getBinanceBalance = async (config: BinanceConfig): Promise<number | null> => {
  const data = await fetchBinanceAccountData(config, 'BTC');
  return data ? data.availableBalance : null;
};
