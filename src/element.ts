import { botchiParams, renderBotchiSVG } from "./core";
import type { BotchiOverrides } from "./types";

const STYLE = `
:host {
  display: inline-block;
  width: var(--bc-size, 64px);
  height: var(--bc-size, 64px);
  line-height: 0;
  vertical-align: middle;
  user-select: none;
  -webkit-user-select: none;
}
:host([hidden]) { display: none; }
svg { display: block; width: 100%; height: 100%; overflow: visible; }
.bc-hop { animation: bc-hop var(--bc-hop, 11s) ease-in-out var(--bc-hop-delay, 0s) infinite; }
.bc-sway { animation: bc-sway var(--bc-sway-dur, 6s) ease-in-out var(--bc-delay, 0s) infinite; }
.bc-fig { animation: bc-breathe var(--bc-breath, 4s) ease-in-out var(--bc-delay, 0s) infinite alternate; }
.bc-eyes { animation: bc-blink var(--bc-blink, 6s) linear var(--bc-delay, 0s) infinite; }
.bc-look { animation: bc-gaze var(--bc-gaze, 9s) ease-in-out var(--bc-delay, 0s) infinite; transition: transform 0.2s ease-out; }
:host(.is-tracking) .bc-look { animation: none; }
@keyframes bc-breathe {
  from { transform: translateY(0); }
  to { transform: translateY(2.4px); }
}
@keyframes bc-sway {
  0%, 100% { transform: rotate(calc(var(--bc-sway, 1.2deg) * -1)); }
  50% { transform: rotate(var(--bc-sway, 1.2deg)); }
}
@keyframes bc-hop {
  0%, 86%, 100% { transform: translateY(0) scale(1, 1); }
  89% { transform: translateY(1.5px) scale(1.03, 0.97); }
  93% { transform: translateY(-7px) scale(0.97, 1.04); }
  96% { transform: translateY(0) scale(1.01, 0.99); }
}
@keyframes bc-blink {
  0%, 82%, 88%, 100% { transform: scaleY(1); }
  84%, 86% { transform: scaleY(0.08); }
  92%, 95% { transform: scaleY(0.08); }
}
@keyframes bc-gaze {
  0%, 64%, 100% { transform: translate(0, 0); }
  12% { transform: translate(-3.4px, 1px); }
  28% { transform: translate(3.6px, -0.9px); }
  44% { transform: translate(1.2px, 1.8px); }
  54% { transform: translate(-1.9px, -0.5px); }
}
@media (prefers-reduced-motion: reduce) {
  .bc-hop, .bc-sway, .bc-fig, .bc-eyes, .bc-look { animation: none; }
  .bc-look { transition: none; }
}
`;

// 在 SSR 环境里 import 本模块时没有 HTMLElement，用一个空基类兜底
const HTMLElementBase: typeof HTMLElement =
  typeof HTMLElement !== "undefined" ? HTMLElement : (class {} as unknown as typeof HTMLElement);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const round = (value: number) => Math.round(value * 100) / 100;

export class BotchiElement extends HTMLElementBase {
  #onMove: ((event: PointerEvent) => void) | null = null;
  #lastLabel: string | null = null;

  static get observedAttributes(): string[] {
    return ["seed", "size", "label", "overrides"];
  }

  /** 参数覆盖对象，等价于读写 overrides 属性里的 JSON。 */
  get overrides(): BotchiOverrides {
    return this.#readOverrides() ?? {};
  }

  set overrides(value: BotchiOverrides | null | undefined) {
    if (value == null || (typeof value === "object" && Object.keys(value).length === 0)) {
      this.removeAttribute("overrides");
    } else {
      this.setAttribute("overrides", JSON.stringify(value));
    }
  }

  #readOverrides(): BotchiOverrides | null {
    const raw = this.getAttribute("overrides");
    if (!raw) return null;
    try {
      const parsed: unknown = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? (parsed as BotchiOverrides) : null;
    } catch {
      return null;
    }
  }

  connectedCallback(): void {
    this.#bindGaze();
    this.#update();
  }

  disconnectedCallback(): void {
    this.#unbindGaze();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue !== newValue && this.isConnected) this.#update();
  }

  #update(): void {
    const seed = this.getAttribute("seed") || "";
    const size = Number(this.getAttribute("size")) || 64;
    const label = this.getAttribute("label") || seed || "bot avatar";
    const params = botchiParams(seed, this.#readOverrides());

    const root = this.shadowRoot ?? this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${STYLE}</style>${renderBotchiSVG(params, size, label)}`;

    this.style.setProperty("--bc-size", `${size}px`);
    this.style.setProperty("--bc-breath", `${params.motion.breath}s`);
    this.style.setProperty("--bc-blink", `${params.motion.blink}s`);
    this.style.setProperty("--bc-delay", `-${params.motion.delay}s`);
    this.style.setProperty("--bc-sway", `${params.motion.sway}deg`);
    this.style.setProperty("--bc-sway-dur", `${params.motion.swayDur}s`);
    this.style.setProperty("--bc-hop", `${params.motion.hop}s`);
    this.style.setProperty("--bc-hop-delay", `-${params.motion.hopDelay}s`);
    this.style.setProperty("--bc-gaze", `${params.motion.gaze}s`);

    if (!this.hasAttribute("role")) this.setAttribute("role", "img");
    // 只在没有手动设置、或仍是上一次自动值时更新，避免覆盖使用方的 aria-label
    const current = this.getAttribute("aria-label");
    if (current == null || current === this.#lastLabel) {
      this.setAttribute("aria-label", label);
      this.#lastLabel = label;
    }
  }

  #bindGaze(): void {
    if (this.#onMove) return;

    // 视线跟随整个页面：指针在视口内任意位置移动都会触发，位移按视口尺寸归一化
    const onMove = (event: PointerEvent) => {
      this.classList.add("is-tracking");
      const look = this.shadowRoot?.querySelector(".bc-look");
      if (!look) return;
      const rect = this.getBoundingClientRect();
      const halfW = Math.max(window.innerWidth / 2, 1);
      const halfH = Math.max(window.innerHeight / 2, 1);
      const dx = clamp((event.clientX - (rect.left + rect.width / 2)) / halfW, -1, 1) * 5.6;
      const dy = clamp((event.clientY - (rect.top + rect.height / 2)) / halfH, -1, 1) * 4.4;
      look.setAttribute("transform", `translate(${round(dx)} ${round(dy)})`);
    };

    this.#onMove = onMove;
    document.addEventListener("pointermove", onMove, { passive: true });
  }

  #unbindGaze(): void {
    if (!this.#onMove) return;
    document.removeEventListener("pointermove", this.#onMove);
    this.#onMove = null;
    this.classList.remove("is-tracking");
  }
}

/** 注册自定义元素；重复调用或在非浏览器环境调用都安全。返回是否已注册。 */
export function defineBotchi(tagName = "bot-chi"): boolean {
  if (typeof window === "undefined" || !window.customElements) return false;
  if (window.customElements.get(tagName)) return true;
  window.customElements.define(tagName, BotchiElement);
  return true;
}

defineBotchi();
