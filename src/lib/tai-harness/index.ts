/**
 * @thinkai/tai-harness — Portable AI Assistant Harness Plugin.
 * Designed to be packaged for ThinkAI Vault with pluggable knowledge sources
 * and dual-adapter upstream routing (Custom OpenAI Wrapper + Google AI Studio).
 */

export { createTaiHarness } from "./engine";
export type { TaiHarnessInstance } from "./engine";
export {
  detectPromptInjection,
  extractSuggestedActions,
  maskPiiForLog,
  sanitizeChatInput,
  SlidingWindowRateLimiter,
} from "./guardrails";
export {
  callGoogleAiStudio,
  callOpenAICompatibleWrapper,
  runLocalKnowledgeFallback,
} from "./providers";
export type {
  TaiActionChip,
  TaiChatRequest,
  TaiChatResponse,
  TaiHarnessConfig,
  TaiKnowledgeDocument,
  TaiKnowledgeSource,
  TaiLanguage,
  TaiMessage,
  TaiProviderId,
  TaiResponseStage,
  TaiRole,
  TaiRoutePreference,
  TaiTelemetryEvent,
  TaiTelemetrySnapshot,
} from "./types";
