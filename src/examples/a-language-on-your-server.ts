import type { Answer } from "../lib/engine-types";
import type { ExampleContent } from "../lib/example";

export const PROOF = `theorem swap (p q : Prop) (h : p ∧ q) : q ∧ p := by
  constructor
  · exact h.right
  · exact h.left

#check swap`;

const HYPOTHESES = ["p q : Prop", "h : p ∧ q"];
const LEFT = { name: "case left", hypotheses: HYPOTHESES, conclusion: "q" };
const RIGHT = { name: "case right", hypotheses: HYPOTHESES, conclusion: "p" };

/**
 * What Lean 4.37.1 answered through Paidia's remote, by the line of the proof (from 1): the output
 * Goals with the cursor at the start of that line, and the output of Run for the last.
 */
export const ANSWERS: readonly Answer[] = [
  { line: 2, goals: [{ hypotheses: HYPOTHESES, conclusion: "q ∧ p" }] },
  { line: 3, goals: [LEFT, RIGHT] },
  { line: 4, goals: [RIGHT] },
  { line: 6, output: "swap (p q : Prop) (h : p ∧ q) : q ∧ p" },
];

export default {
  description:
    "A Lean proof that is checked on a server of your own: what the reader sees, the page, its script and the settings of the server.",
  tries: [
    ["mouse-pointer-click", "Choose a line to see the goals at that point of the proof"],
    ["server", "On your site the reader can edit the proof, and Lean checks it"],
    ["download", "The browser of the reader loads only the editor, not Lean"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<script type="module" src="/remote.js"></script>

<paidia-playground id="swap" language="lean" remote="lean">
  <pre><code>${PROOF}</code></pre>
</paidia-playground>`,
    },
    {
      name: "remote.js",
      language: "js",
      code: `// Where the server is, and how a reader gets a ticket for it.
// Your site's backend signs the ticket.
import { configure } from "/paidia/element/define.js";

configure({
  remotes: {
    lean: {
      url: "wss://run.example.org/remote/",
      ticket: async () => {
        const answer = await fetch("/ticket");
        if (!answer.ok) throw new Error(\`HTTP \${answer.status}\`);
        return answer.text();
      },
    },
  },
});`,
    },
    {
      name: "The server",
      language: "nix",
      code: `# A NixOS machine of its own. \`paidia\` and \`languages\` are the
# inputs github:paidia-dev/paidia and github:paidia-dev/languages.
{ pkgs, paidia, languages, ... }:
let
  inherit (pkgs.stdenv.hostPlatform) system;
in
{
  imports = [ paidia.nixosModules.default ];
  services.paidia-remote.instances.main = {
    settings = {
      engines = [
        (paidia.lib.mkRemoteEngines pkgs [
          languages.packages.\${system}.lean
        ])
      ];
      origins = [ "https://example.org" ];
      publicUrl = "wss://run.example.org/remote/";
    };
    # openssl rand -hex 32
    ticketSecretFile = "/var/lib/secrets/paidia-ticket";
    nginx.virtualHost = "run.example.org";
  };
}`,
    },
  ],
  note: "This site has no server, so nothing runs here: the goals above were recorded from Lean 4.37.1. Such a server runs code from people you do not know. Give it a machine of its own, with no other data on it.",
  docs: ["remote"],
} satisfies ExampleContent;
