# Bones integration tests

Run real sites against the local [Bones stylesheet](../packages/bones/src/css/bones.css). The sites share an in-memory SQLite database with five fictional team members. No accounts or external services are required after installation.

## Reproduce the run

Use Vite+ and Node 26.5.0 (the version tested). This directory has its own lockfile so the framework versions can change independently of the docs site. Run these commands from `experiments/`.

```sh
vp install --frozen-lockfile
vp exec playwright install chromium firefox webkit
vp run build
vp run verify
```

Open `test-results/report.html` to filter by site or browser and expand rows with screenshots. The report embeds the images and works offline. The runner also saves `test-results/results.json` and failure screenshots. If a check fails, run `node report.mjs` to generate the report from the current results.

### Read a CI report

The [CI workflow](../.github/workflows/ci.yml) runs **Bones: Framework integrations** on pull requests and pushes to `main`. It installs this workspace from its own lockfile and builds the three framework sites once for all browsers.

Download `bones-integration-results` from the workflow run within 14 days. Open `report.html` and filter by **Failed** to find the browser, scenario, viewport width and assertion. The artifact also includes `results.json` and any failure screenshots. If the job stops before it records a scenario, check the job log instead.

### Try a site locally

Rebuild after changing the stylesheet or site source. The build copies the docs’ [shadcn Card](../apps/docs/components/ui/card.tsx) and [Table](../apps/docs/components/ui/table.tsx) into an ignored directory and adjusts their utility import. The experiments use the same components for pending and loaded data.

To try the sites manually, run `vp run start`. Use `LAB_PORT` to change the first of four consecutive loopback ports. On profile pages, append `?run=long`, `?run=rtl`, `?run=empty`, `?run=error` or `?run=fast` to change the response. The RTL tests also set the document direction. Manual requests normally take 1.5 seconds.

| Local URL                                                                                   | What it exercises                                                                                                            |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| [Next.js profile](http://127.0.0.1:4381/)                                                   | App Router streams a Server Component through a Suspense boundary.                                                           |
| [Astro profile](http://127.0.0.1:4382/)                                                     | A deferred server island replaces its fallback with a rendered React card.                                                   |
| [Next.js Query](http://127.0.0.1:4381/query) and [Astro Query](http://127.0.0.1:4382/query) | TanStack Query fetches after hydration, keeps data during refresh and retries on demand.                                     |
| [Next.js directory](http://127.0.0.1:4381/team)                                             | The server fills the query cache with the total. The browser loads the rows and keeps them on a failed refresh.              |
| [SvelteKit](http://127.0.0.1:4383/)                                                         | A server load function streams a promise into an await block. The link repeats the transition during client navigation.      |
| [htmx](http://127.0.0.1:4380/htmx)                                                          | An HTML fragment replaces the card. A failed request clears the busy state before retry.                                     |
| [Plain JavaScript](http://127.0.0.1:4380/plain)                                             | Fetch and AbortController cancel an obsolete request when you select Next member.                                            |
| [HTML](http://127.0.0.1:4380/html)                                                          | The server waits for the database and returns the populated card without scripts.                                            |
| [Vue](http://127.0.0.1:4380/vue)                                                            | A list and a nested total finish independently. Try one, three or five rows with `?run=short`, `?run=normal` or `?run=long`. |
| [Shadow DOM](http://127.0.0.1:4380/shadow?local)                                            | Remove `?local` to see what happens when only the document imports Bones.                                                    |

## Findings from December 31, 2026

All 59 scenarios passed in each of Chromium 161, Firefox 162 and WebKit 27.2 on macOS. Some cases deliberately reproduce a limitation. Passing means the assertions held for these examples.

- **Short profiles.** Across seven loading paths, two widths and three engines, every expected field painted. The card height and measured field positions and sizes stayed unchanged. After loading, all 42 screenshots matched pixel for pixel when we removed `data-bones`. The zero seat count rendered as text.
- **Long profiles.** At 320px, the long name and bio added 70px to the shadcn cards and 48px to the other profile cards. The Arabic sample added 22px. In the [reserved version](http://127.0.0.1:4380/plain?reserve&run=long), two name lines and four bio lines kept all three samples level. That made the short card 327px tall instead of 257px. Reserve space where predictable height matters more than density.
- **Tables.** With automatic widths, the seats column moved about 26–27px on a 320px viewport and 44px on a 960px viewport. The table height stayed constant. A fixed layout and an explicit seats column width eliminated the movement. Check that Tailwind scans the files containing those utilities.
- **Lists.** Three estimated rows matched three results. One result shrank the Vue directory by 110px and five grew it by 110px. A fixed page size or a reserved container can help if content below the list must stay still.
- **DOM boundaries.** Put `data-bone="text"` on empty shadcn titles and table cells. Keep each independent request in its own busy region. A document stylesheet painted neither field in the shadow root. Importing Bones inside it painted both.
- **JavaScript disabled.** The empty HTML card still painted skeletons. It could not fetch its own data. The separate server-rendered page delivered real content without a client script.

## How the checks work

[The fixture](fixture.mjs) holds each selected request until [the browser test](verify.mjs) measures the pending UI. Tests release the response with a selected record, no record or HTTP 503. This also lets the tests reverse completion order and inspect cached values during refresh.

[The measurements](measure.mjs) inspect the DOM and computed styles, check overflow, and record changes in element boxes in CSS pixels. For ordinary profiles and the table, the test compares each pending field with a transparent fill and compares the loaded panel with its region marker removed. Motion is checked before freezing screenshots. The 320px runs use dark mode and reduced motion. The 375px and 960px runs use light mode and normal motion.

These measurements compare two states. They do not measure cumulative layout shift. System fonts, local loopback traffic and desktop browser engines leave other fonts, physical mobile devices, buffering proxies and assistive technology untested. For more component variations, see [the React adoption tests](../apps/docs/dx/README.md).
