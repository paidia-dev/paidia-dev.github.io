// The choices of "Add it to your site": the kind of site, and on /start/ the
// languages and the host. The steps of each are in the page already
// (components/Steps.astro); a choice shows the right ones and writes the
// chosen languages into their code, and the folder of the site's pages into the
// steps for a host. /start/ (`data-planner="address"`) keeps the choice in its
// address.
import { languageFills } from "../fills.ts";

const boxes = <T extends HTMLElement>(selector: string) => [
  ...document.querySelectorAll<T>(selector),
];

function showSite(id: string) {
  for (const step of boxes("[data-steps] > [data-site]")) step.hidden = step.dataset["site"] !== id;
}
function showHost(id: string) {
  for (const step of boxes("[data-steps] > [data-host]")) step.hidden = step.dataset["host"] !== id;
}

function fill(inputs: readonly HTMLInputElement[], out: string) {
  // With none ticked, the first of them stands in the code.
  const ticked = inputs.filter((input) => input.checked);
  const chosen = ticked.length > 0 ? ticked : inputs.slice(0, 1);
  const values: Record<string, string> = {
    ...(JSON.parse(chosen[0]?.dataset["fills"] ?? "{}") as Record<string, string>),
    ...languageFills(chosen.map((input) => input.value)),
    SITE_DIRECTORY: out,
  };
  for (const word of boxes("[data-steps] [data-fill]"))
    word.textContent = values[word.dataset["fill"] ?? ""] ?? "";
}

const form = document.querySelector<HTMLFormElement>("[data-planner]");
if (form) {
  const inputs = (name: string) => boxes<HTMLInputElement>(`[data-planner] input[name="${name}"]`);
  const [sites, languages, hosts] = [inputs("site"), inputs("language"), inputs("host")];
  const show = () => {
    const site = sites.find((input) => input.checked);
    const out = site?.dataset["out"];
    showSite(site?.value ?? "");
    showHost(out ? (hosts.find((input) => input.checked)?.value ?? "") : "");
    for (const box of boxes("[data-hosts]")) box.hidden = !out;
    if (languages.length > 0) fill(languages, out ?? "");
    for (const setting of boxes("[data-setting]"))
      setting.hidden = !languages.some(
        ({ checked, value }) => checked && value === setting.dataset["setting"],
      );
  };
  const keeps = form.dataset["planner"] === "address";
  if (keeps) {
    const asked = new URLSearchParams(location.search);
    for (const input of [...sites, ...languages, ...hosts]) {
      const values = asked.getAll(input.name);
      if (values.length > 0) input.checked = values.includes(input.value);
      if (input.checked) input.closest("details")?.setAttribute("open", "");
    }
    if (!sites.some((input) => input.checked) && sites[0]) sites[0].checked = true;
  }
  form.addEventListener("change", () => {
    show();
    if (!keeps) return;
    const query = new URLSearchParams();
    for (const [name, value] of new FormData(form)) query.append(name, String(value));
    history.replaceState(null, "", `?${query}${location.hash}`);
  });
  show();
}
