# Where Bones changes the layout

## Tailwind v4

The production sweep covered 29 examples in Chromium 151, Firefox 153, and WebKit 26.5. Across 54,984 comparisons, no skeleton collapsed. **20 examples kept every measured position and size across all 563 default loading widths in all three engines.** These measurements compare the loading and loaded states. They do not capture movement between frames.

**Width limits**, **Truncation**, and **Responsive grid** stayed stable. In **Flex sizing**, the `flex-1` columns stayed equal. The boundary between the `flex-auto` labels moved by up to 47px when the text arrived. All three rows kept their height.

At 240px, `min-w-8` kept the count in the mixed row at 32px. Without a minimum, a wide `flex-auto` neighbor can take all the available space. Applying a minimum to every skeleton also widened `w-0` fields and caused overflow in tight rows. Set the minimum on the field that needs it.

## Earlier sizing and image fixes

The production sweep made 47,400 comparisons across Chromium, Firefox, and WebKit. **17 of 25 examples kept every measured position and size across all 563 loading widths in all three engines.** Profile and Cards joined the 15 stable examples from the original run.

| Case                                                     | Original behavior          | Current behavior                                                |
| -------------------------------------------------------- | -------------------------- | --------------------------------------------------------------- |
| Content-sized badge with a 50% bar                       | The bar disappeared        | The bar measured about 36px inside the badge                    |
| Two-line field in a 50px flex slot                       | The bar disappeared        | Both lines filled the slot, and the 40px grid control still fit |
| Padded paragraph                                         | Shrank by 22px             | Stayed at 94px                                                  |
| Inline field with `--bone-lines: 3` in a reserved region | Its row shrank by 48px     | Stayed at 72px                                                  |
| Profile counts in Firefox                                | Shrank by 31px below 300px | The counts stayed on one row                                    |
| Cards footer                                             | Shrank by 2–3px            | The badge kept the same baseline alignment                      |

The new build status row in **Flex and grid** stayed level throughout the sweep. The wrapping labels below it can still push the grid down by 52px. A visible bar gives the flex item a width during loading, but the final label can take more space.

A separate test held image decoding open after the parent request finished. All three photos in **Media** kept their own skeletons. Releasing the decode promises revealed all three images.

## Original findings

The following sections describe the baseline before these changes. The December 14, 2026 production run covered 25 examples in Chromium 151, Firefox 153, and WebKit 26.5. **15 examples kept every measured position and size across all three engines and all 563 loading widths.** The others include deliberate demonstrations of wrapping, whitespace, and unsupported markup.

The most important failures came from small cases outside the playground. All three engines can lose a bar in a flex row or release reserved space on an inline field. The [isolated tests](scripts/probe.mjs) reproduce these cases without the demo's CSS.

### Where a bar disappears

A percentage needs a width to resolve against. A badge that sizes itself from its contents can depend on the same bar for its own width. In the test, the badge kept its 18px of padding and borders, but the bar inside measured 0px.

| Field                                                               | Result                                                        | Working control                                     |
| ------------------------------------------------------------------- | ------------------------------------------------------------- | --------------------------------------------------- |
| Inline flex badge with `width: fit-content` and `--bone-width: 50%` | 0px bar in all engines                                        | `--bone-width: 6ch` produced a 53px bar             |
| Same badge with `data-bone-width="50%"`                             | 0px bar in Chromium and WebKit. Firefox used the 8ch fallback | A length in `ch` gives the badge an intrinsic width |
| Flex item with `data-bone-lines="2"`                                | 0px wide and 48px tall                                        | A field with `flex: 1` filled the available row     |
| Inline `span` marked as a block                                     | The empty span had no box despite a 48px width and height     | A block-level wrapper occupied 48 × 48px            |

A global minimum width would also affect small fields that already work. The test's 40px grid column correctly shrank the default bar to 40px. The flex case needs a test for both visible paint and narrow columns before changing the default.

### Where reserved space disappears

The tests use a 24px line height and three reserved lines. The loaded value is `Ok`.

