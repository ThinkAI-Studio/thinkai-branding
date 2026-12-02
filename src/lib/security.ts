/**
 * Safely serialize JSON-LD for <script type="application/ld+json">
 * Escapes HTML/script-breaking characters to prevent XSS injection.
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}
