# The `links' check: every link, script, stylesheet and image of a built page
# (the framework's /paidia/ directory apart) that stays on this site names a file
# it has, a link to a part of a page names an id there, and the same holds of
# every address of this site in llms.txt and in the Markdown copies.
# Usage: python3 links.py SITE
import html.parser
import pathlib
import re
import sys
import urllib.parse

site = pathlib.Path(sys.argv[1])
ORIGIN = "https://paidia-dev.github.io"


class Page(html.parser.HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.refs, self.ids = [], set()
        self.feed(text)
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids.add(attrs["id"])
        self.refs += [attrs[name] for name in ("href", "src") if attrs.get(name)]
        self.refs += [
            part.split()[0]
            for part in (attrs.get("srcset") or "").split(",")
            if part.strip()
        ]


pages = {
    path: Page(path.read_text())
    for path in sorted(site.rglob("*.html"))
    if path.relative_to(site).parts[0] != "paidia"
}


def problem(ref, base):
    """What is wrong with a reference from the directory `base`, or None."""
    url = urllib.parse.urlsplit(ref.removeprefix(ORIGIN) or "/")
    if url.scheme or url.netloc:
        return None
    path = urllib.parse.unquote(url.path)
    target = site / path.lstrip("/") if path.startswith("/") else base / path
    if target.is_dir():
        target = target / "index.html"
    if not target.is_file():
        return "is not in the site"
    # `#:~:text=` names words, not an id.
    part = urllib.parse.unquote(url.fragment).split(":~:")[0]
    if part and target in pages and part not in pages[target].ids:
        return "names a part that the page does not have"
    return None


problems = []
for path, page in pages.items():
    for ref in page.refs:
        # A link to a part of the same page.
        found = problem(
            ref if not ref.startswith("#") else path.name + ref, path.parent
        )
        if found:
            problems.append(f"{path.relative_to(site)}: {ref} {found}")

llms = (site / "llms.txt").read_text()
if not llms.startswith("# Paidia"):
    problems.append("llms.txt does not start with the site's name as its H1")
texts = [site / "llms.txt", *sorted(site.glob("docs/**/*.md"))]
for path in texts:
    for url in re.findall(rf"{re.escape(ORIGIN)}[^\s)>\"'`]*", path.read_text()):
        found = problem(url.rstrip(".,;:"), site)
        if found:
            problems.append(f"{path.relative_to(site)}: {url} {found}")

if problems:
    sys.exit("\n".join(problems))
print(f"the links of {len(pages)} pages and {len(texts)} texts all lead somewhere")
