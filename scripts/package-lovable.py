"""Package the relative static preview for an existing Vite site, with optional QA."""
import argparse
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--test", action="store_true", help="Exercise the extracted ZIP in a temporary parent site")
parser.add_argument("--out", type=Path, default=ROOT / "release/Avela_Loom_Lovable_v04.zip")
args = parser.parse_args()
out = args.out.resolve()
npm = "npm.cmd" if os.name == "nt" else "npm"
subprocess.run([npm, "run", "build"], cwd=ROOT, check=True,
               env=dict(os.environ, VITE_CHECKOUT="mock"))

dist = ROOT / "dist"
root_files = {"edit/home.js", "edit/products.js", "edit/policies.js", "index.html", "mark.svg", "Cormorant-LICENSE.txt", "DM-Sans-LICENSE.txt"}
extensions = {"assets": {".js", ".css", ".woff2"}, "images": {".webp"}}
payload = {}
for file in sorted(dist.rglob("*")):
    entry = file.relative_to(dist)
    if file.is_symlink():
        raise SystemExit(f"Refusing symbolic link {entry}")
    if file.is_dir() or entry.as_posix() == "_headers":
        continue
    if entry.as_posix() not in root_files and not (
        len(entry.parts) == 2 and entry.suffix in extensions.get(entry.parts[0], set())
    ):
        raise SystemExit(f"Unexpected preview file {entry}")
    payload[entry.as_posix()] = file

if not root_files.issubset(payload) or 'content="noindex,nofollow"' not in (dist / "index.html").read_text():
    raise SystemExit("Incomplete static preview or missing noindex")

out.parent.mkdir(exist_ok=True, parents=True)
with TemporaryDirectory(dir=out.parent) as temp:
    candidate = Path(temp) / "shop.zip"
    with ZipFile(candidate, "w", compression=ZIP_DEFLATED, compresslevel=9) as archive:
        for path, file in payload.items():
            archive.write(file, "public/silver/" + path)
    with ZipFile(candidate) as archive:
        if archive.testzip() is not None:
            raise SystemExit("ZIP verification failed")
        if args.test:
            archive.extractall(Path(temp) / "host")
    if args.test:
        subprocess.run(["node", "tests/integration.mjs", Path(temp) / "host"], cwd=ROOT, check=True)
    candidate.replace(out)
print(f"{len(payload)} files under public/silver/ in {out}")
