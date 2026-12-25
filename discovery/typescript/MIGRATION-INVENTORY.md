# ZKR Estate — TypeScript Migration Inventory

Date: 2026-12-25
Branch: `evolution/phase-4-typescript-migration` (based on `evolution/phase-3-visual-qa`)
Framework: Next.js 16.5.3, React 18.3, TypeScript 5.5, Tailwind 3.4, Prisma 5.18, Vitest 5.1.

## 1. Audit summary

The application was **already fully TypeScript** before this phase (the M0–M3 milestones converted it). There were **0 `.js` / `.jsx` files** in `src/`, `tests/`, `e2e/` and `prisma/`. This phase is therefore a **TypeScript hardening phase**, not a conversion phase:

- added the missing Auth.js type augmentation and removed every `as any` cast;
- removed untyped `where` objects and double casts on Prisma results;
- enabled `noUncheckedIndexedAccess`, disabled `allowJs`, added `forceConsistentCasingInFileNames`;
- fixed the 28 resulting strict-null errors without changing behaviour.

| Area | `.ts` | `.tsx` | `.js` / `.jsx` | Status |
| --- | --- | --- | --- | --- |
| `src/app/` (pages, layouts, API routes) | 10 | 27 | 0 | TypeScript |
| `src/components/` | 1 | 38 | 0 | TypeScript |
| `src/lib/` | 11 | 0 | 0 | TypeScript |
| `src/types/` | 2 (incl. `next-auth.d.ts`) | 0 | 0 | TypeScript |
| `src/actions/` | 1 | 0 | 0 | TypeScript |
| `src/proxy.ts` | 1 | 0 | 0 | TypeScript |
| `tests/` | 4 | 0 | 0 | TypeScript |
| `e2e/` | 2 | 0 | 0 | TypeScript |
| `prisma/` | 1 (`seed.ts`) | 0 | 0 | TypeScript |
| **Total application code** | **33** | **65** | **0** | 98 files, ~14,231 LOC |

Repo root also holds `tailwind.config.ts`, `global.d.ts` and `next-env.d.ts`.

## 2. File classification

### High priority (type safety matters most) — all already TypeScript

| File | Type | Note |
| --- | --- | --- |
| `src/types/index.ts` | Shared contracts | `Role`, `PropertyStatus`, `AppointmentStatus`, `SessionUser`, `PropertyWithAgent` |
| `src/types/next-auth.d.ts` | Shared contracts | **Added in this phase**: `Session.user` (`id`, `role`, `avatar`), `User`, `JWT` augmentation |
| `src/lib/auth.ts` | Auth | Removed `as any` casts in `jwt` and `session` callbacks; typed via augmentation |
| `src/lib/authorization.ts` | Authz | Already typed (`AuthRole`, `AuthActor`) |
| `src/lib/validations.ts` | Validation | Zod schemas + inferred input types |
| `src/lib/rate-limit.ts` | Security | Typed limits and DB-backed counters |
| `src/lib/images.ts`, `labels.ts`, `selects.ts`, `utils.ts`, `i18n.ts`, `i18n-server.ts`, `prisma.ts` | Shared utilities | Typed |
| `src/proxy.ts` | Route guard | Removed `(session.user as any)` cast |
| `src/app/api/**/route.ts` | API contracts | Removed all `as any`; `where` objects typed with `Prisma.*WhereInput`; validation errors use `issues[0]?.message ?? "Invalid request data"` |
| `src/app/**/page.tsx`, `layout.tsx` | Routes | Removed `as unknown as` Prisma result casts |
| `src/components/property/*`, `src/components/search/*`, `src/components/ui/*` | Shared UI | Typed props, no `any` |
| `src/components/dashboard/charts-grid.tsx` | Data display | Guarded indexed access for points/dates (`noUncheckedIndexedAccess`) |
| `src/components/property/property-gallery.tsx` | Media | Guarded `validImages[current]` with a narrowed fallback |
| `src/components/ui/use-dialog.ts`, `tabs.tsx`, `src/components/providers/locale-provider.tsx` | Hooks/utilities | Narrowed focus/array access |

