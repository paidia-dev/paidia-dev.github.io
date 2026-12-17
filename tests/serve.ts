// The built site for the browser tests, served as GitHub Pages serves it: no
// header at all (the framework's test server in its `none` mode), with the
// playgrounds directory at /paidia/. Playwright starts it (playwright.config.ts):
//
//   node tests/serve.ts <site-dir> <port>
import { startTestServer } from "@paidia/core/testing";

const [dir = "dist", port = "8791"] = process.argv.slice(2);
const server = await startTestServer({ dir, port: Number(port), mode: "none", base: "/paidia/" });
console.log(`serving ${dir} on ${server.url} with no headers`);
