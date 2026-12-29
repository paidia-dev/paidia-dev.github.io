import type { ExampleContent } from "../lib/example";

/** A look to choose: one of Paidia's presets, or tokens of one's own. */
export interface Look {
  name: string;
  /** What it is, in a few words. */
  about: string;
  preset?: string;
  tokens?: Readonly<Record<`--pg-${string}`, string> & { "color-scheme"?: string }>;
}

/** The first is what the page opens with, so it has to be a preset: the page's HTML names it. */
export const LOOKS: readonly Look[] = [
  { name: "Nord", about: "one of twelve presets", preset: "nord" },
  { name: "Paper", about: "another preset", preset: "paper" },
  {
    name: "Terminal",
    about: "dark on every page",
    tokens: {
      "color-scheme": "dark",
      "--pg-bg": "#07130c",
      "--pg-code-bg": "#07130c",
      "--pg-fg": "#c9f7d8",
      "--pg-border": "#1f5134",
      "--pg-accent": "#3ddc84",
      "--pg-accent-fg": "#07130c",
      "--pg-purple": "#3ddc84",
      "--pg-green": "#f3d27a",
      "--pg-radius": "0px",
    },
  },
  {
    name: "Berry",
    about: "round, light and dark",
    tokens: {
      "--pg-bg": "light-dark(#fff7fb, #2a1022)",
      "--pg-code-bg": "light-dark(#ffeaf4, #381630)",
      "--pg-fg": "light-dark(#3d0f2c, #ffe3f1)",
      "--pg-border": "light-dark(#f2b6d3, #7a2f5c)",
      "--pg-accent": "light-dark(#b0125f, #ff9bcb)",
      "--pg-accent-fg": "light-dark(#ffffff, #2a1022)",
      "--pg-radius": "22px",
    },
  },
];

export const CODE = `# Convert Fahrenheit to Celsius
def celsius(fahrenheit):
    return (fahrenheit - 32) * 5 / 9

for degrees in range(0, 101, 20):
    print(f"{degrees:3} °F = {celsius(degrees):5.1f} °C")`;

const css = ({ about, preset, tokens }: Look) =>
  preset
    ? `/* ${about[0]?.toUpperCase()}${about.slice(1)}. In the <head> instead:
   <link rel="stylesheet" href="/paidia/element/themes/${preset}.css"> */
@import "/paidia/element/themes/${preset}.css";`
    : `/* ${about[0]?.toUpperCase()}${about.slice(1)}. */
paidia-playground {
${Object.entries(tokens ?? {})
  .map(([name, value]) => `  ${name}: ${value};`)
  .join("\n")}
}`;

export default {
  description:
    "Four looks for the same playground: two presets, each in one line, and two with their own colours and corners.",
  tries: [
    ["palette", "Choose a look: the playground and its style sheet change"],
    ["sun-moon", "Switch the page between light and dark"],
  ],
  sources: LOOKS.map((look) => ({ name: look.name, language: "css", code: css(look) })),
  note: "The presets have enough contrast in light and dark mode. Check the contrast of your own colours.",
  docs: ["styling"],
} satisfies ExampleContent;
