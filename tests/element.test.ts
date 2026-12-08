// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { type BotAvatarElement, defineBotAvatar } from "../src/element";

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("<bot-avatar>", () => {
  it("is registered on import and registering again is a no-op", () => {
    expect(customElements.get("bot-avatar")).toBeTypeOf("function");
    expect(defineBotAvatar()).toBe(true);
    expect(defineBotAvatar()).toBe(true);
  });

  it("renders into shadow DOM and reacts to attribute changes", async () => {
    const element = document.createElement("bot-avatar") as BotAvatarElement;
    element.setAttribute("seed", "alice");
    element.setAttribute("size", "96");
    document.body.appendChild(element);
    await tick();

    const svg = element.shadowRoot?.querySelector("svg");
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute("aria-label")).toBe("alice");
    expect(element.style.getPropertyValue("--ba-size")).toBe("96px");

    element.setAttribute("seed", "bob");
    await tick();
    expect(element.shadowRoot?.querySelector("svg")?.getAttribute("aria-label")).toBe("bob");

    element.remove();
  });

  it("serializes the overrides property into an attribute", async () => {
    const element = document.createElement("bot-avatar") as BotAvatarElement;
    element.setAttribute("seed", "alice");
    document.body.appendChild(element);
    await tick();

    element.overrides = { shape: { id: "heart" } };
    await tick();
    expect(JSON.parse(element.getAttribute("overrides") ?? "{}")).toEqual({
      shape: { id: "heart" },
    });
    expect(element.shadowRoot?.innerHTML).toContain("M100 170");

    element.overrides = {};
    expect(element.hasAttribute("overrides")).toBe(false);

    element.remove();
  });

  it("keeps an explicitly set aria-label", async () => {
    const element = document.createElement("bot-avatar") as BotAvatarElement;
    element.setAttribute("seed", "alice");
    element.setAttribute("aria-label", "Alice's avatar");
    document.body.appendChild(element);
    await tick();

    element.setAttribute("seed", "bob");
    await tick();
    expect(element.getAttribute("aria-label")).toBe("Alice's avatar");

    element.remove();
  });
});
