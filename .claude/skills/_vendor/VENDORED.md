# Vendored skills

Copied on 2026-12-14 so every Claude Code session in this repo has them without installing anything.
Licenses are in `licenses/`. To update one, re-copy from the source repo and re-apply the changes listed.

| Skill folder(s) | Source | Commit | Changes made here |
|---|---|---|---|
| `impeccable/` | github.com/pbakaus/impeccable (`.claude/skills/impeccable`) | f62fb69 | none |
| `design-taste-frontend/` | github.com/Leonxlnx/taste-skill (`skills/taste-skill`) | 952435f | Removed `assets/` (38 MB), `scripts/` (website gate) and website-only references; removed the `Stop` hook; rewrote the description and added a GI4NNY scope note. |
| `emil-design-eng/`, `mobile-native/`, `animate/`, `gestures/`, `choreograph/`, `interrupt-ui/`, `review-animations/`, `remove-animations/`, `animation-performance/`, `break-ui/`, `fix-layout-shift/`, `learn-taste/` | github.com/emilkowalski/skills | 8660ace | Subset only. Not copied: React Native/Expo, Swift, Sonner, prototype picker, library picker, vocabulary, iOS apple-design. |
| `make-interfaces-feel-better/` | github.com/jakubkrehel/make-interfaces-feel-better | 10f53d8 | Dropped `agents/openai.yaml`. |
| `better-icons/` | github.com/better-auth/better-icons (`skills/`) | 033316e | none |
| `humanizer/` | github.com/blader/humanizer | a7d8ee0 | none (rules are for English; apply the principles to Italian, see `gi4nny-design`) |
| `no-ai-slop/` | github.com/petergyang/no-ai-slop | 000650b | Dropped `eval.md`, `agents/`. |

`gi4nny-design/` is written for this repo: it is the router that says which of the above to load.
