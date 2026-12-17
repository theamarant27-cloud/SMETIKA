function startMetrika() {
  (function (m, e, t, r, i, k, a) {
    m[i] =
      m[i] ||
      function () {
        (m[i].a = m[i].a || []).push(arguments);
      };
    m[i].l = 1 * new Date();
    for (var j = 0; j < document.scripts.length; j++) {
      if (document.scripts[j].src === r) {
        return;
      }
    }
    ((k = e.createElement(t)),
      (a = e.getElementsByTagName(t)[0]),
      (k.async = 1),
      (k.src = r),
      a.parentNode.insertBefore(k, a));
  })(window, document, "script", "https://mc.webvisor.org/metrika/tag_ww.js?id=109376168", "ym");

  ym(109376168, "init", {
    ssr: true,
    webvisor: true,
    clickmap: true,
    ecommerce: "dataLayer",
    referrer: document.referrer,
    url: location.href,
    accurateTrackBounce: true,
    trackLinks: true,
  });
}

(() => {
  const banner = document.querySelector(".cookies");
  const settings = document.querySelector("[data-cookie-settings]");
  const key = "smetika_analytics";
  let choice = document.cookie.split("; ").find((item) => item.startsWith(key + "="))?.split("=")[1];
  settings.hidden = false;
  banner.hidden = choice === "all" || choice === "essential";
  if (choice === "all" && window.smetikaPreview === false) startMetrika();

  const footer = settings.closest("footer");
  settings.onclick = () => {
    footer.before(banner);
    banner.hidden = false;
    banner.querySelector("button").focus();
  };
  for (const button of banner.querySelectorAll("button")) {
    button.onclick = () => {
      const next = button.dataset.cookies;
      document.cookie = key + "=" + next + "; Path=/; SameSite=Lax";
      if (window.smetikaPreview === false && choice !== next) {
        if (next === "all") startMetrika();
        else if (choice === "all") window.ym?.(109376168, "destruct");
      }
      choice = next;
      banner.hidden = true;
      if (banner.nextElementSibling === footer) settings.focus();
    };
  }
})();
