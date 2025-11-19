
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { MarketPoint, StrategyConfig, AIStrategyResponse, TradeAction, TechnicalIndicators } from '../types';

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    action: {
      type: Type.STRING,
      enum: [TradeAction.BUY, TradeAction.SELL, TradeAction.HOLD],
      description: "The trading decision based on market data."
    },
    confidence: {
      type: Type.NUMBER,
      description: "Confidence level between 0.0 and 1.0."
    },
    reason: {
      type: Type.STRING,
      description: "A technical explanation citing specific indicators (RSI, SMA, BB) and price action."
    },
    suggestedAmountPct: {
      type: Type.NUMBER,
      description: "Percentage of available margin balance to risk (0.0 to 1.0)."
    }
  },
  required: ["action", "confidence", "reason", "suggestedAmountPct"]
};

export const analyzeMarketData = async (
  history: MarketPoint[],
  indicators: TechnicalIndicators,
  config: StrategyConfig,
  currentHoldings: number,
  currentBalance: number
): Promise<AIStrategyResponse> => {
  try {
    // const recentData = history.slice(-10).map(p => ({
    //   price: p.price.toFixed(2)
    // }));

    const currentPrice = history[history.length - 1].price;

    const prompt = `
      Act as a senior quantitative crypto trader.
      
      MARKET DATA (BTC/USD):
      - Current Price: $${currentPrice.toFixed(2)}
      - RSI (14): ${indicators.rsi.toFixed(2)}
      - SMA (7): $${indicators.smaFast.toFixed(2)}
      - SMA (25): $${indicators.smaSlow.toFixed(2)}
      - BB Upper: $${indicators.bbUpper.toFixed(2)}
      - BB Lower: $${indicators.bbLower.toFixed(2)}
      - Trend: ${indicators.trend}
      
      STRATEGY CONFIGURATION:
      - Risk Level: ${config.riskLevel}
      - Strategy: ${config.tradingStyle}
      - Current Portfolio: $${currentBalance.toFixed(2)} USDT (Margin Balance), Position: ${currentHoldings} BTC
      
      STRATEGY GUIDELINES:
      1. SCALPING: Fast execution. Trade small RSI divergences or immediate SMA crossovers.
      2. SWING: Look for RSI extremes (>70/<30) combined with trend weakness.
      3. TREND_FOLLOWING: Only BUY if Price > SMA7 > SMA25. Only SELL if Price < SMA7 < SMA25.
      4. MEAN_REVERSION: BUY when Price touches BB Lower. SELL when Price touches BB Upper.
      5. MOMENTUM: Enter when price is accelerating away from SMAs with high trend strength.
      6. BREAKOUT: Buy if price breaks above BB Upper. Sell if breaks below BB Lower.

      DECISION LOGIC:
      - Evaluate the indicators against the selected "${config.tradingStyle}" strategy.
      - If the setup is weak, return HOLD.
      - suggestedAmountPct should be conservative (0.05 - 0.2) for Low/Medium risk, aggressive (0.3 - 0.8) for High risk.

      Provide a JSON response. The "reason" must be strictly technical (e.g., "Price rejected at BB Upper with RSI > 70").
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.4 // Low temperature for precision
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from AI");
    
    return JSON.parse(text) as AIStrategyResponse;

  } catch (error) {
    console.error("AI Analysis failed:", error);
    return {
      action: TradeAction.HOLD,
      confidence: 0,
      reason: "Analysis interrupted - Data insufficient",
      suggestedAmountPct: 0
    };
  }
};
