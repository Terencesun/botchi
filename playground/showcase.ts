import { defineBotAvatar } from "bot-avatar/element";

// 显式注册，避免纯副作用 import 在构建时被 tree-shaking 删除
defineBotAvatar();

const SEEDS = [
  "alice",
  "bob",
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
];

const makeAvatar = (seed: string, size: number): HTMLElement => {
  const avatar = document.createElement("bot-avatar");
  avatar.setAttribute("seed", seed);
  avatar.setAttribute("size", String(size));
  return avatar;
};

const heroRow = document.getElementById("heroRow");
if (heroRow) {
  for (const [index, seed] of SEEDS.slice(0, 10).entries()) {
    heroRow.appendChild(makeAvatar(seed, index === 0 ? 92 : 74));
  }
}

const sizesRow = document.getElementById("sizesRow");
if (sizesRow) {
  for (const size of [32, 72, 128, 240]) {
    const cell = document.createElement("div");
    cell.className = "size-cell";
    cell.appendChild(makeAvatar("alice", size));
    const label = document.createElement("span");
    label.textContent = `${size}px`;
    cell.appendChild(label);
    sizesRow.appendChild(cell);
  }
}

const gallery = document.getElementById("gallery");
if (gallery) {
  for (const seed of SEEDS) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.appendChild(makeAvatar(seed, 72));
    gallery.appendChild(cell);
  }
}
