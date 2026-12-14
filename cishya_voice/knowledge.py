"""Bounded static source inventory. Candidates are NEVER live-feature proof."""
from __future__ import annotations
import argparse
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import re

ROOTS = ("src", "app", "pages", "components")
SKIP = {"node_modules", "dist", "build", "models", "uploads", "recordings", "logs", "__pycache__", "fixtures"}
EXTS = {".js", ".jsx", ".ts", ".tsx"}
ROUTES = [re.compile(r'''\bpath\s*[:=]\s*["'](/[^"'\s]*)["']'''),
          re.compile(r'''\bhref\s*[:=]\s*["'](/[^"'\s]*)["']''')]
SECRET = re.compile(r"secret|password|credential|private.?key|access.?token|api.?key", re.I)
FEATURES = {
    "speaking": r"\bspeaking\b", "recording": r"\bMediaRecorder\b|\bgetUserMedia\b",
    "feedback": r"\bfeedback\b", "tiers": r"\bplanConfig\b|\bentitlement\b",
    "localization": r"\bLanguageContext\b|\bi18n\b", "tasks": r"\bdaily.?tasks?\b",
    "companion": r"\bcompanion\b", "casual_voice": r"\bcasual\b|\bvoice.?session\b",
    "reading": r"\breading\b", "listening": r"\blistening\b", "writing": r"\bwriting\b"
}

def scan(repo: Path) -> dict:
    repo = repo.resolve()
    if not repo.is_dir():
        raise ValueError("Repository root must be a directory")
    candidates, files_seen = [], 0
    def record(path, number, topic, claim, digest):
        key = f"{path}:{number}:{topic}:{claim}"
        candidates.append({"id": "candidate-" + hashlib.sha256(key.encode()).hexdigest()[:16],
            "topic": topic, "claim": claim, "status": "code_reference_unverified",
            "source_path": path, "source_line": number, "source_sha256": digest})
    for name in ROOTS:
        root = repo / name
        if not root.is_dir() or root.is_symlink():
            continue
        for directory, dirs, files in os.walk(root, followlinks=False):
            dirs[:] = sorted(d for d in dirs if d not in SKIP and not d.startswith(".")
                             and not (Path(directory) / d).is_symlink())
            for filename in sorted(files):
                p = Path(directory) / filename
                if (p.suffix not in EXTS or p.is_symlink() or filename.startswith(".")
                        or SECRET.search(filename) or p.stat().st_size > 1_000_000):
                    continue
                if files_seen >= 5000:
                    raise ValueError("Source inventory cap reached; narrow ROOTS")
                try:
                    data = p.read_bytes()
                    text = data.decode("utf-8")
                except (OSError, UnicodeError):
                    continue
                files_seen += 1
                rel = p.relative_to(repo).as_posix()
                digest = hashlib.sha256(data).hexdigest()
                seen_topics = set()
                for line_no, line in enumerate(text.splitlines(), 1):
                    if SECRET.search(line):
                        continue
                    for pattern in ROUTES:
                        for m in pattern.finditer(line):
                            value = m.group(1)
                            if len(value) <= 200 and not value.startswith("//") and not any(c in value for c in "?$#{}"):
                                record(rel, line_no, "route", "Source references route " + value, digest)
                    for topic, pattern in FEATURES.items():
                        if topic not in seen_topics and re.search(pattern, line, re.I):
                            seen_topics.add(topic)
                            record(rel, line_no, topic, "Source contains a " + topic + " reference; behavior needs review", digest)
    return {"schema_version": 2, "generated_at": datetime.now(timezone.utc).isoformat(),
            "scope": "static_source_inventory_only", "files_seen": files_seen,
            "records": candidates, "public_feature_claims": []}

def approved_records(records: list[dict], *, source_hashes: dict[str, str] | None = None) -> list[dict]:
    """Allow only reviewed, hash-bound runtime facts. Unknown/stale means no claim."""
    result = []
    for r in records:
        if r.get("status") != "runtime_verified":
            continue
        required = {"id", "claim_en", "claim_uz", "source_path", "source_sha256", "verified_at", "test_evidence"}
        if not required <= r.keys() or not all(r[k] for k in required):
            continue
        if source_hashes is None or source_hashes.get(r["source_path"]) != r["source_sha256"]:
            continue
        result.append(r)
    return result

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    data = scan(args.repo)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    print(f"Wrote {len(data['records'])} UNVERIFIED candidates from {data['files_seen']} files")

if __name__ == "__main__":
    main()
