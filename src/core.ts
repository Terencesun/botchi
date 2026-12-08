import type {
  BotAvatarColor,
  BotAvatarEye,
  BotAvatarMotion,
  BotAvatarOptions,
  BotAvatarOverrides,
  BotAvatarParams,
  BotAvatarShape,
  BotAvatarShapeFamily,
  BotAvatarShapeId,
  BotAvatarShapeInfo,
  BotAvatarShapeType,
} from "./types";

const CENTER = 100;
const INK = "#0b0b10";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const round = (value: number) => Math.round(value * 100) / 100;

const ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const escapeAttr = (value: unknown) =>
  String(value).replace(/[&<>"']/g, (char) => ESCAPE_MAP[char] ?? char);

/* ---------- 哈希与随机 ---------- */

function cyrb53(str: string, seed = 0): number {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

function mulberry32(a: number): () => number {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- 调色板：手工调过的 16 组，保证黑眼对比度 ---------- */

interface PaletteEntry {
  name: string;
  h: number;
  s: number;
  l: number;
}

const PALETTE: PaletteEntry[] = [
  { name: "珊瑚", h: 8, s: 76, l: 62 },
  { name: "蜜橘", h: 27, s: 80, l: 58 },
  { name: "琥珀", h: 41, s: 74, l: 57 },
  { name: "柠檬", h: 51, s: 66, l: 55 },
  { name: "青柠", h: 82, s: 54, l: 53 },
  { name: "薄荷", h: 154, s: 46, l: 54 },
  { name: "青碧", h: 176, s: 50, l: 50 },
  { name: "湖蓝", h: 199, s: 66, l: 52 },
  { name: "天蓝", h: 214, s: 70, l: 60 },
  { name: "靛蓝", h: 233, s: 58, l: 62 },
  { name: "紫罗兰", h: 262, s: 54, l: 62 },
  { name: "品红", h: 292, s: 54, l: 62 },
  { name: "樱花", h: 331, s: 70, l: 68 },
  { name: "玫瑰", h: 344, s: 68, l: 64 },
  { name: "陶土", h: 18, s: 32, l: 60 },
  { name: "雾蓝", h: 210, s: 20, l: 60 },
];

/* ---------- 形状族：10 个友好形状，分三档加权 ---------- */

interface ShapePreset {
  name: string;
  family: BotAvatarShapeFamily;
  type: BotAvatarShapeType;
  k?: number;
  amp?: number;
  r?: number;
  sx?: number;
  rot?: number;
  d?: string;
  list?: Array<{ x: number; y: number; r: number }>;
}

const SHAPES: Record<BotAvatarShapeId, ShapePreset> = {
  circle: { name: "圆", family: "soft", type: "blob", k: 0, amp: 0, r: 0.94, rot: 0 },
  squircle: { name: "圆角方", family: "soft", type: "blob", k: 4, amp: 0.09, r: 0.86, rot: -14 },
  oval: {
    name: "椭圆",
    family: "soft",
    type: "blob",
    k: 2,
    amp: 0.055,
    r: 0.9,
    rot: -10,
    sx: 1.16,
  },
  cloud: {
    name: "云",
    family: "soft",
    type: "circles",
    list: [
      { x: 100, y: 114, r: 46 },
      { x: 62, y: 98, r: 32 },
      { x: 134, y: 94, r: 34 },
    ],
  },
  flower: { name: "花瓣", family: "petal", type: "blob", k: 6, amp: 0.12, r: 0.84, rot: 8 },
  heart: {
    name: "心",
    family: "petal",
    type: "path",
    rot: 0,
    d: "M100 170 C 62 142 34 116 34 86 C 34 60 54 40 76 40 C 88 40 96 46 100 54 C 104 46 112 40 124 40 C 146 40 166 60 166 86 C 166 116 138 142 100 170 Z",
  },
  leaf: {
    name: "叶",
    family: "petal",
    type: "path",
    rot: -18,
    d: "M100 172 C 66 152 44 122 44 92 C 44 62 66 36 98 34 C 130 32 158 54 158 88 C 158 124 130 152 100 172 Z",
  },
  star: { name: "星", family: "exotic", type: "blob", k: 5, amp: 0.18, r: 0.92, rot: -4 },
  peanut: {
    name: "花生",
    family: "exotic",
    type: "circles",
    list: [
      { x: 71, y: 100, r: 47 },
      { x: 129, y: 100, r: 47 },
    ],
  },
  spark: { name: "火花", family: "exotic", type: "blob", k: 4, amp: 0.3, r: 0.88, rot: 0 },
};

const FAMILY_NAMES: Record<BotAvatarShapeFamily, string> = {
  soft: "圆润",
  petal: "花瓣",
  exotic: "异形",
};

const SHAPE_IDS = Object.keys(SHAPES) as BotAvatarShapeId[];

/** 形状目录：供外部（如 playground）生成选择器。 */
export const botAvatarShapes: BotAvatarShapeInfo[] = SHAPE_IDS.map((id) => ({
  id,
  name: SHAPES[id].name,
  type: SHAPES[id].type,
  family: SHAPES[id].family,
  familyName: FAMILY_NAMES[SHAPES[id].family],
}));

const isShapeId = (value: unknown): value is BotAvatarShapeId =>
  typeof value === "string" && value in SHAPES;

/* ---------- 形状几何 ---------- */

function blobPath(k: number, amp: number, R: number): string {
  const N = 72;
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const r = R * (1 + amp * Math.cos(k * a));
    pts.push([CENTER + Math.cos(a) * r, CENTER + Math.sin(a) * r]);
  }
  const first = pts[0]!;
  let d = `M${round(first[0])} ${round(first[1])}`;
  for (let i = 0; i < N; i++) {
    const p0 = pts[(i - 1 + N) % N]!;
    const p1 = pts[i]!;
    const p2 = pts[(i + 1) % N]!;
    const p3 = pts[(i + 2) % N]!;
    d +=
      `C${round(p1[0] + (p2[0] - p0[0]) / 6)} ${round(p1[1] + (p2[1] - p0[1]) / 6)} ` +
      `${round(p2[0] - (p3[0] - p1[0]) / 6)} ${round(p2[1] - (p3[1] - p1[1]) / 6)} ` +
      `${round(p2[0])} ${round(p2[1])}`;
  }
  return `${d}Z`;
}

function shapeMarkup(shape: BotAvatarShape): string {
  const transform =
    `rotate(${round(shape.rot)} 100 100) ` +
    `translate(100 100) scale(${round(shape.sx)} 1) translate(-100 -100)`;
  const preset = SHAPES[shape.id];

  if (preset.type === "blob") {
    return `<path transform="${transform}" d="${blobPath(shape.k, shape.amp, 78 * shape.r)}"/>`;
  }
  if (preset.type === "circles") {
    return (preset.list ?? [])
      .map((c) => `<circle transform="${transform}" cx="${c.x}" cy="${c.y}" r="${c.r}"/>`)
      .join("");
  }
  return `<path transform="${transform}" d="${preset.d ?? ""}"/>`;
}

function eyesMarkup(eye: BotAvatarEye): string {
  const w = 15 * eye.scale;
  const h = 21 * eye.scale;
  const gap = 11 * eye.gap;
  const cy = 90 + eye.height;
  const top = cy - h / 2;
  const left = CENTER - gap - w;
  const right = CENTER + gap;

  const rect = (x: number) =>
    `<rect x="${round(x)}" y="${round(top)}" width="${round(w)}" height="${round(h)}" rx="${round(w / 2)}" fill="${INK}"/>`;

  return (
    `<g class="ba-eyes" style="transform-origin:${CENTER}px ${round(cy)}px">` +
    `<g class="ba-look">${rect(left)}${rect(right)}</g>` +
    `</g>`
  );
}

function figureMarkup(params: BotAvatarParams): string {
  return (
    `<g class="ba-hop" style="transform-origin:100px 178px">` +
    `<g class="ba-sway" style="transform-origin:100px 152px">` +
    `<g class="ba-fig" style="transform-origin:100px 152px" fill="${params.color.css}">` +
    shapeMarkup(params.shape) +
    eyesMarkup(params.eye) +
    `</g></g></g>`
  );
}

/** 内部渲染入口：把已推导好的参数渲染成 SVG 字符串，供元素与公开函数共用。 */
export function renderBotAvatarSVG(params: BotAvatarParams, size: number, label: string): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="${size}" height="${size}" ` +
    `role="img" aria-label="${escapeAttr(label)}">${figureMarkup(params)}</svg>`
  );
}

/* ---------- 字符串 → 参数 ---------- */

const normalizeSeed = (seed: unknown) => String(seed == null ? "" : seed).trim();

/* ---------- 参数覆盖 ---------- */

const NUMERIC_KEYS = {
  color: ["h", "s", "l"],
  shape: ["k", "amp", "r", "sx", "rot"],
  eye: ["scale", "gap", "height"],
  motion: ["breath", "blink", "delay", "sway", "swayDur", "hop", "hopDelay", "gaze"],
} as const;

function pickNumbers<T extends object>(
  group: T,
  patch: object | null | undefined,
  keys: readonly string[],
): T {
  const out = { ...group };
  if (!patch) return out;
  const record = patch as Record<string, unknown>;
  for (const key of keys) {
    if (!(key in record)) continue;
    const value = Number(record[key]);
    if (Number.isFinite(value)) (out as Record<string, unknown>)[key] = value;
  }
  return out;
}

function applyOverrides(
  base: BotAvatarParams,
  overrides?: BotAvatarOverrides | null,
): BotAvatarParams {
  if (!overrides || typeof overrides !== "object") return base;

  const color: BotAvatarColor = pickNumbers(base.color, overrides.color, NUMERIC_KEYS.color);
  color.h = Math.round(color.h);
  color.s = Math.round(color.s);
  color.l = Math.round(color.l);
  color.css = `hsl(${color.h}, ${color.s}%, ${color.l}%)`;

  const shapePatch = overrides.shape && typeof overrides.shape === "object" ? overrides.shape : {};
  const shape = pickNumbers(base.shape, shapePatch, NUMERIC_KEYS.shape);
  let shapeId = base.shape.id;
  if (isShapeId(shapePatch.id)) shapeId = shapePatch.id;

  // 换形状时，没有显式覆盖的几何参数沿用新形状的预设值
  if (shapeId !== base.shape.id) {
    const preset = SHAPES[shapeId];
    shape.id = shapeId;
    shape.name = preset.name;
    shape.type = preset.type;
    shape.family = preset.family;
    shape.familyName = FAMILY_NAMES[preset.family];
    if (!("k" in shapePatch)) shape.k = preset.k || 0;
    if (!("amp" in shapePatch)) shape.amp = preset.amp || 0;
    if (!("r" in shapePatch)) shape.r = preset.r || 1;
    if (!("sx" in shapePatch)) shape.sx = preset.sx || 1;
    if (!("rot" in shapePatch)) shape.rot = preset.rot || 0;
  }

  return {
    ...base,
    color,
    shape,
    eye: pickNumbers(base.eye, overrides.eye, NUMERIC_KEYS.eye) as BotAvatarEye,
    motion: pickNumbers(base.motion, overrides.motion, NUMERIC_KEYS.motion) as BotAvatarMotion,
  };
}

/**
 * 由 seed 推导参数；传入 overrides 时用覆盖值替换对应字段。
 * overrides 是部分对象，例如 { color: { h: 210 }, shape: { id: "star" } }。
 */
export function botAvatarParams(
  input: unknown,
  overrides?: BotAvatarOverrides | null,
): BotAvatarParams {
  const seed = normalizeSeed(input);
  const hash = cyrb53(seed);
  const rng = mulberry32(hash);

  // 颜色：选调色板 + 小范围微调
  const base = PALETTE[Math.floor(rng() * PALETTE.length)] ?? PALETTE[0]!;
  const h = clamp(base.h + (rng() * 2 - 1) * 12, 0, 360);
  const s = clamp(base.s + (rng() * 2 - 1) * 4, 38, 84);
  const l = clamp(base.l + (rng() * 2 - 1) * 3, 50, 68);
  const color: BotAvatarColor = {
    h: Math.round(h),
    s: Math.round(s),
    l: Math.round(l),
    name: base.name,
    css: `hsl(${Math.round(h)}, ${Math.round(s)}%, ${Math.round(l)}%)`,
  };

  // 形状：圆润 50% / 花瓣 30% / 异形 20%
  const roll = rng();
  const family: BotAvatarShapeFamily = roll < 0.5 ? "soft" : roll < 0.8 ? "petal" : "exotic";
  const pool = SHAPE_IDS.filter((id) => SHAPES[id].family === family);
  const id = pool[Math.floor(rng() * pool.length)] ?? "circle";
  const preset = SHAPES[id];

  const amp = preset.type === "blob" ? clamp((preset.amp || 0) * (0.8 + rng() * 0.55), 0, 0.32) : 0;
  const r = preset.type === "blob" ? (preset.r || 1) * (0.97 + rng() * 0.04) : 1;
  const sx = (preset.sx || 1) * (0.96 + rng() * 0.08);
  const rot = (preset.rot || 0) + (rng() * 2 - 1) * 7;

  const shape: BotAvatarShape = {
    id,
    name: preset.name,
    family,
    familyName: FAMILY_NAMES[family],
    type: preset.type,
    k: preset.k || 0,
    amp: round(amp),
    r: round(r),
    sx: round(sx),
    rot: Math.round(rot),
  };

  const eye: BotAvatarEye = {
    scale: round(0.9 + rng() * 0.25),
    gap: round(0.88 + rng() * 0.34),
    height: Math.round(-6 + rng() * 14),
  };

  const motion: BotAvatarMotion = {
    breath: round(3.2 + rng() * 1.8),
    blink: round(4.5 + rng() * 4),
    delay: round(rng() * 5),
    sway: round(0.8 + rng() * 0.8),
    swayDur: round(5 + rng() * 2.6),
    hop: round(9 + rng() * 6),
    hopDelay: round(rng() * 7),
    gaze: round(7 + rng() * 6),
  };

  return applyOverrides({ seed, hash, color, shape, eye, motion }, overrides);
}

/* ---------- 公开：静态 SVG ---------- */

/** 返回静态 SVG 字符串，可用于 SSR、邮件模板或 <img> 的 src。 */
export function botAvatarSVG(seed: unknown, options: BotAvatarOptions = {}): string {
  const params = botAvatarParams(seed, options.overrides);
  const size = Number(options.size) > 0 ? Number(options.size) : 64;
  const label = options.label != null ? options.label : params.seed || "bot avatar";
  return renderBotAvatarSVG(params, size, label);
}
