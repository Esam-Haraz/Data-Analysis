/* Shared, static-site bootstrap. Keep the existing analysis and translation engine. */
(() => {
  "use strict";
  const source = document.currentScript && document.currentScript.src;
  if (!source) return;
  const icon = document.querySelector('link[rel="icon"]');
  if (icon) icon.href = new URL("../icon.svg", source).href;
  try {
    const saved = localStorage.getItem("esam_ds_theme_v1");
    document.documentElement.dataset.theme = saved==="dark" || saved==="light" ? saved :
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  } catch (_) {}
  const core = document.createElement("script");
  core.src = new URL("./ds-core.js", source).href;
  core.addEventListener("load", () => {
    const effects = document.createElement("script");
    effects.src = new URL("./data-effects.js", source).href;
    document.head.append(effects);
  }, {once:true});
  document.head.append(core);
})();
