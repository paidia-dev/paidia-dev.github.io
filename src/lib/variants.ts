/**
 * The builds of a language's package, its variants: which browsers run each, what it lacks and what it
 * loads. From the package's manifest and the index of the playgrounds directory (Paidia's
 * docs/protocol.md, "Variants"). Read when the site is built, and by scripts/record.ts.
 */
interface DeclaredVariant {
  runtime: string;
  probes?: string[];
  requires?: string[];
  features?: string[];
  lacks?: string[];
}
export interface Manifest {
  version: string;
  workers: { id: string; variants: DeclaredVariant[] }[];
}

/** One build of all workers of a package together. */
export interface Variant {
  runtime: string;
  /** What it needs of the browser: WebAssembly's features, and `threads`. */
  needs: string[];
  /** Whether a program can wait for a line that the reader types. */
  asks: boolean;
  lacks: string[];
  runMegabytes: number;
  editorMegabytes: number;
}

/** What the index says of the sizes of a variant, in bytes. */
export interface Sizes {
  runBytes: number;
  roles: { outputs: number };
}

export function variantsOf(manifest: Manifest, sizes: readonly Sizes[]): Variant[] {
  return sizes.map(({ runBytes, roles: { outputs } }, n) => {
    // A worker with fewer variants takes part with its last.
    const parts = manifest.workers.flatMap(({ variants }) => variants[n] ?? variants.at(-1) ?? []);
    const all = (key: "probes" | "requires" | "features" | "lacks") => [
      ...new Set(parts.flatMap((part) => part[key] ?? [])),
    ];
    return {
      runtime: parts.some(({ runtime }) => runtime === "wasm") ? "wasm" : "js",
      needs: [...all("probes"), ...all("requires")],
      asks: all("features").includes("input"),
      lacks: all("lacks"),
      runMegabytes: outputs / 1e6,
      editorMegabytes: (runBytes - outputs) / 1e6,
    };
  });
}
