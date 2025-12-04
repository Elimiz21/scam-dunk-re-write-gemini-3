export type Plan = 'FREE' | 'PAID';

export interface User {
  id: string;
  email: string;
  plan: Plan;
  billingCustomerId?: string;
}

export interface ScanUsage {
  userId: string;
  monthKey: string;
  scanCount: number;
}

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "INSUFFICIENT";

export type RiskSignalCategory = "STRUCTURAL" | "PATTERN" | "ALERT" | "BEHAVIORAL";

export interface RiskSignal {
  code: string;
  category: RiskSignalCategory;
  description: string;
  weight: number;
}

export interface StockData {
  ticker: string;
  companyName: string;
  exchange: string;
  price: number;
  marketCap: number;
  avgDollarVolume30d: number;
  priceHistory?: number[]; // Mock history for pattern detection
  volumeHistory?: number[]; // Mock history
  onAlertList?: boolean;
}

export interface AnalysisContext {
  unsolicited: boolean;
  promisesHighReturns: boolean;
  urgencyPressure: boolean;
  secrecyInsideInfo: boolean;
}

export interface Narrative {
  header: string;
  stockRedFlags: string[];
  behaviorRedFlags: string[];
  suggestions: string[];
  disclaimers: string[];
}

export interface RiskResponse {
  riskLevel: RiskLevel;
  totalScore: number;
  signals: RiskSignal[];
  stockSummary: Partial<StockData>;
  narrative: Narrative;
  usage: {
    plan: Plan;
    scansUsedThisMonth: number;
    scansLimitThisMonth: number;
    limitReached: boolean;
  };
}

export interface CheckRequest {
  ticker: string;
  pitchText: string;
  context: AnalysisContext;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  report?: RiskResponse;
  timestamp: number;
  isLoading?: boolean;
}