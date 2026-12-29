/** What scripts/record.ts keeps of an engine that does not run on this site. */
export interface RecordedEngine {
  version: string;
  /** Paidia's hash of the program that ran. */
  program: string;
  /** What a run printed, of a program. */
  output?: string;
  /** What stands at the lines, of a proof. */
  answers?: Answer[];
}

/** What a proof assistant says at a line of a proof, counted from 1 (components/Recording.astro). */
export interface Answer {
  line: number;
  goals?: readonly Goal[];
  /** In place of goals, such as "No goals." */
  text?: string;
  /** What a run prints there. */
  output?: string;
}

export interface Goal {
  /** Its name, where there are several. */
  name?: string;
  hypotheses: readonly string[];
  conclusion: string;
}
