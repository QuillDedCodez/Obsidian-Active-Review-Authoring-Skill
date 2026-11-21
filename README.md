# Active Review — question-authoring skill for AI agents

A portable **task contract** that teaches any AI agent or harness to build a set of question notes for the Active Review quiz plugin — from the first gate question to the final categorized, prioritized question bank.

- **Core artifact:** [`skills.md`](skills.md)
- **Audience:** any general AI agent or harness (not tied to a specific product)
- **Scope:** Active Review `2.0.4+`, minimum Obsidian `1.13.0`
- **License:** MIT

## What this is

`skills.md` is a task contract to paste into (or attach for) an agent's context. It contains:

- **Part A — Build procedure:** four ordered steps — resolve the review root, plan and generate the notes, author each note through stages 3.1 → 3.7, and arrange the finished set (categories + priority) after explicit confirmation.
- **Part B — Authoring rules:** the global (`G#`), set-level (`S#`), semi-procedural (`P#`), and validation (`V#`) rules the steps cite, plus working/non-working note templates and the handoff contract.

It is **not** a plugin installation, an Obsidian vault, or a harness-specific skill file.

## How to use

1. Give the agent [`skills.md`](skills.md) — system prompt, attached file, or @-mention.
2. The agent must ask the **gate question first** (semi-procedural or static) and wait for your explicit answer before writing anything.
3. It then runs Part A: resolve root → plan/generate → author 3.1 → 3.7 per note (per-note or staged-batch scheduling) → propose the category/priority arrangement and apply it only after you confirm.
4. It hands back the notes plus a manifest (file, mode, answer path, bindings, validation) and one invariant paragraph per randomized note.

### The four steps at a glance

| Step | What happens |
|---|---|
| 1 | Resolve the review root (default `review/`, or your custom root) and the session folder to avoid. |
| 2 | Ask the gate question, collect intake, pick a scheduling pattern, fix the file list. |
| 3 | Author each note: static core → variants → placeholder scan → definitions chain → `rv-answer` → `rv-distract` → explanations → validate. |
| 4 | Propose categories + `rv-priority`, confirm, then write frontmatter and move files into subfolders. |

## Rule IDs

| Family | Meaning |
|---|---|
| `G1`–`G15` | Global hard rules — gate, intake, structure, fences, placeholders |
| `S1`–`S6` | Set-level rules — consistency, uniqueness, filenames, scope |
| `P1`–`P6` | Semi-procedural rules — definitions, placeholders, answers, distractors, invariants, explanations |
| `V1`–`V13` | Self-validation before handoff |

Rule IDs are stable so a harness can cite a specific rule when rejecting output.

## Examples

Complete, copy-ready notes (the same examples appear in `skills.md` §B4):

| File | Shows |
|---|---|
| [`examples/static-text-question.md`](examples/static-text-question.md) | Static concept question: stem, accepted answer, distractors, explanation |
| [`examples/semi-procedural-numeric.md`](examples/semi-procedural-numeric.md) | `rv-def` draws, placeholders in every section, distractor blocks |
| [`examples/semi-procedural-quantity.md`](examples/semi-procedural-quantity.md) | Quantity grading with an explicit `rv-answer` policy and `rv-distract` conditioning |

`skills.md` §B4.7 also provides **working vs non-working** contrast templates for the most common fatal patterns: repeated units on quantity arithmetic, unquoted units, double units, and malformed multi-value answers.

## Headless validator

[`tools/validate_questions.py`](tools/validate_questions.py) runs the plugin's real parser/session pipeline without Obsidian or the UI, across multiple seeds and individual draws. The harness can use its JSON report as a repair loop before adding notes to a batch:

```bash
python tools/validate_questions.py --json --seeds 8 --draws 50 review/
python tools/validate_questions.py --stdin --path review/draft.md < draft.md
```

See [`tools/README.md`](tools/README.md) and `skills.md` §B8.

## Ground rules

- **Never invent syntax.** Unsupported section names, fences, functions, answer keys, placeholders, or grading behaviour make the plugin skip the note — there is no graceful degradation.
- The shipped authoring rulebook is the source of truth; `skills.md` is a task-oriented translation of it. Where they disagree, the rulebook wins.

## License

[MIT](LICENSE)
