/**
 * Typed Platform API Contracts (Phase 1 Skeleton-First -> Phase 2 Go REST API).
 * Contains zero secrets or proprietary mock payloads.
 */

export const PLATFORM_API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "https://api.thinkai.id.vn";

export const PLATFORM_ENDPOINTS = {
  vault: "/v1/vault",
  courses: "/v1/courses",
  community: "/v1/community",
  customers: "/v1/customers",
  pricing: "/v1/pricing",
  affiliates: "/v1/affiliates",
  account: "/v1/account",
  auth: "/v1/auth/session",
  assistant: "/v1/assistant/chat",
} as const;

export type PlatformModuleKey = keyof typeof PLATFORM_ENDPOINTS;

export interface AgentSkillDTO {
  id: string;
  slug: string;
  title: string;
  category: string;
  installCmd: string;
  tier: "free" | "pro";
}

export interface VaultTemplateDTO {
  id: string;
  slug: string;
  title: string;
  stack: string[];
  previewUrl: string;
  tier: "free" | "pro";
}

export interface CourseDTO {
  id: string;
  slug: string;
  title: string;
  level: "foundation" | "production" | "sre";
  durationMinutes: number;
  lessonsCount: number;
}

export interface PricingPlanDTO {
  id: "free" | "pro" | "lifetime";
  name: string;
  monthlyUsd: number;
  annualUsd: number;
  lifetimeUsd: number | null;
  recommended?: boolean;
}

export interface AssistantChatResponseDTO {
  ok: boolean;
  assistantName: string;
  model: string;
  provider: "custom-wrapper" | "google-ai-studio" | "local-knowledge";
  answer: string;
  actions: Array<{ label: string; href: string }>;
  latencyMs: number;
}
