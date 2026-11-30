
(() => {
  const select = document.getElementById("theme-select");
  const root = document.documentElement;
  const KEY = "niugnep-blog-theme";
  const media = window.matchMedia("(prefers-color-scheme: dark)");

  function getSavedTheme() {
    try {
      return localStorage.getItem(KEY) || "system";
    } catch {
      return "system";
    }
  }

  function applyTheme(preference) {
    let theme = preference;

    if (preference === "system") {
      theme = media.matches ? "mocha" : "latte";
    }

    if (theme === "latte") {
      root.removeAttribute("data-theme");
    } else {
      root.setAttribute("data-theme", theme);
    }

    if (select) select.value = preference;

    console.log("[Theme]", preference, "=>", theme);
  }

  const initialTheme = getSavedTheme();
  applyTheme(initialTheme);

  if (select) {
    select.addEventListener("change", () => {
      const value = select.value;

      try {
        localStorage.setItem(KEY, value);
      } catch {}

      applyTheme(value);
    });
  }

  media.addEventListener("change", () => {
    if (getSavedTheme() === "system") {
      applyTheme("system");
    }
  });
})();
