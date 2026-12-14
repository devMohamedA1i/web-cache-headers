# web-cache-headers

Strict Cache-Control, ETag, Vary, and stale-while-revalidate header parser/builder for edge HTTP.
Built with TypeScript for browser-first web applications and edge runtimes, it is designed to run locally and be exercised entirely offline in tests.

## Problem

Cache policy bugs are silent: wrong max-age, weak ETag misuse, or missing SWR windows. This package parses, builds, and evaluates cache directives deterministically.

## Quickstart

1. Install:

```bash
npm install
```

2. Build and evaluate headers:

```ts
import { buildCacheControl, parseCacheControl, isStale } from 'web-cache-headers';

const header = buildCacheControl({ public: true, maxAge: 60, staleWhileRevalidate: 30 });
const stale = isStale(parseCacheControl(header), 61);
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Parsing handles numeric directives and boolean flags. Building emits canonical lowercase directives with floored non-negative seconds. Freshness checks honor shared max-age, no-store/no-cache, and SWR windows; ETag helpers distinguish weak vs strong comparison.

## Usage

```ts
if (ifNoneMatchMatches(request.headers.get('if-none-match'), etag)) return new Response(null, { status: 304 });
```

Exports are `parseCacheControl`, `buildCacheControl`, `isStale`, `canServeStaleWhileRevalidate`, `weakEtagMatches`, `strongEtagMatches`, and `ifNoneMatchMatches`.

## License

Apache-2.0. See [LICENSE](LICENSE).
