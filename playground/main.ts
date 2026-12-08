import type { BotAvatarOverrides, BotAvatarParams } from "bot-avatar";
import { botAvatarParams, botAvatarShapes, botAvatarSVG } from "bot-avatar";
import { defineBotAvatar } from "bot-avatar/element";

// 显式注册，避免纯副作用 import 在构建时被 tree-shaking 删除
defineBotAvatar();

type Lang = "zh" | "en";
type AnyRecord = Record<string, unknown>;

const LANG_STORAGE_KEY = "bot-avatar-lang";

const MESSAGES: Record<Lang, Record<string, string>> = {
  zh: {
    brandSub: "字符串 → 确定性 2D 头像 · 用户无需上传",
    random: "随机",
    seedAria: "种子字符串",
    langAria: "切换语言",
    sizeAria: "头像尺寸",
    bgAria: "舞台背景",
    bgDark: "深色",
    bgLight: "浅色",
    bgChecker: "棋盘",
    paramsTitle: "全部参数",
    paramsHint: "直接修改即覆盖推导值",
    reset: "重置",
    derived: "派生",
    overridden: "已覆盖 {n}",
    family: "族",
    palette: "色板",
    exportSvg: "复制 SVG",
    exportPng: "下载 PNG",
    copyUsage: "复制用法",
    copyConfig: "复制配置",
    note: "修改任意参数即锁定为覆盖值；点行尾 ↺ 或「重置」回到字符串推导。同一 seed + 同一覆盖 = 同一头像。",
    wallTitle: "头像墙",
    wallHint: "当前 seed 的 16 个变体（seed + #n），验证同源一致性",
    copied: "已复制",
    copyFailed: "复制失败",
    downloaded: "已下载",
    emptySeed: "（空）",
    customColor: "自定义",
    usageComment: "引入即自动注册 <bot-avatar>",
    resetField: "恢复推导值",
    groupShape: "形状",
    groupColor: "颜色",
    groupEye: "眼睛",
    groupMotion: "动效",
    shape: "形状",
    lobes: "瓣数",
    amplitude: "起伏",
    radius: "半径",
    stretch: "拉伸",
    tilt: "倾斜",
    hue: "色相",
    saturation: "饱和",
    lightness: "明度",
    eyeScale: "大小",
    eyeGap: "间距",
    eyeHeight: "高度",
    breath: "呼吸",
    blink: "眨眼",
    phase: "相位",
    sway: "摆幅",
    swayDur: "摆周期",
    hop: "跳周期",
    hopDelay: "跳相位",
    gaze: "游移周期",
  },
  en: {
    brandSub: "Deterministic 2D avatars from any string · no uploads",
    random: "Random",
    seedAria: "Seed string",
    langAria: "Switch language",
    sizeAria: "Avatar size",
    bgAria: "Stage background",
    bgDark: "Dark",
    bgLight: "Light",
    bgChecker: "Checker",
    paramsTitle: "All parameters",
    paramsHint: "Edit any value to override it",
    reset: "Reset",
    derived: "Derived",
    overridden: "Overridden {n}",
    family: "Family",
    palette: "Palette",
    exportSvg: "Copy SVG",
    exportPng: "Download PNG",
    copyUsage: "Copy usage",
    copyConfig: "Copy config",
    note: "Editing any field pins it as an override; hit ↺ or Reset to go back to the seed. Same seed + same overrides = same avatar.",
    wallTitle: "Avatar wall",
    wallHint:
      "16 variants of the current seed (seed + #n), proving the same source stays consistent",
    copied: "Copied",
    copyFailed: "Copy failed",
    downloaded: "Downloaded",
    emptySeed: "(empty)",
    customColor: "Custom",
    usageComment: "Import once to register <bot-avatar>",
    resetField: "Restore derived value",
    groupShape: "Shape",
    groupColor: "Color",
    groupEye: "Eyes",
    groupMotion: "Motion",
    shape: "Shape",
    lobes: "Lobes",
    amplitude: "Amplitude",
    radius: "Radius",
    stretch: "Stretch",
    tilt: "Tilt",
    hue: "Hue",
    saturation: "Saturation",
    lightness: "Lightness",
    eyeScale: "Scale",
    eyeGap: "Gap",
    eyeHeight: "Offset",
    breath: "Breath",
    blink: "Blink",
    phase: "Phase",
    sway: "Sway",
    swayDur: "Sway period",
    hop: "Hop period",
    hopDelay: "Hop phase",
    gaze: "Gaze period",
  },
};

