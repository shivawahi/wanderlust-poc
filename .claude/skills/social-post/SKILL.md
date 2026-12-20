---
name: social-post
description: Write social media promo posts (Instagram, LinkedIn, X, Facebook) for Wanderlust holiday packages, grounded in the real package data and brand rules. Use when asked to promote, market, announce, or write posts, captions or ad copy for a package or destination.
when_to_use: 'Examples: "write an Instagram post for the Bali package", "LinkedIn copy for Kyoto", "promote the Patagonia trek on X".'
argument-hint: "[package-id] [platform ...]"
allowed-tools: Read Bash(node "${CLAUDE_SKILL_DIR}/scripts/package-facts.mjs" *) Bash(node "${CLAUDE_SKILL_DIR}/scripts/lint-post.mjs" *)
---

# Social post writer

## Live catalogue (from src/data/packages.ts, one JSON object per line)
!`node "${CLAUDE_SKILL_DIR}/scripts/package-facts.mjs" --all`

## Inputs
Request arguments: $ARGUMENTS
- **Package:** a catalogue `id` from the arguments or the conversation. If it is missing or matches
  more than one package, list the catalogue ids and ask. Never write about a package not in the catalogue.
- **Platforms:** any of `instagram`, `linkedin`, `x`, `facebook`. Default: `instagram linkedin`.

## Steps
1. Read `${CLAUDE_SKILL_DIR}/brand-voice.md` and `${CLAUDE_SKILL_DIR}/templates.md`.
2. Draft one post per requested platform, following that platform's template.
   Use only facts from the package's catalogue line.
3. Save to `content/social/<package-id>.md` in exactly this format (if the file exists,
   replace only the sections for the requested platforms and keep the rest):
   ```
   ---
   package: <package-id>
   updated: <YYYY-MM-DD>
   ---

   ## instagram
   <post>

   ## linkedin
   <post>
   ```
4. Run `node "${CLAUDE_SKILL_DIR}/scripts/lint-post.mjs" content/social/<package-id>.md`.
   Fix every error and re-run. Stop after 3 attempts and report what still fails.
5. Reply with: each post in its own code block, the file path, and the final lint result line.

## Hard rules
- Facts come only from the catalogue line: price, nights, destination, highlights.
  No invented discounts, dates, availability, reviews, awards or amenities.
- Price is always written "from $X pp" with the catalogue price. Nights must match exactly.
- Touch only `content/social/`. Never edit `src/`.