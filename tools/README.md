# Authoring validator

Headless feedback for generated question notes. It runs the plugin's real
parser, definitions resolver, answer-spec parser, distractor builder, and
grading-path builder over deterministic seeds — without Obsidian, the DOM, or
the plugin UI.

The harness-facing entry point is Python:

```bash
python tools/validate_questions.py review/
python tools/validate_questions.py --json review/
python tools/validate_questions.py --strict-warnings review/my-note.md
python tools/validate_questions.py --stdin --path review/draft.md < draft.md
```

## Requirements

- Python 3.8+ for `validate_questions.py`.
- Node.js 18+ for the bundled validator. Set `ACTIVE_REVIEW_NODE=/path/to/node`
  or pass `--node` when Node is not on `PATH`.

## Why a Node bundle behind Python

Re-implementing the parser and quantity evaluator in Python would drift from the
plugin. Instead:

- `active-review-validate.cjs` is generated from `dev-active-review` source and
  contains only the parser/session paths. It has no `obsidian` import and no UI.
- `validate_questions.py` is the tool interface used by the question-bank
  generator. It locates Node, forwards files/stdin, and returns the JSON report.
- Rebuild the bundle whenever parser/session rules change:

  ```bash
  cd dev-active-review && npm run build:validator
  ```

  The normal OpenCode build (`npm run build`) also refreshes it when the
  authoring-skill folder is present.

## Options

| Option | Meaning |
|---|---|
| `--root <dir>` | Review root used for category parsing (default `review`). |
| `--seeds <n>` | Number of deterministic session seeds to build (default `8`). |
| `--draws <n>` | Individual draws checked per seed, bypassing builder retries (default `50`; `0` disables). |
| `--choice-count <n>` | MCQ choice count (default `4`). |
| `--samples <n>` | Successful seed samples included in the report (default `1`). |
| `--stdin` | Validate one note from stdin. |
| `--path <path>` | Virtual path for `--stdin` (default `review/draft.md`). |
| `--json` | Machine-readable output. |
| `--strict-warnings` | Exit non-zero when any warning is present. |

Exit codes: `0` valid, `1` skipped/unstable note (or warnings under
`--strict-warnings`), `2` usage/tool error.

## Feedback model

A note is **skipped** when parsing fails or every tested seed fails to build.
It is **unstable** when some seeds build and others fail, **or when any
individual draw fails even though the builder's 50 retries found a valid one**.
That draw check is the most important signal for semi-procedural authoring.
Warnings are reported per note.

JSON shape (short form):

```json
{
  "tool": "active-review-validator",
  "schemaVersion": 1,
  "reviewRoot": "review",
  "seeds": 8,
  "drawsPerSeed": 50,
  "choiceCount": 4,
  "summary": {
    "files": 1,
    "ok": 1,
    "unstable": 0,
    "skipped": 0,
    "excluded": 0,
    "withWarnings": 0
  },
  "notes": [
    {
      "path": "review/rv-note.md",
      "status": "ok",
      "mode": "semi-procedural",
      "answerPath": "multi-value",
      "definitions": [],
      "answerSpec": {},
      "warnings": [],
      "seeds": [
        {
          "seed": 1,
          "built": true,
          "ok": true,
          "draws": { "tested": 50, "failed": 0 }
        }
      ],
      "samples": [
        {
          "seed": 1,
          "question": "…",
          "correct": "…",
          "choices": [{ "text": "…", "correct": true }],
          "values": "V = 6 V, R = 2 Ω, I = 3 A"
        }
      ],
      "error": null
    }
  ]
}
```

Python API:

```python
from validate_questions import validate

report = validate(["review/physics/"], seeds=8)
report = validate(stdin_note=draft_text, virtual_path="review/draft.md")
if report["summary"]["skipped"] or report["summary"]["unstable"]:
    ...  # regenerate before writing the batch
```

Use the report as a repair loop, not as a substitute for the B5 checklist:

1. Generate one draft note.
2. Validate it across several seeds.
3. If skipped/unstable, read `errorType` + `error`, fix the definitions or
   answer shape, and revalidate.
4. Only add the note to the batch after it is `ok` (and warnings are resolved or
   intentionally accepted).
