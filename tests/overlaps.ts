/**
 * Finds what stands on top of something else, is cut off, or is out of line with its row: `crowding` runs in the page
 * (`page.evaluate(crowding)`) and gives one line for each find. It measures every visible piece of
 * text, icon, picture and control, inside shadow roots too, as far as it is not scrolled or clipped
 * away. What is decoration is left out by `aria-hidden` on something that is no icon. The areas of a
 * picture, buttons that lead to the code, are meant to lie on it and in one another.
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
  const seen = (element: Element): boolean => {
    // A slot, for one, has no box of its own: what it holds shows where its parent does.
    const holder = getComputedStyle(element).display === "contents" ? parentOf(element) : null;
    return holder
      ? seen(holder)
      : element.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  };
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
  /** Whether a line of text ends in the middle at an edge that hides the rest; one that scrolls may. */
  const halved = (box: DOMRect, from: Element): boolean => {
    for (let at: Element | null = from; at && at !== document.body; at = parentOf(at)) {
      const { overflowY, display } = getComputedStyle(at);
      if (/auto|scroll/.test(overflowY)) return false;
      if (!/hidden|clip/.test(overflowY) || /^(inline|contents)$/.test(display)) continue;
      const own = at.getBoundingClientRect();
      const edges = [own.top - box.top, box.bottom - own.bottom];
      if (own.height > 2 && edges.some((lost) => lost > 2 && lost < box.height - 2)) return true;
    }
    return false;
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

  /** The boxes of the visible words in `node`, slots and shadow roots included. */
  const wordsIn = (node: Node): DOMRect[] => {
    if (node instanceof Text) {
      const holder = parentOf(node);
      if (!node.data.trim() || !holder || !seen(holder)) return [];
      const range = document.createRange();
      range.selectNodeContents(node);
      return [...range.getClientRects()].filter((box) => box.width > 1 && clipped(box, holder));
    }
    const root = node instanceof Element ? (node.shadowRoot ?? node) : node;
    return [
      ...(root instanceof HTMLSlotElement
        ? root.assignedNodes({ flatten: true })
        : root.childNodes),
    ].flatMap(wordsIn);
  };
  /** Says which words of one line are not in the middle of a row that centres its items. */
  const outOfLine = (row: Element, style: CSSStyleDeclaration) => {
    if (!/flex$/.test(style.display) || style.alignItems !== "center") return;
    if (style.flexDirection !== "row") return;
    const items = [...row.children]
      .filter((item) => seen(item) && getComputedStyle(item).position !== "absolute")
      .map((item) => ({ item, box: item.getBoundingClientRect() }))
      .filter(({ box }) => box.height > 1);
    const middles = items.map(({ box }) => box.top + box.height / 2);
    const [middle = 0] = middles;
    // Rows that wrapped, and items with an alignment of their own.
    if (middles.some((other) => Math.abs(other - middle) > 1)) return;
    for (const { item, box } of items) {
      const words = wordsIn(item);
      const [first] = words;
      if (!first || box.height > 80) continue;
      if (words.some((other) => Math.abs(other.top - first.top) > 1)) continue;
      const off = first.top + first.height / 2 - middle;
      const name = place(item);
      if (Math.abs(off) > 2) cut.push(`${off.toFixed(1)}px below the middle of its row: ${name}`);
    }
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
          if (line.width <= 1 || line.height <= 4) continue;
          // A line's box is higher than its letters.
          const air = line.height * 0.2;
          const letters = new DOMRect(line.left, line.top + air, line.width, line.height - 2 * air);
          const name = `"${text.slice(0, 24)}"`;
          add(holder, name, letters);
          if (halved(letters, holder)) cut.push(`half a line shows: ${name} (${place(holder)})`);
        }
        continue;
      }
      if (!(node instanceof Element) || /^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(node.tagName))
        continue;
      const icon = node instanceof SVGSVGElement || node instanceof HTMLImageElement;
      if (!icon && node.getAttribute("aria-hidden") === "true") continue;
      if (/\barea\b/.test(node.getAttribute("part") ?? "")) continue;
      if (seen(node)) {
        if (
          icon ||
          node.matches("button, input:not(.sr-only), select, textarea, [role=button], [role=tab]")
        )
          // In a text that wraps, a control has a box for each line.
          for (const box of node.getClientRects())
            add(
              node,
              node.getAttribute("aria-label") ??
                (node.textContent?.trim().slice(0, 24) || node.tagName.toLowerCase()),
              box,
            );
        const style = getComputedStyle(node);
        outOfLine(node, style);
        if (
          /hidden|clip/.test(style.overflowX) &&
          node.scrollWidth > node.clientWidth + 1 &&
          node.clientWidth > 2 &&
          // A line that wrapped out of sight is not cut: it is not there.
          node.scrollHeight < 1.5 * node.clientHeight &&
          // Nor is one that a box around it hides whole.
          clipped(node.getBoundingClientRect(), node) &&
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
