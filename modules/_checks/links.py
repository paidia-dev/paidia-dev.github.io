# The `links' check: every root-relative link, script, stylesheet and image of
# a built page (the framework's /playgrounds/ directory apart) names a file
# the site has, and every document in llms.txt exists.
# Usage: python3 links.py SITE
import html.parser
import pathlib
import re
import sys
import urllib.parse

site = pathlib.Path(sys.argv[1])


class Refs(html.parser.HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        for name in ("href", "src", "srcset"):
            value = attrs.get(name)
            if value and name != "srcset":
                self.refs.append(value)
            elif value:
                self.refs += [
                    part.split()[0] for part in value.split(",") if part.strip()
                ]


def exists(path):
    target = site / path.lstrip("/")
    return target.is_file() or (target / "index.html").is_file()


problems = []
pages = sorted(
    p for p in site.rglob("*.html") if p.relative_to(site).parts[0] != "playgrounds"
)
for page in pages:
    refs = Refs()
    refs.feed(page.read_text())
    for ref in refs.refs:
        if re.match(r"^([a-z][a-z0-9+.-]*:|#|//)", ref, re.I):
            continue
        path = urllib.parse.unquote(urllib.parse.urlsplit(ref).path)
        if not path.startswith("/"):
            path = "/" + str(page.parent.relative_to(site) / path)
        if not exists(path):
            problems.append(f"{page.relative_to(site)}: {ref} is not in the site")

llms = (site / "llms.txt").read_text()
if not llms.startswith("# playgroundkit"):
    problems.append("llms.txt does not start with the site's name as its H1")
for url in re.findall(r"\]\(https://playgroundkit\.github\.io(/[^)]*)\)", llms):
    if not exists(url):
        problems.append(f"llms.txt lists {url}, which is not in the site")

if problems:
    sys.exit("\n".join(problems))
print(f"the links of {len(pages)} pages and of llms.txt all resolve")
