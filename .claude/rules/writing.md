---
paths:
  - "**/*.md"
  - "src/**"
  - "docs/**"
---

# Writing for people, and for LLMs

The author's standing instruction. It covers every text a person reads: README, `docs/`,
the pages' words (`src/pages/`, `src/islands/`, `src/lib/site.ts`), code comments, module
headers, commit messages, error messages.

## For people

- **Concise and plain.** Short sentences. Common words. One idea per sentence.
- **Self-contained.** A reader with no context understands it. Define a term on first use, or
  link to where it is defined.
- **No narration.** State what a thing is and does, not the story of how it came to be.
  Reasons go in one short clause or a "Why:" line, not in prose.
- **Ordered for the reader.** What it is, then how to use it, then details, then reasons.
  Most important first. Use headings, lists and tables.
- **Concrete.** Commands to copy, paths to open, examples to run.
- **No filler and no marketing.** No introductions that repeat the heading, no summaries that
  repeat the text, no claim a demo does not show.
- **Current.** A change that makes a text wrong fixes it in the same commit. After a change,
  search for what it touched (`rg <name>`): README, `AGENTS.md`, `docs/stack-spec.md`, rules,
  `src/lib/site.ts` (the demos' summaries), `/about/` and the footer note.
- **Public.** This repository is public. A file or commit message may name the author's other
  projects only if they are public repositories meant for anyone to use; never their sites,
  private projects, people, a local path, or a particular conversation.

Code comments say what the code does and why, where the code alone does not. They do not
describe the change that introduced them.

## For LLMs

`AGENTS.md`, `CLAUDE.md`, `.claude/rules/`, `/llms.txt`:

- **Imperative and specific.** "Run `check` before committing", not "it is good to check".
- **Only what an agent cannot find out itself.** Point to the code and the docs.
- **The cheapest place that works** (`claude-infra.md`).
