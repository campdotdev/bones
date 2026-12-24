import "@camp.dev/bones/css";

import { busy } from "./apply.ts";

const AVATAR =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72"><circle cx="36" cy="36" r="36" fill="#7c9a72"/><circle cx="36" cy="28" r="12" fill="#f3efe4"/><ellipse cx="36" cy="58" rx="20" ry="14" fill="#f3efe4"/></svg>`,
  );

const profile = {
  avatar: AVATAR,
  name: "Sasha Greenfield",
  role: "Field recordist",
  bio: "Collects tape loops, birdsong, and the hum of old refrigerators.",
};

const card = document.querySelector<HTMLElement>(".card")!;
const avatar = card.querySelector(".avatar")!;
const fields = ["name", "role", "bio"] as const;
const reload = document.querySelector<HTMLButtonElement>("#reload")!;
const refresh = document.querySelector<HTMLButtonElement>("#refresh")!;
const speed = document.querySelector<HTMLSelectElement>("#speed")!;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function prepareAvatar() {
  const image = new Image(72, 72);
  image.alt = "";
  image.src = profile.avatar;
  try {
    await image.decode();
    return image;
  } catch {
    return "SG";
  }
}

function fill(portrait: HTMLImageElement | string): void {
  avatar.replaceChildren(portrait);
  for (const id of fields) document.getElementById(id)!.textContent = profile[id];
}

async function load(reset: boolean): Promise<void> {
  reload.disabled = refresh.disabled = true;
  if (reset) {
    avatar.replaceChildren();
    for (const id of fields) document.getElementById(id)!.replaceChildren();
  }
  const done = busy(card);
  await sleep(Number(speed.value));
  const portrait = await prepareAvatar();
  await done(() => fill(portrait));
  reload.disabled = refresh.disabled = false;
}

reload.addEventListener("click", () => void load(true));
refresh.addEventListener("click", () => void load(false));
void load(true);
