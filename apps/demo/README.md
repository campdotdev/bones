# Bones Playground

Run `vp install` and `vp run demo` from the repository root. Open the local URL printed by Next.js.

To try the **Playground** link in the docs, start the playground first. Run `vp run docs` in a second terminal. The docs expect the playground at `http://localhost:3000` during development. If it runs elsewhere, set `NEXT_PUBLIC_PLAYGROUND_URL` to its URL before starting the docs.

## Browse the gallery

Open **Gallery** in the sidebar. Choose a category such as **shadcn/ui** or **Edge cases**, then switch all visible examples from **Loading** to **Loaded**. Select an example’s title to inspect it. Go back to return to the same category and loading state.

## Inspect an example

1. Select an example or press `/` to search. The URL fragment links to the example.
2. In **Compare**, use the **Loading** menu to change the right pane. **Replay** runs through loading, partial data, and completion using local fixtures. **Refreshing** keeps the previous values visible.
3. Select a device width or use the ruler to set a custom width. **Preview** shows one copy. **Overlay** lets you adjust the opacity of the loaded reference.
4. Expand **Layout changes** to compare each named element’s position and size relative to its pane. The report measures two rendered states. It cannot detect intermediate movement or calculate cumulative layout shift.
5. Read the component below the preview or select **Code** to see both side by side. On narrow screens, **Code** puts the source first. Highlighted lines show Bones attributes, CSS variables, `bone:` utilities, and `aria-busy`.
6. Select **Setup** to see the CSS import and the loading region around the component. Open **Files** for the full example file, shared helpers, and styles. **Copy code** copies the selected source without line numbers.

The `data-check` attributes identify elements for the layout report. Bones ignores them.

Use **All integrations** to filter by how much markup an example needs. **Unsupported** examples deliberately include a case the stylesheet cannot infer. Try **Unmarked slots** to compare two versions of a shadcn card.

## Check skeleton sizing

Open **Social feed** at **Tablet** width. The caption uses `data-bone-lines="2"` and shrinks to one line when its text arrives. In **Typography**, the paragraph adds `data-bone-reserve` to keep its space.

Open **Article** and switch between **Tablet** and **Mobile**. Here, the whole region uses `data-bone-reserve`. The headline keeps two lines of space. Below 390px, a container query changes the paragraph minimum from three lines to five. Check **Layout changes** to see whether the headline or the next paragraph moved.

Open **Typography** to inspect a percentage width and a custom bar radius. Browsers without typed `attr()` use the default width and radius. In **Dashboard**, **Profile**, and the **Tailwind** examples, the components use `data-bone-width`. Open **Files** and choose **examples.css** to see the CSS variable fallbacks for browsers without typed `attr()`.

Open **Flex and grid** and set a custom width of 240px. The first row pairs a two-line field with a badge that sizes itself around a percentage bar. The labels below can still wrap onto a different row when the text arrives.

In **Tailwind**, open **Flex sizing** at 240px. Compare the equal columns in `flex-1` with the labels in `flex-auto`. In the mixed row, `min-w-8` keeps the count visible. Try **Truncation** at the same width to see how `min-w-0` lets the filename shrink. Widen **Width limits** to see where the second bar stops growing. In **Responsive grid**, drag the ruler past 360px and 640px to change the column count.

Open **Type and spacing** to inspect a padded field that reserves two lines. In **Media**, each photo keeps its own busy state until it decodes. Open **Files** and choose **shared.tsx** to inspect the image handling.

## Run the checks

From the repository root, run the unit tests and build the demo before running browser tests.

```sh
vp run --filter bones-demo test -- --run
vp run --filter bones-demo build
cd apps/demo
vp exec playwright install chromium firefox webkit
vp run test:browser
```

To test an existing server, run `PLAYGROUND_URL=http://localhost:3000 vp run test:browser` from this directory. The browser suite checks the real stylesheet against every example. It also checks the dashboard at several viewport widths, reduced motion, and the playground controls.

## Test existing React components

Run `vp run test:dx` from this directory after installing the browsers. This suite uses the public Bones stylesheet and Tailwind without the playground’s CSS. See the [integration audit](dx/README.md) for the changes each component needed and the layout shifts that remained.

## Run the stress tests

After building the demo and installing the browsers, run `vp run test:stress` from this directory. To check every loading width from 240 through 800px, run the full sweep.

```sh
STRESS_DENSE=1 vp run test:stress
```

Set `PLAYGROUND_URL` to use an existing server. The script writes one JSON file per browser under `test-results/stress/`. Set `AUDIT_OUTPUT` to keep a separate run.

Read `summary` for each example's largest height change and vertical movement. The field counts compare the configured example at 375px with the same markup after removing the optional Bones attributes and sizing overrides. Check `examples` for individual results. Each entry in `changes` gives the differences in x, y, width, and height from the current state to loaded. The `probes` section records isolated CSS cases and pixel samples.

The standard run compares 15 widths for loading, partial data, loaded content, and refresh. It also checks automatic inference at those widths, then tests RTL, larger inherited text, and a custom tint in dark mode at three widths. The full sweep expands the configured loading pass to 563 widths, including 1024 and 1280px.

The command fails on regressions such as collapsed bars, page overflow, or movement in Dashboard, Article, Data table, Profile, Cards, or the build status row at default settings. It also checks for movement in Width limits, Truncation, Responsive grid, and the equal columns in Flex sizing. It allows the auto-sized labels to change width. See the [stress test findings](stress-results.md) for known cases.

## Add an example

Export a named function from a file under [examples](examples). Register it in [the catalog](lib/catalog.ts). Render the same component for every data state and use a unique `data-check` label for each element you want to measure. Keep the initial loading state empty where the data belongs.

The [UI components](components/ui) come from the [shadcn/ui registry](https://ui.shadcn.com/r/styles/new-york-v4/card.json) with a local class name helper. See the [MIT license](components/ui/LICENSE). The examples use local copies of [Unsplash photographs](https://unsplash.com/license) and fictional customer records.
