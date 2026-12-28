// "A web page beside its source": the build puts the place of the page below
// the code, and a playground without outputs (`tabs="none"`) keeps that place
// empty for as long as it is there.
import type { PaidiaPlaygroundElement } from "@paidia/core/element";

const playground = document.querySelector<PaidiaPlaygroundElement>("paidia-playground[tabs=none]");
playground?.querySelector(":scope > .pg-static-output")?.remove();
// One that is drawn already looks again when its tabs are set.
if (playground?.matches(":state(mounted)")) {
  playground.tabs = "page";
  playground.tabs = "none";
}
