/**
 * 生成 README 展示图：hero / sizes / gallery（GIF）/ playground / params。
 *
 *   pnpm shots
 *
 * 依赖本地 Playwright Chromium：pnpm exec playwright install chromium
 */
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { chromium, type Locator, type Page } from "playwright";
import { PNG } from "pngjs";
import { createServer } from "vite";

// gifenc 目前只发 CommonJS，ESM 侧用 createRequire 拿命名导出
const require = createRequire(import.meta.url);
const { GIFEncoder, quantize, applyPalette } = require("gifenc") as typeof import("gifenc");

const OUT_DIR = "docs/images";
const FPS = 12;
const SECONDS = 6;
const FRAME_COUNT = FPS * SECONDS;
const FRAME_DELAY = Math.round(1000 / FPS);

/** 冻结页面内所有（含 Shadow DOM）CSS 动画到指定时间，保证截图可复现。 */
async function freezeAnimations(page: Page, time = 0): Promise<void> {
  // 以字符串形式注入，避免 tsx/esbuild 的 keepNames 辅助函数泄漏到页面里
  await page.evaluate(`(() => {
    const seen = new Set();
    const walk = (root) => {
      for (const animation of root.getAnimations()) seen.add(animation);
      for (const element of root.querySelectorAll("*")) {
        if (element.shadowRoot) walk(element.shadowRoot);
      }
    };
    walk(document);
    for (const animation of seen) {
      animation.pause();
      animation.currentTime = ${time};
    }
  })()`);
  await page.evaluate(`new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  })`);
}

async function waitForAvatars(page: Page): Promise<void> {
  await page.evaluate(`(async () => {
    await customElements.whenDefined("bot-avatar");
    await document.fonts.ready;
  })()`);
  await page.waitForFunction(
    'Array.from(document.querySelectorAll("bot-avatar")).every((element) => element.shadowRoot && element.shadowRoot.querySelector("svg"))',
  );
}

async function shoot(page: Page, selector: string, file: string): Promise<void> {
  const target = page.locator(selector);
  await target.scrollIntoViewIfNeeded();
  await target.screenshot({ path: `${OUT_DIR}/${file}`, omitBackground: true });
  console.log(`  ✓ ${file}`);
}

/** 校验区域内所有子元素都没有溢出，避免截图被裁切。 */
async function assertFits(page: Page, selector: string): Promise<void> {
  const culprit = (await page.evaluate(`(() => {
    const root = document.querySelector(${JSON.stringify(selector)});
    if (!root) return "missing";
    const box = root.getBoundingClientRect();
    for (const element of root.querySelectorAll("*")) {
      const rect = element.getBoundingClientRect();
      if (
        rect.bottom > box.bottom + 1 ||
        rect.right > box.right + 1 ||
        rect.top < box.top - 1 ||
        rect.left < box.left - 1
      ) {
        return element.className || element.tagName;
      }
    }
    return "";
  })()`)) as string;
  if (culprit) throw new Error(`Content overflows ${selector}: ${culprit}`);
}

async function encodeGif(locator: Locator, page: Page, file: string): Promise<void> {
  const gif = GIFEncoder();
  let palette: number[][] | null = null;
  let supportsTransparency = false;

  for (let frame = 0; frame < FRAME_COUNT; frame++) {
    await freezeAnimations(page, (frame * 1000) / FPS);
    const buffer = await locator.screenshot({ omitBackground: true });
    const png = PNG.sync.read(buffer);
    const rgba = new Uint8Array(png.data);

    if (!palette) {
      // 艺术风格是平涂色块，首帧调色板足以覆盖全片，避免逐帧抖动
      palette = quantize(rgba, 128, { format: "rgba4444", oneBitAlpha: true }) as number[][];
      // gifenc 默认把调色板索引 0 当作透明色，先把全透明项挪到 0
      const transparentAt = palette.findIndex((color) => (color[3] ?? 255) === 0);
      if (transparentAt > 0) {
        const [transparent] = palette.splice(transparentAt, 1);
        if (transparent) palette.unshift(transparent);
      }
      supportsTransparency = transparentAt >= 0;
    }

    const indexed = applyPalette(rgba, palette, "rgba4444");
    gif.writeFrame(indexed, png.width, png.height, {
      palette,
      delay: FRAME_DELAY,
      transparent: supportsTransparency,
    });
  }

  gif.finish();
  const bytes = gif.bytes();
  await writeFile(`${OUT_DIR}/${file}`, bytes);
  console.log(`  ✓ ${file} (${(bytes.length / 1024).toFixed(0)} KB, ${FRAME_COUNT} frames)`);
}

async function launchBrowser() {
  // 优先用 Playwright 自带 Chromium；未安装时回退到本机 Chrome / Edge
  for (const options of [{}, { channel: "chrome" }, { channel: "msedge" }] as const) {
    try {
      return await chromium.launch(options);
    } catch {
      // 继续尝试下一个
    }
  }
  throw new Error(
    "No Chromium available. Run `pnpm exec playwright install chromium` or install Chrome/Edge.",
  );
}

async function main(): Promise<void> {
  await mkdir(OUT_DIR, { recursive: true });

  const server = await createServer({
    server: { port: 5199 },
    logLevel: "warn",
  });
  await server.listen();
  const base = server.resolvedUrls?.local[0] ?? "http://localhost:5199/";
  console.log(`Serving playground at ${base}`);

  const browser = await launchBrowser();

  try {
    // ---------- hero / sizes ----------
    const showcaseContext = await browser.newContext({
      viewport: { width: 1280, height: 640 },
      deviceScaleFactor: 2,
    });
    const showcase = await showcaseContext.newPage();
    await showcase.goto(`${base}showcase.html`, { waitUntil: "load" });
    await waitForAvatars(showcase);
    await freezeAnimations(showcase);

    console.log("Capturing showcase:");
    await assertFits(showcase, "#hero");
    await shoot(showcase, "#hero", "hero.png");
    await shoot(showcase, "#sizes", "sizes.png");
    await showcaseContext.close();

    // ---------- gallery GIF ----------
    const galleryContext = await browser.newContext({
      viewport: { width: 900, height: 700 },
      deviceScaleFactor: 1,
    });
    const galleryPage = await galleryContext.newPage();
    await galleryPage.goto(`${base}showcase.html`, { waitUntil: "load" });
    await waitForAvatars(galleryPage);
    await freezeAnimations(galleryPage);
    const gallery = galleryPage.locator("#gallery");

    console.log(`Capturing gallery.gif (${FPS}fps × ${SECONDS}s):`);
    await encodeGif(gallery, galleryPage, "gallery.gif");
    await galleryContext.close();

    // ---------- playground / params ----------
    const playgroundContext = await browser.newContext({
      viewport: { width: 1440, height: 1100 },
      deviceScaleFactor: 2,
      locale: "en-US",
    });
    // README 主文档是英文，截图固定使用英文界面
    await playgroundContext.addInitScript(() => {
      try {
        localStorage.setItem("bot-avatar-lang", "en");
      } catch {
        // ignore
      }
    });
    const playground = await playgroundContext.newPage();
    await playground.goto(base, { waitUntil: "load" });
    await waitForAvatars(playground);
    await freezeAnimations(playground);

    console.log("Capturing playground:");
    await playground.evaluate('document.body.classList.add("is-shot")');
    await shoot(playground, ".app", "playground.png");
    // 单独截面板时去掉画布底色，让圆角外部保持透明
    await playground.evaluate('document.body.classList.add("is-shot-panel")');
    await shoot(playground, ".panel", "params.png");
    await playgroundContext.close();
  } finally {
    await browser.close();
    await server.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
