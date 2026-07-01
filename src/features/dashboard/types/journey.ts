/**
 * Generic Journey Engine — JourneyModel contract.
 *
 * Per `mobile/docs/Strategic-Architectural-Rule.md`, all progress /
 * achievement visualizations on the Mobile Platform MUST reuse this
 * contract. Widgets render this model — they never know which business
 * domain (Sales / Collection / Visit / Route / SKU / Strike Rate /
 * Attendance / Incentive / KPI / AI Prediction) it represents.
 */
import type { WidgetVisualization } from "./widget";

export type JourneyType =
  | "sales"
  | "collection"
  | "visit"
  | "productive_visit"
  | "route"
  | "attendance"
  | "retail_coverage"
  | "sku_coverage"
  | "strike_rate"
  | "kpi"
  | "incentive"
  | "campaign"
  | "ai_prediction";

export type JourneyStatus = "on_track" | "ahead" | "behind" | "at_risk" | "complete";
export type JourneyTrend = "up" | "down" | "flat";

export interface JourneyMilestone {
  id: string;
  label: string;
  value: number;
  achievedAt?: string | null;
  isAchieved: boolean;
}

export interface JourneyTheme {
  accent?: string;
  background?: string;
  foreground?: string;
}

/* ─── AI / Gamification extension points (no logic in this EPIC) ──── */
export interface JourneyAIExtension {
  prediction?: number;
  riskScore?: number;
  confidence?: number;
  recommendation?: string;
  coachingMessage?: string;
  suggestedDailyGoal?: number;
}

export interface JourneyGamificationExtension {
  badges?: string[];
  level?: number;
  rewards?: string[];
  streak?: number;
  challenges?: string[];
  leaderboardPosition?: number;
}

export interface JourneyModel {
  id: string;
  type: JourneyType;
  title: string;
  subtitle?: string;
  unit: string;
  targetValue: number;
  currentValue: number;
  remainingValue: number;
  progressPct: number;
  milestones: JourneyMilestone[];
  trend: JourneyTrend;
  status: JourneyStatus;
  theme?: JourneyTheme;
  visualization: WidgetVisualization;
  lastUpdated: string;
  ai?: JourneyAIExtension;
  gamification?: JourneyGamificationExtension;
  metadata?: Record<string, unknown>;
}
