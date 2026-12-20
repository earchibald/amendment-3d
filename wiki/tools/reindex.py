#!/usr/bin/env python3
"""Writes each index.md of this wiki and checks the bundle against OKF 0.2 and the local rules.

Usage: python3 wiki/tools/reindex.py [--check]     (--check validates and writes nothing)
It prints warnings and errors, then OK or FAILED. The exit status is 1 when there is an error.
"""
import re, sys
from pathlib import Path

WIKI = Path(__file__).resolve().parent.parent
RESERVED = {"index.md", "log.md"}
# Directory, heading in the root index, one line for the root index.
SECTIONS = [
    ("topics", "Topics", "One page for each design subject, with the lessons from all sources."),
    ("lore", "Lore", "The canon of the world of Amendment 3D."),
    ("implementation", "Implementation", "How the game is built and what a change can do."),
    ("design", "Design", "The design guide: the style of each thing that a player sees, hears or reads, and the sketchbook."),
    ("experiments", "Experiments", "The owner's game projects: decisions, results, ideas."),
    ("references", "References", "External games, texts and research that the projects use."),
]
REQUIRED = ["type", "title", "description", "status", "generated"]
STATUS = {"draft", "stable", "deprecated"}
ORDER = {"high": 0, "medium": 1, "low": 2}
errors, warnings = [], []


def parse(md):
    text = md.read_text(encoding="utf-8")
    m = re.match(r"^---\n(.*?)\n---\n?", text, re.S)
    if not m:
        return None, text
    fm = {}
    for line in m.group(1).splitlines():
        k = re.match(r"^([A-Za-z_]+):\s*(.*)$", line)
        if k:
            v = k.group(2).strip()
            if len(v) >= 2 and v[0] == v[-1] and v[0] in "\"'":
                v = v[1:-1]
            fm[k.group(1)] = v
    return fm, text[m.end():]


def pages():
    out = []
    for p in sorted(WIKI.rglob("*.md")):
        rel = p.relative_to(WIKI)
        if p.name in RESERVED or any(part.startswith(".") for part in rel.parts):
            continue
        fm, body = parse(p)
        r = rel.as_posix()
        if fm is None:
            errors.append(f"{r}: no frontmatter block")
            continue
        for key in REQUIRED:
            if not fm.get(key):
                errors.append(f"{r}: missing `{key}`")
        if fm.get("status") and fm["status"] not in STATUS:
            errors.append(f"{r}: unknown status `{fm['status']}`")
        if len(rel.parts) == 2 and rel.parts[0] in ("experiments", "references", "topics", "lore", "implementation", "design") and not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9-]*\.md", p.name):
            warnings.append(f"{r}: the file name has characters other than letters, digits and hyphens")
        for target in re.findall(r"\]\((/[^)#\s]+)", body):
            if not (WIKI / target.lstrip("/")).exists():
                warnings.append(f"{r}: link to missing {target}")
        ids = set(re.findall(r"\{\s*id:\s*([\w-]+)", p.read_text(encoding="utf-8").split("\n---", 1)[0]))
        for note in set(re.findall(r"\[\^([\w-]+)\](?!:)", body)):
            if note not in ids and not re.search(rf"^\[\^{re.escape(note)}\]:", body, re.M):
                warnings.append(f"{r}: footnote [^{note}] has no source and no definition")
        out.append((rel, fm))
    log = WIKI / "log.md"
    if log.exists():
        for h in re.findall(r"^## (.*)$", log.read_text(encoding="utf-8"), re.M):
            if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", h.strip()):
                errors.append(f"log.md: date heading `{h}` is not YYYY-MM-DD")
    return out


def entry(fm, href):
    note = f" (relevance: {fm['relevance']})" if fm.get("relevance") else ""
    return f"* [{fm.get('title') or href}]({href}) - {fm.get('description', '').rstrip('.')}.{note}"


def key(item):
    rel, fm = item
    return (ORDER.get(fm.get("relevance", ""), 1), (fm.get("title") or rel.stem).lower())


def build(all_pages):
    root = ['---', 'okf_version: "0.2"', '---', '', '# Start here', '']
    root += [entry(fm, rel.as_posix()) for rel, fm in all_pages if len(rel.parts) == 1]
    for d, label, line in SECTIONS:
        items = sorted(((rel, fm) for rel, fm in all_pages if rel.parts[0] == d and len(rel.parts) == 2), key=key)
        (WIKI / d).mkdir(exist_ok=True)
        body = [f"# {label}", "", line, ""] + [entry(fm, rel.name) for rel, fm in items]
        (WIKI / d / "index.md").write_text("\n".join(body).rstrip() + "\n", encoding="utf-8")
        root += ['', f'# {label}', '', line, ''] + [entry(fm, rel.as_posix()) for rel, fm in items]
    root += ['', '# History', '', '* [log](log.md) - Changes to this wiki, newest first.']
    (WIKI / "index.md").write_text("\n".join(root) + "\n", encoding="utf-8")


if __name__ == "__main__":
    found = pages()
    if "--check" not in sys.argv and not errors:
        build(found)
    for w in warnings:
        print("warning:", w)
    for e in errors:
        print("error:", e)
    print(f"{len(found)} pages, {len(warnings)} warnings, {len(errors)} errors")
    print("FAILED" if errors else "OK")
    sys.exit(1 if errors else 0)
