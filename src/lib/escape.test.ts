import { expect, test } from "vitest";
import { escapeHtml } from "./escape";

test("code keeps its characters between tags", () => {
  expect(escapeHtml("if (a < b && c) &lt;")).toBe("if (a &lt; b &amp;&amp; c) &amp;lt;");
});
