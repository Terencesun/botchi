<div align="center">

<img src="https://cdn.jsdelivr.net/gh/Terencesun/bot-avatar@main/docs/images/hero.png" alt="bot-avatar — 把任意字符串变成确定性 2D 头像" width="100%" />

# bot-avatar

**把任意字符串确定性地变成一个 2D Bot 头像。** 无需上传、不发请求、零依赖。

[![npm version](https://img.shields.io/npm/v/bot-avatar.svg)](https://www.npmjs.com/package/bot-avatar)
[![CI](https://github.com/Terencesun/bot-avatar/actions/workflows/ci.yml/badge.svg)](https://github.com/Terencesun/bot-avatar/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/bot-avatar.svg)](./LICENSE)

[在线 Playground](https://terencesun.github.io/bot-avatar/) · [English](./README.md)

</div>

```
"alice"  →  樱花色、心形身体的 Bot
"alice"  →  永远是同一个 Bot
"bob"    →  另一个 Bot
```

## 特点

- **确定性**：同一个字符串永远得到同一张脸，刷新、换机器、换服务端都不变。
- **零依赖**：一个很小的全类型化包（ESM + CJS），没有供应链负担。
- **前后端通用**：纯函数输出静态 SVG 字符串，可直接用于 SSR、邮件模板、`<img>`；浏览器的 `<bot-avatar>` 自定义元素负责带动效的版本。
- **SSR 安全**：核心入口不会触碰 `HTMLElement`、`window` 或 `document`。
- **参数可覆盖**：由 seed 推导出的所有数值参数与形状 id 都能按需覆盖。
- **不需要图床**：头像由文本生成，没有存储、审核和隐私问题。

## 安装

```bash
npm install bot-avatar
# pnpm add bot-avatar
# yarn add bot-avatar
```

## 快速开始

### 带动效的自定义元素

```html
<script type="module" src="https://esm.sh/bot-avatar/element"></script>

<bot-avatar seed="alice" size="64"></bot-avatar>
<bot-avatar seed="user_1024" size="96"></bot-avatar>
```

配合打包器时：

```js
import "bot-avatar/element";

const avatar = document.createElement("bot-avatar");
avatar.setAttribute("seed", "alice");
avatar.setAttribute("size", "64");
document.body.append(avatar);
```

导入即自动注册。`defineBotAvatar("my-avatar")` 可以换成自定义标签名，重复调用是安全的。

### 静态 SVG（SSR / 邮件 / `<img>`）

```js
import { botAvatarSVG } from "bot-avatar";

const svg = botAvatarSVG("alice", { size: 64 });
// => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="64" …>…</svg>'
```

Node、Deno、Bun、边缘运行时都能直接跑，不依赖 DOM。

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

想要动效，可以在入口处 `import "bot-avatar/element"`，然后直接渲染 `<bot-avatar seed={seed} size={size} />`。

## API

### `botAvatarSVG(seed, options?)`

返回静态 SVG 字符串，不含脚本与动画，适用于 SSR、邮件和 `img.src` 的 data URI。

| 选项 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `seed` | `string` | — | 输入字符串，会去除首尾空白，区分大小写 |
| `options.size` | `number` | `64` | SVG 宽高（像素），只影响呈现 |
| `options.label` | `string` | 同 `seed` | `aria-label` 内容 |
| `options.overrides` | `object` | — | 部分参数覆盖，见下文 |

### `botAvatarParams(seed, overrides?)`

返回由 seed 推导出的全部参数，适合调试面板、快照或业务判断。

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

形状目录，用于生成选择器，避免手写 id。

```js
import { botAvatarShapes } from "bot-avatar";
// [{ id, name, type, family, familyName }, …]
```

### `<bot-avatar>`

| 属性 | 默认 | 说明 |
| --- | --- | --- |
| `seed` | `""` | 种子字符串 |
| `size` | `64` | 像素尺寸，写入 CSS 变量 `--ba-size`；外部 `width/height` 优先 |
| `label` | 同 `seed` | 无障碍标签，写入 `aria-label`；你手动设置的 `aria-label` 会被保留 |
| `overrides` | — | JSON 字符串形式的覆盖；`el.overrides` 属性读写普通对象 |

元素渲染在 Shadow DOM 中，样式与外部隔离，宿主自动带有 `role="img"`。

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

### `BotAvatarElement` 与 `defineBotAvatar(tagName?)`

从 `bot-avatar/element` 导出，用于手动注册或继承：

```js
import { BotAvatarElement, defineBotAvatar } from "bot-avatar/element";

defineBotAvatar("fancy-avatar");
// customElements.define("other-avatar", BotAvatarElement);
```

## 参数覆盖

`overrides` 是推导参数的部分拷贝：只替换传入的字段，其余仍然跟随 seed。合并是按分组进行的浅合并，未知字段被忽略，非数字值被丢弃；`shape.id` 必须是 10 个内置形状之一。切换 `shape.id` 时，未显式覆盖的几何参数会回落到新形状的预设值。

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

| 分组 | 字段 | 说明 |
| --- | --- | --- |
| `shape` | `id` | `circle`、`squircle`、`oval`、`cloud`、`flower`、`heart`、`leaf`、`star`、`peanut`、`spark` |
|  | `k` | 瓣数，仅 blob 系形状有效 |
|  | `amp` | 轮廓起伏，仅 blob 系形状有效 |
|  | `r` | 基础半径系数（约 0.5~1.05） |
|  | `sx` | 横向拉伸系数（约 0.7~1.3） |
|  | `rot` | 旋转角度（度） |
| `color` | `h` / `s` / `l` | 色相 0~360、饱和度与明度百分比，会被取整 |
| `eye` | `scale` | 眼睛大小系数（1 = 默认 15×21） |
|  | `gap` | 双眼间距系数 |
|  | `height` | 眼睛垂直偏移（viewBox 单位） |
| `motion` | `breath`、`blink`、`delay`、`sway`、`swayDur`、`hop`、`hopDelay`、`gaze` | 动画周期与相位（秒，`sway` 为度） |

<div align="center">
<img src="https://cdn.jsdelivr.net/gh/Terencesun/bot-avatar@main/docs/images/params.png" alt="参数面板，覆盖项高亮显示" width="300" />
</div>

只有「同一 seed + 同一 overrides」才是稳定可复现的组合。

## 同一 seed，任意尺寸

`size` 只影响呈现，不参与推导。

<div align="center">
<img src="https://cdn.jsdelivr.net/gh/Terencesun/bot-avatar@main/docs/images/sizes.png" alt="同一头像的 32、72、128、240 像素版本" width="640" />
</div>

## 头像墙

每一格都是不同的 seed；动效周期与相位也各不相同，所以它们不会整齐划一地一起动。

<div align="center">
<img src="https://cdn.jsdelivr.net/gh/Terencesun/bot-avatar@main/docs/images/gallery.gif" alt="16 个确定性 Bot 头像组成的动图墙" width="720" />
</div>

## 形象是怎么算出来的

```
seed.trim()
  → cyrb53 哈希
  → mulberry32 伪随机
  → 形状族（圆润 50% / 花瓣 30% / 异形 20%）
  → 轮廓调制（瓣数、起伏、拉伸、倾斜）
  → 16 组手工调色板之一 ± 12° 色相微调
  → 胶囊眼大小 / 间距 / 高度
  → 动效周期
```

- **形状**：圆、圆角方、椭圆、云、花瓣、心、叶、星、花生、火花
- **风格**：严格平涂单色身体 + 墨黑胶囊竖眼，透明背景
- **颜色**：调色板手工挑选，明度限制在 50%~68%，保证黑眼对比度
- **确定性**：相同字符串（相同大小写、相同内容）永远得到同一头像；`size` 不参与推导

## 动效

待机动效全部由 CSS 驱动，几十个实例也不会卡；只有悬停视线跟随会在指针移动时监听 `pointermove`：

- 呼吸、眨眼（偶尔双连眨）
- 轻微摇摆
- 每 9~15 秒一次带挤压拉伸的小跳
- 待机视线游移
- 悬停时切换为视线跟随，移出后恢复游移

周期、幅度与相位都由 seed 推导，头像墙不会同步运动。`prefers-reduced-motion: reduce` 下待机动效全部关闭。

## Playground

<div align="center">
<img src="https://cdn.jsdelivr.net/gh/Terencesun/bot-avatar@main/docs/images/playground.png" alt="bot-avatar Playground" width="900" />
</div>

Playground 位于 [`playground/`](./playground)，通过 Vite 别名直接引用源码，所以它验证的就是真实公开 API。

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm build:playground
pnpm preview      # http://localhost:4173
```

`build:playground` 使用根路径 base，产物可以放在任意路径下托管；`build:playground:pages` 使用 GitHub Pages 需要的 `/bot-avatar/` base。

支持实时输入 seed、把任意推导参数改成覆盖值（高亮显示、可单项还原）、切换尺寸与背景、查看 16 变体头像墙，并导出 SVG、512px PNG、用法片段和完整配置 JSON。界面支持中英文切换：首次访问跟随浏览器语言，记住你的选择，切换即时生效、无需刷新。

无论哪种构建，都必须通过 HTTP 打开（`pnpm preview` 或任意静态服务器）——浏览器禁止从 `file://` 加载 ES module，直接双击 `dist-playground/index.html` 会白屏。

每次推送到 `main` 都会部署到 GitHub Pages：[terencesun.github.io/bot-avatar](https://terencesun.github.io/bot-avatar/)。

重新生成 README 展示图（使用 Playwright；首次可执行 `pnpm exec playwright install chromium`，或直接使用本机 Chrome/Edge，脚本会自动回退）：

```bash
pnpm shots
```

脚本用 Vite 起服务、Playwright 截图，并用 `gifenc` 编码头像墙。GIF 不靠真实等待：所有 CSS 动画通过 Web Animations API 暂停并逐帧定位，因此帧精确且可复现。

## 兼容性

- `bot-avatar/element` 在 ES2020 语法基础上还需要 `customElements`、Shadow DOM 与 CSS 自定义属性：Chrome 80+、Safari 13.1+、Firefox 72+
- `bot-avatar` 核心不依赖 DOM，可运行在任何支持 ES2020 的环境（`engines` 要求 Node 18+）
- 静态 SVG 不含脚本，可嵌入邮件与第三方页面

## 已知边界

- 随机性来自字符串哈希，不做任何语义解析（`"火"` 不会变成红色）
- 覆盖是部分替换：未指定的字段仍随 seed 变化，所以同一 seed 配不同 overrides 会得到不同头像
- 数值不做范围钳制（Playground 输入框的 min/max 只是提示），极端值可能让形状超出画布
- 修改调色板、形状库或哈希算法会改变已有头像，属于破坏性变更

## License

[MIT](./LICENSE) © Terencesun
