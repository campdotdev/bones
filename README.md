# Bones

Show skeletons in the empty fields of your existing UI. Bones uses CSS and has no runtime dependencies.

Skeletons require [CSS `@scope`](https://caniuse.com/css-cascade-scope), nesting, `lh`, masks, and `color-mix()`. Browsers without `@scope` still show your content when it arrives.

```sh
npm install @camp.dev/bones
```

Import the stylesheet once. Put `data-bones` on the element that owns the request and set `aria-busy` while it loads.

```jsx
import "@camp.dev/bones/css";

function ProfileCard({ user, loading }) {
  return (
    <article data-bones aria-busy={loading}>
      <h2>{user?.name}</h2>
      <p data-bone-lines="3">{user?.bio}</p>
      <button>Follow</button>
    </article>
  );
}
```

The heading and paragraph get bars while empty. The button stays usable. If the name arrives first, its bar disappears immediately. Keep the previous data in place during a refresh to keep it readable.

## Use plain HTML

Without a bundler, link the stylesheet in the document head.

```html
<link rel="stylesheet" href="https://unpkg.com/@camp.dev/bones/src/css/bones.css" />
```

```html
<article data-bones aria-busy="true">
  <h2></h2>
  <p data-bone-lines="3"></p>
  <span>Joined</span>
  <time></time>
</article>
```

Fill the fields as data arrives. Set `aria-busy="false"` when the request finishes, including when it fails. Any fields that remain empty lose their bars.

## Choose what loads

Bones recognizes empty headings, paragraphs, `span`, `time`, and `dd`. Each nested `data-bones` region has its own busy state. For a single value, put both attributes on the field itself.

```html
<span data-bones aria-busy="true"></span>
```

Use `data-bone="text"` on other text fields, `data-bone="block"` on a sized box, or `data-bone="off"` to exclude a subtree.

```jsx
<div className="avatar" data-bone="block">
  {user?.avatar && <img src={user.avatar} alt="" width={64} height={64} />}
</div>
```

```css
.avatar {
  width: 64px;
  aspect-ratio: 1;
  border-radius: 50%;
  overflow: hidden;
}
```

An image removes the skeleton as soon as it enters the DOM. If the photo loads separately, give its wrapper its own `data-bones` and `aria-busy`. Decode the image before inserting it. Clear the busy state on success or failure.

Block skeletons use a solid background so overlapping shapes stay distinct. The default is the browser's `Canvas` color. For a custom card, set `--bone-surface` to the card's background color. Text bars still blend into their surroundings.

## Align a bar with nearby text

For a value inside a sentence, add `data-bone="inline"`. The bar matches the height of a lowercase x in the field's font.

```html
<div data-bones aria-busy="true"><span data-bone="inline" data-bone-width="3ch"></span> done</div>
```

Keep the default bar on a flex or grid badge that gets its height from the label. The inline bar relies on the surrounding text for line height.

## Add space beside a loading bar

To separate a dollar sign from the bar, put the amount in its own field. Give the bar a margin so the loaded amount stays next to the dollar sign.

```html
<div data-bones aria-busy="true">$<span class="amount"></span></div>
```

```css
.amount:empty::before {
  margin-inline-start: 0.25rem;
}
```

### Tailwind v4

Replace the `@camp.dev/bones/css` import with the following setup in your main stylesheet. The Tailwind entry point includes the base styles.

```css
@import "tailwindcss";
@import "@camp.dev/bones/tailwind";
```

Use `bone:ms-1` to add the margin to the text bar. The space disappears as soon as the amount arrives, even if other fields are still loading.

```jsx
<div data-bones aria-busy={loading}>
  $<span className="bone:ms-1">{amount}</span>
</div>
```

## Size text skeletons

```html
<article data-bones aria-busy="true">
  <h2 data-bone-lines="2" data-bone-reserve></h2>
  <p data-bone-lines="3"></p>
  <time data-bone-width="12ch" data-bone-radius="2px"></time>
</article>
```

`data-bone-lines` sets the number of bars while loading. The paragraph can shrink to one line as soon as its text arrives. The heading has `data-bone-reserve`, so it keeps at least two lines of space. Longer titles can still wrap.

To keep all configured line counts in a region, add `data-bone-reserve` beside `data-bones`. Use `data-bone-reserve="false"` on a field to let it shrink. Each nested region makes its own choice. Width and radius affect only the skeleton.

Browsers without typed `attr()` support line counts from 1 through 6. They use one line for larger counts and the default bar width and radius. CSS variables override attributes in every browser that supports Bones.

```html
<p data-bone-reserve style="--bone-lines: 8"></p>
<time style="--bone-width: 12ch"></time>
```

For plain text, reserved lines sit inside the field’s padding and borders. Remove `data-bone-reserve` to let the paragraph shrink after loading.

In a flex row, a percentage bar gives a content-sized field an initial width of `8ch`. The bar can shrink with the field. Use a length such as `6ch` when you know roughly how wide the label will be.

With Tailwind v4, a wide `flex-auto` label can leave a neighboring `flex-1` field with no room for its bar. Add a minimum width such as `min-w-8` to the field that needs to stay visible.

Set `--bone-base`, `--bone-highlight`, `--bone-radius`, and `--bone-duration` on any ancestor. Choose `bone-shimmer`, `bone-pulse`, or `none` with `--bone-animation`. Bones stops animating under reduced motion and forced colors.

## Reuse a component with Suspense

```jsx
async function Profile() {
  return <ProfileCard user={await fetchUser()} loading={false} />;
}

<Suspense fallback={<ProfileCard loading />}>
  <Profile />
</Suspense>;
```

The component must render its fields before the data arrives. For lists, map over `items ?? Array.from({ length: 3 })` to render three rows while waiting. An empty result array produces no rows.

## Know the limits

- CSS `:empty` treats whitespace as content. Keep empty fields free of spaces and child elements. Wrap the changing part of mixed text in its own `span`.
- Bones uses `::before` for text bars. If the field already uses it, put the value in an inner `span`.
- Bones leaves controls interactive. Disable unavailable actions or apply `inert` to a fallback that nobody should interact with.

## Upgrade from 0.5

Add `data-bones` beside `aria-busy`. Remove placeholder text and transparent images. Populated content now stays visible. Move block markers to empty wrappers that have dimensions.

| Previous markup                       | Replacement                                                         |
| ------------------------------------- | ------------------------------------------------------------------- |
| `data-bones-type="text"` or `"block"` | `data-bone="text"` or `"block"`                                     |
| `data-bones-auto="off"`               | `data-bone="off"` to exclude the subtree, including explicit fields |
| `data-bones-length="9"`               | `data-bone-width="9ch"`                                             |
| `data-bones-lines="3"`                | `data-bone-lines="3"` for three bars while loading                  |
| `data-bones-animate="pulse"`          | `--bone-animation: bone-pulse`                                      |

See the [examples](apps/docs/content/docs/examples.mdx) and [attribute reference](apps/docs/content/docs/api/attributes.mdx).

## Development

```sh
vp install
cd packages/bones
vp exec playwright install chromium firefox webkit
vp test --run
```

Open [the playground](packages/bones/sandbox/auto.html) to try first load, partial data, and refresh without a server.

Run the [framework integration tests](experiments/README.md) to compare loading and loaded layouts in Chromium, Firefox and WebKit. CI runs the same sites on pull requests and pushes to `main`. Download `bones-integration-results` from the workflow run for screenshots and layout measurements.
