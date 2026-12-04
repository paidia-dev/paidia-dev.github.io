// A slide deck whose slides run code: each slide is a playground (the editor
// alone) with its output beside it, a status line for screen readers, and the
// arrow keys. Rendered in the browser alone (`client:only="solid-js"`).
import { createSignal, For, untrack } from "solid-js";
import { createPlayground, Playground, PlaygroundOutput } from "code-playgrounds/solid";
import "code-playgrounds/solid/playground.css";

export interface Slide {
  title: string;
  text: string;
  code: string;
}

export interface SlidesProps {
  language: string;
  prelude: string;
  slides: readonly Slide[];
}

function SlideView(props: {
  index: number;
  count: number;
  current: boolean;
  language: string;
  prelude: string;
  slide: Slide;
}) {
  // The page fixes a slide's language and code, and the slides never change,
  // so the model is made once from them: a read that must not follow its source.
  const model = untrack(() =>
    createPlayground({ language: props.language, code: props.slide.code, prelude: props.prelude }),
  );
  return (
    <section
      class="slide"
      hidden={!props.current}
      aria-roledescription="slide"
      aria-label={`${props.index + 1} of ${props.count}: ${props.slide.title}`}
    >
      <h3>{props.slide.title}</h3>
      <p>{props.slide.text}</p>
      <div class="slide-body">
        <Playground playground={model} chrome="none" label={`Code of slide ${props.index + 1}`} />
        <div class="slide-out">
          <PlaygroundOutput playground={model} output="run" controls />
        </div>
      </div>
    </section>
  );
}

export default function Slides(props: SlidesProps) {
  const [index, setIndex] = createSignal(0);
  const go = (to: number) => setIndex(Math.max(0, Math.min(props.slides.length - 1, to)));
  const onKey = (event: KeyboardEvent) => {
    // Inside an editor the arrow keys move the cursor.
    if ((event.target as HTMLElement).closest("code-playground, .cm-editor, .pg")) return;
    if (event.key === "ArrowRight") go(index() + 1);
    else if (event.key === "ArrowLeft") go(index() - 1);
    else return;
    event.preventDefault();
  };
  return (
    <section
      class="deck"
      aria-roledescription="slide deck"
      aria-label="A slide deck that runs code"
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the stage takes the arrow keys, as a slide deck does */}
      <div class="deck-stage" tabindex="0" onKeyDown={onKey}>
        <For each={props.slides}>
          {(slide, i) => (
            <SlideView
              index={i()}
              count={props.slides.length}
              current={i() === index()}
              language={props.language}
              prelude={props.prelude}
              slide={slide}
            />
          )}
        </For>
      </div>
      <div class="deck-bar">
        <button type="button" class="chip" onClick={() => go(index() - 1)} disabled={index() === 0}>
          Previous slide
        </button>
        <p class="deck-count" role="status">
          Slide {index() + 1} of {props.slides.length}
        </p>
        <button
          type="button"
          class="chip"
          onClick={() => go(index() + 1)}
          disabled={index() === props.slides.length - 1}
        >
          Next slide
        </button>
      </div>
    </section>
  );
}
