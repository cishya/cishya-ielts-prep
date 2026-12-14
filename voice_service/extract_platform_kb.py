# Scans the Cishya repository for actual frontend routes and tier/feature definitions
# and merges them into `cishya_platform_kb.json` with source file citations.
import json
import os
import re
from datetime import datetime, timezone
from pathlib import Path

IGNORE_DIRS = {".git", "node_modules", ".next", "dist", "build", ".venv", "venv", "models", "__pycache__"}
ROUTE_PATTERNS = [
    re.compile(r"""path\s*:\s*['"](/[^'"]*)['"]"""),
    re.compile(r"""href\s*=\s*['"](/[^'"]*)['"]"""),
]


def scan_repository(repo_root: Path) -> dict:
    discovered_routes = []
    for root, dirs, files in os.walk(repo_root):
        dirs[:] = [d for d in dirs if d not in IGNORE_DIRS and not d.startswith(".")]
        for fname in files:
            if fname.startswith(".env") or "secret" in fname.lower():
                continue
            if not fname.endswith((".tsx", ".ts", ".jsx", ".js", ".json")):
                continue
            fpath = Path(root) / fname
            rel_path = str(fpath.relative_to(repo_root))
            try:
                text = fpath.read_text(encoding="utf-8", errors="ignore")
            except OSError:
                continue
            for pat in ROUTE_PATTERNS:
                for match in pat.finditer(text):
                    route = match.group(1)
                    if len(route) > 1 and not route.startswith("//"):
                        discovered_routes.append({"route": route, "source_path": rel_path})
    unique_routes = list({r["route"]: r for r in discovered_routes}.values())
    return {"live_repo_routes": sorted(unique_routes, key=lambda x: x["route"])}


if __name__ == "__main__":
    here = Path(__file__).resolve().parent
    kb_path = here / "cishya_platform_kb.json"
    kb = json.loads(kb_path.read_text(encoding="utf-8"))
    scan_data = scan_repository(here.parent)
    kb["live_repo_routes"] = scan_data["live_repo_routes"]
    kb["generated_at"] = datetime.now(timezone.utc).isoformat()
    kb_path.write_text(json.dumps(kb, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Updated {kb_path} with {len(kb['live_repo_routes'])} verified repository routes.")
