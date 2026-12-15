# Adding Bones to existing React markup

**Start by checking the DOM while the request is pending.** Bones needs a mounted, empty field inside a busy region. This explains most of the integration work we saw in 14 React examples.

Four examples needed only `data-bones` and `aria-busy` on the existing parent. Five more worked with field attributes. Two needed an inner `span`. Three needed changes to what React renders while waiting. All 14 used the same component for loading and loaded data.

These are hand-picked integration cases, including deliberately difficult ones. The counts describe this set. They don't predict how often a change will be necessary in other apps.

## What each component needed

| Component        | What happened with the region alone                                               | Smallest change tested                                           |
| ---------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Profile          | The name and bio both got bars.                                                   | None                                                             |
| Account facts    | The plan and join date got bars.                                                  | None                                                             |
| Member row       | Both text lines and the badge got bars.                                           | None                                                             |
| Editable account | The heading and balance got bars. The input, button and live status stayed clear. | None                                                             |
| Card header      | The title and description rendered as empty `div` elements.                       | Add `data-bone="text"` to both slots.                            |
| Table cells      | Only the badge got a bar.                                                         | Mark the two text cells with `data-bone="text"`.                 |
| Linked badge     | `asChild` changed the badge from a `span` to a link. The bar disappeared.         | Put `data-bone="text"` on the badge.                             |
| Avatar initials  | The empty initials got a text bar inside the circle.                              | Put `data-bone="block"` on the sized `AvatarFallback`.           |
| Decorative dot   | Both the dot and the status label got bars.                                       | Set `aria-hidden="true"` on the decorative dot.                  |
| Currency prefix  | The label and dollar sign kept the paragraph nonempty.                            | Wrap only the amount in a `span`.                                |
| Icon badge       | The SVG kept the badge nonempty.                                                  | Wrap only the label in a `span`.                                 |
| Fallback text    | “Unassigned” appeared immediately.                                                | Show the fallback after the request finishes.                    |
| Early return     | The component returned `null`, leaving no fields.                                 | Render the heading and paragraph while pending.                  |
| Project list     | An empty array rendered no rows.                                                  | Map over three empty entries while waiting for the first result. |

## Two checks before changing a component

First, inspect the rendered element for both region attributes. Our `Profile` component ignored extra props. Moving the attributes to the existing `Card` worked because it forwards them to the DOM.

```tsx
<Card data-bones aria-busy={loading}>
  <Profile user={user} />
</Card>
```

Second, distinguish a pending field from a value you already know is empty. During a partial response, a populated heading revealed itself while its empty paragraph kept loading. A field that should stay blank needs `data-bone="off"` while its siblings load. Use `aria-hidden` only for content that should also be hidden from assistive technology.

## What still moved

After the changes above, 12 of 14 examples kept their outer height at every tested width for the chosen data. Two follow-up experiments explained the exceptions.

- **Profile.** The bio wrapped to three lines at 240px, two at 320–480px and one at 768px. A one-line skeleton left a 48px gap to fill at 240px. With `data-bone-lines="2"`, the card grew by 24px at 240px, stayed level at the three middle widths and shrank by 24px at 768px.
- **Table.** The row shrank by 2px even after both text cells had bars. Applying Tailwind’s `align-middle` to the inline badge kept the row height stable in all three browsers.

The list stayed level because the estimate matched the three returned projects. Results with zero, one and five projects replaced the estimate correctly. Each extra or missing row changed the list height by 24px.

## Should Bones recognize shadcn slots automatically?

**Keep the choice with the component.** The [shadcn experiment](shadcn.browser.tsx) extends the selectors in a test copy of the Bones stylesheet. It leaves the package and playground CSS unchanged.

The experiment treats empty `card-title`, `card-description`, `table-cell` and `badge` slots as text and `avatar-fallback` as a block. In the card header, table, linked badge and avatar fixtures, it matched the explicit markers for skeleton types and outer heights across five widths and three browsers. The tests cover loading, loaded data, refresh and an empty result.

The counterexample is a card with a pending title, no description and an unused table action. Automatic detection drew three bars. Restricting detection to card slots still drew two. Marking just the title with `data-bone="text"` drew the one bar we wanted.

For repeated titles, a shared component can supply the marker once and let callers override it. The [shadcn/ui example](../../docs/content/docs/examples.mdx#use-shadcnui-components) uses the public stylesheet. The playground’s **Unmarked slots** example shows how the rendered elements affect loading.

## Reproduce the audit

From `apps/demo`, install the browsers once and run the suite. The tests run independently of the Next.js server.

```sh
vp exec playwright install chromium firefox webkit
vp run test:dx
```

For the measurements, run `vp test --run --config vite.dx.config.ts --reporter verbose`. Each case logs its detected fields and height changes in CSS pixels at 240, 320, 375, 480 and 768px, in that order. Positive values mean the component grew after loading.

The [fixtures](cases.tsx) combine plain React markup and the repository’s unmodified shadcn components. The [browser tests](adoption.browser.tsx) load the public Bones stylesheet and Tailwind without playground styles. They compare the original content and height with the region alone and with each proposed change. They also check refreshes, empty results and overflow.

Chromium, Firefox and WebKit agreed on the results above. The tests use computed styles and element sizes. They do not measure horizontal movement, cumulative layout shift or how long a developer takes to integrate Bones.
