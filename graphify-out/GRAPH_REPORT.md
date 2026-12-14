# Graph Report - gi4nny  (2026-12-14)

## Corpus Check
- 61 files · ~76,713 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 329 nodes · 525 edges · 15 communities
- Extraction: 86% EXTRACTED · 14% INFERRED · 0% AMBIGUOUS · INFERRED: 74 edges (avg confidence: 0.86)
- Token cost: 562,725 input · 0 output

## Community Hubs (Navigation)
- Agent workflow & architecture
- Icons & Android platform rules
- CI workflow config keys
- Design router & copy rules
- Taste system & icon motion
- Copy rules & AI tells
- CI workflow triggers
- Motion choreography & review
- Gestures & animation performance
- Animate & mobile-native
- Stress tests & layout shift
- Interruptible & removed motion
- Emil polish details
- Motion decision gates
- Learn-taste rules

## God Nodes (most connected - your core abstractions)
1. `TASKS.md milestones M0-M11` - 16 edges
2. `make-interfaces-feel-better SKILL` - 15 edges
3. `README.md project overview` - 14 edges
4. `SPEC.md product specification` - 13 edges
5. `emil-design-eng skill` - 13 edges
6. `with` - 12 edges
7. `DESIGN.md visual system` - 12 edges
8. `CERTIFICATES.md glass DoP plan` - 12 edges
9. `CLAUDE.md agent instructions` - 11 edges
10. `review-animations skill` - 11 edges

## Surprising Connections (you probably didn't know these)
- `Never rules (secrets, portal bypass, invented APIs)` --semantically_similar_to--> `Supplier portal usage rules`  [INFERRED] [semantically similar]
  CLAUDE.md → docs/SECURITY.md
- `Read immediate, write confirm card rule` --semantically_similar_to--> `Hard design rules (56px, 18px, 7:1, write=confirm)`  [INFERRED] [semantically similar]
  CLAUDE.md → .claude/skills/gi4nny-design/SKILL.md
- `Constraints: light, protected, customizable` --conceptually_related_to--> `D12 Product assumptions kept configurable`  [INFERRED]
  PRODUCT.md → docs/DECISIONS.md
- `Accessibility requirements (18px, 7:1, 56px)` --semantically_similar_to--> `Hard design rules (56px, 18px, 7:1, write=confirm)`  [INFERRED] [semantically similar]
  PRODUCT.md → .claude/skills/gi4nny-design/SKILL.md
- `Assistant reply style (spoken Italian, max two sentences)` --semantically_similar_to--> `Italian copy rules`  [INFERRED] [semantically similar]
  config/prompts/assistant.it.md → .claude/skills/gi4nny-design/SKILL.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Write-requires-confirmation protocol** — claude_read_write_confirm_rule, design_confirmcard, docs_architecture_turn_loop, docs_spec_assistant_module, _claude_skills_gi4nny_design_skill_hard_rules [INFERRED 0.90]
- **Glass certificate (DoP) retrieval workflow** — docs_certificates_cristal_sud_portal, docs_certificates_livello1_flow, docs_certificates_match_check, docs_architecture_portal_activity, docs_security_portal_rules, docs_tasks_m9_certificazioni [INFERRED 0.85]
- **Quote PDF generation pipeline** — design_quote_pdf_graphics, docs_architecture_pdf_engine, templates_preventivo_readme, templates_preventivo_readme_fields, docs_spec_preventivi_module [INFERRED 0.85]
- **Native platform playbooks (adapt, audit, android)** — _claude_skills_impeccable_reference_adapt_native, _claude_skills_impeccable_reference_audit_native, _claude_skills_impeccable_reference_android [INFERRED 0.85]
- **Commands that hand off to polish** — _claude_skills_impeccable_reference_adapt_native, _claude_skills_impeccable_reference_clarify, _claude_skills_impeccable_reference_harden, _claude_skills_impeccable_reference_onboard, _claude_skills_impeccable_reference_polish [EXTRACTED 1.00]
- **Anti-slop guidance (craft floor, product slop test, no-ai-slop)** — _claude_skills_impeccable_reference_craft_floor_refuse, _claude_skills_impeccable_reference_operate_product_slop_test, _claude_skills_impeccable_reference_android_slop_test, _claude_skills_no_ai_slop_skill_patterns_to_cut [INFERRED 0.75]
- **Shared frequency gate (should it animate at all)** — _claude_skills_animate_skill_frequency_gate, _claude_skills_emil_design_eng_skill_animation_decision_framework, _claude_skills_review_animations_standards_frequency_table, _claude_skills_remove_animations_skill_removal_gate, _claude_skills_review_animations_skill_ten_standards [INFERRED 0.85]
- **Interruptible, velocity-preserving motion** — _claude_skills_interrupt_ui_skill_interruptible_animation, _claude_skills_emil_design_eng_skill_transitions_over_keyframes, _claude_skills_emil_design_eng_skill_spring_animations, _claude_skills_gestures_skill_track_release_phases [INFERRED 0.85]
- **Transform/opacity-only performance rules** — _claude_skills_animation_performance_skill_property_cost_tiers, _claude_skills_review_animations_standards_performance_rules, _claude_skills_animation_performance_skill_inherited_css_variable_trap, _claude_skills_animate_skill_cheapest_tool [INFERRED 0.85]
- **AI-writing tell detection guidance** — _claude_skills_design_taste_frontend_references_copy_tells, _claude_skills_design_taste_frontend_references_copy_copy_lint, _claude_skills_humanizer_skill [INFERRED 0.80]
- **make-interfaces-feel-better reference set** — _claude_skills_make_interfaces_feel_better_typography, _claude_skills_make_interfaces_feel_better_surfaces, _claude_skills_make_interfaces_feel_better_animations, _claude_skills_make_interfaces_feel_better_icons, _claude_skills_make_interfaces_feel_better_performance [EXTRACTED 1.00]
- **design-taste-frontend copy layer** — _claude_skills_design_taste_frontend_references_copy, _claude_skills_design_taste_frontend_references_copy_tells, _claude_skills_design_taste_frontend_references_copy_copy_layer [EXTRACTED 1.00]

