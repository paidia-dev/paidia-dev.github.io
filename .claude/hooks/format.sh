#!/usr/bin/env bash
#
# PostToolUse(Write|Edit): run the flake's formatter (`nix fmt`, i.e. treefmt
# as modules/treefmt.nix configures it) on the one file that was just written,
# so an edit never leaves the tree failing the `treefmt` check.
#
# Fails open and always exits 0: formatting drift is caught by
# `nix flake check` anyway.

set -uo pipefail

command -v python3 >/dev/null 2>&1 || exit 0
command -v nix >/dev/null 2>&1 || exit 0

# Two lines out: the file, then the checkout the session works in, found from
# the payload's `cwd` (a worktree keeps its own root).
out=$(python3 -c '
import json, os, sys

try:
    payload = json.load(sys.stdin)
    path = payload.get("tool_input", {}).get("file_path", "")
    cwd = payload.get("cwd", "")
except Exception:
    sys.exit(0)

if not (isinstance(path, str) and isinstance(cwd, str) and path and cwd):
    sys.exit(0)

root = os.path.realpath(cwd)
while not os.path.isfile(os.path.join(root, "flake.nix")):
    parent = os.path.dirname(root)
    if parent == root:
        sys.exit(0)
    root = parent

real = os.path.realpath(path)
if real.endswith((".nix", ".ts", ".tsx", ".mjs", ".json", ".css", ".astro", ".sh", ".envrc", ".py")) and real.startswith(root + os.sep):
    print(real)
    print(root)
' 2>/dev/null) || exit 0

path=$(printf '%s\n' "$out" | sed -n 1p)
root=$(printf '%s\n' "$out" | sed -n 2p)

[ -n "$path" ] && [ -f "$path" ] || exit 0
cd "$root" 2>/dev/null || exit 0
[ -f flake.nix ] || exit 0

nix fmt "$path" >/dev/null 2>&1
exit 0