const SHAPE_EN: Record<string, string> = {
  circle: "Circle",
  squircle: "Squircle",
  oval: "Oval",
  cloud: "Cloud",
  flower: "Flower",
  heart: "Heart",
  leaf: "Leaf",
  star: "Star",
  peanut: "Peanut",
  spark: "Spark",
};

const FAMILY_EN: Record<string, string> = {
  soft: "Soft",
  petal: "Petal",
  exotic: "Exotic",
};

const PALETTE_EN: Record<string, string> = {
  珊瑚: "Coral",
  蜜橘: "Tangerine",
  琥珀: "Amber",
  柠檬: "Lemon",
  青柠: "Lime",
  薄荷: "Mint",
  青碧: "Teal",
  湖蓝: "Lake",
  天蓝: "Sky",
  靛蓝: "Indigo",
  紫罗兰: "Violet",
  品红: "Magenta",
  樱花: "Sakura",
  玫瑰: "Rose",
  陶土: "Clay",
  雾蓝: "Mist",
};

function readStoredLang(): Lang | null {
  try {
    const value = localStorage.getItem(LANG_STORAGE_KEY);
    return value === "zh" || value === "en" ? value : null;
  } catch {
    return null;
  }
}

function detectLang(): Lang {
  const stored = readStoredLang();
  if (stored) return stored;
  return navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
}

let lang: Lang = detectLang();

function t(key: string, vars?: Record<string, string | number>): string {
  const template = MESSAGES[lang][key] ?? key;
  if (!vars) return template;
  return Object.entries(vars).reduce(
    (text, [name, value]) => text.replace(`{${name}}`, String(value)),
    template,
  );
}

const shapeLabel = (shape: { id: string; name: string }): string =>
  lang === "zh" ? shape.name : (SHAPE_EN[shape.id] ?? shape.name);

const familyLabel = (family: string, zhName: string): string =>
  lang === "zh" ? zhName : (FAMILY_EN[family] ?? zhName);

const colorLabel = (name: string): string => (lang === "zh" ? name : (PALETTE_EN[name] ?? name));

interface BotAvatarElement extends HTMLElement {
  overrides: BotAvatarOverrides;
}

interface FieldControl {
  key: string;
  labelKey: string;
  type?: "select";
  min?: number;
  max?: number;
  step?: number;
  digits?: number;
}

type FieldRow = { groupKey: string } | FieldControl;

const $ = <T extends HTMLElement>(id: string): T => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`missing element #${id}`);
  return element as T;
};

const seedInput = $<HTMLInputElement>("seedInput");
const mainAvatar = $<BotAvatarElement>("mainAvatar");
const stage = $("stage");
const wall = $("wall");
const groupsEl = $("paramGroups");
const langSeg = $("langSeg");

let currentSeed = "alice";
let overrides: BotAvatarOverrides = {};
let params: BotAvatarParams = botAvatarParams(currentSeed);

const hex = (n: number) => `0x${n.toString(16)}`;

/* ---------- 覆盖路径工具 ---------- */
function getPath(object: AnyRecord, path: string): unknown {
  return path.split(".").reduce<unknown>((node, key) => {
    if (node == null || typeof node !== "object") return undefined;
    return (node as AnyRecord)[key];
  }, object);
}

function setPath(object: AnyRecord, path: string, value: unknown): void {
  const keys = path.split(".");
  let node = object;
  for (const key of keys.slice(0, -1)) {
    const next = node[key];
    if (!next || typeof next !== "object") node[key] = {};
    node = node[key] as AnyRecord;
  }
  node[keys[keys.length - 1] as string] = value;
}

function deletePath(object: AnyRecord, path: string): void {
  const keys = path.split(".");
  const chain: AnyRecord[] = [object];
  for (let i = 0; i < keys.length - 1; i++) {
    const next = chain[i]?.[keys[i] as string];
    if (!next || typeof next !== "object") return;
    chain.push(next as AnyRecord);
  }
  const last = chain[chain.length - 1] as AnyRecord;
  delete last[keys[keys.length - 1] as string];
  // 清理空掉的分组，保持 overrides 干净
  for (let i = keys.length - 2; i >= 0; i--) {
    const node = chain[i] as AnyRecord;
    const child = node[keys[i] as string];
    if (child && typeof child === "object" && Object.keys(child).length === 0) {
      delete node[keys[i] as string];
    }
  }
}

function hasPath(object: AnyRecord, path: string): boolean {
  let node: unknown = object;
  for (const key of path.split(".")) {
    if (node == null || typeof node !== "object" || !(key in node)) return false;
    node = (node as AnyRecord)[key];
  }
  return true;
}

