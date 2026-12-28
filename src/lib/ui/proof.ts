// A proof that opens where there is something to see, not before its first
// sentence. The build wrote its goals (`states`): no engine starts.
import type { PaidiaPlaygroundElement } from "@paidia/core/element";

/** Checks the proof at `selector` up to `place` (both counted from 0), once its playground is drawn. */
export function openProof(selector: string, place: { line: number; character: number }) {
  const proof = document.querySelector<PaidiaPlaygroundElement>(selector);
  void proof?.ready.then(async (playground) => {
    const steps = await playground.feature("steps");
    await steps.step(place);
  });
}
