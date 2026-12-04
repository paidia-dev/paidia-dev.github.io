# The `pages-paths' check: the site as GitHub Pages serves it has a 404.html
# at its root, a .nojekyll file (so that _astro/ is served) and no _headers
# file, which Pages ignores and which would only mislead.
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
if problems:
    sys.exit("\n".join(problems))
print("404.html and .nojekyll are at the root, and there is no _headers")
