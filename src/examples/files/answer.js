const place = document.querySelector("#answer");
const answer = place.textContent; // Markdown, as the model or your server gave it
place.replaceChildren();

const languages = ["python", "javascript"]; // those that your site has
// Text, then a language and its code, then text again.
const parts = answer.split(/^```(\S*)[^\n]*\n(.*?)\n?^```$/ms);
for (let i = 0; i < parts.length; i += 3) {
  const [text, language, code] = parts.slice(i, i + 3);
  const paragraph = document.createElement("p");
  paragraph.textContent = text.trim();
  place.append(paragraph);
  if (code === undefined) continue;
  if (languages.includes(language)) {
    const playground = document.createElement("paidia-playground");
    playground.language = language;
    playground.title = "By an AI";
    playground.tabs = "run";
    playground.toolbar = "copy run stop";
    place.append(playground);
    const model = await playground.ready;
    // Somebody else's code: it runs on the reader's press alone.
    model.loadText(code, { provenance: "foreign" });
  } else {
    const listing = document.createElement("pre");
    listing.textContent = code;
    place.append(listing);
  }
}
