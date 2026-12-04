// A Copy button after each code block (`pre.src`, a documentation's `pre.code`).
// A bundled module, so there is no button, and no space for one, without
// scripts. The result is announced in one polite live region.
/** Copies a block's text: with the clipboard API, or, where that is refused or never answers, by selecting it. */
async function copy(pre: HTMLElement): Promise<boolean> {
  try {
    await Promise.race([
      navigator.clipboard.writeText(pre.textContent ?? ""),
      new Promise((_, reject) => setTimeout(reject, 1000)),
    ]);
    return true;
  } catch {
    const selection = getSelection();
    const range = document.createRange();
    range.selectNodeContents(pre);
    selection?.removeAllRanges();
    selection?.addRange(range);
    const ok = document.execCommand("copy");
    selection?.removeAllRanges();
    return ok;
  }
}

if (navigator.clipboard) {
  const status = document.createElement("p");
  status.className = "sr-only";
  status.setAttribute("aria-live", "polite");
  document.body.append(status);

  for (const pre of document.querySelectorAll<HTMLElement>("pre.src, .doc pre.code")) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "copy";
    button.textContent = "Copy";
    let timer: ReturnType<typeof setTimeout> | undefined;
    button.addEventListener("click", async () => {
      const ok = await copy(pre);
      button.textContent = ok ? "Copied" : "Not copied";
      status.textContent = button.textContent;
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.textContent = "Copy";
        status.textContent = "";
      }, 2000);
    });
    pre.after(button);
  }
}
