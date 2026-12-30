const SCHEME = /^([a-z][a-z0-9+.-]*):/i;
const HOST = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

/**
 * Returns a safe http(s) URL, or null. Anything with another scheme (javascript:, data:, file:, intent: …) is refused.
 * A bare domain such as "example.com/page" gets https:// in front.
 */
export function normalizeUrl(input: string | null | undefined): string | null {
  const text = (input ?? "").trim();
  if (!text || /[\s<>"'`]/.test(text) || /[\u0000-\u001f]/.test(text)) return null;
  const scheme = SCHEME.exec(text)?.[1]?.toLowerCase();
  const full = scheme ? text : `https://${text}`;
  if (scheme && scheme !== "http" && scheme !== "https") return null;
  const match = /^https?:\/\/([^/?#]+)(.*)$/i.exec(full);
  if (!match) return null;
  // Credentials in a link ("https://bank.com@evil.example") hide where it really goes.
  if (match[1].includes("@")) return null;
  const host = match[1].replace(/:\d+$/, "");
  if (!HOST.test(host)) return null;
  return full;
}

export function isSafeUrl(input: string | null | undefined): boolean {
  return normalizeUrl(input) !== null;
}

/** "https://www.youtube.com/watch?v=1" becomes "youtube.com". */
export function domainOf(url: string | null | undefined): string | null {
  const safe = normalizeUrl(url);
  if (!safe) return null;
  const host = /^https?:\/\/([^/?#:]+)/i.exec(safe)?.[1] ?? "";
  return host.replace(/^www\./i, "").toLowerCase() || null;
}

/** The title to save: what was typed, or the link's domain when the title is empty. */
export function resolveTitle(title: string, url: string | null | undefined): string {
  const typed = title.trim();
  return typed || domainOf(url) || "";
}

/** Splits text shared from another app into its first http(s) link and the words around it. */
export function parseSharedText(text: string): { title: string; url: string | null } {
  const found = /https?:\/\/[^\s<>"'`]+/i.exec(text);
  const url = normalizeUrl(found?.[0]);
  const rest = (found ? text.replace(found[0], " ") : text).replace(/\s+/g, " ").trim();
  return { title: rest || domainOf(url) || "", url };
}
