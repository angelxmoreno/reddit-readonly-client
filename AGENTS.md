# Repository Guidelines

## Project Structure & Module Organization
`src/` contains the published library. The public surface is re-exported from `src/index.ts`. Core behavior is split by concern: `src/client/reddit-client.ts` coordinates requests, `src/utils/http-client.ts` wraps `fetch`, `src/cache/cache-layer.ts` handles optional keyvhq-backed caching, `src/rate-limit/rate-limiter.ts` implements token-bucket throttling, and `src/schemas/*.ts` defines Zod response schemas. Keep generated output in `dist/` out of manual edits. Tests live in `tests/` with one `*.test.ts` file per module area.

## Build, Test, and Development Commands
Use Bun for local work:

- `bun run build` compiles `src/` to `dist/` with declarations.
- `bun test` runs the full Bun test suite.
- `bun test tests/reddit-client.test.ts` runs a single test file.
- `bun run test:watch` reruns tests in watch mode.
- `bun run check` runs the full publish gate: build plus tests.

## Coding Style & Naming Conventions
This is a strict TypeScript ESM package (`"type": "module"`). Follow the existing style in `src/`: 2-space indentation, single quotes, semicolons, trailing commas where they already exist, and kebab-case file names such as `cache-layer.ts`. Export public types from `src/index.ts`; keep internal helpers in their feature folder. `tsconfig.json` enables `strict`, `noImplicitAny`, `noUnusedLocals`, `noUnusedParameters`, and `noUncheckedIndexedAccess`, so type looseness and dead code will fail builds. No ESLint or Prettier config is checked in, so match the surrounding file exactly.

## Testing Guidelines
The repo uses Bun’s test runner (`bun:test`). Name files `*.test.ts` under `tests/`, mirroring the module under test, for example `tests/cache-layer.test.ts`. Existing tests mock `fetch` and exercise caching, rate limiting, schemas, and client behavior; keep new tests at that same unit level. There is no coverage threshold configured, so rely on targeted tests plus `bun run check`.

## Commit & Pull Request Guidelines
This branch currently has no local commit history, so there is no established log pattern to mine. Use the documented style in `commit-message.md`: a Conventional Commit-style prefix such as `feat:` followed by a concise summary, with a short body for notable API or behavior changes. No PR template is present. Include scope, affected endpoints/modules, validation commands run, and README updates when the exported API changes.
