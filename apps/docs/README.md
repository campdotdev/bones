# Bones docs and playground

Run `vp install` and `vp run docs` from the repository root. Open the local URL printed by Next.js. Choose **Playground** in the sidebar to browse the gallery at `/playground/gallery`. The `vp run demo` command starts the same site.

## Browse the gallery

Open **Gallery** in the sidebar to browse loaded examples. Choose a category such as **shadcn/ui** or **Edge cases**. Turn on **Show skeletons** to see the loading layouts. Select a card to inspect it. Go back to return to the same category and view.

In **Scenarios**, open **Stay details** to see the price arrive before the photo. **Sales overview** loads totals before the chart. **Product shelf** loads photos separately. In **Restaurant availability**, choose a time while the second restaurant checks its tables.

## Inspect an example

1. Select an example or press `/` to search. Use the arrows beside the title to browse the filtered gallery. Copy the page URL to share an example.
2. In **Compare**, select **Play demo** to load the example in stages. Pause, drag the timeline, or select a step to inspect it. Select **Replay** to run the sequence again. On small screens, press and hold **Hold to compare** to see the loaded version.
3. Select a device width or use the ruler to set a custom width. Use the **Loading** menu to try other states such as **Refreshing**, **Empty**, and **Error**.
4. Select **Code** to see the live example beside its source. On narrow screens, the source appears first. Long lines wrap automatically.
5. In **Component**, hover over a field to highlight its JSX. Select the field or its code to keep both highlighted. Press Escape to clear the selection. **Setup** shows how TanStack Query passes data to the component and sets `aria-busy`.

The timeline controls when each field appears, including individual rows and images. To try real requests, open **Examples → Use TanStack Query** at `/examples#use-tanstack-query`. Select **Refresh** to fetch the project again while the previous values stay visible.

Under **Edge cases**, open **Unmarked slots** to see why Bones skips unmarked divs. Compare the original shadcn card with a version that sets the title width and description line count.

## Check skeleton sizing

Open **Social feed** at **Tablet** width. The caption uses `data-bone-lines="2"` and shrinks to one line when its text arrives. In **Typography**, the paragraph adds `data-bone-reserve` to keep its space.

Open **Article** and switch between **Tablet** and **Mobile**. Here, the whole region uses `data-bone-reserve`. The headline keeps two lines of space. Below 390px, a container query changes the paragraph minimum from three lines to five. In **Compare**, check where the second paragraph starts in each pane.

Open **Typography** to inspect a percentage width and a custom bar radius. Browsers without typed `attr()` use the default width and radius. **Dashboard**, **Profile**, and the **Tailwind** examples use `data-bone-width` with [CSS variable fallbacks](app/playground/examples.css).

Open **Flex and grid** and set a custom width of 240px. The first row pairs a two-line field with a badge that sizes itself around a percentage bar. The labels below can still wrap onto a different row when the text arrives.

In **Tailwind**, open **Flex sizing** at 240px. Compare the equal columns in `flex-1` with the labels in `flex-auto`. In the mixed row, `min-w-8` keeps the count visible. Try **Truncation** at the same width to see how `min-w-0` lets the filename shrink. Widen **Width limits** to see where the second bar stops growing. In **Responsive grid**, drag the ruler past 360px and 640px to change the column count.

Open **Type and spacing** to inspect a padded field that reserves two lines. In **Media**, each photo keeps its own busy state until it decodes. See [the shared photo helper](examples/shared.tsx) for the image handling.

## Run the checks

From the repository root, run the unit tests and build the site before running browser tests.

```sh
vp run --filter bones-docs test -- --run
vp run --filter bones-docs build
cd apps/docs
vp exec playwright install chromium firefox webkit
vp run test:browser
```

To test an existing server, run `PLAYGROUND_URL=http://localhost:3000 vp run test:browser` from this directory. The browser suite checks the real stylesheet against every example. It also checks the dashboard at several viewport widths, reduced motion, and the playground controls.

## Test existing React components

Run `vp run test:dx` from this directory after installing the browsers. This suite uses the public Bones stylesheet and Tailwind without the playground’s CSS. See the [integration audit](dx/README.md) for the changes each component needed and the layout shifts that remained.

## Run the stress tests

After building the site and installing the browsers, run `vp run test:stress` from this directory. To check every loading width from 240 through 800px, run the full sweep.

```sh
STRESS_DENSE=1 vp run test:stress
```

Set `PLAYGROUND_URL` to use an existing server. The script writes one JSON file per browser under `test-results/stress/`. Set `AUDIT_OUTPUT` to keep a separate run.

Read `summary` for each example's largest height change and vertical movement. The field counts compare the configured example at 375px with the same markup after removing the optional Bones attributes and sizing overrides. Check `examples` for individual results. Each entry in `changes` gives the differences in x, y, width, and height from the current state to loaded. The `probes` section records isolated CSS cases and pixel samples.

The standard run compares 15 widths for loading, partial data, loaded content, and refresh. It also checks automatic inference at those widths, then tests RTL, larger inherited text, and a custom tint in dark mode at three widths. The full sweep expands the configured loading pass to 563 widths, including 1024 and 1280px.

The command fails on regressions such as collapsed bars, page overflow, or movement in Dashboard, Article, Data table, Profile, Cards, or the build status row at default settings. It also checks for movement in Width limits, Truncation, Responsive grid, and the equal columns in Flex sizing. It allows the auto-sized labels to change width. See the [stress test findings](stress-results.md) for known cases.

## Add an example

Export a named function from a file under [examples](examples). Register it in [the catalog](lib/catalog.ts). Give the component optional data props and leave missing fields empty. Use a unique `data-check` label for each element you want to measure.

Add sample responses in [data.ts](examples/data.ts) and list the matching prop names in [requests.ts](examples/queries/requests.ts). Setup starts the queries in parallel. The [timeline](examples/playback.tsx) uses the listed order to show partial data. For custom loading behavior, provide a panel in `examples/queries/<example-id>.tsx` and handle its stages in the timeline.

The [UI components](components/ui) adapt [shadcn/ui](https://ui.shadcn.com/) to the Mono theme. Interactive components use [Base UI](https://base-ui.com/). See the [MIT license](components/ui/LICENSE). The examples use local copies of [Unsplash photographs](https://unsplash.com/license) and fictional customer records.