### Medium priority — already TypeScript

- `src/components/dashboard/*`, `src/components/layout/*`, `src/components/providers/*`, `src/components/brand/logo.tsx`, `src/components/home/hero.tsx`, `src/components/ui/*`.
- `src/app/dashboard/**`, `src/app/admin/**`, `src/app/(auth)/**`, `src/app/(main)/**`.
- `tests/*.test.ts` (4 files) and `e2e/*.e2e.test.ts` (2 files).

### Low priority — already TypeScript

- `prisma/seed.ts`, `tailwind.config.ts`, `global.d.ts`, `next-env.d.ts`, `vitest.config.mts`, `vitest.e2e.config.mts`.

### Intentionally remaining JavaScript / MJS

| File | Reason to stay `.mjs` |
| --- | --- |
| `next.config.mjs` | Next.js config is loaded by Node before the TypeScript toolchain; keeping `.mjs` avoids any TS config-loader dependency and is a stable, working file. No type benefit worth the risk. |
| `eslint.config.mjs` | ESLint 9 flat config, executed directly by ESLint in Node; standard form, not app code. |
| `postcss.config.mjs` | PostCSS/Tailwind pipeline config, executed by Node; plugins are ESM packages. |
| `.agents/skills/**/*.js|mjs` (22 files) | Third-party installed skills (see `.agents/skills/ATTRIBUTION.md` and `skills-lock.json`). Not application code; not modified, not executed during the build. |

TypeScript config files (`vitest.config.mts`, `tailwind.config.ts`) already use the TS-capable extensions supported by their tools.

## 3. Dependencies, imports and tooling

- **Path alias:** `@/*` → `./src/*` in `tsconfig.json`; mirrored in `vitest.config.mts` and `vitest.e2e.config.mts`. Verified with typecheck, build, unit and E2E runs.
- **Framework:** Next.js 16.5.3 reads `tsconfig.json` automatically; `next-env.d.ts` and `.next/types/**/*.ts` are included. `src/types/next-auth.d.ts` is picked up by the existing `**/*.d.ts` include with no config change.
- **Build tooling:** `npm run build` = `prisma generate && next build`; passes after the changes.
- **Testing:** Vitest 5.1 with `tests/**/*.test.ts` and `e2e/**/*.e2e.test.ts`; no JS test files exist.
- **Linting:** ESLint 9 + `eslint-config-next`; type-aware linting is not enabled in the installed config and is left as-is to avoid adding parser project configuration without need.
- **Framework docs:** the project's installed Next.js 16.5 docs (`node_modules/next/dist/docs/`) were not contradicted by any change; no Next.js API, route or config semantics changed in this phase.

## 4. TypeScript strictness before and after

| Option | Before | After |
| --- | --- | --- |
| `strict` | `true` | `true` |
| `allowJs` | `true` | `false` |
| `forceConsistentCasingInFileNames` | implicit default | explicit `true` |
| `noUncheckedIndexedAccess` | not set | `true` |
| `noEmit`, `isolatedModules`, `skipLibCheck` | set | unchanged |

## 5. `any` audit

- Before: **33** matches for `as any` / `: any` / `any[]` across 11 files (10 API routes, `auth.ts`, `proxy.ts`, and comment text in `authorization.ts`).
- After: **0** `any` types or `as any` casts in application code. The only remaining text match is the explanatory comment in `src/types/next-auth.d.ts`.
- Remaining assertions: `as SessionUser` casts at the session-to-page boundary (12 places in pages/components) are intentional narrowings from Auth.js's optional `name`/`email` to the project's required `SessionUser` fields; no `as unknown as` casts remain for Prisma results.
- Runtime validation remains in place: Zod schemas validate every API body and query; role checks still run in pages, API routes and the proxy.