function countOverrides(object: unknown): number {
  if (!object || typeof object !== "object") return 0;
  return Object.values(object).reduce<number>(
    (sum, value) => sum + (value && typeof value === "object" ? countOverrides(value) : 1),
    0,
  );
}

const asRecord = (value: BotAvatarOverrides) => value as AnyRecord;

/* ---------- 参数表单 ---------- */
const FIELDS: FieldRow[] = [
  { groupKey: "groupShape" },
  { key: "shape.id", labelKey: "shape", type: "select" },
  { key: "shape.k", labelKey: "lobes", min: 0, max: 14, step: 1, digits: 0 },
  { key: "shape.amp", labelKey: "amplitude", min: 0, max: 0.32, step: 0.01, digits: 2 },
  { key: "shape.r", labelKey: "radius", min: 0.5, max: 1.05, step: 0.01, digits: 2 },
  { key: "shape.sx", labelKey: "stretch", min: 0.7, max: 1.3, step: 0.01, digits: 2 },
  { key: "shape.rot", labelKey: "tilt", min: -30, max: 30, step: 1, digits: 0 },
  { groupKey: "groupColor" },
  { key: "color.h", labelKey: "hue", min: 0, max: 360, step: 1, digits: 0 },
  { key: "color.s", labelKey: "saturation", min: 0, max: 100, step: 1, digits: 0 },
  { key: "color.l", labelKey: "lightness", min: 20, max: 85, step: 1, digits: 0 },
  { groupKey: "groupEye" },
  { key: "eye.scale", labelKey: "eyeScale", min: 0.5, max: 1.8, step: 0.01, digits: 2 },
  { key: "eye.gap", labelKey: "eyeGap", min: 0.4, max: 1.8, step: 0.01, digits: 2 },
  { key: "eye.height", labelKey: "eyeHeight", min: -14, max: 14, step: 1, digits: 0 },
  { groupKey: "groupMotion" },
  { key: "motion.breath", labelKey: "breath", min: 1, max: 10, step: 0.1, digits: 1 },
  { key: "motion.blink", labelKey: "blink", min: 1, max: 14, step: 0.1, digits: 1 },
  { key: "motion.delay", labelKey: "phase", min: 0, max: 8, step: 0.1, digits: 1 },
  { key: "motion.sway", labelKey: "sway", min: 0, max: 4, step: 0.1, digits: 1 },
  { key: "motion.swayDur", labelKey: "swayDur", min: 1, max: 14, step: 0.1, digits: 1 },
  { key: "motion.hop", labelKey: "hop", min: 2, max: 20, step: 0.1, digits: 1 },
  { key: "motion.hopDelay", labelKey: "hopDelay", min: 0, max: 12, step: 0.1, digits: 1 },
  { key: "motion.gaze", labelKey: "gaze", min: 2, max: 20, step: 0.1, digits: 1 },
];

const fieldControls = new Map<
  string,
  {
    field: FieldControl;
    input: HTMLInputElement | HTMLSelectElement;
    row: HTMLDivElement;
    name: HTMLSpanElement;
    undo: HTMLButtonElement;
  }
>();

const groupTitles: Array<{ element: HTMLHeadingElement; key: string }> = [];

function fillShapeOptions(select: HTMLSelectElement): void {
  const current = select.value;
  select.replaceChildren(
    ...botAvatarShapes.map((shape) => {
      const option = document.createElement("option");
      option.value = shape.id;
      option.textContent = `${shapeLabel(shape)} · ${familyLabel(shape.family, shape.familyName)}`;
      return option;
    }),
  );
  if (current) select.value = current;
}

function buildFields(): void {
  let group: HTMLElement | null = null;

  for (const field of FIELDS) {
    if ("groupKey" in field) {
      group = document.createElement("section");
      group.className = "group";
      const title = document.createElement("h3");
      title.textContent = t(field.groupKey);
      groupTitles.push({ element: title, key: field.groupKey });
      group.appendChild(title);
      groupsEl.appendChild(group);
      continue;
    }

    const row = document.createElement("div");
    row.className = "field";

    const name = document.createElement("span");
    name.className = "f-name";
    name.textContent = t(field.labelKey);

    let input: HTMLInputElement | HTMLSelectElement;
    if (field.type === "select") {
      const select = document.createElement("select");
      fillShapeOptions(select);
      input = select;
    } else {
      const number = document.createElement("input");
      number.type = "number";
      number.min = String(field.min);
      number.max = String(field.max);
      number.step = String(field.step);
      input = number;
    }
    input.setAttribute("aria-label", t(field.labelKey));

    const undo = document.createElement("button");
    undo.type = "button";
    undo.className = "undo";
    undo.textContent = "↺";
    undo.title = t("resetField");
    undo.addEventListener("click", () => {
      deletePath(asRecord(overrides), field.key);
      live(true);
      renderWall(currentSeed);
    });

    input.addEventListener("input", () => {
      if (field.type === "select") {
        setPath(asRecord(overrides), field.key, input.value);
      } else {
        if (input.value.trim() === "") return;
        const value = Number(input.value);
        if (!Number.isFinite(value)) return;
        setPath(asRecord(overrides), field.key, value);
      }
      live();
    });

    input.addEventListener("change", () => {
      syncFields(true);
      renderWall(currentSeed);
    });

    row.append(name, input, undo);
    (group ?? groupsEl).appendChild(row);
    fieldControls.set(field.key, { field, input, row, name, undo });
  }
}

