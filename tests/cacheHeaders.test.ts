import { describe, expect, it } from "vitest";
import { buildCacheControl, canServeStaleWhileRevalidate, ifNoneMatchMatches, isStale, parseCacheControl, strongEtagMatches, weakEtagMatches } from "../src/cacheHeaders";

describe("cache headers", () => {
  it("parses and builds directives", () => {
    const parsed = parseCacheControl("public, max-age=60, s-maxage=120, stale-while-revalidate=30, immutable");
    expect(parsed).toMatchObject({ public: true, maxAge: 60, sharedMaxAge: 120, staleWhileRevalidate: 30, immutable: true });
    expect(buildCacheControl({ public: true, maxAge: 60 })).toBe("public, max-age=60");
  });

  it("evaluates freshness and SWR", () => {
    const parsed = parseCacheControl("max-age=10, stale-while-revalidate=20");
    expect(isStale(parsed, 5)).toBe(false);
    expect(isStale(parsed, 15)).toBe(true);
    expect(canServeStaleWhileRevalidate(parsed, 25)).toBe(true);
    expect(canServeStaleWhileRevalidate(parsed, 31)).toBe(false);
  });

  it("matches etags weakly and strongly", () => {
    expect(weakEtagMatches('W/"a"', '"a"')).toBe(true);
    expect(strongEtagMatches('W/"a"', '"a"')).toBe(false);
    expect(ifNoneMatchMatches('"x", "a"', '"a"')).toBe(true);
    expect(ifNoneMatchMatches("*", '"a"')).toBe(true);
  });
});
