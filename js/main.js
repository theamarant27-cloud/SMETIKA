import { initMap } from "./graphics/radial-diagram.js";

const menu = document.querySelector("#menu");
const toggle = document.querySelector(".menu-toggle");
function setOpen(open) {
  toggle.setAttribute("aria-expanded", open);
  menu.hidden = !open;
}
toggle.onclick = () => setOpen(menu.hidden);
document.addEventListener("click", (e) => {
  if (!toggle.contains(e.target)) setOpen(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !menu.hidden) {
    setOpen(false);
    toggle.focus();
  }
});
document.querySelector("[data-policy-open]").onclick = () => document.querySelector("#policy").showModal();
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.querySelector("button").onclick = () => dialog.close();
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close();
  };
}

// A missing screenshot leaves the numbered frame intact.
function mountShot(frame) {
  const image = new Image();
  image.alt = frame.querySelector("figcaption span").textContent;
  image.onload = () => {
    const button = document.createElement("button");
    button.setAttribute("aria-label", "Увеличить · " + image.alt);
    button.append(image);
    button.onclick = () => {
      const zoom = document.querySelector("#zoom");
      zoom.querySelector("img").replaceWith(image.cloneNode());
      zoom.showModal();
    };
    frame.querySelector(".glass").replaceChildren(button);
  };
  const source = frame.dataset.src;
  if (source) image.src = source;
}
const shots = new IntersectionObserver(
  (entries) => {
    for (const item of entries) {
      if (!item.isIntersecting) continue;
      shots.unobserve(item.target);
      mountShot(item.target);
    }
  },
  { rootMargin: "550px" },
);
document.querySelectorAll("[data-shot][data-src]").forEach((frame) => shots.observe(frame));

const tabs = document.querySelectorAll(".tabs button");
const frames = document.querySelectorAll(".screens .shot");
tabs.forEach((tab, i) => {
  tab.onclick = () => {
    frames.forEach((frame, j) => {
      frame.hidden = i !== j;
      tabs[j].setAttribute("aria-pressed", i === j);
    });
  };
});
tabs[0].click();

for (const rail of document.querySelectorAll("[data-rail]")) {
  const track = rail.querySelector(".track");
  const items = [...track.children];
  const controls = rail.querySelector(".arrows");
  const offset = (i) => items[i].offsetLeft - items[0].offsetLeft;
  let index = 0,
    last = 0;
  function sync() {
    const max = track.scrollWidth - track.clientWidth;
    controls.hidden = max <= 1;
    last = items.findIndex((_, i) => offset(i) >= max - 2);
    if (last < 0) last = items.length - 1;
    index = items
      .slice(0, last + 1)
      .reduce(
        (best, _, i) =>
          Math.abs(Math.min(max, offset(i)) - track.scrollLeft) < Math.abs(offset(best) - track.scrollLeft)
            ? i
            : best,
        0,
      );
    controls.querySelector("small").textContent = "0" + (index + 1) + " / 0" + (last + 1);
  }
  function step(dir) {
    const i = (index + dir + last + 1) % (last + 1);
    track.scrollTo({
      left: offset(i),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }
  controls.querySelector("[data-next]").onclick = () => step(1);
  controls.querySelector("[data-back]").onclick = () => step(-1);
  track.onscroll = sync;
  new ResizeObserver(sync).observe(track);
  sync();
}
initMap();
import("./scenes/scene-manager.js").catch(() => {});
