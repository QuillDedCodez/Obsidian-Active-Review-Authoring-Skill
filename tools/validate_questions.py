#!/usr/bin/env python3
"""Validate Active Review question notes with the headless parser/build bundle.

The heavy lifting is a trimmed Node bundle generated from the plugin's own
parser and session builder (`active-review-validate.cjs`). This Python layer is
the harness-facing tool: it forwards files/stdin, returns the JSON report, and
keeps the validator in sync with the plugin instead of re-implementing parser
rules in Python.

Examples:
    python tools/validate_questions.py review/
    python tools/validate_questions.py --json review/physics/
    python tools/validate_questions.py --strict-warnings review/my-note.md
    python tools/validate_questions.py --stdin --path review/draft.md < draft.md

Python API:
    from validate_questions import validate
    report = validate(["review/"], seeds=8)
    report = validate(stdin_note=note_text, virtual_path="review/draft.md")
"""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from typing import Any, Sequence

TOOL_DIR = Path(__file__).resolve().parent
BUNDLE = TOOL_DIR / "active-review-validate.cjs"


def find_node(explicit: str | None = None) -> str:
    """Locate a Node 18+ executable without assuming an interactive shell."""
    candidates: list[str] = []
    if explicit:
        candidates.append(explicit)
    env_node = os.environ.get("ACTIVE_REVIEW_NODE")
    if env_node:
        candidates.append(env_node)
    found = shutil.which("node")
    if found:
        candidates.append(found)
    candidates.extend(
        [
            str(Path.home() / ".local" / "bin" / "node"),
            str(Path.home() / ".local" / "opt" / "node-v24.22.3-linux-x64" / "bin" / "node"),
        ]
    )
    for candidate in candidates:
        path = Path(candidate).expanduser()
        if path.is_file() and os.access(path, os.X_OK):
            return str(path)
    raise RuntimeError(
        "Node.js was not found. Install Node 18+ or set ACTIVE_REVIEW_NODE=/path/to/node."
    )


def _command(
    *,
    root: str,
    seeds: int,
    draws: int,
    choice_count: int,
    samples: int,
    strict_warnings: bool,
    stdin: bool,
    virtual_path: str,
    json_output: bool,
    paths: Sequence[str],
    node: str | None,
) -> list[str]:
    if not BUNDLE.is_file():
        raise RuntimeError(
            f"validator bundle is missing: {BUNDLE}\n"
            "Rebuild it from dev-active-review with: npm run build:validator"
        )
    command = [
        find_node(node),
        str(BUNDLE),
        "--root",
        root,
        "--seeds",
        str(seeds),
        "--draws",
        str(draws),
        "--choice-count",
        str(choice_count),
        "--samples",
        str(samples),
    ]
    if json_output:
        command.append("--json")
    if strict_warnings:
        command.append("--strict-warnings")
    if stdin:
        command.extend(["--stdin", "--path", virtual_path])
    else:
        command.extend(paths)
    return command


def validate(
    paths: Sequence[str] | None = None,
    *,
    stdin_note: str | None = None,
    virtual_path: str = "review/draft.md",
    root: str = "review",
    seeds: int = 8,
    draws: int = 50,
    choice_count: int = 4,
    samples: int = 1,
    strict_warnings: bool = False,
    node: str | None = None,
) -> dict[str, Any]:
    """Return the validator JSON report.

    A skipped/unstable note is reported in the dict and does not raise. Usage
    errors (missing bundle, bad paths, no Node) raise RuntimeError.
    """
    use_stdin = stdin_note is not None
    command = _command(
        root=root,
        seeds=seeds,
        draws=draws,
        choice_count=choice_count,
        samples=samples,
        strict_warnings=strict_warnings,
        stdin=use_stdin,
        virtual_path=virtual_path,
        json_output=True,
        paths=list(paths or []),
        node=node,
    )
    completed = subprocess.run(
        command,
        input=stdin_note if use_stdin else None,
        text=True,
        capture_output=True,
        check=False,
    )
    if completed.returncode not in (0, 1):
        detail = completed.stderr.strip() or completed.stdout.strip() or "validator failed"
        raise RuntimeError(detail)
    try:
        return json.loads(completed.stdout)
    except json.JSONDecodeError as error:
        detail = completed.stderr.strip() or completed.stdout.strip()
        raise RuntimeError(f"validator returned invalid JSON: {error}\n{detail}") from error


def main(argv: Sequence[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Validate Active Review question notes with the headless parser/build bundle.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=(
            "Examples:\n"
            "  python tools/validate_questions.py review/\n"
            "  python tools/validate_questions.py --json review/\n"
            "  python tools/validate_questions.py --stdin --path review/draft.md < draft.md"
        ),
    )
    parser.add_argument("paths", nargs="*", help="note files or directories")
    parser.add_argument("--root", default="review", help="review root (default: review)")
    parser.add_argument("--seeds", type=int, default=8, help="deterministic seeds (default: 8)")
    parser.add_argument(
        "--draws",
        type=int,
        default=50,
        help="draws checked per seed (default: 50; 0 disables)",
    )
    parser.add_argument(
        "--choice-count", type=int, default=4, help="MCQ choice count (default: 4)"
    )
    parser.add_argument(
        "--samples", type=int, default=1, help="successful seed samples (default: 1)"
    )
    parser.add_argument("--stdin", action="store_true", help="read one note from stdin")
    parser.add_argument(
        "--path", default="review/draft.md", help="virtual path for --stdin"
    )
    parser.add_argument("--json", action="store_true", help="machine-readable JSON output")
    parser.add_argument(
        "--strict-warnings",
        action="store_true",
        help="exit non-zero when warnings are present",
    )
    parser.add_argument("--node", default=None, help="path to the Node executable")
    args = parser.parse_args(argv)

    if args.stdin and args.paths:
        parser.error("--stdin cannot be combined with file or directory paths")
    if not args.stdin and not args.paths:
        parser.error("provide at least one file, directory, or --stdin")

    try:
        command = _command(
            root=args.root,
            seeds=args.seeds,
            draws=args.draws,
            choice_count=args.choice_count,
            samples=args.samples,
            strict_warnings=args.strict_warnings,
            stdin=args.stdin,
            virtual_path=args.path,
            json_output=args.json,
            paths=args.paths,
            node=args.node,
        )
    except RuntimeError as error:
        print(f"error: {error}", file=sys.stderr)
        return 2

    stdin_text = sys.stdin.read() if args.stdin else None
    try:
        completed = subprocess.run(
            command,
            input=stdin_text,
            text=True,
            check=False,
        )
    except OSError as error:
        print(f"error: could not run validator: {error}", file=sys.stderr)
        return 2
    return completed.returncode


if __name__ == "__main__":
    raise SystemExit(main())
