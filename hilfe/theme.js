// Before the first paint, so a dark page does not flash light: the theme the
// viewer picked here last time, else the device's. Not a module on purpose -
// modules run after the page is shown.
try {
  const theme = localStorage.getItem("hilfe:theme");
  if (theme === "light" || theme === "dark") {
    document.documentElement.dataset.theme = theme;
  }
} catch { /* storage refused: the device's setting it is */ }
