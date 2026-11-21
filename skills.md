# Active Review — question-authoring skill for AI agents

> **Artifact:** `skills.md`.
> **Scope:** Active Review `2.0.4` (and newer `2.0.x`), minimum Obsidian `1.13.0`.
> **Audience:** any AI agent or harness asked to generate a **set of Active Review question notes**. This is not an OpenCode skill file; it is a task contract meant to be fed to a general agent.
> **Authority:** the shipped authoring rulebook is the source of truth for what the parser and grader accept. This file is a task-oriented translation of that contract. If they ever disagree, the rulebook wins.
> **Hard rule:** never invent a section name, fence name, function, answer key, placeholder, or grading behaviour. Unsupported syntax does not degrade gracefully — it skips the note.
> **Restriction rule:** use the working templates in B4. A draft that matches a non-working pattern in B4.7 is rejected; cite the rule ID and regenerate instead of relying on the plugin's Skipped Note panel or builder retries.

**Structure:** **Part A** is the build procedure — follow its four steps in order. **Part B** is the authoring-rule reference (global, set-level, semi-procedural, templates, validation, handoff, validator) used by the steps; important rules are also cited inline where they act.

Rule IDs (`G#`, `S#`, `P#`, `V#`) are stable so a harness can cite a specific rule when rejecting output.

---

# Part A — Build procedure

Four steps, in order:

1. **Resolve the review root folder** (§ Step 1).
2. **Plan and generate the question notes** inside that root (§ Step 2).
3. **Author each question note** through stages 3.1 → 3.7 (§ Step 3).
4. **Arrange the finished set** — categorize, set priority, confirm, then apply frontmatter and file paths (§ Step 4).

Output is question notes only (S6).

---

## Step 1 — Resolve the review root folder

Every note lives under exactly one **review root**. Resolve it before anything is written.

