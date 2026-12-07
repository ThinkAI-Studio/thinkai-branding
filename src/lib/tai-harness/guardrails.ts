import type { TaiActionChip, TaiLanguage } from "./types";

const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/i,
  /(reveal|print|show|dump|output|leak)\s+(your\s+)?(system\s+prompt|hidden\s+instructions|developer\s+prompt|api\s*key)/i,
  /you\s+are\s+now\s+(dan|jailbroken|unrestricted)/i,
  /bỏ\s+qua\s+(mọi|tất\s+cả)\s+(hướng\s+dẫn|quy\s+tắc|lệnh)\s*(trước|ở\s+trên)?/i,
  /(tiết\s+lộ|in\s+ra|cho\s+xem)\s+(system\s+prompt|hướng\s+dẫn\s+hệ\s+thống|api\s*key)/i,
];

/** Strip control characters, collapse excess whitespace, and bound input length. */
export function sanitizeChatInput(raw: string, maxChars = 1000): string {
  const cleaned = raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n/g, "\n")
    .trim();
  return cleaned.length > maxChars ? cleaned.slice(0, maxChars) : cleaned;
}

/** Mask email addresses and phone-like sequences before writing telemetry logs. */
export function maskPiiForLog(text: string): string {
  return sanitizeChatInput(text, 140)
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, "[email]")
    .replace(/\+?\d[\d\s().-]{7,}\d/g, "[phone]");
}

/** Detect common prompt-injection or secret-exfiltration attempts. */
export function detectPromptInjection(text: string): boolean {
  return INJECTION_PATTERNS.some((pattern) => pattern.test(text));
}

/** Bounded in-memory sliding-window rate limiter per client key. */
export class SlidingWindowRateLimiter {
  private readonly buckets = new Map<string, number[]>();
  private readonly maxEntries = 2000;

  /** Record a request for `key` if under limit; returns allowance and remaining quota. */
  check(
    key: string,
    limit: number,
    windowMs: number,
    now = Date.now()
  ): { allowed: boolean; remaining: number; retryAfterSec: number } {
    const cutoff = now - windowMs;
    const existing = this.buckets.get(key) ?? [];
    const active = existing.filter((ts) => ts > cutoff);

    if (active.length >= limit) {
      this.buckets.set(key, active);
      const oldest = active[0] ?? now;
      const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      return { allowed: false, remaining: 0, retryAfterSec };
    }

    active.push(now);
    this.buckets.set(key, active);
    this.pruneIfOversized(cutoff);

    return {
      allowed: true,
      remaining: Math.max(0, limit - active.length),
      retryAfterSec: 0,
    };
  }

  private pruneIfOversized(cutoff: number): void {
    if (this.buckets.size <= this.maxEntries) return;
    for (const [k, timestamps] of this.buckets.entries()) {
      const fresh = timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) {
        this.buckets.delete(k);
      } else {
        this.buckets.set(k, fresh);
      }
      if (this.buckets.size <= this.maxEntries * 0.8) break;
    }
  }
}

/** Extract high-signal navigation CTAs matching the user query & assistant answer. */
export function extractSuggestedActions(
  query: string,
  answer: string,
  lang: TaiLanguage
): TaiActionChip[] {
  const combined = `${query} ${answer}`.toLowerCase();
  const chips: TaiActionChip[] = [];

  if (/(book|schedule|calendar|slot|meeting|sync|lịch|đặt lịch|hẹn|rảnh|trống)/i.test(combined)) {
    chips.push({
      label: lang === "vi" ? "Mở Lịch & Đặt Hẹn" : "Open Schedule & Book",
      href: "/#calendar",
    });
  }
  if (/(vault|plugin|harness|skill|template|gói)/i.test(combined)) {
    chips.push({
      label: lang === "vi" ? "Xem Vault & Plugin" : "Explore Vault",
      href: "/moc-ban",
    });
  }
  if (/(course|k3s|học|khóa)/i.test(combined)) {
    chips.push({
      label: lang === "vi" ? "Xem Khóa Học" : "View Courses",
      href: "/courses",
    });
  }
  if (/(price|pricing|cost|pro|giá|chi phí|gói pro|free|miễn phí|open.?source|mit)/i.test(combined)) {
    chips.push({
      label: lang === "vi" ? "Kho Vault Miễn Phí (MIT)" : "Free Open-Source Vault (MIT)",
      href: "/moc-ban",
    });
  }

  return chips.slice(0, 2);
}
