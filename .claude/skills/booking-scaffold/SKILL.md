---
name: booking-scaffold
description: Scaffold or validate booking, ticket and itinerary React components for the Wanderlust app so they follow project conventions and the booking business rules. Use when creating a booking form, ticket, itinerary, traveller or booking-summary component, or when asked to check or validate one.
argument-hint: "scaffold <ComponentName> [feature] | validate <path>"
arguments: [mode, target, feature]
allowed-tools: Read Bash(node "${CLAUDE_SKILL_DIR}/scripts/scaffold.mjs" *) Bash(node "${CLAUDE_SKILL_DIR}/scripts/validate.mjs" *) Bash(npm run check)
---

# Booking component helper

Mode: `$mode` · Target: `$target` · Feature folder: `$feature`
(Blank values: infer them from the request. Mode is `scaffold` for new components, `validate` for existing ones.
Feature defaults to `booking`.)

## Mode: scaffold
1. Read `${CLAUDE_SKILL_DIR}/booking-rules.md` and `src/types/travel.ts`.
2. Run `node "${CLAUDE_SKILL_DIR}/scripts/scaffold.mjs" <ComponentName> <feature>`.
   It creates the component, CSS Module and test from the templates and refuses to overwrite files.
   If it fails, report the error; never hand-write the skeleton instead.
3. Implement the component: replace every `TODO(booking-scaffold)` marker, type props with the
   domain types, and apply every booking rule that applies to this component.
4. Put rule logic (validation, totals, status changes) in plain functions in
   `src/features/booking/bookingRules.ts` (create it if missing, reuse it if present), not inside JSX.
   Give each rule a unit test in `bookingRules.test.ts`.
5. In the component test, add one test per rule the user can see (an error message, a total, a disabled button).
6. Continue with **Mode: validate** on the new folder.

## Mode: validate
1. Run `node "${CLAUDE_SKILL_DIR}/scripts/validate.mjs" <path>` for the mechanical checks.
2. Read the files and go through `${CLAUDE_SKILL_DIR}/checklist.md` for the checks a script can't do.
3. Run `npm run check`.
4. Report a table: check · ✅/❌ · `file:line` · fix. In validate-only mode, don't change files unless asked.

## Hard rules
- Never add payment fields (card number, CVV, expiry). Payment is out of scope for this POC.
- Never redeclare `Booking` or `HolidayPackage`; import them from `src/types/travel.ts`.
- No new dependencies. No form or date libraries.