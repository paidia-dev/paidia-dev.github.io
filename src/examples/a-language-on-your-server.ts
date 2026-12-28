import type { ExampleContent } from "../lib/example";

export const PROOF = `theorem swap (p q : Prop) (h : p ∧ q) : q ∧ p := by
  constructor
  · exact h.right
  · exact h.left

#check swap`;

export interface Goal {
  /** Lean's name for it, where there are several. */
  name?: string;
  hypotheses: readonly string[];
  conclusion: string;
}

const HYPOTHESES = ["p q : Prop", "h : p ∧ q"];
const LEFT = { name: "case left", hypotheses: HYPOTHESES, conclusion: "q" };
const RIGHT = { name: "case right", hypotheses: HYPOTHESES, conclusion: "p" };

/**
 * What Lean 4.37.1 answered through Paidia's remote, by the line of the proof (from 1): the output
 * Goals with the cursor at the start of that line, and the output of Run for the last.
 */
export const ANSWERS: readonly { line: number; goals?: readonly Goal[]; output?: string }[] = [
  { line: 2, goals: [{ hypotheses: HYPOTHESES, conclusion: "q ∧ p" }] },
  { line: 3, goals: [LEFT, RIGHT] },
  { line: 4, goals: [RIGHT] },
  { line: 6, output: "swap (p q : Prop) (h : p ∧ q) : q ∧ p" },
];

export default {
  description:
    "A Lean proof whose engine runs on a server of your own: what the reader sees, the page, its script and the server's settings.",
  tries: [
    ["mouse-pointer-click", "Choose a line to see what was left to prove there"],
    ["server", "On your site the reader changes the proof, and Lean answers"],
    ["download", "The reader's browser loads the editor, and none of Lean"],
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
  note: "This site has no server, so nothing runs here: the goals above were recorded from Lean 4.37.1. A server for readers runs code of people you do not know. Give it a machine that holds nothing else of value.",
  docs: ["remote"],
} satisfies ExampleContent;