function refreshLabels(): void {
  for (const { element, key } of groupTitles) element.textContent = t(key);
  for (const control of fieldControls.values()) {
    const label = t(control.field.labelKey);
    control.name.textContent = label;
    control.input.setAttribute("aria-label", label);
    control.undo.title = t("resetField");
    if (control.input instanceof HTMLSelectElement) fillShapeOptions(control.input);
  }
}

function applyStaticText(): void {
  for (const element of document.querySelectorAll<HTMLElement>("[data-i18n]")) {
    element.textContent = t(element.dataset.i18n ?? "");
  }
  for (const element of document.querySelectorAll<HTMLElement>("[data-i18n-aria]")) {
    element.setAttribute("aria-label", t(element.dataset.i18nAria ?? ""));
  }
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
}

function setLang(next: Lang): void {
  lang = next;
  try {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // 隐私模式下写入失败时忽略，仅当前会话生效
  }
  applyStaticText();
  refreshLabels();

  for (const button of langSeg.querySelectorAll<HTMLButtonElement>("button")) {
    button.classList.toggle("on", button.dataset.lang === lang);
  }

  syncFields(true);
  renderInfo();
}

function syncFields(force = false): void {
  for (const [key, control] of fieldControls) {
    const value = getPath(params as unknown as AnyRecord, key);
    control.row.classList.toggle("is-over", hasPath(asRecord(overrides), key));

    // 瓣数 / 起伏只对 blob 系形状有效，其余形状置灰
    const ineffective = (key === "shape.k" || key === "shape.amp") && params.shape.type !== "blob";
    control.row.classList.toggle("is-off", ineffective);
    control.input.disabled = ineffective;

    if (force || document.activeElement !== control.input) {
      control.input.value =
        control.field.type === "select"
          ? String(value)
          : Number(value).toFixed(control.field.digits ?? 0);
    }
  }

  const count = countOverrides(overrides);
  const badge = $("overrideBadge");
  badge.textContent = count ? t("overridden", { n: count }) : t("derived");
  badge.classList.toggle("on", count > 0);
}

function renderInfo(): void {
  $("pShapeFamily").textContent = familyLabel(params.shape.family, params.shape.familyName);
  $("pColorName").textContent = hasPath(asRecord(overrides), "color")
    ? t("customColor")
    : colorLabel(params.color.name);
  $("pSwatch").style.background = params.color.css;
  $("pSeed").textContent = params.seed || t("emptySeed");
  $("pHash").textContent = hex(params.hash);
  $("hashOut").textContent = `cyrb53 ${hex(params.hash)}`;
}

function live(force = false): void {
  params = botAvatarParams(currentSeed, overrides);
  mainAvatar.setAttribute("seed", currentSeed);
  mainAvatar.overrides = overrides;
  syncFields(force);
  renderInfo();
}

function renderWall(seed: string): void {
  const cells: HTMLElement[] = [];
  for (let i = 1; i <= 16; i++) {
    const cell = document.createElement("figure");
    cell.className = "cell";

    const avatar = document.createElement("bot-avatar") as BotAvatarElement;
    avatar.setAttribute("seed", `${seed}#${i}`);
    avatar.setAttribute("size", "56");
    if (countOverrides(overrides) > 0) avatar.overrides = overrides;

    const caption = document.createElement("figcaption");
    caption.textContent = `#${i}`;

    cell.append(avatar, caption);
    cells.push(cell);
  }
  wall.replaceChildren(...cells);
}

function apply(value: string): void {
  currentSeed = String(value == null ? "" : value).trim();
  live(true);
  renderWall(currentSeed);
}

$("resetBtn").addEventListener("click", () => {
  overrides = {};
  live(true);
  renderWall(currentSeed);
});

