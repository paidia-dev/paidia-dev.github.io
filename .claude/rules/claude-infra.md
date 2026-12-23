---
paths:
  - ".claude/**"
  - "CLAUDE.md"
  - "AGENTS.md"
---

# The agent setup of this repo

## What goes where

| Place | Loaded | For |
|---|---|---|
| `AGENTS.md` | every session (via `CLAUDE.md`'s `@AGENTS.md`; other agents read it directly) | what the repo is, hard rules, layout, commands. Under 200 lines. |
| `CLAUDE.md` | every Claude Code session | `@AGENTS.md`, plus what only Claude Code uses |
| `.claude/rules/*.md` with `paths:` | when a matching file is read or edited | one area's conventions |
| `.claude/settings.json` + `.claude/hooks/` | on the tool call | what must hold whatever the agent decides |

- A rule broken once belongs in a hook or a permission rule, not more prose.
- `paths:` is the only frontmatter a rule has.
- The hook `format.sh` runs treefmt on each edited file, failing open.
- Machine-wide hooks (jj snapshot, signing, git guard) live outside the repo; never edit
  them from here.
- Permission rules: deny, then ask, then allow. A rule matches from the start of a command;
  it does not see through `nix develop -c`. `settings.local.json` (not committed) holds
  personal grants.

## Keep it current

When the repo changes shape (a page, a check, a command), update `AGENTS.md`, the matching
rule and `llms.txt` (`src/pages/llms.txt.ts`) in the same commit.
