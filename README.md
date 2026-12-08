<div align="center">

<img src="https://cdn.jsdelivr.net/gh/Terencesun/bot-avatar@main/docs/images/hero.png" alt="bot-avatar — deterministic 2D bot avatars from any string" width="100%" />

# bot-avatar

**Any string becomes a deterministic 2D bot avatar.** No uploads, no network calls, no dependencies.

[![npm version](https://img.shields.io/npm/v/bot-avatar.svg)](https://www.npmjs.com/package/bot-avatar)
[![CI](https://github.com/Terencesun/bot-avatar/actions/workflows/ci.yml/badge.svg)](https://github.com/Terencesun/bot-avatar/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/bot-avatar.svg)](./LICENSE)

[Live playground](https://terencesun.github.io/bot-avatar/) · [中文说明](./README.zh-CN.md)

</div>

```
"alice"  →  a sakura-colored bot with a heart body
"alice"  →  always the same bot
"bob"    →  somebody else
```

## Why

- **Deterministic.** The same string always yields the same face — stable across reloads, servers and sessions.
- **Zero dependencies.** A tiny, fully typed package (ESM + CJS) with nothing to audit and nothing to keep updated.
- **Works everywhere.** Pure functions emit static SVG strings for SSR, emails and `<img>`; a `<bot-avatar>` web component renders animated avatars in the browser.
- **SSR safe.** Importing the core never touches `HTMLElement`, `window` or `document`.
- **Fully tweakable.** Every derived numeric value, plus the shape id, can be overridden per seed.
- **No uploads.** Avatars are generated from text, so there is no image storage, no moderation and no privacy surface.

## Install

```bash
npm install bot-avatar
# pnpm add bot-avatar
# yarn add bot-avatar
```

## Quick start

### Animated web component

```html
<script type="module" src="https://esm.sh/bot-avatar/element"></script>

<bot-avatar seed="alice" size="64"></bot-avatar>
<bot-avatar seed="user_1024" size="96"></bot-avatar>
```

Or with a bundler:

```js
import "bot-avatar/element";

const avatar = document.createElement("bot-avatar");
avatar.setAttribute("seed", "alice");
avatar.setAttribute("size", "64");
document.body.append(avatar);
```

The element is registered automatically on import. `defineBotAvatar("my-avatar")` lets you register it under a custom tag, and repeated calls are safe.

### Static SVG (SSR, email, `<img>`)

```js
import { botAvatarSVG } from "bot-avatar";

const svg = botAvatarSVG("alice", { size: 64 });
// => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="64" …>…</svg>'
```

Works in Node, Deno, Bun and edge runtimes — no DOM required.

### React

```jsx
import { botAvatarSVG } from "bot-avatar";

function BotAvatar({ seed, size = 64 }) {
  return (
    <span
      style={{ display: "inline-block", width: size, height: size, lineHeight: 0 }}
      dangerouslySetInnerHTML={{ __html: botAvatarSVG(seed, { size }) }}
    />
  );
}
```

Prefer animations in React? Import `bot-avatar/element` once and render `<bot-avatar seed={seed} size={size} />`.

## API

### `botAvatarSVG(seed, options?)`

Returns a static SVG string. No scripts, no animation — safe for SSR, email templates, or a data URI in `img.src`.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `seed` | `string` | — | The input string. Trimmed, case-sensitive. |
| `options.size` | `number` | `64` | Rendered width/height in pixels. Presentation only. |
| `options.label` | `string` | same as `seed` | Content of `aria-label`. |
| `options.overrides` | `object` | — | Partial parameter overrides, see below. |

### `botAvatarParams(seed, overrides?)`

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

### `botAvatarShapes`

The shape catalog, useful for building pickers without hardcoding ids.

```js
import { botAvatarShapes } from "bot-avatar";
// [{ id, name, type, family, familyName }, …]
```

### `<bot-avatar>`

| Attribute | Default | Description |
| --- | --- | --- |
| `seed` | `""` | The input string. |
| `size` | `64` | Pixel size, applied as the `--ba-size` CSS variable; external `width`/`height` win. |
| `label` | same as `seed` | Accessible label, written to `aria-label`. An `aria-label` you set yourself is preserved. |
| `overrides` | — | JSON string of overrides. The `el.overrides` property accepts and returns a plain object. |

The element renders into Shadow DOM, so styles are isolated, and the host automatically gets `role="img"`.

```html
<bot-avatar
  seed="alice"
  size="64"
  overrides='{"shape":{"id":"star"},"color":{"h":210}}'
></bot-avatar>
```

```js
document.querySelector("bot-avatar").overrides = { motion: { hop: 4 } };
```

### `BotAvatarElement` and `defineBotAvatar(tagName?)`

Exported from `bot-avatar/element` for manual registration or subclassing:

```js
import { BotAvatarElement, defineBotAvatar } from "bot-avatar/element";

defineBotAvatar("fancy-avatar");
// customElements.define("other-avatar", BotAvatarElement);
```

## Overrides

`overrides` is a partial copy of the derived parameters. Only the fields you pass are replaced; everything else keeps following the seed. Merging is shallow per group, unknown fields are ignored, and non-numeric values are dropped. `shape.id` must be one of the ten built-in shapes. Switching `shape.id` resets any geometry field you did not patch to the new shape's preset.

```js
botAvatarSVG("alice", {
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
<img src="https://cdn.jsdelivr.net/gh/Terencesun/bot-avatar@main/docs/images/params.png" alt="Parameter panel with overridden fields highlighted" width="300" />
</div>

The same seed with the same overrides is the only reproducible combination.

## One seed, any size

`size` is purely presentational — it never enters the derivation.

<div align="center">
<img src="https://cdn.jsdelivr.net/gh/Terencesun/bot-avatar@main/docs/images/sizes.png" alt="The same avatar rendered at 32, 72, 128 and 240 pixels" width="640" />
</div>

## A wall of seeds

Each cell below is a different seed; the motion periods and phases differ too, so they never move in lockstep.

<div align="center">
<img src="https://cdn.jsdelivr.net/gh/Terencesun/bot-avatar@main/docs/images/gallery.gif" alt="Animated wall of 16 deterministic bot avatars" width="720" />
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

All idle animation is CSS-driven, so a wall of dozens of avatars stays smooth; only pointer tracking adds a `pointermove` listener while hovered:

- breathing and blinking (occasional double blinks)
- gentle swaying
- a small squash-and-stretch hop every 9–15 seconds
- idle gaze wandering
- pointer tracking while hovered, back to wandering on leave

Periods, amplitudes and phases are derived from the seed, so avatars never move in lockstep. Everything stops under `prefers-reduced-motion: reduce`.

## Playground

<div align="center">
<img src="https://cdn.jsdelivr.net/gh/Terencesun/bot-avatar@main/docs/images/playground.png" alt="The bot-avatar playground" width="900" />
</div>

The playground lives in [`playground/`](./playground) and imports the library through Vite aliases, so it always exercises the real public API.

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm build:playground
pnpm preview      # http://localhost:4173
```

`build:playground` uses a root base so the output can be served from any path; `build:playground:pages` builds with the `/bot-avatar/` base used by GitHub Pages.

It supports live seed input, editing any derived parameter as an override (highlighted, with per-field reset), size and background presets, a 16-variant wall, and export to SVG, 512px PNG, usage snippets and a full config JSON. The UI is bilingual (中文 / English): it follows the browser language on first visit, remembers your choice, and switches instantly without reloading.

Either build must be opened over HTTP (`pnpm preview` or any static server) — browsers refuse to load ES modules from `file://`, so double-clicking `dist-playground/index.html` shows a blank page.

A hosted copy is deployed to GitHub Pages on every push to `main`: [terencesun.github.io/bot-avatar](https://terencesun.github.io/bot-avatar/).

Regenerate the README images (Playwright; install Chromium once with `pnpm exec playwright install chromium`, or have Chrome/Edge available — the script falls back to them):

```bash
pnpm shots
```

The script serves the playground with Vite, captures the showcase page with Playwright, and encodes the avatar wall with `gifenc`. Frames are not timed with real delays: every CSS animation is paused and stepped through the Web Animations API, so the GIF is frame-exact and reproducible.

## Browser support

- `bot-avatar/element` needs `customElements`, Shadow DOM and CSS custom properties on top of ES2020 syntax: Chrome 80+, Safari 13.1+, Firefox 72+
- `bot-avatar` (core) has no DOM requirements and runs wherever ES2020 does (Node 18+ per `engines`)
- Static SVG contains no scripts, so it can be embedded in emails and third-party pages

## Known limits

- Randomness comes from the string hash, with no semantic parsing (`"fire"` will not be red)
- Overrides are partial: unspecified fields still follow the seed, so the same seed with different overrides gives different avatars
- Numeric overrides are not clamped (the playground's min/max are hints only); extreme values can push shapes outside the canvas
- Changing the palette, shape catalog or hash algorithm changes existing avatars — treat that as a breaking change

## License

[MIT](./LICENSE) © Terencesun