## Communities (15 total, 0 thin omitted)

### Community 0 - "Agent workflow & architecture"
Cohesion: 0.07
Nodes (42): CLAUDE.md agent instructions, Screen wireframes (Oggi, Assistente, Cliente, Preventivo, Lavori, Archivio, Certificazioni, Lock), Encrypted backup .g4b (PBKDF2), Weight and performance budgets, CI and APK delivery (GitHub Actions, signing), Data model (Cliente, Preventivo, Lavoro, Certificazione...), Native Kotlin layer (MainActivity, ShareIn, LaunchIntent, Portal, AssistActivity, MicWidget), Encrypted JSON store (AES-GCM, Keystore key) (+34 more)

### Community 1 - "Icons & Android platform rules"
Cohesion: 0.06
Nodes (41): better-icons skill, better-icons CLI (search, get, setup), Iconify API (api.iconify.design), better-icons MCP tools, Adapt (native) playbook, iOS to Android idiom translation table, Android platform reference, Material Design 3 (color roles, type scale, motion) (+33 more)

### Community 2 - "CI workflow config keys"
Cohesion: 0.06
Nodes (41): env, needs, runs-on, steps, GI4NNY_KEY_ALIAS, GI4NNY_KEY_PASSWORD, GI4NNY_KEYSTORE_PASSWORD, GITHUB_TOKEN (+33 more)

### Community 3 - "Design router & copy rules"
Cohesion: 0.10
Nodes (31): gi4nny-design skill router, Skill routing table (impeccable, emil, mobile-native, learn-taste...), assistant.it.md system prompt, DESIGN.md visual system, ConfirmCard component, MeasureField component, MicButton component, Quote PDF graphics by Nicola (+23 more)

### Community 4 - "Taste system & icon motion"
Cohesion: 0.07
Nodes (32): One strict system per page (one button, radius, card, hairline, link), design-taste-frontend SKILL (tasteskill 2.5.1, GI4NNY trimmed), Business kind decides page plan (software, product, service, place), Real brand icons, never drawn look-alikes, animations reference, Contextual icon animation (scale 0.25, blur 4px, bounce 0), Skip animation on page load (initial=false), Split and stagger enter animations (~100ms) (+24 more)

### Community 5 - "Copy rules & AI tells"
Cohesion: 0.08
Nodes (31): copy reference (five rules, contacts, assumptions), Contacts rules (street and district only, no phone, .example email), Copy layer (copy-voice, copy-registers, copy-moves, copy-tells), copy-lint.mjs, Five copy rules (h1 names category, one hard fact, noun headings, verb buttons, few actions), No invented proof, no placeholders, no captions, copy-tells reference, First-generation model copy tells (slop words, stock lines, residue) (+23 more)

### Community 6 - "CI workflow triggers"
Cohesion: 0.14
Nodes (13): permissions, concurrency, cancel-in-progress, group, name, on, pull_request, push (+5 more)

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

## Knowledge Gaps
- **67 isolated node(s):** `Manual device checklist`, `Non-goals (no server, no invoicing, no iOS)`, `Impeccable setup (context launcher)`, `iOS to Android idiom translation table`, `Material Design 3 (color roles, type scale, motion)` (+62 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 107 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `The run: brief, copy first, plan, deal, build, check, report` connect `Copy rules & AI tells` to `Taste system & icon motion`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **What connects `Manual device checklist`, `Non-goals (no server, no invoicing, no iOS)`, `Impeccable setup (context launcher)` to the rest of the system?**
  _67 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Agent workflow & architecture` be split into smaller, more focused modules?**
  _Cohesion score 0.07320024198427103 - nodes in this community are weakly interconnected._
- **Why does `design-taste-frontend SKILL (tasteskill 2.5.1, GI4NNY trimmed)` connect `Taste system & icon motion` to `Copy rules & AI tells`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `Icons & Android platform rules` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._
- **Should `CI workflow config keys` be split into smaller, more focused modules?**
  _Cohesion score 0.05975609756097561 - nodes in this community are weakly interconnected._
- **Should `Design router & copy rules` be split into smaller, more focused modules?**
  _Cohesion score 0.09851551956815115 - nodes in this community are weakly interconnected._