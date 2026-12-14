export interface CacheControlDirectives {
  maxAge?: number;
  sharedMaxAge?: number;
  immutable?: boolean;
  mustRevalidate?: boolean;
  noCache?: boolean;
  noStore?: boolean;
  public?: boolean;
  private?: boolean;
  staleWhileRevalidate?: number;
  staleIfError?: number;
}

export function parseCacheControl(value: string | null | undefined): CacheControlDirectives {
  const out: CacheControlDirectives = {};
  if (!value) return out;
  for (const part of value.split(",")) {
    const [rawKey, rawVal] = part.trim().split("=");
    const key = (rawKey ?? "").trim().toLowerCase();
    const num = rawVal !== undefined ? Number(rawVal.trim().replace(/^"|"$/g, "")) : undefined;
    switch (key) {
      case "max-age": out.maxAge = num; break;
      case "s-maxage": out.sharedMaxAge = num; break;
      case "stale-while-revalidate": out.staleWhileRevalidate = num; break;
      case "stale-if-error": out.staleIfError = num; break;
      case "immutable": out.immutable = true; break;
      case "must-revalidate": out.mustRevalidate = true; break;
      case "no-cache": out.noCache = true; break;
      case "no-store": out.noStore = true; break;
      case "public": out.public = true; break;
      case "private": out.private = true; break;
    }
  }
  return out;
}

export function buildCacheControl(directives: CacheControlDirectives): string {
  const parts: string[] = [];
  if (directives.public) parts.push("public");
  if (directives.private) parts.push("private");
  if (directives.noStore) parts.push("no-store");
  if (directives.noCache) parts.push("no-cache");
  if (directives.maxAge !== undefined) parts.push(`max-age=${Math.max(0, Math.floor(directives.maxAge))}`);
  if (directives.sharedMaxAge !== undefined) parts.push(`s-maxage=${Math.max(0, Math.floor(directives.sharedMaxAge))}`);
  if (directives.staleWhileRevalidate !== undefined) parts.push(`stale-while-revalidate=${Math.max(0, Math.floor(directives.staleWhileRevalidate))}`);
  if (directives.staleIfError !== undefined) parts.push(`stale-if-error=${Math.max(0, Math.floor(directives.staleIfError))}`);
  if (directives.mustRevalidate) parts.push("must-revalidate");
  if (directives.immutable) parts.push("immutable");
  return parts.join(", ");
}

export function isStale(parsed: CacheControlDirectives, ageSeconds: number, shared = false): boolean {
  const ttl = shared && parsed.sharedMaxAge !== undefined ? parsed.sharedMaxAge : parsed.maxAge;
  if (parsed.noCache || parsed.noStore) return true;
  if (ttl === undefined) return true;
  return ageSeconds > ttl;
}

export function canServeStaleWhileRevalidate(parsed: CacheControlDirectives, ageSeconds: number): boolean {
  if (parsed.staleWhileRevalidate === undefined || parsed.maxAge === undefined) return false;
  return ageSeconds <= parsed.maxAge + parsed.staleWhileRevalidate;
}

export function weakEtagMatches(a: string, b: string): boolean {
  const clean = (v: string) => v.trim().replace(/^W\//, "");
  return clean(a) === clean(b);
}

export function strongEtagMatches(a: string, b: string): boolean {
  if (a.trim().startsWith("W/") || b.trim().startsWith("W/")) return false;
  return a.trim() === b.trim();
}

export function ifNoneMatchMatches(header: string | null, etag: string): boolean {
  if (!header) return false;
  return header.split(",").map((x) => x.trim()).some((candidate) => candidate === "*" || weakEtagMatches(candidate, etag));
}
