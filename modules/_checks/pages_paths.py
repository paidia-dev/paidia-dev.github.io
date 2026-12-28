# The `pages-paths' check: the site as GitHub Pages serves it has a 404.html
# at its root, a .nojekyll file (so that _astro/ is served) and no _headers
# file, which Pages ignores and which would only mislead; and it is smaller
# than the 1 GB that Pages publishes.
# Usage: python3 pages_paths.py SITE
import pathlib
import sys

site = pathlib.Path(sys.argv[1])
problems = []
if not (site / "404.html").is_file():
    problems.append("no 404.html at the root, which Pages serves for a missing path")
if not (site / ".nojekyll").is_file():
    problems.append("no .nojekyll at the root, so Pages would not serve _astro/")
if (site / "_headers").exists():
    problems.append("a _headers file: GitHub Pages ignores it")
LIMIT = 1_000_000_000
size = sum(path.stat().st_size for path in site.rglob("*") if path.is_file())
if size > LIMIT:
    problems.append(
        f"the site has {size / 1e6:.0f} MB, and GitHub Pages publishes at most 1 GB: "
        "record another language (modules/playgrounds.nix)"
    )
if problems:
    sys.exit("\n".join(problems))
print(
    f"404.html and .nojekyll are at the root, there is no _headers, and {size / 1e6:.0f} MB fit"
)
