/** 形状族：决定形状被抽中的权重分类。 */
export type BotAvatarShapeFamily = "soft" | "petal" | "exotic";

/** 形状的几何类型：blob 用极坐标调制，circles 用圆组合，path 用固定路径。 */
export type BotAvatarShapeType = "blob" | "circles" | "path";

/** 内置形状 id。 */
export type BotAvatarShapeId =
  | "circle"
  | "squircle"
  | "oval"
  | "cloud"
  | "flower"
  | "heart"
  | "leaf"
  | "star"
  | "peanut"
  | "spark";

/** 形状目录条目。 */
export interface BotAvatarShapeInfo {
  id: BotAvatarShapeId;
  /** 中文形状名（如「圆」「心」）。 */
  name: string;
  type: BotAvatarShapeType;
  family: BotAvatarShapeFamily;
  /** 中文族名（如「圆润」「花瓣」「异形」）。 */
  familyName: string;
}

/** 由 seed 推导出的完整形状参数。 */
export interface BotAvatarShape extends BotAvatarShapeInfo {
  /** 瓣数，仅 blob 系有效。 */
  k: number;
  /** 轮廓起伏，仅 blob 系有效。 */
  amp: number;
  /** 基础半径系数。 */
  r: number;
  /** 横向拉伸系数。 */
  sx: number;
  /** 旋转角度（度）。 */
  rot: number;
}

export interface BotAvatarColor {
  /** 色相 0~360。 */
  h: number;
  /** 饱和度百分比。 */
  s: number;
  /** 明度百分比。 */
  l: number;
  /** 调色板名称。 */
  name: string;
  /** 可直接用于 SVG 的 hsl() 字符串。 */
  css: string;
}

export interface BotAvatarEye {
  /** 眼睛大小系数，1 = 默认 15×21。 */
  scale: number;
  /** 双眼间距系数。 */
  gap: number;
  /** 眼睛垂直偏移（基于 200 的 viewBox）。 */
  height: number;
}

export interface BotAvatarMotion {
  /** 呼吸周期（秒）。 */
  breath: number;
  /** 眨眼周期（秒）。 */
  blink: number;
  /** 动画相位偏移（秒）。 */
  delay: number;
  /** 摇摆幅度（度）。 */
  sway: number;
  /** 摇摆周期（秒）。 */
  swayDur: number;
  /** 小跳周期（秒）。 */
  hop: number;
  /** 小跳相位偏移（秒）。 */
  hopDelay: number;
  /** 待机视线游移周期（秒）。 */
  gaze: number;
}

export interface BotAvatarParams {
  seed: string;
  hash: number;
  color: BotAvatarColor;
  shape: BotAvatarShape;
  eye: BotAvatarEye;
  motion: BotAvatarMotion;
}

/** 部分参数覆盖：只替换写了的字段，其余仍由 seed 推导。 */
export interface BotAvatarOverrides {
  color?: Partial<Pick<BotAvatarColor, "h" | "s" | "l">>;
  shape?: Partial<Pick<BotAvatarShape, "id" | "k" | "amp" | "r" | "sx" | "rot">>;
  eye?: Partial<BotAvatarEye>;
  motion?: Partial<BotAvatarMotion>;
}

export interface BotAvatarOptions {
  /** SVG 宽高（像素），默认 64。只影响呈现，不参与推导。 */
  size?: number;
  /** aria-label 内容，默认同 seed。 */
  label?: string;
  /** 参数覆盖。 */
  overrides?: BotAvatarOverrides;
}
