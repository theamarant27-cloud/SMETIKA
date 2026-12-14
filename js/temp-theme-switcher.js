// TEMP_THEME_SWITCHER — delete the single script include to remove this widget.
const widget = document.createElement("aside");
widget.id = "theme-preview";
widget.setAttribute("aria-label", "Палитра страницы");
widget.innerHTML = `<style>
#theme-preview{position:fixed;bottom:max(12px,env(safe-area-inset-bottom));right:12px;z-index:6;background:var(--ink);color:var(--white);padding:4px;box-shadow:0 2px 20px #0002;font:500 12px/1 var(--display)}
#theme-preview button{min-height:36px;padding:0 12px}
#theme-preview [aria-pressed=true]{background:var(--paper);color:var(--ink)}
#theme-preview button:focus-visible{outline-offset:-3px}
@media(max-width:767px){#theme-preview{right:6px;bottom:max(6px,env(safe-area-inset-bottom))}#theme-preview button{min-height:32px;padding:0 8px}}
#theme-preview.near-form{top:10px;bottom:auto}
</style>
<button data-palette="current">Текущая палитра</button><button data-palette="reference">Референс</button>`;
document.body.append(widget);
new IntersectionObserver(([entry]) => {
  widget.classList.toggle("near-form", entry.isIntersecting);
}).observe(document.querySelector(".paper"));
function markActive() {
  for (const b of widget.querySelectorAll("button"))
    b.setAttribute("aria-pressed", b.dataset.palette === document.documentElement.dataset.theme);
}
markActive();
widget.onclick = ({ target }) => {
  const theme = target.dataset.palette;
  if (!theme) return;
  document.documentElement.dataset.theme = theme;
  markActive();
  window.dispatchEvent(new Event("palettechange"));
  try {
    localStorage.setItem("smetika-theme", theme);
  } catch {}
};
