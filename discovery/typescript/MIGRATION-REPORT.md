# ZKR Estate — TypeScript Migration Report

Date: 2026-12-25
Branch: `evolution/phase-4-typescript-migration` (stacked on `evolution/phase-3-visual-qa`)

## 1. Outcome

The application was already fully TypeScript (0 `.js`/`.jsx` in `src/`, `tests/`, `e2e/`, `prisma/`). This phase hardened it instead of converting files:

- **No files were renamed or converted** — 98 application files (33 `.ts`, 65 `.tsx`) were already TypeScript and remain so.
- **0 `any` types or `as any` casts** remain in application code (33 matches removed or reclassified).
- **Stricter compiler settings** enabled without breaking the build or runtime behaviour.

## 2. Exact statistics

| Metric | Value |
| --- | --- |
| Application `.ts` files | 33 (`src` 26, `tests` 4, `e2e` 2, `prisma` 1; plus `tailwind.config.ts` and 2 `.d.ts` in the repo root) |
| Application `.tsx` files | 65 |
| Files converted from JS to TS | 0 (none existed) |
| Application `.js`/`.jsx` files remaining | 0 |
| Configuration `.mjs`/`.mts` files | `next.config.mjs`, `eslint.config.mjs`, `postcss.config.mjs` (remain JS by design) + `vitest.config.mts`, `vitest.e2e.config.mts` (TypeScript) |
| Third-party skill scripts (not app code) | 22 `.js`/`.mjs` under `.agents/skills/`, untouched |
| `as any` / `: any` before | 33 |
| `as any` / `: any` after | 0 |
| TypeScript errors (`tsc --noEmit`) | 0 |

## 3. Code changes

1. **`src/types/next-auth.d.ts` (new)** — Auth.js module augmentation:
   - `Session.user` carries `id: string`, `role: Role`, `avatar: string | null`;
   - `User` carries `role` and `avatar`;
   - `JWT` carries `id`, `role`, `avatar`, `refreshedAt`.
2. **`src/lib/auth.ts`** — removed casts in `jwt` and `session` callbacks; the session callback now uses safe fallbacks (`id ?? ""`, `role ?? "USER"`, `avatar ?? null`) so malformed tokens stay least-privileged.
3. **API routes** (`admin/settings`, `appointments`, `favorites`, `messages`, `properties`, `properties/[id]`, `users`, `users/[id]`) — replaced every `(session.user as any)` with typed `session.user.*`; typed `where` objects with `Prisma.AppointmentWhereInput`, `Prisma.PropertyWhereInput`, `Prisma.MessageWhereInput`, `Prisma.UserWhereInput`; replaced the `role as any` cast in `GET /api/users` with a typed role lookup; validation messages use `issues[0]?.message ?? "Invalid request data"`.
4. **`src/proxy.ts`** — typed `session.user?.role` check for `/admin`.
5. **Prisma result casts removed** — `src/app/(main)/properties/page.tsx`, `src/app/(main)/properties/[id]/page.tsx`, `src/components/property/featured-properties.tsx` rely on Prisma's inferred types instead of `as unknown as PropertyWithAgent`.
6. **`noUncheckedIndexedAccess` fixes (28 errors, behaviour-preserving):**
   - `dailySeries` in admin overview, admin analytics and dashboard: `data[slot] = (data[slot] ?? 0) + 1`;
   - `charts-grid.tsx`: guarded line-chart points, peak date and table date cells;
   - `property-gallery.tsx`: narrowed the active image with a fallback after the empty check;
   - `locale-provider.tsx`: safe fallback for `toggleLocale`;
   - `tabs.tsx`: guard before focusing next tab;
   - `use-dialog.ts`: guard when focusable items are missing;
   - `e2e/m0`, `e2e/m4`: `parts[0] ?? ""` in Set-Cookie parsing.
7. **`tsconfig.json`** — `allowJs: false`, `forceConsistentCasingInFileNames: true`, `noUncheckedIndexedAccess: true`; `strict: true` kept.

No API contract, database schema, authentication rule, authorization rule, search behaviour, i18n string or design token was changed.

## 4. Files intentionally remaining JavaScript

| File | Why |
| --- | --- |
| `next.config.mjs` | Loaded by Next.js/Node before the TypeScript pipeline; no type benefit worth changing a working config. |
| `eslint.config.mjs` | ESLint 9 flat config executed directly by Node; standard form. |
| `postcss.config.mjs` | PostCSS/Tailwind plugin config executed by Node; ESM plugins. |
| `.agents/skills/**/*.js|mjs` | Third-party installed skills, not application code; not modified. |

## 5. Strictness configuration

```json
"strict": true,
"allowJs": false,
"forceConsistentCasingInFileNames": true,
"noUncheckedIndexedAccess": true,
"skipLibCheck": true,
"noEmit": true,
"isolatedModules": true,
"moduleResolution": "bundler",
"jsx": "react-jsx"
```

Not enabled: `exactOptionalPropertyTypes`, `noPropertyAccessFromIndexSignature`, `noImplicitReturns` — they would require broader changes in framework/library interop with little practical benefit for this project. Type-aware ESLint rules were not enabled (the installed `eslint-config-next` does not configure them).

## 6. Verification (all run locally on this branch)

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Pass (0 errors) with the stricter config |
| `npm run lint` | Pass: 0 errors, 9 pre-existing warnings (`react-hooks/set-state-in-effect`) |
| `npm test` | Pass: 30/30 across 4 files |
| `npm run test:e2e` | Pass: 36/36 across 2 files against local disposable PostgreSQL 16 + production build |
| `npm run build` | Pass (Next.js 16.5.3) |
| Browser regression (`test-lang.mjs`, `test-search.mjs`) | Pass (44/44 and 45/45) after the type changes |
| Remaining `any` search | 0 in application code |

## 7. Remaining technical debt

- 12 `as SessionUser` boundary casts (Auth.js `name`/`email` optional → project `SessionUser` required). They are safe at runtime because credentials sign-in always sets both; a future helper could replace them.
- 9 `react-hooks/set-state-in-effect` lint warnings from earlier milestones (unchanged).
- `t()` inline four-language calls remain as documented in `LOCALIZATION.md`.
- The migration was verified in Chromium and by HTTP tests; no CI type-aware lint or `tsc --build` incremental cache check beyond `tsc --noEmit` is configured.