- **Inline field under a reserved region.** A `span` with `--bone-lines: 3` took 72px while empty. Its row shrank to 24px after loading. The inline element ignored its minimum block size. Both `data-bone-lines="3"` and a local `data-bone-reserve` with the variable kept the row at 72px. This difference matters for responsive CSS overrides.
- **Padding and borders.** A paragraph with `box-sizing: border-box`, 10px padding, and a 1px border shrank from 94px to 72px. The empty bar itself took three lines inside the padding. The loaded minimum included the padding and border. Moving the padding and border to the parent kept the outer box at 94px. The `content-box` control also held at 94px.

### How much markup the examples need

At 375px, the three engines agreed on all 145 configured skeletons. Removing the optional field attributes and sizing variables kept **113 of 117 text bars**. The four missing bars were shadcn card titles and descriptions rendered as generic `div` elements. All 28 block skeletons lost their block treatment. Sixteen extra text bars appeared, including bars in avatar spans and an empty coupon field that had opted out.

This experiment kept the existing component structure, application CSS, `data-bones` regions, and busy states. It measures how much the annotations contribute to this collection. It cannot estimate coverage for arbitrary React components. A text bar also says little about sizing. At 375px, Article grew by 124px without hints and stayed level with them.

### Which examples move

The table lists the largest vertical changes from loading to loaded. Positive values mean the content below moved down. The tests compare the root and each named landmark relative to its preview. They round differences to the nearest CSS pixel. These are snapshots of two states. They do not measure cumulative layout shift or every intermediate frame.

| Example              | Observation                                                                                                                                    |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Type and spacing     | The end of the article moved down 154px at 240px and 35px at 375px. The text outgrew its minimum.                                              |
| Unmarked slots       | The second heading moved down as much as 54px. The original shadcn slots were empty generic elements.                                          |
| Flex and grid        | The grid moved down up to 52px when the last pill wrapped. The affected widths were 346–398px in Chromium and WebKit and 390–398px in Firefox. |
| Accordion and dialog | The action moved up 21–42px. The open paragraph estimated more lines than its text needed.                                                     |
| Badges               | The following row moved up 32px at 279–301px and 474–508px. A different number of labels fit on each line. Individual badge heights matched.   |
| Profile              | Firefox moved the bottom edge up 31px at 240–299px. The count fields used the default width because this build lacked typed `attr()`.          |
| Social feed          | The actions moved up 21px when the caption released an unused line, as intended.                                                               |
| Long text and RTL    | The example gained or lost one 21px line as text wrapped.                                                                                      |
| Whitespace           | The icon label moved down 21px. A single space kept the preceding field from matching `:empty`.                                                |
| Cards                | The footer shrank by 2–3px. The enclosing line used a different baseline for the empty inline flex badge.                                      |

Dashboard, Storefront, Inbox, Settings, Article, Data table, Typography, Avatars, Media, Form controls, Navigation, Nested requests, Mixed content, Mixed themes, and Pseudo-elements kept their measured geometry. Stable geometry can hide a missing bar or a conflicting `::before`. At a larger inherited font size of 21px, Article grew by 104px in a 280px frame.

#### Follow-up experiments

Temporary styles in the development playground isolated two small fixes. A `--bone-width: 3ch` fallback on the profile counts eliminated the Firefox shift across all 60 affected widths. Setting `vertical-align: middle` on the card badge eliminated the footer height difference throughout 240–800px in every engine.

Increasing the last flex pill's estimate to 14ch shifted the problem to wider frames. Chromium and WebKit then wrapped the loading row too early at 399–448px. A larger default would trade one failure for another.

### Loading and repainting

- All 300 viewport checks fit horizontally. No configured example collapsed a measured bar. The dashboard without field hints overflowed by 30px at 240px.
- Loaded and refreshing landmarks agreed with the loaded reference. The separate request in Nested requests kept its own pending field. The isolated checks also covered zero, comments, whitespace, retries, and excluded subtrees.
- A scrollable multi-column list toggled 1,000 fields through 12 state changes per engine. Every busy pass produced 1,000 bars. Every idle pass cleared them. This checks correctness under load without setting a frame-rate target.
- A block stopped painting as soon as an image entered the DOM, before the image decoded. A component that needs the skeleton until decode can preload the image and insert it when ready.
- Pixel samples on both sides of a black-and-white boundary matched inside the block. Text bars preserved the underlying contrast. This held for static, shimmer, and pulse in light and dark themes.

The [playground instructions](README.md#run-the-stress-tests) describe the full sweep and the raw results.
