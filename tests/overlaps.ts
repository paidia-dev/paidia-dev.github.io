/**
 * Finds what stands on top of something else, or is cut off: `crowding` runs in the page
 * (`page.evaluate(crowding)`) and gives one line for each find. It measures every visible piece of
 * text, icon, picture and control, inside shadow roots too, as far as it is not scrolled or clipped
 * away. What is decoration is left out by `aria-hidden` on something that is no icon.
 */
export function crowding(): string[] {
  interface Piece {
    readonly of: Element;
    readonly name: string;
    readonly box: DOMRect;
  }
  const parentOf = (node: Node): Element | null => {
    const slot = node instanceof Element || node instanceof Text ? node.assignedSlot : null;
    if (slot) return slot;
    const parent = node.parentNode;
    return parent instanceof ShadowRoot ? parent.host : parent instanceof Element ? parent : null;
  };
  const inside = (node: Element, holder: Element) => {
    for (let at: Element | null = node; at; at = parentOf(at)) if (at === holder) return true;
    return false;
  };
  const seen = (element: Element) =>
    element.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  /** The part of `box` that the scrolling and clipping boxes around `from` leave. */
  const clipped = (box: DOMRect, from: Element): DOMRect | null => {
    let { left, top, right, bottom } = box;
    for (let at: Element | null = from; at; at = parentOf(at)) {
      const style = getComputedStyle(at);
      if (at !== document.documentElement && at !== document.body && style.overflow !== "visible") {
        const own = at.getBoundingClientRect();
        if (style.overflowX !== "visible") {
          left = Math.max(left, own.left);
          right = Math.min(right, own.right);
        }
        if (style.overflowY !== "visible") {
          top = Math.max(top, own.top);
          bottom = Math.min(bottom, own.bottom);
        }
      }
    }
    return right - left > 1 && bottom - top > 1
      ? new DOMRect(left, top, right - left, bottom - top)
      : null;
  };
  const place = (element: Element): string => {
    const names: string[] = [];
    for (let at: Element | null = element; at && names.length < 4; at = parentOf(at)) {
      const part = at.getAttribute("part");
      const own = at.id
        ? `#${at.id}`
        : part
          ? `::${part}`
          : at.classList[0]
            ? `.${at.classList[0]}`
            : "";
      if (own) names.unshift(own);
      if (at.id) break;
    }
    return names.join(" ");
  };

  const pieces: Piece[] = [];
  const cut: string[] = [];
  const add = (of: Element, name: string, box: DOMRect) => {
    const rest = clipped(box, of);
    if (rest) pieces.push({ of, name: `${name} (${place(of)})`, box: rest });
  };
  const walk = (root: Element | ShadowRoot) => {
    for (const node of root.childNodes) {
      if (node instanceof Text) {
        const text = node.data.trim();
        const holder = parentOf(node);
        if (!text || !holder || !seen(holder)) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const line of range.getClientRects()) {
          // A line's box is higher than its letters.
          const air = line.height * 0.2;
          if (line.width > 1 && line.height > 4)
            add(
              holder,
              `"${text.slice(0, 24)}"`,
              new DOMRect(line.left, line.top + air, line.width, line.height - 2 * air),
            );
        }
        continue;
      }
      if (!(node instanceof Element) || /^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(node.tagName))
        continue;
      const icon = node instanceof SVGSVGElement || node instanceof HTMLImageElement;
      if (!icon && node.getAttribute("aria-hidden") === "true") continue;
      if (seen(node)) {
        const box = node.getBoundingClientRect();
        if (
          icon ||
          node.matches("button, input:not(.sr-only), select, textarea, [role=button], [role=tab]")
        )
          add(
            node,
            node.getAttribute("aria-label") ??
              (node.textContent?.trim().slice(0, 24) || node.tagName.toLowerCase()),
            box,
          );
        const style = getComputedStyle(node);
        if (
          /hidden|clip/.test(style.overflowX) &&
          node.scrollWidth > node.clientWidth + 1 &&
          node.clientWidth > 2 &&
          // A line that wrapped out of sight is not cut: it is not there.
          node.scrollHeight < 1.5 * node.clientHeight &&
          node !== document.documentElement &&
          node !== document.body
        )
          cut.push(`cut off by ${node.scrollWidth - node.clientWidth}px: ${place(node)}`);
      }
      if (icon) continue;
      if (node.shadowRoot) walk(node.shadowRoot);
      walk(node);
    }
  };
  walk(document.body);

  pieces.sort((a, b) => a.box.top - b.box.top);
  const found = new Set(cut);
  const wide = document.documentElement.scrollWidth;
  if (wide > innerWidth) found.add(`the page is ${wide}px wide in a window of ${innerWidth}px`);
  pieces.forEach((a, n) => {
    for (let k = n + 1; k < pieces.length; k++) {
      const b = pieces[k];
      if (!b || b.box.top >= a.box.bottom - 1) break;
      const across = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left);
      const down = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top);
      if (across > 1 && down > 1 && !inside(a.of, b.of) && !inside(b.of, a.of))
        found.add(`${a.name} is on ${b.name}`);
    }
  });
  return [...found];
}