langSeg.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("button[data-lang]");
  const next = button?.dataset.lang;
  if (next === "zh" || next === "en") setLang(next);
});

/* ---------- 输入 ---------- */
let timer = 0;
seedInput.addEventListener("input", () => {
  clearTimeout(timer);
  timer = window.setTimeout(() => apply(seedInput.value), 160);
});
seedInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    clearTimeout(timer);
    apply(seedInput.value);
  }
});

const FIRST = [
  "nova",
  "echo",
  "luna",
  "milo",
  "iris",
  "kite",
  "sora",
  "yuki",
  "atlas",
  "pixel",
  "mochi",
  "orbit",
  "juno",
  "vega",
  "nori",
  "coco",
  "remy",
  "kiki",
];
const LAST = ["", "42", "x", "io", "dev", "7", "bot", "_ai"];

$("randomBtn").addEventListener("click", () => {
  const name =
    (FIRST[Math.floor(Math.random() * FIRST.length)] ?? "nova") +
    (LAST[Math.floor(Math.random() * LAST.length)] ?? "") +
    (Math.random() < 0.5 ? String(Math.floor(Math.random() * 99)) : "");
  seedInput.value = name;
  apply(name);
});

/* ---------- 尺寸 / 背景 ---------- */
$("sizeSeg").addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest("button");
  if (!button) return;
  const size = button.dataset.size;
  if (!size) return;
  mainAvatar.setAttribute("size", size);
  for (const other of button.parentElement?.querySelectorAll("button") ?? []) {
    other.classList.toggle("on", other === button);
  }
});

$("bgSeg").addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest("button");
  if (!button) return;
  const bg = button.dataset.bg;
  if (!bg) return;
  stage.className = `stage bg-${bg}`;
  for (const other of button.parentElement?.querySelectorAll("button") ?? []) {
    other.classList.toggle("on", other === button);
  }
});

/* ---------- 导出 ---------- */
async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

function flash(button: HTMLButtonElement, text: string): void {
  const original = button.textContent ?? "";
  button.textContent = text;
  button.classList.add("is-done");
  window.setTimeout(() => {
    button.textContent = original;
    button.classList.remove("is-done");
  }, 1400);
}

function safeName(seed: string): string {
  const trimmed = seed
    .replace(/[^\w\u4e00-\u9fa5-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);
  return trimmed || "bot";
}

function downloadPNG(): void {
  const size = 512;
  const svg = botAvatarSVG(currentSeed, { size, label: currentSeed || "bot avatar", overrides });
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    canvas.getContext("2d")?.drawImage(image, 0, 0, size, size);
    URL.revokeObjectURL(url);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `bot-${safeName(currentSeed)}.png`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 1200);
    }, "image/png");
  };
  image.onerror = () => URL.revokeObjectURL(url);
  image.src = url;
}

function usageSnippet(): string {
  const seed = currentSeed || "alice";
  const active = countOverrides(overrides) > 0;
  const seedAttr = seed.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  const overridesAttr = active
    ? ` overrides='${JSON.stringify(overrides).replace(/'/g, "&#39;")}'`
    : "";
  const overridesOption = active ? `, overrides: ${JSON.stringify(overrides)}` : "";

  return `<!-- ${t("usageComment")} -->
<script type="module" src="https://esm.sh/bot-avatar/element"></script>

<bot-avatar seed="${seedAttr}" size="64"${overridesAttr}></bot-avatar>

<script type="module">
  import { botAvatarSVG } from "https://esm.sh/bot-avatar";
  const svg = botAvatarSVG(${JSON.stringify(seed)}, { size: 64${overridesOption} });
</script>`;
}

document.querySelector(".exports")?.addEventListener("click", async (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>("button[data-act]");
  if (!button) return;
  const act = button.dataset.act;

  if (act === "copy-svg") {
    const ok = await writeClipboard(botAvatarSVG(currentSeed, { size: 512, overrides }));
    flash(button, ok ? t("copied") : t("copyFailed"));
  } else if (act === "png") {
    downloadPNG();
    flash(button, t("downloaded"));
  } else if (act === "copy-usage") {
    const ok = await writeClipboard(usageSnippet());
    flash(button, ok ? t("copied") : t("copyFailed"));
  } else if (act === "copy-config") {
    const text = JSON.stringify({ seed: currentSeed, overrides, params }, null, 2);
    const ok = await writeClipboard(text);
    flash(button, ok ? t("copied") : t("copyFailed"));
  }
});

/* ---------- 初始化 ---------- */
buildFields();
setLang(lang);
apply(seedInput.value);
