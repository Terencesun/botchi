import { describe, expect, it } from "vitest";
import { botchiSVG } from "../src/index";

describe("server-side rendering", () => {
  it("renders without a DOM", () => {
    expect(typeof globalThis.document).toBe("undefined");
    expect(botchiSVG("alice")).toContain("<svg");
  });

  it("imports the element entry without a DOM", async () => {
    const module = await import("../src/element");
    expect(module.defineBotchi()).toBe(false);
  });
});
