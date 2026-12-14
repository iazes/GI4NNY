# GI4NNY — agent instructions

Personal voice assistant + light business manager for **one** craftsman (windows, doors, verandas)
on an **Android** phone. Built by Claude Code (Sonnet 5.5, effort medium), owned by Nicola (designer,
son of the user). Not commercial. Must stay **light**, **protected**, **customizable per user**.

## Read order (every session)
1. `docs/PROGRESS.md` — where the last session stopped. Continue from there.
2. `docs/TASKS.md` — the current milestone only (acceptance criteria are the definition of done).
3. Only what that milestone links: `docs/ARCHITECTURE.md` §, `docs/SPEC.md` §, `DESIGN.md`, `docs/SECURITY.md`, `docs/CERTIFICATES.md`.
Do not read whole docs "for context". Use the graph first (below).

## Find things fast
- Overview of docs + skills: `graphify-out/GRAPH_REPORT.md` (communities, key nodes). Visual: `graphify-out/graph.html`.
- `graphify query "<question>"` → which doc/skill/code covers it, with line refs. Then read only those lines.
- Code lookups: `graphify def X`, `graphify callers X`, `graphify outline FILE`. Fall back to `rg`.
- After each milestone: `graphify update .` (code AST, free, no LLM). If `graphify` is missing: `pip install graphifyy` (or skip; use `rg`).

## Decisions already made (do not reopen)
- Stack: Svelte 5 + TypeScript + Vite 8 → Capacitor **8.x** Android shell. Exact versions: `docs/ARCHITECTURE.md` §2. Capacitor 9 is out but the biometric/secure-storage plugins require 8: stay on 8.
- Storage: in-memory store + **AES-GCM encrypted JSON file** (key in Android Keystore). No SQLite, no server, no cloud sync.
- Assistant: local, rule-based Italian bot in `src/lib/assistant/` (D20). **No cloud AI, no API keys, no network calls** (D19, CSP `connect-src 'self'`). Trigger phrases in `config` (`assistant.vocabulary`, `profile.vocabulary`).
- Voice: on-device only. Android SpeechRecognizer (`@capgo/capacitor-speech-recognition`) + native TTS at M4, behind `src/lib/native/speech.ts`.
- Design: Apple-style language (D22). Glass only on the floating layer (tab bar, mic, sheets), never on cards.
- No UI library, no icon font, no web font, no state library, no router library, no runtime schema library.
- UI strings only in `src/lib/i18n/it.ts`; business vocabulary only in `config/`.
- Rule: **read = immediate, write = confirm card**. Measures stored as integer mm, money as integer cents.

## Workflow per milestone
1. Mark it `in progress` in `docs/PROGRESS.md`.
2. Build in small commits (Conventional Commits, English, one concern each).
3. Gate before calling it done — all must pass:
   ```bash
   npm run check        # svelte-check + tsc, zero errors
   npm test             # vitest
   npm run build && npm run size   # budgets in scripts/check-size.mjs
   npm run e2e          # Playwright 412x915 screenshots → .artifacts/screens/ (skip only if browser download is blocked; say so)
   ```
   UI milestone: open the screenshots (Read tool), run the `gi4nny-design` checks, fix, re-shoot once.
4. `git push` → GitHub Actions builds the APK. `gh run watch` until green. No Android SDK needed locally.
5. Update `docs/PROGRESS.md` (done / not done / next / anything Nicola must do), `graphify update .`, commit, push.
6. Stop at the end of the session's milestone range given in the kickoff prompt and report.

## Stop and ask Nicola (one short question, options listed) only for
- Anything in `docs/OPEN-QUESTIONS.md` marked **BLOCKER** that the current task needs.
- Setting GitHub secrets, creating/rotating the signing keystore, changing repo settings.
- Adding a dependency > 30 KB gzip to the main bundle, or any native dependency not in ARCHITECTURE §2.
- Anything that sends user data to any host (the app has none).
Everything else: pick the default in the docs, write it in `docs/DECISIONS.md`, keep going.

## Never
- Commit secrets, keystores, `.env`, real client data, or the father's personal data. Never add an API key, a cloud AI call or any network host. `config/local/` is gitignored.
- Bypass CAPTCHAs, logins or protections of any supplier portal. Never store portal passwords in clear.
- Invent APIs, plugin methods or portal endpoints: check the package's `.d.ts` in `node_modules` or the docs.
- Hard-code business rules that are open questions (labor cost, VAT rules, units): make them config.
- Leave a screen without empty, loading, error and offline states.
- Break the weight budget silently.

## Chat style
Terse (caveman ultra if the plugin is active). Code, docs, commits, UI copy and comments: normal full sentences.
UI copy and assistant replies: Italian, rules in `.claude/skills/gi4nny-design/SKILL.md`.

## Skills in this repo
`.claude/skills/gi4nny-design` routes to: impeccable, design-taste-frontend (copy only), emil-design-eng,
mobile-native, animate, gestures, choreograph, interrupt-ui, review-animations, remove-animations,
animation-performance, break-ui, fix-layout-shift, learn-taste, make-interfaces-feel-better,
better-icons, humanizer, no-ai-slop. Load the router first for any UI/copy work.
