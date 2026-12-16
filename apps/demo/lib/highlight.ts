import { createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import tsx from "shiki/langs/tsx.mjs";
import css from "shiki/langs/css.mjs";
import light from "shiki/themes/github-light.mjs";
import dark from "shiki/themes/github-dark.mjs";

const highlighter = createHighlighterCore({
  langs: [tsx, css],
  themes: [light, dark],
  engine: createJavaScriptRegexEngine(),
});

export async function highlight(source: string, lang: "tsx" | "css") {
  const lines = source.split("\n");
  return (await highlighter).codeToHtml(source, {
    lang,
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: false,
    transformers: [
      {
        line(node, number) {
          if (/\bdata-bones?\b|\bbone:|--bone-|aria-busy/.test(lines[number - 1])) {
            this.addClassToHast(node, "bone-line");
          }
        },
      },
    ],
  });
}
