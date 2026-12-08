<div align="center">

<img src="https://cdn.jsdelivr.net/gh/Terencesun/botchi@master/docs/images/hero.png" alt="botchi — deterministic 2D bot avatars from any string" width="100%" />

# botchi

**Any string becomes a deterministic 2D bot avatar.** No uploads, no network calls, no dependencies.

[![npm version](https://img.shields.io/npm/v/@terencesun/botchi.svg)](https://www.npmjs.com/package/@terencesun/botchi)
[![CI](https://github.com/Terencesun/botchi/actions/workflows/ci.yml/badge.svg)](https://github.com/Terencesun/botchi/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/@terencesun/botchi.svg)](./LICENSE)

[Live playground](https://terencesun.github.io/botchi/) · [中文说明](./README.zh-CN.md)

</div>

```
"alice"  →  a sakura-colored bot with a heart body
"alice"  →  always the same bot
"bob"    →  somebody else
```

## Why

- **Deterministic.** The same string always yields the same face — stable across reloads, servers and sessions.
- **Zero dependencies.** A tiny, fully typed package (ESM + CJS) with nothing to audit and nothing to keep updated.
- **Works everywhere.** Pure functions emit static SVG strings for SSR, emails and `<img>`; a `<bot-chi>` web component renders animated avatars in the browser.
- **SSR safe.** Importing the core never touches `HTMLElement`, `window` or `document`.
- **Fully tweakable.** Every derived numeric value, plus the shape id, can be overridden per seed.
- **No uploads.** Avatars are generated from text, so there is no image storage, no moderation and no privacy surface.

## Install

```bash
npm install @terencesun/botchi
# pnpm add @terencesun/botchi
# yarn add @terencesun/botchi
```

## Quick start

### Animated web component

```html
<script type="module" src="https://esm.sh/@terencesun/botchi/element"></script>

<bot-chi seed="alice" size="64"></bot-chi>
<bot-chi seed="user_1024" size="96"></bot-chi>
```

Or with a bundler:

```js
import "@terencesun/botchi/element";

const avatar = document.createElement("bot-chi");
avatar.setAttribute("seed", "alice");
avatar.setAttribute("size", "64");
document.body.append(avatar);
```

The element is registered automatically on import. `defineBotchi("my-avatar")` lets you register it under a custom tag, and repeated calls are safe.

### Static SVG (SSR, email, `<img>`)

```js
import { botchiSVG } from "@terencesun/botchi";

const svg = botchiSVG("alice", { size: 64 });
// => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="64" …>…</svg>'
```

Works in Node, Deno, Bun and edge runtimes — no DOM required.

### React

```jsx
import { botchiSVG } from "@terencesun/botchi";

function Botchi({ seed, size = 64 }) {
  return (
    <span
      style={{ display: "inline-block", width: size, height: size, lineHeight: 0 }}
      dangerouslySetInnerHTML={{ __html: botchiSVG(seed, { size }) }}
    />
  );
}
```

Prefer animations in React? Import `@terencesun/botchi/element` once and render `<bot-chi seed={seed} size={size} />`.

## API

### `botchiSVG(seed, options?)`

Returns a static SVG string. No scripts, no animation — safe for SSR, email templates, or a data URI in `img.src`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `seed` | `string` | — | The input string. Trimmed, case-sensitive. |
| `options.size` | `number` | `64` | Rendered width/height in pixels. Presentation only. |
| `options.label` | `string` | same as `seed` | Content of `aria-label`. |
| `options.overrides` | `object` | — | Partial parameter overrides, see below. |

### `botchiParams(seed, overrides?)`

Returns every parameter derived from the seed. Handy for debug panels, snapshots or business logic.

```js
{
  seed: "alice",
  hash: 5362406339886626,
  color: { h: 330, s: 73, l: 68, name: "樱花", css: "hsl(330, 73%, 68%)" },
  shape: {
    id: "heart", name: "心", family: "petal", familyName: "花瓣",
    type: "path", k: 0, amp: 0, r: 1, sx: 1, rot: -2
  },
  eye: { scale: 0.98, gap: 0.92, height: 4 },
  motion: {
    breath: 3.26, blink: 7.49, delay: 1.01,
    sway: 1, swayDur: 6.9, hop: 9.75, hopDelay: 2.16, gaze: 10.83
  }
}
```

### `botchiShapes`

The shape catalog, useful for building pickers without hardcoding ids.

```js
import { botchiShapes } from "@terencesun/botchi";
// [{ id, name, type, family, familyName }, …]
```

### `<bot-chi>`

| Attribute | Default | Description |
| --- | --- | --- |
| `seed` | `""` | The input string. |
| `size` | `64` | Pixel size, applied as the `--bc-size` CSS variable; external `width`/`height` win. |
| `label` | same as `seed` | Accessible label, written to `aria-label`. An `aria-label` you set yourself is preserved. |
| `overrides` | — | JSON string of overrides. The `el.overrides` property accepts and returns a plain object. |

The element renders into Shadow DOM, so styles are isolated, and the host automatically gets `role="img"`.

```html
<bot-chi
  seed="alice"
  size="64"
  overrides='{"shape":{"id":"star"},"color":{"h":210}}'
></bot-chi>
```

```js
document.querySelector("bot-chi").overrides = { motion: { hop: 4 } };
```

### `BotchiElement` and `defineBotchi(tagName?)`

Exported from `@terencesun/botchi/element` for manual registration or subclassing:

```js
import { BotchiElement, defineBotchi } from "@terencesun/botchi/element";

defineBotchi("fancy-avatar");
// customElements.define("other-avatar", BotchiElement);
```

## Overrides

`overrides` is a partial copy of the derived parameters. Only the fields you pass are replaced; everything else keeps following the seed. Merging is shallow per group, unknown fields are ignored, and non-numeric values are dropped. `shape.id` must be one of the ten built-in shapes. Switching `shape.id` resets any geometry field you did not patch to the new shape's preset.

```js
botchiSVG("alice", {
  overrides: {
    shape: { id: "star", rot: 12 },
    color: { h: 210, s: 80, l: 60 },
    eye: { scale: 1.15, gap: 1.1, height: 2 },
    motion: { hop: 6, gaze: 8 },
  },
});
```

| Group | Field | Description |
| --- | --- | --- |
| `shape` | `id` | `circle`, `squircle`, `oval`, `cloud`, `flower`, `heart`, `leaf`, `star`, `peanut`, `spark` |
|  | `k` | Lobe count, blob shapes only |
|  | `amp` | Outline amplitude, blob shapes only |
|  | `r` | Base radius (≈ 0.5–1.05) |
|  | `sx` | Horizontal stretch (≈ 0.7–1.3) |
|  | `rot` | Rotation in degrees |
| `color` | `h` / `s` / `l` | Hue 0–360, saturation and lightness percentages; rounded |
| `eye` | `scale` | Eye scale (1 = 15×21) |
|  | `gap` | Eye spacing multiplier |
|  | `height` | Vertical offset in viewBox units |
| `motion` | `breath`, `blink`, `delay`, `sway`, `swayDur`, `hop`, `hopDelay`, `gaze` | Animation periods and phases in seconds (degrees for `sway`) |

<div align="center">
<img src="https://cdn.jsdelivr.net/gh/Terencesun/botchi@master/docs/images/params.png" alt="Parameter panel with overridden fields highlighted" width="300" />
</div>

The same seed with the same overrides is the only reproducible combination.

## One seed, any size

`size` is purely presentational — it never enters the derivation.

<div align="center">
<img src="https://cdn.jsdelivr.net/gh/Terencesun/botchi@master/docs/images/sizes.png" alt="The same avatar rendered at 32, 72, 128 and 240 pixels" width="640" />
</div>

## A wall of seeds

Each cell below is a different seed; the motion periods and phases differ too, so they never move in lockstep.

<div align="center">
<img src="https://cdn.jsdelivr.net/gh/Terencesun/botchi@master/docs/images/gallery.gif" alt="Animated wall of 16 deterministic bot avatars" width="720" />
</div>

## How it works

```
seed.trim()
  → cyrb53 hash
  → mulberry32 PRNG
  → shape family (soft 50% / petal 30% / exotic 20%)
  → outline modulation (lobes, amplitude, stretch, tilt)
  → one of 16 hand-tuned palettes ± 12° hue jitter
  → eye scale / gap / height
  → animation periods
```

- **Shapes:** circle, squircle, oval, cloud, flower, heart, leaf, star, peanut, spark
- **Style:** flat single-color body with ink-black capsule eyes on a transparent background
- **Color:** hand-picked palettes with lightness clamped to 50–68% so the black eyes always keep contrast
- **Determinism:** identical strings (same case, same content) always produce the same avatar; `size` never affects derivation

## Animations

All idle animation is CSS-driven, so a wall of dozens of avatars stays smooth; only eye tracking adds a page-wide `pointermove` listener:

- breathing and blinking (occasional double blinks)
- gentle swaying
- a small squash-and-stretch hop every 9–15 seconds
- idle gaze wandering until the pointer first moves
- pointer tracking that follows the cursor anywhere on the page

Periods, amplitudes and phases are derived from the seed, so avatars never move in lockstep. Everything stops under `prefers-reduced-motion: reduce`.

## Playground

<div align="center">
<img src="https://cdn.jsdelivr.net/gh/Terencesun/botchi@master/docs/images/playground.png" alt="The botchi playground" width="900" />
</div>

Run it locally:

```bash
pnpm install
pnpm dev          # http://localhost:5173
```

## Browser support

- `@terencesun/botchi/element` needs `customElements`, Shadow DOM and CSS custom properties on top of ES2020 syntax: Chrome 80+, Safari 13.1+, Firefox 72+
- `@terencesun/botchi` (core) has no DOM requirements and runs wherever ES2020 does (Node 18+ per `engines`)
- Static SVG contains no scripts, so it can be embedded in emails and third-party pages

## Known limits

- Randomness comes from the string hash, with no semantic parsing (`"fire"` will not be red)
- Overrides are partial: unspecified fields still follow the seed, so the same seed with different overrides gives different avatars
- Numeric overrides are not clamped (the playground's min/max are hints only); extreme values can push shapes outside the canvas
- Changing the palette, shape catalog or hash algorithm changes existing avatars — treat that as a breaking change

## License

[MIT](./LICENSE) © Terencesun
