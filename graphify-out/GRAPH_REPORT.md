# Graph Report - gi4nny  (2026-12-14)

## Corpus Check
- 169 files · ~118,101 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 23 file(s) not represented in the graph (top: .xml 12, (none) 6, .properties 2)

## Summary
- 1043 nodes · 2174 edges · 80 communities (67 shown, 13 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 73 edges (avg confidence: 0.86)
- Token cost: 562,725 input · 0 output

## Graph Freshness
- Built from commit: `53eef556`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- README.md project overview
- Icons & Android platform rules
- with
- DESIGN.md visual system
- make-interfaces-feel-better SKILL
- humanizer SKILL v5.0.0
- CI workflow triggers
- Motion choreography & review
- Gestures & animation performance
- Animate & mobile-native
- Stress tests & layout shift
- Interruptible & removed motion
- Emil polish details
- Motion decision gates
- Learn-taste rules
- assistant-bot.test.ts
- make-demo-data.mjs
- Agenda.svelte
- Assistente.svelte
- Oggi.svelte
- AssistantUi
- Lavoro.svelte
- bot.ts
- App.svelte
- queries.ts
- it.ts
- Lavori.svelte
- Impostazioni.svelte
- ARCHITECTURE.md
- when.ts
- Onboarding.svelte
- dependencies
- respond
- text.ts
- AppSecurityPlugin.java
- devDependencies
- compilerOptions
- pin.ts
- Archivio.svelte
- ExampleInstrumentedTest.java
- CERTIFICATES.md glass DoP plan
- live
- design-taste-frontend SKILL (tasteskill 2.5.1, GI4NNY trimmed)
- TASKS.md milestones M0-M11
- lock.svelte.ts
- agenda
- Documento.svelte
- Sheet.svelte
- compilerOptions
- copy reference (five rules, contacts, assumptions)
- steps
- jobs
- package.json
- vite.config.ts
- scripts
- Data model (Cliente, Preventivo, Lavoro, Certificazione...)
- env
- isNative
- performance reference (make-interfaces-feel-better)
- system reference (one strict system)
- SPEC.md product specification
- platform.ts
- demo.ts
- PDF engine with template.pdf and layout.json
- on
- Field.svelte
- android
- Segmented.svelte
- typography reference
- @capacitor/cli
- Release signing keystore procedure
- Toggle.svelte

## God Nodes (most connected - your core abstractions)
1. `it` - 26 edges
2. `live()` - 26 edges
3. `respond()` - 21 edges
4. `isNative()` - 19 edges
5. `Router` - 19 edges
6. `AssistantUi` - 18 edges
7. `Store` - 17 edges
8. `store` - 16 edges
9. `TASKS.md milestones M0-M11` - 16 edges
10. `router` - 15 edges

## Surprising Connections (you probably didn't know these)
- `Never rules (secrets, portal bypass, invented APIs)` --semantically_similar_to--> `Supplier portal usage rules`  [INFERRED] [semantically similar]
  CLAUDE.md → docs/SECURITY.md
- `Read immediate, write confirm card rule` --semantically_similar_to--> `Hard design rules (56px, 18px, 7:1, write=confirm)`  [INFERRED] [semantically similar]
  CLAUDE.md → .claude/skills/gi4nny-design/SKILL.md
- `Screen wireframes (Oggi, Assistente, Cliente, Preventivo, Lavori, Archivio, Certificazioni, Lock)` --references--> `CERTIFICATES.md glass DoP plan`  [INFERRED]
  DESIGN.md → docs/CERTIFICATES.md
- `Constraints: light, protected, customizable` --conceptually_related_to--> `D12 Product assumptions kept configurable`  [INFERRED]
  PRODUCT.md → docs/DECISIONS.md
- `Accessibility requirements (18px, 7:1, 56px)` --semantically_similar_to--> `Hard design rules (56px, 18px, 7:1, write=confirm)`  [INFERRED] [semantically similar]
  PRODUCT.md → .claude/skills/gi4nny-design/SKILL.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **design-taste-frontend copy layer** — _claude_skills_design_taste_frontend_references_copy, _claude_skills_design_taste_frontend_references_copy_tells, _claude_skills_design_taste_frontend_references_copy_copy_layer [EXTRACTED 1.00]
- **Commands that hand off to polish** — _claude_skills_impeccable_reference_adapt_native, _claude_skills_impeccable_reference_clarify, _claude_skills_impeccable_reference_harden, _claude_skills_impeccable_reference_onboard, _claude_skills_impeccable_reference_polish [EXTRACTED 1.00]
- **make-interfaces-feel-better reference set** — _claude_skills_make_interfaces_feel_better_typography, _claude_skills_make_interfaces_feel_better_surfaces, _claude_skills_make_interfaces_feel_better_animations, _claude_skills_make_interfaces_feel_better_icons, _claude_skills_make_interfaces_feel_better_performance [EXTRACTED 1.00]
- **Anti-slop guidance (craft floor, product slop test, no-ai-slop)** — _claude_skills_impeccable_reference_craft_floor_refuse, _claude_skills_impeccable_reference_operate_product_slop_test, _claude_skills_impeccable_reference_android_slop_test, _claude_skills_no_ai_slop_skill_patterns_to_cut [INFERRED 0.75]
- **AI-writing tell detection guidance** — _claude_skills_design_taste_frontend_references_copy_tells, _claude_skills_design_taste_frontend_references_copy_copy_lint, _claude_skills_humanizer_skill [INFERRED 0.80]
- **Transform/opacity-only performance rules** — _claude_skills_animation_performance_skill_property_cost_tiers, _claude_skills_review_animations_standards_performance_rules, _claude_skills_animation_performance_skill_inherited_css_variable_trap, _claude_skills_animate_skill_cheapest_tool [INFERRED 0.85]
- **Shared frequency gate (should it animate at all)** — _claude_skills_animate_skill_frequency_gate, _claude_skills_emil_design_eng_skill_animation_decision_framework, _claude_skills_review_animations_standards_frequency_table, _claude_skills_remove_animations_skill_removal_gate, _claude_skills_review_animations_skill_ten_standards [INFERRED 0.85]
- **Glass certificate (DoP) retrieval workflow** — docs_certificates_cristal_sud_portal, docs_certificates_livello1_flow, docs_certificates_match_check, docs_architecture_portal_activity, docs_security_portal_rules, docs_tasks_m9_certificazioni [INFERRED 0.85]
- **Native platform playbooks (adapt, audit, android)** — _claude_skills_impeccable_reference_adapt_native, _claude_skills_impeccable_reference_audit_native, _claude_skills_impeccable_reference_android [INFERRED 0.85]
- **Interruptible, velocity-preserving motion** — _claude_skills_interrupt_ui_skill_interruptible_animation, _claude_skills_emil_design_eng_skill_transitions_over_keyframes, _claude_skills_emil_design_eng_skill_spring_animations, _claude_skills_gestures_skill_track_release_phases [INFERRED 0.85]
- **Quote PDF generation pipeline** — design_quote_pdf_graphics, docs_architecture_pdf_engine, templates_preventivo_readme, templates_preventivo_readme_fields, docs_spec_preventivi_module [INFERRED 0.85]
- **Write-requires-confirmation protocol** — claude_read_write_confirm_rule, design_confirmcard, docs_architecture_turn_loop, docs_spec_assistant_module, _claude_skills_gi4nny_design_skill_hard_rules [INFERRED 0.90]

## Communities (80 total, 13 thin omitted)

### Community 0 - "README.md project overview"
Cohesion: 0.24
Nodes (5): CLAUDE.md agent instructions, Stack: Svelte 5, Vite 8, Capacitor 8, KICKOFF.md session prompts, Questions Q5-Q19 with config defaults, README.md project overview

### Community 1 - "Icons & Android platform rules"
Cohesion: 0.06
Nodes (41): better-icons skill, better-icons CLI (search, get, setup), Iconify API (api.iconify.design), better-icons MCP tools, Adapt (native) playbook, iOS to Android idiom translation table, Android platform reference, Material Design 3 (color roles, type scale, motion) (+33 more)

### Community 2 - "with"
Cohesion: 0.20
Nodes (10): with, cache, distribution, fetch-depth, files, if-no-files-found, java-version, name (+2 more)

### Community 3 - "DESIGN.md visual system"
Cohesion: 0.17
Nodes (13): gi4nny-design skill router, Skill routing table (impeccable, emil, mobile-native, learn-taste...), DESIGN.md visual system, MeasureField component, MicButton component, Regole apprese (learned design rules), Screen wireframes (Oggi, Assistente, Cliente, Preventivo, Lavori, Archivio, Certificazioni, Lock), TabBar navigation (Oggi, Clienti, Lavori, Agenda, Archivio) (+5 more)

### Community 4 - "make-interfaces-feel-better SKILL"
Cohesion: 0.17
Nodes (17): Access rules (names, alt, heading order, focus ring), animations reference, Skip animation on page load (initial=false), Split and stagger enter animations (~100ms), Subtle exit animations (small translateY, shorter than enter), make-interfaces-feel-better SKILL, Concentric border radius (outer = inner + padding), Interruptible animations (transitions over keyframes) (+9 more)

### Community 5 - "humanizer SKILL v5.0.0"
Cohesion: 0.19
Nodes (12): copy-tells reference, First-generation model copy tells (slop words, stock lines, residue), Second-generation tells (house voice, stat strip, contrast frames, virtue words), humanizer SKILL v5.0.0, Chatbot residue and wrong-reader patterns, Edit process and return formats, Formatting patterns (bold decoration, decorative headings, curly quotes), Inflation and borrowed authority (AI words, significance, sales language) (+4 more)

### Community 6 - "CI workflow triggers"
Cohesion: 0.25
Nodes (7): permissions, concurrency, cancel-in-progress, group, name, permissions, contents

### Community 7 - "Motion choreography & review"
Cohesion: 0.20
Nodes (11): Property cost tiers (composite, paint, layout), choreograph skill, Cast roles (Lead, Support, Decoration, Static), Pair relationships (Together, Overlap, Sequence, Carry), review-animations skill, Aggressive escalation triggers, Remedial preference hierarchy (delete first), Ten non-negotiable animation standards (+3 more)

### Community 8 - "Gestures & animation performance"
Cohesion: 0.20
Nodes (10): animation-performance skill, Frame budget (16.7ms at 60Hz, 8ms at 120Hz), Main thread vs compositor-driven animation, will-change as last resort, Momentum-based dismissal (velocity > 0.11), gestures skill, Base UI Drawer default and iOS sheet curve, Linked values derived from drag progress (+2 more)

### Community 9 - "Animate & mobile-native"
Cohesion: 0.25
Nodes (8): animate skill, Animation build sequence (gate, purpose, tool, properties, easing, interruption, reduced motion), Cheapest-tool ladder (CSS transition, @starting-style, CSS animation, WAAPI, Motion), Reduced motion and pointer gating ship with the animation, mobile-native skill, Gate hover behind (hover: hover) and (pointer: fine), viewport-fit=cover and safe-area insets, dvh/svh instead of 100vh

### Community 10 - "Stress tests & layout shift"
Cohesion: 0.25
Nodes (7): break-ui skill, Failure signatures table (squished avatar, min-width auto, overflow), Truncate, wrap, or clamp per field, Demo data / Worst case dev-only toggle, fix-layout-shift skill, Before/after side-by-side video proof, Slow, cold, two-width Playwright shift harness

### Community 11 - "Interruptible & removed motion"
Cohesion: 0.25
Nodes (8): Exits leave layout immediately (AnimatePresence popLayout), Transitions over keyframes for interruptible UI, interrupt-ui skill, Interruption symptom/cause/fix table, Interruptible animation (animate from current value, never block), remove-animations skill, Reducing table (smaller version of same motion), Removal hazards (hidden start states, exit waits)

### Community 12 - "Emil polish details"
Cohesion: 0.25
Nodes (8): emil-design-eng skill, Blur to mask imperfect crossfades, Button press feedback scale(0.97) on :active, clip-path inset animation (hold-to-delete, tabs, reveals), Origin-aware popovers (modals exempt), Sonner principles (defaults, edge cases, cohesion), Spring animations and interruptibility, Hold gestures asymmetric (linear hold, fast ease-out release)

### Community 13 - "Motion decision gates"
Cohesion: 0.40
Nodes (3): Strong easing tokens (--ease-out, --ease-in-out, --ease-drawer), Animation decision framework (frequency, purpose, easing, speed), Frequency table (should it animate)

### Community 14 - "Learn-taste rules"
Cohesion: 0.50
Nodes (3): learn-taste skill, Five correction signals, DESIGN.md rule destination

### Community 15 - "assistant-bot.test.ts"
Cohesion: 0.07
Nodes (36): vitest, BotContext, makeContext(), buildVocabulary(), byLength(), INTENTS, Lists, plural() (+28 more)

### Community 16 - "make-demo-data.mjs"
Cohesion: 0.05
Nodes (31): @playwright/test@^1.66.0, @playwright/test, BUDGETS, fmt(), gz(), initialAssets(), main(), walk() (+23 more)

### Community 17 - "Agenda.svelte"
Cohesion: 0.08
Nodes (32): addDays(), capitalize(), dayLong, dayNumeric, daysBetween(), dayShort, formatDayLong(), formatDayShort() (+24 more)

### Community 18 - "Assistente.svelte"
Cohesion: 0.09
Nodes (22): svelte, input, list, name, user, Props, { variant = 'primary', icon, brandIcon = false, loading = false, disabled = false, full = true, onclick, children }, Props (+14 more)

### Community 19 - "Oggi.svelte"
Cohesion: 0.07
Nodes (30): go(), digits(), mapsHref(), telHref(), whatsappHref(), clienteById(), address, c (+22 more)

### Community 20 - "AssistantUi"
Cohesion: 0.09
Nodes (11): AssistantUi, ListenHandlers, Recognition, RecognitionCtor, RecognitionEvent, RecognitionResult, speak(), SpeechError (+3 more)

### Community 21 - "Lavoro.svelte"
Cohesion: 0.09
Nodes (22): StatoCertificazione, StatoPreventivo, d, list, address, certs, cliente, d (+14 more)

### Community 22 - "bot.ts"
Cohesion: 0.11
Nodes (24): Draft, ADDRESS_START, BY, describeWhen(), detect(), Field, findDims(), Hit (+16 more)

### Community 23 - "App.svelte"
Cohesion: 0.15
Nodes (16): main, Screen, screens, assistantUi, Turn, router, LoadState, Store (+8 more)

### Community 24 - "queries.ts"
Cohesion: 0.15
Nodes (23): Applied, apply(), newId(), Resolved, Base, Certificazione, Cliente, DaSistemare (+15 more)

### Community 25 - "it.ts"
Cohesion: 0.11
Nodes (11): it, Strings, ConfirmField, { fields, transcript, busy = false, onconfirm, oncorrect, oncancel }, Props, label, MicState, Props (+3 more)

### Community 26 - "Lavori.svelte"
Cohesion: 0.12
Nodes (12): isTabRoot(), parse(), Route, Router, TAB_ROOTS, STATI_LAVORO, d, lavori (+4 more)

### Community 27 - "Impostazioni.svelte"
Cohesion: 0.14
Nodes (9): profiles, errors, exportConfig(), minutes, name, sizes, Snack, snack (+1 more)

### Community 28 - "ARCHITECTURE.md"
Cohesion: 0.22
Nodes (13): ConfirmCard component, Config load order (defaults, profile, overrides, secrets), LlmProvider interface and Anthropic implementation, Native Kotlin layer (MainActivity, ShareIn, LaunchIntent, Portal, AssistActivity, MicWidget), Offline parser, Assistant tools (read, write, external, generate), Assistant turn loop with confirm protocol, AI request data minimization (+5 more)

### Community 29 - "when.ts"
Cohesion: 0.17
Nodes (13): reminder(), Token, AFTERNOON, atTime(), MONTHS, MORNING, parseWhen(), plusDays() (+5 more)

### Community 30 - "Onboarding.svelte"
Cohesion: 0.15
Nodes (12): canNext, finish(), lockNote, name, next(), pin1, pin2, pinError (+4 more)

### Community 31 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, @aparajita/capacitor-secure-storage@^8.0.1, @capacitor/core@^8.7.1, @capacitor/haptics@^8.0.2, @capacitor/keyboard@^8.0.6, @capacitor/preferences@^8.0.1, @capacitor/share@^8.0.3, @capacitor/status-bar@^8.0.4 (+7 more)

### Community 32 - "respond"
Cohesion: 0.28
Nodes (15): appointment(), build(), call(), fallback(), findClient(), leftover(), measure(), navigate() (+7 more)

### Community 33 - "text.ts"
Cohesion: 0.28
Nodes (13): formatPhone(), newClient(), findPhrase(), fold(), normText(), numNorm(), pad2(), parseDigits() (+5 more)

### Community 35 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, @capacitor/android@^8.7.1, @iconify-json/lucide@^1.2.166, @iconify-json/simple-icons@^1.2.107, svelte-check@^4.8.0, @types/node@^22.20.8, typescript@~6.0, vitest@^5.1.2 (+6 more)

### Community 36 - "compilerOptions"
Cohesion: 0.14
Nodes (13): compilerOptions, isolatedModules, lib, module, moduleResolution, noEmit, noUncheckedIndexedAccess, resolveJsonModule (+5 more)

### Community 37 - "pin.ts"
Cohesion: 0.28
Nodes (10): derive(), fromHex(), hashPin(), isValidPin(), toHex(), verifyPinHash(), init(), memory (+2 more)

### Community 38 - "Archivio.svelte"
Cohesion: 0.17
Nodes (12): TipoDocumento, matches(), normalize(), adding, all, d, filter, icons (+4 more)

### Community 40 - "CERTIFICATES.md glass DoP plan"
Cohesion: 0.29
Nodes (10): PortalActivity isolated WebView, CERTIFICATES.md glass DoP plan, Cristal Sud Lisec portal, Certificate flow Livello 1, Certificate portal automation Livello 2, DDT-certificate-lavoro match check, BLOCKER questions Q1-Q4, Supplier portal usage rules (+2 more)

### Community 41 - "live"
Cohesion: 0.33
Nodes (10): certs(), lavoroTitle(), toFix(), clienteInPhrase(), distance(), findClienti(), tolerance(), words() (+2 more)

### Community 42 - "design-taste-frontend SKILL (tasteskill 2.5.1, GI4NNY trimmed)"
Cohesion: 0.20
Nodes (8): design-taste-frontend SKILL (tasteskill 2.5.1, GI4NNY trimmed), Business kind decides page plan (software, product, service, place), Real brand icons, never drawn look-alikes, Contextual icon animation (scale 0.25, blur 4px, bounce 0), icons reference, One currentColor SVG, recolored per state; outline default, fill active, Icons in RTL (flip directional only), Match icon stroke to text weight

### Community 43 - "TASKS.md milestones M0-M11"
Cohesion: 0.27
Nodes (8): Weight and performance budgets, Sessions A-E milestone ranges, PROGRESS.md status log, Manual device checklist, Riepilogo commercialista, TASKS.md milestones M0-M11, M0 Scaffold, tooling, CI, M11 Commercialista, backup, polish, release

### Community 44 - "lock.svelte.ts"
Cohesion: 0.22
Nodes (7): @aparajita/capacitor-biometric-auth@^10.0.0, @aparajita/capacitor-biometric-auth, config, lock, LockMethod, pin, code

### Community 45 - "agenda"
Cohesion: 0.24
Nodes (10): agenda(), describe(), lowerFirst(), quotes(), ready(), formatTime(), daFare(), lavoriProntiSenzaData() (+2 more)

### Community 46 - "Documento.svelte"
Cohesion: 0.22
Nodes (9): cliente, d, data, dateError, fornitore, numero, parseDate(), save() (+1 more)

### Community 47 - "Sheet.svelte"
Cohesion: 0.20
Nodes (4): dragging, dragY, { open, onclose, title, tall = false, children }, Props

### Community 48 - "compilerOptions"
Cohesion: 0.20
Nodes (9): compilerOptions, module, moduleResolution, noEmit, skipLibCheck, strict, target, types (+1 more)

### Community 49 - "copy reference (five rules, contacts, assumptions)"
Cohesion: 0.25
Nodes (9): copy reference (five rules, contacts, assumptions), Contacts rules (street and district only, no phone, .example email), Copy layer (copy-voice, copy-registers, copy-moves, copy-tells), copy-lint.mjs, Five copy rules (h1 names category, one hard fact, noun headings, verb buttons, few actions), No invented proof, no placeholders, no captions, Deal, never choose by taste (palette, hero, moments), Finish gate (gate.mjs) and checker scripts (+1 more)

### Community 50 - "steps"
Cohesion: 0.31
Nodes (9): steps, steps, id, if, name, run, uses, working-directory (+1 more)

### Community 51 - "jobs"
Cohesion: 0.22
Nodes (9): outputs, runs-on, jobs, guard, web, app, if, needs (+1 more)

### Community 52 - "package.json"
Cohesion: 0.22
Nodes (8): @capacitor/app@^8.1.2, engines, node, name, private, type, version, @capacitor/app

### Community 53 - "vite.config.ts"
Cohesion: 0.22
Nodes (6): @sveltejs/vite-plugin-svelte@^7.3.3, vite@^8.4.3, @sveltejs/vite-plugin-svelte, vite, CSP, cspPlugin()

### Community 54 - "scripts"
Cohesion: 0.22
Nodes (9): scripts, build, cap:sync, check, dev, e2e, preview, size (+1 more)

### Community 55 - "Data model (Cliente, Preventivo, Lavoro, Certificazione...)"
Cohesion: 0.32
Nodes (7): Encrypted backup .g4b (PBKDF2), Data model (Cliente, Preventivo, Lavoro, Certificazione...), Encrypted JSON store (AES-GCM, Keystore key), Rules and notifications engine, Threat to control table, M3 Data layer, M6 Clienti, Agenda, Oggi

### Community 56 - "env"
Cohesion: 0.25
Nodes (8): GI4NNY_KEY_ALIAS, GI4NNY_KEY_PASSWORD, GI4NNY_KEYSTORE_PASSWORD, GITHUB_TOKEN, secrets-scan, runs-on, steps, env

### Community 58 - "performance reference (make-interfaces-feel-better)"
Cohesion: 0.29
Nodes (7): perf reference (performance budget), WARN/FAIL budget table (transfer, images, JS, fonts, CLS, WebGL), perf.mjs, Usual perf fixes (image sizing, fonts, no layout shift, deferred scripts), performance reference (make-interfaces-feel-better), will-change used sparingly (transform, opacity, filter), Never use transition: all

### Community 59 - "system reference (one strict system)"
Cohesion: 0.29
Nodes (6): system reference (one strict system), Colour rules (90-95% neutral, one accent, never violet), Forms recipe (visible labels, errors under fields, real send), Fixed nav, phone action bar and footer rules, One strict system per page (one button, radius, card, hairline, link), Rhythm and spacing tokens (4-8 scale, --nav, --padt, --gut)

### Community 60 - "SPEC.md product specification"
Cohesion: 0.33
Nodes (7): SPEC.md product specification, Archivio module, Lavori module (four states), Non-goals (no server, no invoicing, no iOS), Craftsman workflow and app intervention, M8 Lavori and Archivio, Craftsman user (windows, doors, verandas)

### Community 61 - "platform.ts"
Cohesion: 0.33
Nodes (4): @capacitor/core, AppSecurity, AppSecurityPlugin, setFlagSecure()

### Community 62 - "demo.ts"
Cohesion: 0.38
Nodes (4): buildDemoData(), p(), shift(), emptyData()

### Community 63 - "PDF engine with template.pdf and layout.json"
Cohesion: 0.67
Nodes (6): Quote PDF graphics by Nicola, PDF engine with template.pdf and layout.json, Preventivi module (scheda misure, richiesta fornitore, preventivo, PDF), M7 Misure, preventivo, PDF, Preventivo template README, Template fields available for layout.json

### Community 64 - "on"
Cohesion: 0.33
Nodes (6): on, pull_request, push, workflow_dispatch, branches, tags

### Community 66 - "android"
Cohesion: 0.40
Nodes (5): env, needs, runs-on, HAS_KEYSTORE, android

### Community 67 - "Segmented.svelte"
Cohesion: 0.40
Nodes (3): { label, options, value, onchange }, Option, Props

### Community 68 - "typography reference"
Cohesion: 0.50
Nodes (4): typography reference, Font smoothing antialiased (macOS), Tabular numbers for dynamic values, text-wrap balance for headings, pretty for body

### Community 70 - "@capacitor/cli"
Cohesion: 0.50
Nodes (3): config, @capacitor/cli@^8.7.1, @capacitor/cli

### Community 71 - "Release signing keystore procedure"
Cohesion: 0.83
Nodes (3): CI and APK delivery (GitHub Actions, signing), Release signing keystore procedure, Install APK on father's phone

## Knowledge Gaps
- **67 isolated node(s):** `Manual device checklist`, `Non-goals (no server, no invoicing, no iOS)`, `iOS to Android idiom translation table`, `Material Design 3 (color roles, type scale, motion)`, `Five audit dimensions (a11y, performance, theming, conformance, adaptivity)` (+62 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 403 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `assistant-bot.test.ts` to `text.ts`, `devDependencies`, `pin.ts`, `Agenda.svelte`, `package.json`, `vite.config.ts`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **What connects `Manual device checklist`, `Non-goals (no server, no invoicing, no iOS)`, `iOS to Android idiom translation table` to the rest of the system?**
  _67 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Icons & Android platform rules` be split into smaller, more focused modules?**
  _Cohesion score 0.06464646464646465 - nodes in this community are weakly interconnected._
- **Why does `@playwright/test` connect `make-demo-data.mjs` to `package.json`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `assistant-bot.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06502816180235535 - nodes in this community are weakly interconnected._
- **Why does `svelte` connect `Assistente.svelte` to `Sheet.svelte`, `package.json`, `Lavoro.svelte`, `App.svelte`, `it.ts`, `dependencies`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `make-demo-data.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.05314009661835749 - nodes in this community are weakly interconnected._