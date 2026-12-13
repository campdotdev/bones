---
"@camp.dev/bones": minor
---

Bones now fills empty fields inside `data-bones` regions while `aria-busy="true"`. Populated fields stay visible during refresh. Each nested region controls its own loading state.

Empty paragraphs now fill their available height with bars. Set `min-block-size: 3lh` to keep three lines of space after the text arrives. Use `--bone-lines: 3` to reserve space only while loading.

This release changes the markup from 0.5. Add `data-bones` beside `aria-busy`. Replace `data-bones-type` with `data-bone` and `data-bones-auto="off"` with `data-bone="off"`. Put block markers on sized, empty wrappers. Use `--bone-width: 9ch` and `--bone-lines: 3` in place of the length and line attributes. Replace `data-bones-animate` with `--bone-animation` set to `bone-shimmer`, `bone-pulse`, or `none`. Reduced motion now stops animation. Rendering requires CSS `@scope`.
