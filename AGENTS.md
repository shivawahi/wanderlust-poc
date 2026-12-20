# AGENTS.md — Wanderlust Travel POC

Mock travel-agency web app: holiday packages, ticket/package booking, social-media promo content.
Frontend only. No backend, no real payments, no network calls. All data lives in `src/data/`.

## Commands
- Install: `npm ci`
- Dev server: `npm run dev` (http://localhost:5173)
- Lint: `npm run lint` (oxlint)
- Typecheck: `npm run typecheck`
- Unit tests: `npm run test` · single file: `npx vitest run src/features/packages/PackageCard.test.tsx`
- **Full gate (run before every commit):** `npm run check` = lint + typecheck + test

## Stack
React 19 · TypeScript (strict) · Vite 8 · Vitest + React Testing Library · CSS Modules.
Do not add dependencies (state libraries, UI kits, routers, CSS frameworks) without asking first.

## Project layout
```
src/
  types/travel.ts        # Domain types. Single source of truth; extend here, never redeclare
  data/                  # Mock data (typed arrays). The only "data layer"
  features/<feature>/    # One folder per feature: packages | booking | marketing
    Thing.tsx            # Component (named export)
    Thing.module.css     # Styles for that component only
    Thing.test.tsx       # Co-located test
  test/setup.ts          # Test setup (jest-dom matchers)
  App.tsx                # Composition only; no business logic
  content/social/          # Generated marketing posts, one file per package; reviewed in PRs like code
```
Reference implementation to copy: `src/features/packages/PackageCard.tsx` and its test.

## Code conventions
- Function components + hooks only. Named exports (`App.tsx` default export is the one exception).
- Props: `interface <Component>Props` declared above the component. No `any`; no non-null `!` outside `main.tsx`.
- Reference IDs by type, e.g. `HolidayPackage['id']`, not bare `string`.
- Business rules (validation, totals, status changes) live in plain, unit-tested functions in `src/features/<feature>/<feature>Rules.ts`, never inside JSX.
- Money: whole USD numbers in data; format only at render with `Intl.NumberFormat`.
- Dates: ISO strings `YYYY-MM-DD` in data.
- Styling: CSS Modules per component. No inline `style={{}}` except dynamic values. No new global CSS.
- Accessibility: semantic elements first (`button`, `article`, `h2`); every interactive element has an accessible name.
- Keep components under ~150 lines; extract a child component before adding a second responsibility.

## Testing
- Every new component gets a co-located `*.test.tsx`.
- Query by role/label (`getByRole`, `getByLabelText`), never by CSS class or test-id unless unavoidable.
- Use `userEvent` for interactions. Test behaviour, not implementation details.

## Git & PR conventions
- Branches: `<type>/<short-kebab-summary>`, e.g. `feat/booking-form`, `fix/price-format`.
- Commits: Conventional Commits — `feat|fix|refactor|test|docs|chore(scope): summary` (imperative, ≤72 chars).
  Scopes: `packages`, `booking`, `marketing`, `config`, `agents`.
- One logical change per PR. PR description: What / Why / How to test / Screenshots (UI changes).
- Never commit directly to `main`.

## Definition of done
1. `npm run check` passes with zero errors.
2. New or changed behaviour has a test.
3. No new dependencies, `console.log`, commented-out code or TODOs without an issue link.

## Boundaries
- ✅ Always: follow the layout above; run `npm run check` before saying a task is complete.
- ⚠️ Ask first: adding a dependency, changing `tsconfig*`, `vite.config.ts`, `.oxlintrc.json`, or anything in `.github/`.
- 🚫 Never: real API keys, real customer data or real payment flows; editing `package-lock.json` by hand;
  force-pushing; disabling a lint rule or test to make the gate pass.