1. **Default root:** `review/`. If the author assigned a custom root — for example `custom/` — use that instead. Ask when the request does not name one; do not guess twice.
2. **Session folder:** learn the session subfolder under the root (default `!rv-sessions/`, or the author's assigned session folder). No question note, no category subfolder, and no arrangement target may sit inside it — the scanner never reads it (G5, S4).
3. **Category convention:** categories are folder paths **relative to the root** (root `review/` + subfolder `physics/energy/` → `rv-category: physics/energy`). By default, notes are generated **flat at the root** and categorized later in Step 4; if the author already dictated categories, you may write directly into subfolders — still outside the session folder.
4. **State the resolution** back to the author before generating: resolved root, session folder, and the planned convention. Everything downstream (paths, `rv-category`, the Step 4 arrangement) is relative to this root.

---

## Step 2 — Plan and generate the question notes

### 2.1 Mandatory gate question (G1)

Ask the author, verbatim or equivalently, **before any note is written**:

> **Should this question set be semi-procedural (full pipeline, stages 3.3–3.6) or static (stop after 3.1/3.2)?**
>
> - **Semi-procedural** — the plugin draws random values, units, or choices at session time from `rv-def` definitions; every number in the stem, answer, distractors, and explanation is derived from those draws.
> - **Static** — the question text and answer are fixed; no definitions, no placeholders, no randomization.

Wait for the answer. A reply such as "whatever you think" is not an answer — repeat the question with the two options.

Harness rule: if the gate answer is missing, the run is invalid. Do not guess a mode. Do not default to semi-procedural. Ask once more; if the author still does not answer, stop.

What the two modes mean (G3):

- **Static** = a note with no `rv-def` fence and no `<<rv:…>>` placeholders. Text answers are plain accepted strings; numeric answers are literal numbers or simple `rv`-free text. Stem/answer variants, distractors, and explanations are still allowed and recommended.
- **Semi-procedural** = at least one drawable definition (`rand`, `pick`, `exprPick`, quantity pick, unit/prefix pick) and a complete dependency chain:

```text
rv-def draw → placeholder in QUESTIONS → placeholder in ANSWERS → placeholders in DISTRACTORS/EXPLANATIONS
```

The answer is **recomputed from the drawn values**, not hard-coded. Merely sprinkling `<<rv:val:x>>` into a fixed sentence without recomputing the answer is not semi-procedural and is rejected by G3.

The gate answer applies to the set; a single note may still be downgraded to `static` during stage 3.3 when its invariant cannot be guaranteed (S5) — record the reason in the manifest.

### 2.2 Remaining intake (G2)

After the gate answer, collect what is missing. Use sensible defaults only when the author permits them; state the defaults you used in the final manifest.

| Input | Why it matters | Default if allowed |
|---|---|---|
| Topic / learning objective | question content and distractors | — (required) |
| Number of questions | one note per question | — (required) |
| Answer style | typed, multiple-choice, or both | MCQ with typed fallback |
| Units / quantity grading | decides the quantity path and `rv-answer` policy | no units unless the topic needs them |
| Significant figures | `min-sigfigs` / `max-sigfigs` | `3` / `3` for teaching, `3` / `15` otherwise |
| Choice count | at least `choiceCount − 1` distractors | `4` |
| Difficulty / bloom level | wording and distractor quality | — |
| Scheduling pattern | how the stages are run across the set | see §2.3; propose, don't assume |
| Output arrangement (categories, priority) | Step 4 arrangement | generate flat at the root; propose in Step 4 |

The review root itself is resolved in Step 1, not here.

### 2.3 Scheduling patterns and confirmation

Most stages can be automated, but the plan is confirmed first whenever the prompt leaves room for choice. Two scheduling patterns cover the usual requests:

- **Pattern A — per-note pipeline:** build note 1 through **3.1 → 3.7** (validate at 3.8), then note 2 through 3.1 → 3.7, and so on. Use when the author wants to review each finished note before the next one, e.g. *"Build question note, proceed from 3.1 to 3.7, then proceed to the next question note."*
- **Pattern B — staged batch:** create **all N** notes at **3.1** first, then apply **3.2** (and **3.3**) to all of them, then **3.4–3.7** to all of them. Use for larger uniform sets, e.g. *"Build 10 question notes with 3.1 first, then build/revise some or all 10 with 3.2, 3.3."*

Confirmation policy:

1. If the prompt already specifies the pattern and scope (as in the examples above), run it — no extra confirmation for the authorized stages.
2. Otherwise present the short plan (mode from G1, count, filenames, pattern, checkpoint points) and wait for a go-ahead.
3. Checkpoints are **stage boundaries or whole notes** — never stop mid-note. Stage 3.1 and any stage that changes the authoring plan (first placeholder scan, first `rv-answer` fence) are natural checkpoints.

### 2.4 Create the question files

- Fix the file list up front: one note per question (G4), lowercase kebab-case, unique and stable (S4), `.md`, LF, no BOM (G15), all under the resolved root and outside the session folder (G5).
- Example: root `custom/`, flat generation → `custom/kinetic-energy-from-mass-and-speed.md`; it moves to a category subfolder only in Step 4.
- Frontmatter, when written, opens at byte 0 (G6). Leave `rv-category` out while generating flat (a root note with a declared category "needs a move"); set it in Step 4. `rv-priority` is also set in Step 4.
- Track progress in a run manifest: `file → mode → stage reached → validation`. In Pattern B this manifest is what you iterate over at each stage.

---

## Step 3 — Author each question note (3.1 → 3.7)

Run the stages in order. Pattern A runs all stages for one note before the next; Pattern B runs one stage across all notes before advancing. Stages **3.3–3.6 apply only to semi-procedural notes**; static notes run 3.1 → 3.2 → 3.7. Every stage must respect the Part B rules it cites.

### 3.1 Static core

Write the complete question with **literal text only** — no `rv-def` fence, no `<<rv:…>>` placeholders:

- `## QUESTIONS` — the stem (required, non-empty).
- `## ANSWERS` — the correct answer (required, non-empty).
- `## DISTRACTORS` — the wrong choices (recommended for MCQ).
- `## EXPLANATIONS` — the solution (recommended).

Exact H2 headings only (G7), blocks separated by a bare `---` line (G9), one question per note (G4), short choice text (G15).

### 3.2 Variants (static questions and answers)

Add variation to the static core before any placeholder work:

- **Stem variants** — extra `---`-separated blocks in `## QUESTIONS`. Each block is one variant; all variants must ask the **same question in different wording** (rulebook §12). One block = the normal single-variant case.
- **Answer variants** — extra `---`-separated blocks in `## ANSWERS`: every accepted spelling for text answers; for numeric answers every block must use the **same graded name set** with the unit-bearing template first (P3.4); for multi-value answers every block is one **complete** variant over the same bindings (P3.10).
- Variants stay parallel: same difficulty, same tested fact, no duplicate stems or answers across the set (S2, S3).

### 3.3 Placeholder scan (find every replaceable element)

Walk **all** static content — stem, answer, distractors, explanation, and every variant block — and mark each element that can be replaced by a `<<rv:…>>` placeholder (G11: once introduced, every placeholder must resolve).

**3.3.1 Objective, concept, or worded questions.** The key words and phrases tied to the answer become **string placeholders**: declare one string `pick()` holding the option set, bind the answer to it, and `link()` it with the distractor picks (permuted/rotated option lists, flip `-name` allowed on non-first members) so that on **every** draw no distractor equals the drawn answer (P1.6, P1.11, P4.2).

**3.3.2 Analytical, computational, application-based, integrative, or problem-solving questions.** Numeric values, quantities, and expressions become value/expression placeholders: `rand(min, max, step[, max_index])` for ranges, `pick(...)`/`exprPick` for hand-verified option sets, quantity declarations (`name = value ; prefix ; unit`) when the answer grades units (P1.5, P1.6, P1.9). A quantity declaration may use `rand(...)` or `pick(...)` as its magnitude — for example `R = pick(2, 4) ; ; "Ω"`. A quantity expression built from earlier quantity definitions inherits its unit: write `I = V / R`, never `I = V / R ; ; "A"` (P1.14).

**Invariant gate (P5).** Before writing any definition, state in one sentence what must remain true for every draw (solvable, integer result, factorable, same dimension, correct unit, unique answer). Never randomize structural values — factorability coefficients, fixed-structure values, tuned exponents, symmetry shifts, parity counts (P5.3). If the invariant cannot be guaranteed by construction, stop the randomization for this note: keep it static and record why (S5, P5.5).

### 3.4 Declare the variables (`## DEFINITIONS`)

For each placeholder set in 3.3, declare the variables it resolves to, following the chain pattern:

```text
placeholder → variable layer N → variable layer N−1 → … → variable 3 → variable 2 → variable 1
```

- The chain reads from the placeholder down to the **base draws**: layer 1 holds the drawable roots (`rand`/`pick`/…), and each higher layer computes from the layers below it. The placeholder itself never appears inside the fence — it only binds to the top variable (layer N).
- Branching is arbitrary, depending on the complexity of each RHS and the available syntaxes:

```text
placeholder → A(B) → B(C1, C2) → C1(D1) → D1
                        B → C2(D2) → D2
```

- **Authoring order is the reverse of the reading order:** declare layer 1 first, then layer 2, …, layer N last, because a definition may reference only **earlier** names (P1.3). `link()` lines may reference later names and are checked after all lines (P1.11).

#### The slow build — grow the chain one layer at a time

Do not write the full chain in one shot. Start with the **shortest valid chain** — the placeholder bound directly to a single draw — then deepen it one layer per iteration until the desired complexity is reached. Each iteration:

1. insert a **new base draw** one layer below the current layer 1;
2. rewrite the former layer 1 as an expression over that new draw;
3. optionally rewrite any layer's RHS to a new valid expression (`[or arbitrary expression]` at every level).

Each intermediate state is a complete, valid, invariant-preserving definition set (P5) — which makes every iteration a safe confirmation checkpoint (§2.3).

Stage 1 — one layer: the placeholder is the draw.

```rv-definitions
answer = rand(1, 10, 1)
```

```text
placeholder → answer
```

Stage 2 — two layers: pull the draw out into `D`, make `answer` an expression of it.

```rv-definitions
D = rand(1, 10, 1)
answer = 3 + D
```

```text
placeholder → answer → D
```

Stage 3 — three layers: `C` becomes the new base; `D` and `answer` grow a level.

```rv-definitions
C = rand(1, 10, 1)
D = 3 + C
answer = 2D
```

```text
placeholder → answer → D → C
```

Stage 4 — four layers: `B` becomes the new base; every layer above it may take an arbitrary valid RHS.

```rv-definitions
B = rand(1, 10, 1)
C = 3 + B
D = 2C
answer = D - 2
```

```text
placeholder → answer → D → C → B
```

Notice the file order at every stage: **base draw first, top variable last** — the reverse of the chain's reading direction. Stop adding layers once the placeholder's binding has enough depth for the question; more layers are not better, they only widen the surface for invariant and syntax errors.

- RHS may use: earlier variables, the supported arithmetic/LaTeX subset (group divisions, brace powers, implicit multiplication such as `2D` — P1.8), `rand`/`pick`/`exprPick`, quantity declarations with **quoted** units/prefixes (P1.9, P1.10), `unit()`/`prefixUnit()` constructors.
- Quantity RHS has exactly two shapes. **(a) Scalar magnitude + unit declaration:** `V = pick(6, 12) ; ; "V"`. **(b) Quantity arithmetic over earlier quantity definitions:** `I = V / R`. The unit comes from the operands (`V/Ω` reduces to `A`). Never combine them: an explicit `; ; "unit"` on shape (b) is fatal (P1.14).
- Name rules: `[A-Za-z][A-Za-z0-9_]*`, case-sensitive; wrap multi-letter RHS names in `\var{…}` / `\variable{…}`; **never name a variable `e`** (P1.4).
- Put declarations only under `## DEFINITIONS` inside a ` ```rv-def ` fence (alias `rv-definitions`); lines are exactly `name = rhs` or `link(...)` (P1.1, P1.2).

### 3.5 Bounded answer constraints (`rv-answer` fence)

Decide the grading path first (P3.1): **quantity/multi-value** if an answer binds a value placeholder to a quantity definition or the fence resolves quantity slots; otherwise **numeric/text**.

- Add the optional ` ```rv-answer ` fence under `## ANSWERS` to bound what counts as an equivalent accepted value — `min-sigfigs`/`max-sigfigs`, `unit-mode`, `prefix-policy`, `allowed-prefixes`, `unit-optional`, `notation`, `accept-units`, currency, `typed-mode`/`sep` for multi-value — as the question and the prompter's requirements ask (P3.7, P3.8).
- Without a fence, every quantity binding gets the default bounded policy; add one only to narrow or widen **deliberately** (P3.3).
- If the question asks for a unit, declare the answer as a quantity and never append a literal unit after a bound placeholder (P3.2, P2.5).
- For two or more answers, use one `rv-answer` fence with one header per binding and one **complete** answer block per variant. Never split independent values into separate `---` variants (P3.5, P3.10).

### 3.6 Deceptive distractors (`rv-distract` fence)

Make the wrong choices look like the correct one (P4):

- Provide at least `choiceCount − 1` distinct, plausible wrong choices (P4.1); keep them short and never equal to the answer (P4.2).
- Condition distractor targets on the answer anchor with the ` ```rv-distract ` fence inside `## DISTRACTORS` (lines `target, target <- anchor`) so numeric/quantity distractors render in the answer's **unit, prefix, policy, and format** — deceptively identical in shape (P4.4). The fence name is `rv-distract` (alias `rv-distractors`); `rv-distractor` does not exist (G12).
- Choose anchor ranges so no distractor can equal the answer on **any** draw (P4.5); every conditioned target must appear in a distractor block (P4.6).

### 3.7 Explanations

Default: a **short annotated solution** — formula → substitution with the drawn placeholders → result — shown after submission. Adjust the depth and style to the prompter's request (e.g. step-by-step, hinted, conceptual). The explanation must stay correct under **every** draw, use no double units, and avoid `---` (it renders as a horizontal rule here) (G14, P6.1–P6.3).

### 3.8 Per-note validation

Before marking a note done, run the checklist **V1–V12** (Part B §B5) and fix or report every failure. Do not hand off a note that has not passed.

When the authoring tools are available, also run the headless validator **before** accepting the note:

```bash
python tools/validate_questions.py --json --seeds 8 --draws 50 review/path/to/note.md
```

Or validate a draft from stdin:

```bash
python tools/validate_questions.py --stdin --path review/draft.md < draft.md
```

Treat `status: skipped` or `status: unstable` as a hard rejection. Read `errorType` and `error`, repair the definitions or answer shape, and rerun. Accept only `status: ok`; resolve warnings or record why they are intentional. A note that builds only because the builder's retries found a lucky draw is **unstable**, not valid (see §B8).

---

## Step 4 — Arrange the finished set

Run only after all notes are built and validated. By default nothing is arranged during generation — the notes sit flat at the root and are categorized here.

1. **Propose.** For every note propose: target **subfolder** (category path relative to the root), **`rv-priority`** (lower runs earlier; default `100`; integers or floats — floats floor), and the resulting **target file path**. Group notes into a category tree with kebab-case segments and unique, stable filenames (S4).
2. **Check the constraints.**
   - Everything stays under the resolved review root (Step 1).
   - A subfolder must **not** be, match, or nest inside the session folder — the default `!rv-sessions/` or the author's assigned session folder (G5).
   - `rv-category` must equal the target folder path relative to the root, case-insensitively, or be omitted at the root — otherwise the note is not manageable in Manage Questions (G6).
   - Re-check set-level consistency: same convention, no duplicate stems/answers (S1, S2).
3. **Confirm.** Present the arrangement as a table (`file → category → rv-priority → target path`) and wait for an **explicit** confirmation — the same discipline as the G1 gate. A "maybe" is not a confirmation; do not move files or rewrite frontmatter on an unconfirmed proposal. If the author declines, leave the files in place and return the proposal as pending.
4. **Apply.** On confirmation: create the subfolders, write `rv-category` and `rv-priority` into each note's frontmatter (frontmatter still opens at byte 0 — G6), and move each file to its target path.
5. **Re-validate and hand off.** Re-run V1–V2 for every moved note, then return the handoff contract (Part B §B6): the file list, the manifest, one invariant paragraph per semi-procedural note (or the reason a note stayed static), and every assumption/default used (G2). Recommend the author-side check **V13**: Rescan notes, review the Warning Note and Skipped Note panels with **Force show all warnings**, then run several real sessions with different seeds in both typed and MCQ modes.

---

# Part B — Authoring rules (reference / appendix)

The rules the steps cite. A harness can enforce any row by its ID.

## B1. Global hard rules (apply to both modes)

| ID | Rule | Severity |
|---|---|---|
| G4 | Exactly **one question per note**. Different problems go in different files. | must |
| G5 | File lives under the configured review folder (default `review/`), ends in `.md`, and is outside the session subfolder (default `!rv-sessions/`). | must |
| G6 | Frontmatter, if present, opens with `---` at **byte 0** (no BOM, no leading blank line). `rv-category` must equal the actual folder path if you want the note manageable; omit it at the review root. | must |
| G7 | Only these H2 headings: `DEFINITIONS`, `QUESTIONS`, `ANSWERS`, `DISTRACTORS`, `EXPLANATIONS`. Use uppercase, column 0, exact plural names. A suffix such as `## QUESTIONS (easy)` is **not** recognized. | must |
| G8 | `QUESTIONS` and `ANSWERS` are required and non-empty. `DEFINITIONS`, `DISTRACTORS`, `EXPLANATIONS` are optional; delete unused ones. | must |
| G9 | Separate blocks with a line whose trimmed content is exactly `---`. In `EXPLANATIONS`, `---` is a horizontal rule. For a visible rule inside a block, use `***` or `___`. | must |
| G10 | Only these fences: `rv-def` / `rv-definitions` under `DEFINITIONS`, `rv-answer` / `rv-answers` under `ANSWERS`, `rv-distract` / `rv-distractors` under `DISTRACTORS`. At most one answer fence and one distractor fence per note; any number of `rv-def` fences. | must |
| G11 | Every placeholder in `QUESTIONS`, `ANSWERS`, `DISTRACTORS`, and `EXPLANATIONS` must resolve, unless the section is explicitly literal-rendered. | must |
| G12 | Do not invent functions, answer keys, or placeholders. `prefix(...)`, `unit(N, kN)`, percent-style markers, `rv-distractor`, and `rv-type` / `rv-tags` frontmatter do not exist. | must |
| G13 | Do not rely on `%%` comments; they are not stripped. Fenced code does not protect placeholders — use `<!--debug-called-definitions-->` if literal text is intended. | must |
| G14 | Explanation must be pedagogically correct and consistent with the answer under every draw, not just one example. | must |
| G15 | Use LF line endings, no BOM, and plain Markdown. Keep choice text short; no diagrams, tables, or multi-paragraph buttons in a choice. | should |

Header markers, when genuinely needed, go at the **end** of the header line: `<!--ignore-warnings-->` (any section) and `<!--debug-called-definitions-->` (content sections). They are diagnostic tools, not a way to hide a broken note. `<!--ignore-warnings-->` does not survive **Force show all warnings**.

## B2. Set-level rules (S#)

| ID | Rule |
|---|---|
| S1 | Every note in the set uses the same review folder/category convention, the same accepted header set, and the same answer-style policy unless the author asked for variety. |
| S2 | No duplicate question, stem, or answer across the set. If two questions test the same fact, vary the tested angle or merge them. |
| S3 | Balance the set: mix recall, application, and interpretation when the author asks for a "set" without further detail. Do not produce N copies of one template with different numbers. |
| S4 | Use stable, unique filenames: lowercase kebab-case, e.g. `kinematics/kinetic-energy-from-mass-and-speed.md`. Never use the session folder as output. |
| S5 | If a topic cannot be made invariant-preserving under randomization, mark that question `static` and say why in the manifest. Never force semi-procedural mode onto an unsafe problem. |
| S6 | Your output is question notes only. |

## B3. Semi-procedural core-feature rules (P#)

### P1 — Definitions (`rv-def`)

| ID | Rule |
|---|---|
| P1.1 | Put definitions only under `## DEFINITIONS` in a ` ```rv-def ` fence. Multiple fences concatenate in order; an empty fence is fine, a non-empty fence producing zero definitions is fatal. |
| P1.2 | Each non-empty line is exactly `name = rhs` or `link(name_a, name_b, ...)`. No comments, no `if`, no assignments with `:=`. |
| P1.3 | Names match `[A-Za-z][A-Za-z0-9_]*`, are case-sensitive, and may reference only **earlier** names (`link()` name checks excepted). Wrap multi-letter RHS names in `\var{name}` / `\variable{name}`; `SA = LA + 2s` means `S·A`, not `LA`. |
| P1.4 | **Never name a variable `e`.** The evaluator treats bare `e` as that variable but the renderer treats it as Euler's constant. |
| P1.5 | `rand(first, last, step[, max_index])`: `step > 0`, `max_index` a positive integer cap. The endpoints may be in either direction and may cross zero (`rand(20, 1, 1)`, `rand(-5, 5, 1)`, `rand(5, -5, 1)`, `rand(-1, -10, 1)`). Every draw stays inside the inclusive endpoints `[min(first,last), max(first,last)]`; this range is also the hard domain for auto-distractors. Choose ranges that keep every draw solvable; use `max_index` when variety matters. |
| P1.6 | `pick(...)` is **type-homogeneous**: numeric, expression, string, unit, prefix, or quantity options — never string + number. A numeric literal mixed with an expression is an `exprPick`, which is valid. A `pick(...)` used as a quantity **magnitude** must contain numbers or numeric expressions only; string options are fatal. |
| P1.7 | A declared variable used inside `pick()` must be declared earlier; wrap multi-letter names in `\var{…}` and ensure its declared type is numeric/expression or unit/prefix. |
| P1.8 | Group expressions defensively: write `(a/b)*c` or `a/(b*c)`, never `a/b*c` or `a/b/c`; brace powers next to operators (`a^{2} + b^{2}`, `I^{2}*R`, not `a^2 + b^2`). Prefer `\frac{a}{b}` for displayed math. |
| P1.9 | Quantity declarations are `name = value ; prefix ; unit` (or `value ; unit`). The value may be a literal, `rand(...)`, or `pick(...)`: `d = 5 ; ; "m"`, `R = pick(2, 4) ; ; "Ω"`. **Quote literal units and prefixes**: `d = 5 ; ; "m"`, not `d = 5 ; ; m`. Empty prefix is `; ;`; empty unit becomes abstract `u`. A prefix changes the canonical magnitude. |
| P1.10 | Unit text follows one-division-per-level grammar: `J/(kg*K)`, `m/s^2`, `kg*m/s` are valid; `J/kg/K`, `kg/m*s`, `m/s/kg` are not. Mixing SI and abstract `u` namespaces is fatal. |
| P1.11 | Coupled values must be linked: `link(a, b)` keeps drawables on one index. Members must be drawable, equal-count, and `rand` members must share identical normalized endpoints `(low, high, step, max_index)`; authored direction may differ and is preserved for pairing. Flip with `-name` only on non-first members. Use **one group per variable**. |
| P1.12 | There is no conditional. If a value must stay in a safe subset, hand-verify every `pick()` option, or freeze the value and vary the wording with stem variants, or write a static question. |
| P1.13 | Builders retry failed draws up to 50 times. Retries cover arithmetic failures, not structural invalidity. Never rely on retries to rescue a bad range. |
| P1.14 | **Never repeat an inherited unit.** A quantity declaration with an explicit `; prefix ; unit` must have a **scalar** magnitude (`V = pick(6, 12) ; ; "V"`). If the value expression uses earlier quantity definitions (`I = V / R`, `F = m * a`), its unit is inherited from those operands; adding `; ; "A"` or `; ; "N"` is fatal: `I = V / R ; ; "A"` is invalid. Write the expression without a unit suffix. The derived display unit may simplify (`V/Ω` → `A`). |

### P2 — Placeholders

| ID | Rule |
|---|---|
| P2.1 | `<<rv:val:name>>` / `<<rv:values:name>>` → drawn value: numeric via `fmt()`, string verbatim, or a formatted quantity when bound. `<<rv:values:name>>` is an alias of `<<rv:val:name>>`. |
| P2.2 | `<<rv:value:name>>` → preferred spelling in a bound quantity answer; renders identically to `<<rv:val:name>>` / `<<rv:values:name>>`. |
| P2.3 | `<<rv:expression:name>>` → expression source (with declared unit for a quantity); `<<rv:expression:name:a:b>>` substitutes only the listed numeric, earlier-declared arguments. |
| P2.4 | For a string pick, `<<rv:val:name>>` prints the word and `<<rv:expression:name>>` its LaTeX source; use `<<rv:expression:name>>` inside `$…$` for upright words. |
| P2.5 | **No double units.** Never append a literal unit after a bound quantity placeholder (`<<rv:value:p>> Pa` is wrong); `<<rv:val:SA>> cm²` is fine for a non-quantity `SA`. |
| P2.6 | A quantity placeholder inside `$…$` renders its unit as upright `\text{…}`; do not hand-write `\text{}` around it. |
| P2.7 | Names are exact and case-sensitive; `<<rv:expression:name:…>>` arguments must be numeric, declared earlier, and not the expression itself. |

### P3 — Answers and grading path

| ID | Rule |
|---|---|
| P3.1 | Choose the path first: **quantity/multi-value** if an answer binds a value placeholder to a quantity definition or an `rv-answer` fence resolves quantity slots; otherwise **numeric/text**. See rulebook §5 quick decision and §14. |
| P3.2 | Quantity grading is what accepts equivalent units and significant-figure variants. If the question asks for a unit, declare the answer as a quantity (`answer = 5 ; ; "cm"`) rather than writing `<<rv:val:answer>> cm`. |
| P3.3 | The `rv-answer` fence is **optional**. Without it, every quantity binding gets the default bounded policy: `unit-mode=expanded`, `display=atomic`, `prefix-policy=any`, `allowed-prefixes=auto`, `min-sigfigs=3`, `max-sigfigs=15`, `notation=auto`, `unit-optional=false`. Add a fence only to narrow or widen deliberately. |
| P3.4 | Numeric answer blocks: exactly **one** graded `<<rv:val:…>>` per block (only the first is graded). Every surviving block must use the same distinct name set. Put the unit-bearing template first for MCQ; list extra accepted spellings as separate blocks with the **same** placeholder name. |
| P3.5 | Never express two independent values as two same-count blocks with different names — that is fatal. Use a multi-binding `rv-answer` fence. |
| P3.6 | Text answers: keep them plain, list every accepted spelling as its own block, and remember grading is normalized whitespace/case equality only — no structural math equivalence and no Markdown stripping. |
| P3.7 | `rv-answer` grammar: globals `typed-mode` and `sep` only before the first header; one `name:` header per binding; no duplicate globals, headers, or keys; no unknown keys. Allowed binding keys: `unit-label`, `prefix-policy`, `allowed-prefixes`, `unit-mode`, `accept-units`, `display`, `min-sigfigs`, `max-sigfigs`, `notation`, `unit-optional`, `rv-currency`, `rv-comma`. |
| P3.8 | `min-sigfigs` / `max-sigfigs` are integers 1–15 with `max >= min`. Display uses `min`; `max` caps typed input. Quantity grading and distractor dedup use a magnitude absolute tolerance: normalize the answer to its prefix/scientific representation at `min-sigfigs`, then allow one last-displayed-digit step (e.g. `10.234 µA` → `0.001 µA`). `unit-mode = list` requires `accept-units`; `prefix-policy = exact` only with `atomic` or an atomic `list`; `unit-optional = true` only when a bare number truly counts. |
| P3.9 | Currency is a quantity: `cost = 1000 ; ; unit("USD")` or `rv-currency: USD` on a binding. Supported codes: `USD EUR GBP JPY PHP AUD CAD CHF CNY INR KRW SGD`. `rv-comma: true` groups display only; `1,000` and `1000` always grade equal. |
| P3.10 | Multi-value: one binding per value, and **every** answer block is one complete variant over the same binding set. Use `typed-mode = either`, a non-empty `sep`, literal anchors between values, and never split one multi-value answer across variants. |

### P4 — Distractors

| ID | Rule |
|---|---|
| P4.1 | Distractors are MCQ-only; typed sessions ignore them, but bad placeholders still skip the note. Provide at least `choiceCount − 1` distinct, plausible wrong choices (three at the default of 4). |
| P4.2 | Text distractors are short, distinct, and never equal to the answer. Fewer than two total choices makes the card render typed. |
| P4.3 | Numeric blocks supply a **value**: first `<<rv:val:…>>`, else a numeric `<<rv:expression:…>>`, else the first literal number. Avoid incidental digits in words (`cm2` extracts nothing) and use `<<rv:val:…>>` for negatives or sub-one fractions. |
| P4.4 | `rv-distract` lives **inside** `## DISTRACTORS`, at most one fence, with lines `target, target <- anchor`. Anchor must be number, string, or quantity; targets must be defined, used by a distractor block, and cannot be their own anchor. A unit/prefix anchor is fatal. |
| P4.5 | Choose anchor ranges so no distractor can equal the answer on any draw. A number target under a quantity anchor renders in the anchor's unit and prefix, so it parses as a quantity choice. |
| P4.6 | Every conditioned target must appear in a `## DISTRACTORS` block; unused targets only warn and do nothing. |

### P5 — Invariant safety (the semi-procedural gate)

| ID | Rule |
|---|---|
| P5.1 | Before writing any `rv-def`, state the **invariant** in one sentence: what must remain true for every draw (solvable, integer result, factorable, same dimension, correct unit, unique answer). |
| P5.2 | **Always safe:** recomputed answers, linked draws, capped `rand`, coefficients shown in the stem, hand-verified `exprPick` options. |
| P5.3 | **Never randomize:** a coefficient controlling factorability, a value tied to a fixed structure, an exponent tuned for term combination, a shift that must stay symmetric, a ratio fixing a conic type, a parity-dependent count, or anything that can make the problem unsolvable. |
| P5.4 | A `pick()` set is safe only if **every option** preserves the invariant. Verify the full cross-product, not just matching indices. Use `link()` for genuinely coupled values. |
| P5.5 | If the invariant cannot be guaranteed by construction, downgrade that note to static (S5). Do not rely on warnings or retries to catch it. |

### P6 — Explanation

| ID | Rule |
|---|---|
| P6.1 | Use `## EXPLANATIONS` for a short derivation: formula → substitution with drawn placeholders → result. Placeholders resolve here too, so they must all exist. |
| P6.2 | Keep unit handling consistent with the answer path; never append a second unit after a quantity placeholder. |
| P6.3 | `---` inside explanations is a horizontal rule, not a block separator. Avoid it unless you want one. |

## B4. Templates

### B4.1 Static text question

````markdown
---
rv-category: fundamentals/logarithms
---
## QUESTIONS
What is the integer part of a logarithm called?

## ANSWERS
characteristic

## DISTRACTORS
mantissa
---
base
---
exponent

## EXPLANATIONS
For $\log_b x$, the integer part is the **characteristic** and the fractional part is the **mantissa**.
````

### B4.2 Static numeric question with accepted spellings

````markdown
---
rv-category: physics/energy
---
## QUESTIONS
A 2 kg mass moves at 10 m/s. Find its kinetic energy in joules.

## ANSWERS
100 J
---
100 joules

## DISTRACTORS
20 J
---
50 J
---
200 J

## EXPLANATIONS
$KE = \tfrac{1}{2}mv^2 = \tfrac{1}{2}(2)(10)^2 = 100\ \text{J}$.
````

### B4.3 Semi-procedural numeric question

````markdown
---
rv-category: physics/energy
---
## DEFINITIONS

```rv-def
m = pick(2, 4, 5)
v = rand(3, 9, 1)
KE = \frac{1}{2} m v^2
d1 = rand(1, 8, 1)
d2 = rand(210, 260, 10)
d3 = rand(300, 400, 25)
```

## QUESTIONS
A mass of $<<rv:val:m>>$ kg moves at $<<rv:val:v>>$ m/s.
Find its kinetic energy in joules.

## ANSWERS
$<<rv:val:KE>>\ \text{J}$
---
<<rv:val:KE>> joules

## DISTRACTORS
<<rv:val:d1>>
---
<<rv:val:d2>>
---
<<rv:val:d3>>

## EXPLANATIONS
$$KE = \frac{1}{2}mv^2 = \frac{1}{2}(<<rv:val:m>>)(<<rv:val:v>>)^2 = <<rv:val:KE>>\ \text{J}$$
````

### B4.4 Semi-procedural quantity question (explicit policy)

````markdown
---
rv-category: physics/pressure
---
## DEFINITIONS

```rv-def
F = pick(1500, 3000)
A = pick(2, 4)
p = F / A ; ; "Pa"
d1 = rand(200, 350, 50)
d2 = rand(500, 700, 100)
d3 = rand(2000, 4000, 500)
```

## QUESTIONS
A force of $<<rv:val:F>>$ N acts on an area of $<<rv:val:A>>$ m².
Find the pressure.

## ANSWERS

```rv-answer
p:
min-sigfigs = 3
max-sigfigs = 3
unit-optional = false
```

<<rv:value:p>>

## DISTRACTORS
<<rv:val:d1>>
---
<<rv:val:d2>>
---
<<rv:val:d3>>
```rv-distract
d1 <- p
d2 <- p
d3 <- p
```

## EXPLANATIONS
Pressure is force per area: $p = <<rv:val:F>> / <<rv:val:A>> = <<rv:value:p>>$.
````

Here `F` and `A` are plain numeric draws, so the unit is declared once on `p`. If `F` and `A` were quantity definitions, `p = F / A` would inherit the unit and `p = F / A ; ; "Pa"` would be fatal (P1.14).

### B4.5 Semi-procedural multi-value question

````markdown
---
rv-category: circuits/ohm
---
## DEFINITIONS

```rv-def
V = pick(6, 12) ; ; "V"
R = pick(2, 4) ; ; "Ω"
I = V / R
```

## QUESTIONS
A resistor of $<<rv:val:R>>$ has $<<rv:val:V>>$ across it.
Find the voltage and the current.

## ANSWERS

```rv-answer
typed-mode = either
sep = ";"

V:
min-sigfigs = 3
max-sigfigs = 3
unit-optional = false

I:
min-sigfigs = 3
max-sigfigs = 3
unit-optional = false
```

V = <<rv:value:V>>, I = <<rv:value:I>>
---
The voltage is <<rv:value:V>> and the current is <<rv:value:I>>.

## EXPLANATIONS
$I = V/R = <<rv:value:V>> / <<rv:value:R>> = <<rv:value:I>>$.
````

`V` and `R` are quantity definitions, so `I = V / R` already carries the unit `A`. Do **not** write `I = V / R ; ; "A"` (P1.14). The multi-binding answer fence gives one header per value; every `## ANSWERS` block is a complete variant over both bindings.

### B4.6 Quantity distractors conditioned to the answer

````markdown
---
rv-category: mechanics/force
---
## DEFINITIONS

```rv-def
m = rand(2, 6, 1) ; ; "kg"
a = rand(3, 7, 1) ; ; "m/s^2"
F = m * a
p = rand(45, 70, 5)
q = rand(1, 5, 1)
r = rand(75, 100, 5)
```

## QUESTIONS
A block of mass <<rv:value:m>> accelerates at <<rv:value:a>>.
What net force acts on it?

## ANSWERS

```rv-answer
F:
unit-mode = expanded
display = atomic
min-sigfigs = 3
max-sigfigs = 3
unit-optional = false
```

<<rv:value:F>>

## DISTRACTORS
<<rv:val:p>>
---
<<rv:val:q>>
---
<<rv:val:r>>
```rv-distract
p <- F
q <- F
r <- F
```
````

The target ranges lie outside the answer range (`m·a` = 6–42), so no choice can equal the correct answer (P4.5, P5.1).

### B4.7 Working and non-working examples

These are contrast templates. A **non-working** template is rejected; do not repair it silently. Regenerate using the working form and cite the rule ID.

#### B4.7.1 Multi-value quantity note — WORKING

````markdown
---
rv-category: circuits/ohm
---
## DEFINITIONS

```rv-def
V = pick(6, 12) ; ; "V"
R = pick(2, 4) ; ; "Ω"
I = V / R
```

## QUESTIONS
A resistor of $<<rv:val:R>>$ has $<<rv:val:V>>$ across it.
Find the voltage and the current.

## ANSWERS

```rv-answer
typed-mode = either
sep = ";"

V:
min-sigfigs = 3
max-sigfigs = 3
unit-optional = false

I:
min-sigfigs = 3
max-sigfigs = 3
unit-optional = false
```

V = <<rv:value:V>>, I = <<rv:value:I>>
---
The voltage is <<rv:value:V>> and the current is <<rv:value:I>>.

## EXPLANATIONS
$I = V/R = <<rv:value:V>> / <<rv:value:R>> = <<rv:value:I>>$.
````

**Why it works:** `V` and `R` are quantity declarations with quoted units. `I = V / R` is quantity arithmetic, so it inherits the unit (`V/Ω` displays as `A`). The answer fence has one header per binding, and both answer blocks are complete variants over `V` and `I` (P1.9, P1.14, P3.10).

#### B4.7.2 Multi-value quantity note — NON-WORKING

````markdown
---
rv-category: circuits/ohm
---
## DEFINITIONS

```rv-def
V = pick(6, 12) ; ; "V"
R = pick(2, 4) ; ; "Ω"
I = V / R ; ; "A"
```

## QUESTIONS
A resistor of $<<rv:val:R>>$ has $<<rv:val:V>>$ across it.
Find the voltage and the current.

## ANSWERS

```rv-answer
typed-mode = either
sep = ";"

V:
min-sigfigs = 3
max-sigfigs = 3
unit-optional = false

I:
min-sigfigs = 3
max-sigfigs = 3
unit-optional = false
```

V = <<rv:value:V>>, I = <<rv:value:I>>
---
The voltage is <<rv:value:V>> and the current is <<rv:value:I>>.

## EXPLANATIONS
$I = V/R = <<rv:value:V>> / <<rv:value:R>> = <<rv:value:I>>$.
````

**Why it fails:** `V` and `R` already carry units, so `V / R` already produces a quantity. Adding `; ; "A"` repeats the inherited unit and skips the note as a **Definitions Error** (P1.14). Remove the explicit unit: `I = V / R`.

#### B4.7.3 Compact restriction pairs

| Area | Working | Non-working | Rule |
|---|---|---|---|
| Quantity magnitude pick | `R = pick(2, 4) ; ; "Ω"` | `R = pick(2, "4") ; ; "Ω"` | Mixed string/number options are fatal (P1.6). |
| Literal unit quoting | `d = 5 ; ; "m"` | `d = 5 ; ; m` | An unquoted `m` is looked up as a unit variable and fails (P1.9). |
| Quantity arithmetic | `I = V / R` | `I = V / R ; ; "A"` | The unit is inherited from `V` and `R`; do not repeat it (P1.14). |
| Force arithmetic | `F = m * a` | `F = m * a ; ; "N"` | Same inherited-unit rule (P1.14). |
| Quantity placeholder | `<<rv:value:p>>` | `<<rv:value:p>> Pa` | No double units (P2.5). |
| Multi-value answer shape | One fence with `V:` and `I:` headers, one block containing both values | Separate `---` variants `V = …` and `I = …` | Independent values need one multi-binding fence, not same-count variants (P3.5, P3.10). |
| Multi-value separator | `sep = ";"` | `sep = ""` | `sep` must not be empty (P3.7). |
| Distractor anchor | `p <- F` where `F` is a quantity | `p <- u` where `u` is a unit definition | A unit/prefix anchor is fatal (P4.4). |
| Numeric answer blocks | Every block reuses the same graded name, e.g. `<<rv:val:KE>>` | Block 1 uses `<<rv:val:KE>>`, block 2 uses `<<rv:val:PE>>` | Same-count blocks with different name sets are fatal (P3.4, P3.5). |
| Ambiguous arithmetic | `(a/b)*c`, `a^{2} + b^{2}` | `a/b*c`, `a^2 + b^2` | Group divisions and brace powers near operators (P1.8). |

**Harness rule:** if a draft matches a non-working cell, stop before writing or handoff, cite the rule ID, and regenerate with the working form. Do not rely on builder retries or the plugin's Skipped Note panel to catch it.

## B5. Self-validation before handoff (V#)

Run this checklist mentally for **every** note (Step 3.8). A harness can enforce the `must` rows.

| ID | Check |
|---|---|
| V1 | One question per note; path under review root, outside sessions; `.md`, LF, no BOM. |
| V2 | `---` frontmatter at byte 0 if used; `rv-category` matches folder or is intentionally omitted. |
| V3 | Exact H2 headings only; `QUESTIONS` and `ANSWERS` present and non-empty; no suffix on headings; no stray `###` masquerading as sections. |
| V4 | Blocks separated by bare `---`; no accidental `---` inside explanations or `rv-def`. |
| V5 | Fences only in their allowed sections; one `rv-answer`, one `rv-distract`, any number of `rv-def`. |
| V6 | Every placeholder resolves; names exact; expression arguments numeric and earlier; no placeholder inside `rv-def` except `<<rv:val:…>>` / `<<rv:values:…>>` / `<<rv:value:…>>`. |
| V7 | Numeric: one graded `<<rv:val:…>>` per block; same name set across surviving blocks; unit template first; accepted spellings reuse the same name. |
| V8 | Quantity: answer bound to a quantity definition; no literal unit after the placeholder; quantity arithmetic carries its own unit and has **no** repeated `; ; "unit"` suffix; fence keys valid; sig-fig band sane; `unit-optional` intentional; currency code supported. |
| V9 | Multi-value: one binding per value; all variants complete with the same names; `sep` non-empty; no adjacent placeholders; no independent values split into separate `---` variants. |
| V10 | Distractors: enough distinct wrong choices; no incidental digits; no value equal to the answer on any draw; every `rv-distract` target defined and used; no unit/prefix anchor. |
| V11 | Semi-procedural: invariant stated, every `pick()` option verified, coupled values linked, no `e` variable, no ambiguous `/` or unbraced power expressions, no random structural changes, no explicit unit repeated on quantity arithmetic (P1.14). |
| V12 | Explanation correct for all draws and free of double units. |
| V13 | Author-side check recommended after import: **Rescan notes**, review the Warning Note and Skipped Note panels with **Force show all warnings**, then run several real sessions with different seeds in both typed and MCQ modes. |

### Quick failure reference

A fatal error skips the whole note: missing `QUESTIONS` text, missing `ANSWERS`, fence-only answers, two answer/distractor fences, malformed `rv-def` line, ambiguous numeric expression, mixed `pick()` types, string options in a quantity magnitude, unquoted literal units, an explicit unit repeated on quantity arithmetic (`I = V / R ; ; "A"`), bad `link()` counts or parameters, undefined placeholder, mismatched same-count answer name sets, unknown `rv-answer` key, `unit-mode = list` without `accept-units`, inverted sig-fig band, or a non-finite answer after draws. A build failure may append its last cause after `the answer is not a finite …`; use that detail to find the bad definition.

A warning does not skip the note but should be eliminated where possible: duplicate definition, dropped answer/distractor block, unused binding, unused conditioned target, broad `unit-mode = dimension/family`, shortfall of requested distractors, or a non-quantity `rv-answer` header.

## B6. Handoff contract

Return:

1. Every generated note as a separate file, written to the agreed output folder (arranged per Step 4 if confirmed).
2. A manifest table with columns: `file`, `mode` (static / semi-procedural), `category`, `answer path` (text / numeric / quantity / multi-value), `bindings` (for semi-procedural), and `validation` (checks passed).
3. One short paragraph naming the invariant (S5/P5.1) for each semi-procedural note, or the reason a note stayed static.
4. Any assumptions or defaults you used (G2), including the resolved review root and the arrangement confirmation state.

Do not claim a note is valid unless B5 passed (and B8 passed when the validator is available).

## B7. Compact enforcement index

| Code | One-line statement |
|---|---|
| Steps 1–4 | Resolve root → plan/generate → author each note 3.1–3.7 → arrange after explicit confirmation. |
| G1 | Ask semi-procedural vs static first; wait for an explicit answer. |
| G2 | Collect topic, count, answer style, units, precision, choice count; root from Step 1; arrangement proposed in Step 4. |
| G3 | Semi-procedural draws recompute the answer; static has no definitions or placeholders. |
| G4–G15 | One question per file, valid path/frontmatter/headings/blocks/fences, resolvable placeholders, no invented syntax. |
| S1–S6 | Consistent, unique, non-duplicate set; stable filenames; downgrade unsafe questions to static; notes only. |
| B4.1–B4.7 | Use a working template; B4.7 contrast pairs show rejected patterns and their rule IDs. |
| P1.1–P1.14 | Definitions are typed, ordered, invariant-preserving draws with quoted units, linked coupling, safe expressions, and no repeated unit on quantity arithmetic. |
| P2.1–P2.7 | Correct placeholder family, no double units, exact case-sensitive names. |
| P3.1–P3.10 | Correct grading path; one graded value placeholder per block; optional fence used deliberately; valid keys; complete multi-value variants. |
| P4.1–P4.6 | Enough plausible wrong choices; value extraction rules; correct `rv-distract` placement and targets. |
| P5.1–P5.5 | State and prove the invariant; no structural randomization; verify the full cross-product. |
| P6.1–P6.3 | Explanation derives the answer for every draw. |
| V1–V13 | Validate structure, placeholders, grading, distractors, invariants, and author-side session checks before handoff. |
| B8 | Run the headless validator; reject `skipped` and `unstable`, including single-draw failures hidden by builder retries. |

## B8. Headless validator feedback

The authoring tools provide a trimmed, headless copy of the plugin pipeline for
fast feedback. It contains the parser, definitions resolver, quantity/math
evaluator, answer-spec parser, distractor builder, and session builder — **not**
the Obsidian API, settings, or UI.

```bash
python tools/validate_questions.py review/
python tools/validate_questions.py --json --seeds 8 --draws 50 review/
python tools/validate_questions.py --strict-warnings review/my-note.md
python tools/validate_questions.py --stdin --path review/draft.md < draft.md
```

Options:

| Option | Meaning |
|---|---|
| `--root <dir>` | Review root used for category parsing (default `review`). |
| `--seeds <n>` | Deterministic session seeds to build (default `8`). |
| `--draws <n>` | Individual draws checked per seed, bypassing builder retries (default `50`; `0` disables). |
| `--choice-count <n>` | MCQ choice count (default `4`). |
| `--samples <n>` | Successful seed samples included in the report (default `1`). |
| `--stdin` / `--path` | Validate a draft without writing it first. |
| `--json` | Machine-readable report for a harness. |
| `--strict-warnings` | Exit non-zero when warnings are present. |

Statuses:

- **`ok`** — parsing, builds, and every checked draw succeed.
- **`unstable`** — some seeds fail, or some individual draws fail even when the
  builder's retries found a valid draw. Reject and fix the range/definition.
- **`skipped`** — parsing fails or every tested seed fails to build.
- **`excluded`** — the note intentionally uses `rv-exclude`.

Exit codes: `0` valid, `1` skipped/unstable (or warnings with
`--strict-warnings`), `2` usage/tool error.

Each note report includes `mode`, `answerPath`, `definitions`, `answerSpec`,
aggregated `warnings`, per-seed `built`/`ok`/`draws`, and `samples` with the
rendered question, correct answer, choices, and resolved values. `errorType`
uses the same categories as the Skipped Note panel: **Definitions Error**,
**Answers Error**, **Distractors Error**, **Answer Build Error**,
**Note Structure Error**, **Unstable Draw**, or **General Error**.

Feedback loop:

1. Generate one draft note.
2. Run the validator with at least 8 seeds and 50 draws per seed.
3. If `skipped` or `unstable`, read `errorType` + `error`, repair the
   definitions/answer shape, and revalidate.
4. If warnings remain, fix them or record why they are intentional.
5. Add the note to the batch only after `status: ok`.

The validator does not replace B5 or the author-side Obsidian check V13; it
replaces guesswork about whether a semi-procedural note is stable across draws.

If parser/session rules change, rebuild the bundle from the dev workspace:

```bash
cd dev-active-review && npm run build:validator
```
