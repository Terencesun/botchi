import { describe, expect, it } from "vitest";
import { botAvatarParams, botAvatarShapes, botAvatarSVG } from "../src/index";

const SEEDS = ["alice", "bob", "", "中文种子", "🤖🚀"];

describe("determinism", () => {
  it.each(SEEDS)("derives identical params for %j", (seed) => {
    expect(botAvatarParams(seed)).toEqual(botAvatarParams(seed));
  });

  it("keeps golden params stable", () => {
    expect(SEEDS.map((seed) => botAvatarParams(seed))).toMatchSnapshot();
  });

  it("trims surrounding whitespace", () => {
    expect(botAvatarParams("  alice  ")).toEqual(botAvatarParams("alice"));
  });

  it("is case sensitive", () => {
    expect(botAvatarParams("Alice").hash).not.toBe(botAvatarParams("alice").hash);
  });
});

describe("botAvatarSVG", () => {
  it("returns a self-contained svg", () => {
    const svg = botAvatarSVG("alice", { size: 48 });
    expect(svg.startsWith("<svg ")).toBe(true);
    expect(svg.endsWith("</svg>")).toBe(true);
    expect(svg).toContain('viewBox="0 0 200 200"');
    expect(svg).toContain('width="48"');
    expect(svg).toContain('role="img"');
    expect(svg).not.toContain("<script");
  });

  it("only changes width/height when size changes", () => {
    const small = botAvatarSVG("alice", { size: 32 });
    const large = botAvatarSVG("alice", { size: 64 });
    expect(small.replace('width="32" height="32"', "")).toBe(
      large.replace('width="64" height="64"', ""),
    );
  });

  it("escapes the accessible label", () => {
    const svg = botAvatarSVG('a"b&<c>');
    expect(svg).toContain('aria-label="a&quot;b&amp;&lt;c&gt;"');
  });

  it("falls back to a generic label for empty seeds", () => {
    expect(botAvatarSVG("")).toContain('aria-label="bot avatar"');
  });

  it("defaults to 64px", () => {
    expect(botAvatarSVG("alice")).toContain('width="64" height="64"');
  });
});

describe("overrides", () => {
  it("overrides a single color channel and keeps the rest derived", () => {
    const base = botAvatarParams("alice");
    const patched = botAvatarParams("alice", { color: { h: 210 } });
    expect(patched.color.h).toBe(210);
    expect(patched.color.s).toBe(base.color.s);
    expect(patched.color.l).toBe(base.color.l);
    expect(patched.color.css).toBe(`hsl(210, ${base.color.s}%, ${base.color.l}%)`);
  });

  it("switches shape presets and resets unpatched geometry", () => {
    const patched = botAvatarParams("alice", { shape: { id: "star" } });
    expect(patched.shape.id).toBe("star");
    expect(patched.shape.name).toBe("星");
    expect(patched.shape.family).toBe("exotic");
    expect(patched.shape.k).toBe(5);
    expect(patched.shape.amp).toBe(0.18);
    expect(patched.shape.rot).toBe(-4);
  });

  it("keeps explicitly patched geometry when switching shape", () => {
    const patched = botAvatarParams("alice", { shape: { id: "star", k: 9 } });
    expect(patched.shape.id).toBe("star");
    expect(patched.shape.k).toBe(9);
  });

  it("ignores an unknown shape id", () => {
    const base = botAvatarParams("alice");
    const patched = botAvatarParams("alice", {
      shape: { id: "hexagon" as unknown as "star" },
    });
    expect(patched.shape.id).toBe(base.shape.id);
  });

  it("deep merges eye and motion groups", () => {
    const base = botAvatarParams("alice");
    const patched = botAvatarParams("alice", { eye: { scale: 1.4 } });
    expect(patched.eye.scale).toBe(1.4);
    expect(patched.eye.gap).toBe(base.eye.gap);
    expect(patched.eye.height).toBe(base.eye.height);
  });

  it("ignores non numeric values", () => {
    const base = botAvatarParams("alice");
    const patched = botAvatarParams("alice", {
      color: { h: "hot" as unknown as number },
    });
    expect(patched.color.h).toBe(base.color.h);
  });
});

describe("shape catalog", () => {
  it("exposes 10 unique shapes with family names", () => {
    expect(botAvatarShapes).toHaveLength(10);
    expect(new Set(botAvatarShapes.map((shape) => shape.id)).size).toBe(10);
    for (const shape of botAvatarShapes) {
      expect(shape.name.length).toBeGreaterThan(0);
      expect(["圆润", "花瓣", "异形"]).toContain(shape.familyName);
    }
  });
});
