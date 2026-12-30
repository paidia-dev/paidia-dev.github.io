# The `results' check: no result that a page keeps from the site's build holds
# an error. The build runs each program once, and a page shows what came out
# before anybody presses Run. A program that is too much for the machine that
# builds would else greet every reader with a message. The documents, which
# show errors on purpose, and the framework's /paidia/ are apart.
# Usage: python3 results.py SITE
import pathlib
import re
import sys

site = pathlib.Path(sys.argv[1])
ERROR = re.compile(r'<pre class="[^"]*\bpg-stderr\b[^"]*">(.*?)</pre>', re.S)
problems = []
pages = 0
for file in sorted(site.rglob("*.html")):
    page = file.relative_to(site)
    if page.parts[0] in ("docs", "paidia"):
        continue
    pages += 1
    for said in ERROR.findall(file.read_text()):
        problems.append(f"{page}: {said.strip()[:200]}")
if not pages:
    problems.append("no page to look at")
if problems:
    sys.exit("\n".join(problems))
