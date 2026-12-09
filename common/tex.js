// TeX formulas, set by KaTeX (common/katex/, see its README). A formula in a
// help is <span class="tex"> (in the line) or <span class="tex-display"> (a
// line of its own) holding its TeX source; the server makes those, from $…$
// too (scripts/lib/qrhilfe/sanitize.py).
//
// KaTeX is loaded the first time a page has a formula, not before: most helps
// have none, and it is 300 KB. katex.render builds the formula with the DOM and
// sets its sizes through element.style, which the site's CSP allows (an HTML
// string with style="" attributes it would not).

// Beside this file, wherever the site is: /common/ on the NAS, /hilfe/common/
// on GitHub Pages.
const BASE = new URL("katex", import.meta.url).href;
let loading = null;

export function loadKatex() {
  if (window.katex) return Promise.resolve(window.katex);
  loading ??= new Promise((resolve, reject) => {
    document.head.append(Object.assign(document.createElement("link"),
      { rel: "stylesheet", href: `${BASE}/katex.min.css` }));
    const script = Object.assign(document.createElement("script"),
      { src: `${BASE}/katex.min.js` });
    script.onload = () => resolve(window.katex);
    script.onerror = () => { loading = null; reject(new Error("KaTeX lädt nicht.")); };
    document.head.append(script);
  });
  return loading;
}

export function isDisplay(span) {
  return span.classList.contains("tex-display");
}

// Set `source` into `element`. A mistake in the TeX shows as the source in red
// with KaTeX's message as its tooltip, instead of breaking the page.
export function setFormula(katex, element, source, display) {
  katex.render(source, element, {
    displayMode: display, throwOnError: false, errorColor: "#c62828",
    // No \href, \url, \includegraphics, \htmlClass ...: nothing that links or
    // reaches outside the formula.
    trust: false, strict: "ignore", maxSize: 50, maxExpand: 500,
  });
}

// Every formula under `root`, set. The source stays in data-tex.
export async function renderFormulas(root) {
  const spans = [...root.querySelectorAll("span.tex, span.tex-display")]
    .filter((span) => span.dataset.tex === undefined);
  if (!spans.length) return;
  const katex = await loadKatex();
  for (const span of spans) {
    span.dataset.tex = span.textContent;
    setFormula(katex, span, span.dataset.tex, isDisplay(span));
  }
}
