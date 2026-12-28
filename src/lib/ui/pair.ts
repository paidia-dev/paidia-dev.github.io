// "Two people, one program": both editors are bound to one text and to one
// map of results.
import type { PaidiaPlaygroundElement } from "@paidia/core/element";
import { bindShared } from "@paidia/core/shared";
import { localDocument } from "../shared-document";

const elements = document.querySelectorAll<PaidiaPlaygroundElement>(
  "[data-pair] paidia-playground",
);
const playgrounds = await Promise.all([...elements].map((element) => element.ready));
const [first] = playgrounds;
if (first) {
  const { text, map } = localDocument(first.code);
  for (const playground of playgrounds) bindShared(playground, { code: text, outputs: map });
}
