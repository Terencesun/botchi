import { botAvatarParams, renderBotAvatarSVG } from "./core";
import type { BotAvatarOverrides } from "./types";

const STYLE = `
:host {
  display: inline-block;
  width: var(--ba-size, 64px);
  height: var(--ba-size, 64px);
  line-height: 0;
  vertical-align: middle;
  user-select: none;
  -webkit-user-select: none;
}
:host([hidden]) { display: none; }
svg { display: block; width: 100%; height: 100%; overflow: visible; }
.ba-hop { animation: ba-hop var(--ba-hop, 11s) ease-in-out var(--ba-hop-delay, 0s) infinite; }
.ba-sway { animation: ba-sway var(--ba-sway-dur, 6s) ease-in-out var(--ba-delay, 0s) infinite; }
.ba-fig { animation: ba-breathe var(--ba-breath, 4s) ease-in-out var(--ba-delay, 0s) infinite alternate; }
.ba-eyes { animation: ba-blink var(--ba-blink, 6s) linear var(--ba-delay, 0s) infinite; }
.ba-look { animation: ba-gaze var(--ba-gaze, 9s) ease-in-out var(--ba-delay, 0s) infinite; transition: transform 0.2s ease-out; }
:host(.is-tracking) .ba-look { animation: none; }
@keyframes ba-breathe {
  from { transform: translateY(0); }
  to { transform: translateY(2.4px); }
}
@keyframes ba-sway {
  0%, 100% { transform: rotate(calc(var(--ba-sway, 1.2deg) * -1)); }
  50% { transform: rotate(var(--ba-sway, 1.2deg)); }
}
@keyframes ba-hop {
  0%, 86%, 100% { transform: translateY(0) scale(1, 1); }
  89% { transform: translateY(1.5px) scale(1.03, 0.97); }
  93% { transform: translateY(-7px) scale(0.97, 1.04); }
  96% { transform: translateY(0) scale(1.01, 0.99); }
}
@keyframes ba-blink {
  0%, 82%, 88%, 100% { transform: scaleY(1); }
  84%, 86% { transform: scaleY(0.08); }
  92%, 95% { transform: scaleY(0.08); }
}
@keyframes ba-gaze {
  0%, 64%, 100% { transform: translate(0, 0); }
  12% { transform: translate(-3.4px, 1px); }
  28% { transform: translate(3.6px, -0.9px); }
  44% { transform: translate(1.2px, 1.8px); }
  54% { transform: translate(-1.9px, -0.5px); }
}
@media (prefers-reduced-motion: reduce) {
  .ba-hop, .ba-sway, .ba-fig, .ba-eyes, .ba-look { animation: none; }
  .ba-look { transition: none; }
}
`;

// 在 SSR 环境里 import 本模块时没有 HTMLElement，用一个空基类兜底
const HTMLElementBase: typeof HTMLElement =
  typeof HTMLElement !== "undefined" ? HTMLElement : (class {} as unknown as typeof HTMLElement);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const round = (value: number) => Math.round(value * 100) / 100;

export class BotAvatarElement extends HTMLElementBase {
  #onEnter: (() => void) | null = null;
  #onLeave: (() => void) | null = null;
  #onMove: ((event: PointerEvent) => void) | null = null;
  #lastLabel: string | null = null;

  static get observedAttributes(): string[] {
    return ["seed", "size", "label", "overrides"];
  }

  /** 参数覆盖对象，等价于读写 overrides 属性里的 JSON。 */
  get overrides(): BotAvatarOverrides {
    return this.#readOverrides() ?? {};
  }

  set overrides(value: BotAvatarOverrides | null | undefined) {
    if (value == null || (typeof value === "object" && Object.keys(value).length === 0)) {
      this.removeAttribute("overrides");
    } else {
      this.setAttribute("overrides", JSON.stringify(value));
    }
  }

  #readOverrides(): BotAvatarOverrides | null {
    const raw = this.getAttribute("overrides");
    if (!raw) return null;
    try {
      const parsed: unknown = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? (parsed as BotAvatarOverrides) : null;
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
    const params = botAvatarParams(seed, this.#readOverrides());

    const root = this.shadowRoot ?? this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${STYLE}</style>${renderBotAvatarSVG(params, size, label)}`;

    this.style.setProperty("--ba-size", `${size}px`);
    this.style.setProperty("--ba-breath", `${params.motion.breath}s`);
    this.style.setProperty("--ba-blink", `${params.motion.blink}s`);
    this.style.setProperty("--ba-delay", `-${params.motion.delay}s`);
    this.style.setProperty("--ba-sway", `${params.motion.sway}deg`);
    this.style.setProperty("--ba-sway-dur", `${params.motion.swayDur}s`);
    this.style.setProperty("--ba-hop", `${params.motion.hop}s`);
    this.style.setProperty("--ba-hop-delay", `-${params.motion.hopDelay}s`);
    this.style.setProperty("--ba-gaze", `${params.motion.gaze}s`);

    if (!this.hasAttribute("role")) this.setAttribute("role", "img");
    // 只在没有手动设置、或仍是上一次自动值时更新，避免覆盖使用方的 aria-label
    const current = this.getAttribute("aria-label");
    if (current == null || current === this.#lastLabel) {
      this.setAttribute("aria-label", label);
      this.#lastLabel = label;
    }
  }

  #bindGaze(): void {
    if (this.#onEnter) return;

    const onMove = (event: PointerEvent) => {
      const look = this.shadowRoot?.querySelector(".ba-look");
      if (!look) return;
      const rect = this.getBoundingClientRect();
      const span = Math.max(48, rect.width / 2);
      const dx = clamp((event.clientX - (rect.left + rect.width / 2)) / span, -1, 1) * 5.6;
      const dy = clamp((event.clientY - (rect.top + rect.height / 2)) / span, -1, 1) * 4.4;
      look.setAttribute("transform", `translate(${round(dx)} ${round(dy)})`);
    };

    const onEnter = () => {
      this.classList.add("is-tracking");
      document.addEventListener("pointermove", onMove, { passive: true });
    };

    const onLeave = () => {
      this.classList.remove("is-tracking");
      document.removeEventListener("pointermove", onMove);
      const look = this.shadowRoot?.querySelector(".ba-look");
      if (look) look.removeAttribute("transform");
    };

    this.#onMove = onMove;
    this.#onEnter = onEnter;
    this.#onLeave = onLeave;

    this.addEventListener("pointerenter", onEnter);
    this.addEventListener("pointerleave", onLeave);
  }

  #unbindGaze(): void {
    if (!this.#onEnter || !this.#onLeave) return;
    this.removeEventListener("pointerenter", this.#onEnter);
    this.removeEventListener("pointerleave", this.#onLeave);
    if (this.#onMove) document.removeEventListener("pointermove", this.#onMove);
    this.#onEnter = null;
    this.#onLeave = null;
    this.#onMove = null;
  }
}

/** 注册自定义元素；重复调用或在非浏览器环境调用都安全。返回是否已注册。 */
export function defineBotAvatar(tagName = "bot-avatar"): boolean {
  if (typeof window === "undefined" || !window.customElements) return false;
  if (window.customElements.get(tagName)) return true;
  window.customElements.define(tagName, BotAvatarElement);
  return true;
}

defineBotAvatar();
