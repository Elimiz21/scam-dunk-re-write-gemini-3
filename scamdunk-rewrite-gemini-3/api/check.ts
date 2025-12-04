import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI } from "@google/genai";
import yahooFinance from 'yahoo-finance2'; 

// Configuration
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Fail fast if keys are missing in production
if (!GEMINI_API_KEY) console.error("Missing GEMINI_API_KEY");

const genAI = new GoogleGenAI({ apiKey: GEMINI_API_KEY || '' });

// Full Fraud Pattern List
const FRAUD_PATTERNS = [
  // Urgency & Pressure
  { regex: /(act fast|buy now|limited time|don'?t miss out|once in a lifetime)/i, code: 'URGENCY_LANG', desc: 'Uses high-pressure urgency tactics.', weight: 2, category: 'BEHAVIORAL' },
  { regex: /(last chance|filling up fast|hurry)/i, code: 'SCARCITY_LANG', desc: 'Creates artificial scarcity.', weight: 1, category: 'BEHAVIORAL' },
  
  // Guarantees & Hype
  { regex: /(guaranteed|risk[- ]?free|100% win|can'?t lose)/i, code: 'GUARANTEED_RETURNS', desc: 'Claims risk-free or guaranteed returns (impossible in markets).', weight: 3, category: 'BEHAVIORAL' },
  { regex: /(1000%|100x|moon|rocket)/i, code: 'HYPE_MULTIPLIERS', desc: 'Uses extreme multiplier promises (100x, 1000%).', weight: 2, category: 'BEHAVIORAL' },
  
  // Authority & Secrecy
  { regex: /(insider|secret signal|whale|institutional info)/i, code: 'INSIDER_CLAIM', desc: 'Claims possession of non-public insider information (illegal).', weight: 3, category: 'BEHAVIORAL' },
  { regex: /(mentor|guru|expert signal)/i, code: 'AUTHORITY_APPEAL', desc: 'Relies on unverified "guru" status.', weight: 1, category: 'BEHAVIORAL' },
  
  // Platform Specifics
  { regex: /(whatsapp|telegram|discord)/i, code: 'OFF_PLATFORM', desc: 'Attempts to move communication to unmonitored encrypted apps.', weight: 1, category: 'BEHAVIORAL' },
  
  // Classic Fraud Phrases
  { regex: /(kindly|revert|funds|investment package)/i, code: 'FOREIGN_PHRASING', desc: 'Uses phrasing common in advance-fee fraud scripts.', weight: 1, category: 'BEHAVIORAL' },
];

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).send('Method Not Allowed');

  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Missing Authorization header' });

  const token = authHeader.replace('Bearer ', '');

  // Initialize Supabase Client acting AS THE USER (using their token)
  const supabaseUser = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } }
  });

  const { data: { user }, error: authError } = await supabaseUser.auth.getUser();

  if (authError || !user) {
    return res.status(401).json({ error: 'Invalid Token' });
  }

  try {
    const { ticker, pitchText, context } = req.body;
    
    // 1. Check Usage Limits
    const date = new Date();
    const monthKey = `${date.getFullYear()}-${date.getMonth() + 1}`;
    
    const [profileRes, usageRes] = await Promise.all([
      supabaseUser.from('profiles').select('plan').eq('id', user.id).single(),
      supabaseUser.from('usage_logs').select('scan_count').eq('user_id', user.id).eq('month_key', monthKey).single()
    ]);
    
    const plan = profileRes.data?.plan || 'FREE';
    const currentUsage = usageRes.data?.scan_count || 0;
    const limit = plan === 'PAID' ? 200 : 5;

    if (currentUsage >= limit) {
      return res.status(403).json({ 
        error: 'LIMIT_REACHED', 
        usage: { plan: plan, scansUsedThisMonth: currentUsage, scansLimitThisMonth: limit, limitReached: true } 
      });
    }

    // 2. Fetch Market Data (Live from Yahoo)
    let stockData: any = null;
    try {
      const quote: any = await yahooFinance.quote(ticker);
      stockData = {
        ticker: quote.symbol,
        companyName: quote.longName || quote.shortName || ticker,
        exchange: quote.fullExchangeName || 'UNKNOWN',
        price: quote.regularMarketPrice || 0,
        marketCap: quote.marketCap || 0,
        avgDollarVolume30d: (quote.regularMarketVolume || 0) * (quote.regularMarketPrice || 0), 
        onAlertList: false 
      };
      
      if (stockData.price === 0 && stockData.marketCap === 0) {
        stockData.onAlertList = true;
      }
    } catch (err) {
      console.warn('Yahoo Finance lookup failed', err);
      stockData = { ticker: ticker.toUpperCase(), companyName: 'Unknown/Unlisted Asset', price: 0, marketCap: 0, exchange: 'UNKNOWN', onAlertList: true };
    }

    // 3. Risk Engine Calculation
    const signals: any[] = [];
    let score = 0;

    // --- Structural Checks ---
    if (stockData.onAlertList) {
        signals.push({ code: 'ALERT_LIST_HIT', category: 'ALERT', description: 'Asset not found or defunct. Extremely high risk.', weight: 10 });
        score += 10;
    }

    // Nano-Cap (<$50M)
    if (stockData.marketCap > 0 && stockData.marketCap < 50_000_000) {
      signals.push({ code: 'NANO_CAP', category: 'STRUCTURAL', description: 'Nano-cap stock (<$50M). High manipulation risk.', weight: 3 });
      score += 3;
    } 
    // Micro-Cap (<$300M)
    else if (stockData.marketCap > 0 && stockData.marketCap < 300_000_000) {
      signals.push({ code: 'MICRO_CAP', category: 'STRUCTURAL', description: 'Micro-cap stock (<$300M). Volatile.', weight: 2 });
      score += 2;
    }

    // Exchange Check
    if (['OTC', 'PNK', 'PINK', 'SHEETS', 'GREY'].some(x => stockData.exchange?.toUpperCase().includes(x))) {
      signals.push({ code: 'OTC_EXCHANGE', category: 'STRUCTURAL', description: 'Traded on OTC/Pink Sheets. Low reporting standards.', weight: 3 });
      score += 3;
    }

    // Liquidity Check
    if (stockData.avgDollarVolume30d > 0 && stockData.avgDollarVolume30d < 50_000) {
        signals.push({ code: 'GHOST_LIQUIDITY', category: 'STRUCTURAL', description: 'Extremely low volume. Hard to exit.', weight: 3 });
        score += 3;
    }

    // --- Behavioral Checks (Context & NLP) ---
    if (context.unsolicited) { signals.push({ code: 'CTX_UNSOLICITED', category: 'BEHAVIORAL', description: 'Unsolicited pitch (Cold DM/Email).', weight: 2 }); score += 2; }
    if (context.secrecyInsideInfo) { signals.push({ code: 'CTX_INSIDER', category: 'BEHAVIORAL', description: 'Claims insider info (Illegal/Scam).', weight: 3 }); score += 3; }
    if (context.urgencyPressure) { signals.push({ code: 'CTX_URGENCY', category: 'BEHAVIORAL', description: 'High pressure urgency detected.', weight: 2 }); score += 2; }

    const textNormalized = (pitchText || '').toLowerCase();
    FRAUD_PATTERNS.forEach(pattern => {
      if (pattern.regex.test(textNormalized)) {
        signals.push({ code: pattern.code, category: pattern.category, description: pattern.desc, weight: pattern.weight });
        score += pattern.weight;
      }
    });

    // --- Final Assessment ---
    let riskLevel = 'INSUFFICIENT';

    if (score <= 1) riskLevel = 'LOW';
    else if (score <= 5) riskLevel = 'MEDIUM';
    else riskLevel = 'HIGH';

    if (stockData.marketCap > 50_000_000_000) {
        if (score > 4 || signals.some(s => s.category === 'BEHAVIORAL')) {
            riskLevel = 'MEDIUM'; 
            signals.push({ code: 'IMPERSONATION_WARNING', category: 'BEHAVIORAL', description: 'The stock is safe, but the pitch sounds like an impersonation scam.', weight: 0 });
        } else {
            riskLevel = 'LOW';
        }
    }

    // 4. Generate Narrative with Gemini
    const systemInstruction = `You are ScamDunk, a financial fraud analyst. Analyze this stock pitch. Be direct and protective.`;
    
    const prompt = `
      Asset: ${stockData.ticker} ($${stockData.price}, Cap: $${(stockData.marketCap/1e6).toFixed(1)}M).
      Risk Level: ${riskLevel} (Score: ${score}).
      Signals Found: ${JSON.stringify(signals)}.
      Pitch Context: "${pitchText.substring(0, 800)}..."
      
      Return a JSON object with:
      - header (string, 1 punchy sentence summary)
      - stockRedFlags (array of strings, structural risks)
      - behaviorRedFlags (array of strings, linguistic risks)
      - suggestions (array of strings, actionable advice)
      - disclaimers (array of strings)
    `;

    // Default narrative
    let narrative = {
        header: `Risk Analysis: ${riskLevel}`,
        stockRedFlags: signals.filter(s => s.category === 'STRUCTURAL').map(s => s.description),
        behaviorRedFlags: signals.filter(s => s.category === 'BEHAVIORAL').map(s => s.description),
        suggestions: ["Perform rigorous due diligence.", "Verify SEC filings."],
        disclaimers: ["Not financial advice.", "Generated by AI."]
    };

    try {
        const aiResp = await genAI.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { 
                responseMimeType: "application/json",
                systemInstruction: systemInstruction
            }
        });
        if (aiResp.text) {
            narrative = JSON.parse(aiResp.text);
        }
    } catch (aiError) {
        console.error("AI Generation failed:", aiError);
    }

    // 5. Update Usage
    await supabaseUser.from('usage_logs').upsert({
      user_id: user.id,
      month_key: monthKey,
      scan_count: currentUsage + 1
    }, { onConflict: 'user_id, month_key' });

    // 6. Return Response
    return res.status(200).json({
      riskLevel,
      totalScore: score,
      signals,
      stockSummary: stockData,
      narrative,
      usage: {
        plan: plan,
        scansUsedThisMonth: currentUsage + 1,
        scansLimitThisMonth: limit,
        limitReached: false
      }
    });

  } catch (error: any) {
    console.error('Backend Error:', error);
    return res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
}