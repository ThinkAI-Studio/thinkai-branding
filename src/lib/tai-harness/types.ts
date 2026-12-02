/**
 * Portable TAI Harness Type Contracts (@thinkai/tai-harness).
 * Zero coupling to ThinkAI-specific data so it can be packaged directly as a Vault plugin.
 */

export type TaiLanguage = "en" | "vi";

export type TaiRole = "user" | "assistant";

export interface TaiMessage {
  role: TaiRole;
  content: string;
}

export type TaiProviderId = "custom-wrapper" | "google-ai-studio" | "local-knowledge";

export type TaiRoutePreference = "auto" | TaiProviderId;

export interface TaiActionChip {
  label: string;
  href: string;
}

export interface TaiKnowledgeDocument {
  id: string;
  title: string;
  category: string;
  tags: string[];
  contentEn: string;
  contentVi: string;
  href?: string;
}

export interface TaiKnowledgeSource {
  /** Returns static/semi-static documents describing the product or studio. */
  getDocuments: () => Promise<TaiKnowledgeDocument[]> | TaiKnowledgeDocument[];
  /** Returns dynamic live summary (e.g., upcoming calendar slots, availability). */
  getLiveContextSummary?: (lang: TaiLanguage) => Promise<string> | string;
}

export interface TaiHarnessConfig {
  assistantName: string;
  modelAlias: string;
  enabled: boolean;
  preferredRoute: TaiRoutePreference;
  maxOutputTokens: number;
  maxHistoryTurns: number;
  maxInputChars: number;
  cacheTtlMs: number;
  requestTimeoutMs: number;
  rateLimitMax: number;
  rateLimitWindowMs: number;
  /** Optional OpenAI-compatible custom wrapper URL. */
  wrapperUrl?: string;
  wrapperApiKey?: string;
  wrapperModel?: string;
  /** Optional Google AI Studio API key & model chain (default: gemma-4-31b-it). */
  googleApiKey?: string;
  googlePrimaryModel?: string;
  googleFallbackModel?: string;
  /** Optional system prompt preamble for domain identity. */
  systemPreamble?: string;
}

export interface TaiChatRequest {
  messages: TaiMessage[];
  lang: TaiLanguage;
  clientKey: string;
}

export type TaiResponseStage = "upstream" | "fallback" | "guardrail" | "rate-limit" | "disabled";

export interface TaiChatResponse {
  ok: boolean;
  assistantName: string;
  /** Public virtual model alias (e.g. "tai-v1-small"). Never leaks upstream vendor model IDs. */
  model: string;
  provider: TaiProviderId;
  stage: TaiResponseStage;
  answer: string;
  sources: Array<{ id: string; title: string; href?: string }>;
  actions: TaiActionChip[];
  latencyMs: number;
  fallbackUsed: boolean;
  rateLimitRemaining?: number;
  retryAfterSec?: number;
}

export interface TaiTelemetryEvent {
  id: string;
  timestamp: string;
  lang: TaiLanguage;
  provider: TaiProviderId;
  stage: TaiResponseStage;
  latencyMs: number;
  fallbackUsed: boolean;
  maskedPrompt: string;
}

export interface TaiTelemetrySnapshot {
  totalRequests: number;
  upstreamHits: number;
  fallbackHits: number;
  guardrailBlocks: number;
  rateLimited: number;
  avgLatencyMs: number;
  p95LatencyMs: number;
  providerCounts: Record<TaiProviderId, number>;
  recentEvents: TaiTelemetryEvent[];
}
