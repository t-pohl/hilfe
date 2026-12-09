// The page behind a QR code: a title and the helps, each folded until tapped.
// No login and no common/api.js (that one sends a 401 to the login form).
// The page is <base>/h/<id> and reads <base>/h/<id>.json: on GitHub Pages
// (scripts/lib/qrhilfe/site.py) a file, on the NAS a route. The help HTML in it
// is cleaned (scripts/lib/qrhilfe/sanitize.py), so an image in it is one of
// ours (bilder/<name>, on the NAS /h/bilder/<name>), a video one of ours
// (videos/<name>, made a player here) and a formula is TeX source for
// common/tex.js. Every path is relative: the site may live below a path.

import { renderFormulas } from "../common/tex.js";

const $ = (selector) => document.querySelector(selector);

function codeId() {
  const last = location.pathname.split("/").filter(Boolean).pop() ?? "";
  return last.replace(/\.html$/, "");
}

async function load() {
  const id = codeId();
  let response;
  try {
    response = await fetch(`${encodeURIComponent(id)}.json`, { cache: "no-cache" });
  } catch {
    return fail("Keine Verbindung. Bitte später noch einmal scannen.");
  }
  if (!response.ok) return fail("Diese Hilfe gibt es nicht (mehr).");
  show(await response.json());
}

function fail(text) {
  $("#notice").textContent = text;
  $("#notice").hidden = false;
}

function show({ title, helps }) {
  document.title = title;
  $("#title").textContent = title;
  $("#notice").hidden = true;
  $("#helps").replaceChildren(...helps.map((help) => {
    const details = document.createElement("details");
    details.open = help.open === true;      // set in the editor: shown unfolded
    const summary = document.createElement("summary");
    summary.textContent = help.title;
    const body = document.createElement("div");
    body.className = "body";
    body.innerHTML = help.html || "<p class=\"empty\">(leer)</p>";
    enhanceVideos(body);
    // A folded help stops its videos; one still running would go on unseen.
    details.addEventListener("toggle", () => {
      if (!details.open) for (const video of body.querySelectorAll("video")) video.pause();
    });
    details.append(summary, body);
    return details;
  }));
  // Without KaTeX the source stays readable as it is.
  renderFormulas($("#helps")).catch(() => {});
}

// ------------------------------------------------------------- images

// A tap on an image shows it on the whole screen; pinching zooms the page as
// anywhere else. A tap on the image or around it, ✕ or Escape closes it.
const viewer = $("#viewer");

$("#helps").addEventListener("click", (event) => {
  if (event.target.tagName !== "IMG") return;
  $("#viewer-image").src = event.target.src;
  $("#viewer-image").alt = event.target.alt;
  viewer.showModal();
});
viewer.addEventListener("click", () => viewer.close());
viewer.addEventListener("close", () => { $("#viewer-image").removeAttribute("src"); });

// ------------------------------------------------------------- videos

// Each video a player for looking closely: silent, in a loop, in the page
// (not full screen on the iPhone), with large buttons to play and pause, to
// start again, and to slow it down. Only its first frame and length load
// until it is played - most helps are never opened.
const SPEEDS = [[0.25, "¼×"], [0.5, "½×"], [1, "1×"]];

function enhanceVideos(root) {
  for (const video of root.querySelectorAll("video")) {
    Object.assign(video, { muted: true, loop: true, controls: true, playsInline: true,
                           preload: "metadata" });
    video.setAttribute("playsinline", "");
    video.setAttribute("muted", "");
    const button = (text, onclick, className = "") =>
      Object.assign(document.createElement("button"), { type: "button", textContent: text, className, onclick });
    // play() refuses now and then (iOS in low power mode, a file it cannot
    // read); the native controls are still there.
    const start = () => { video.play().catch(() => {}); };
    const play = button("▶ Abspielen", () => (video.paused ? start() : video.pause()), "primary");
    video.addEventListener("play", () => { play.textContent = "⏸ Anhalten"; });
    video.addEventListener("pause", () => { play.textContent = "▶ Abspielen"; });
    const restart = button("⟲ Von vorn", () => { video.currentTime = 0; start(); });
    const label = Object.assign(document.createElement("span"), { className: "label", textContent: "Tempo:" });
    const speeds = SPEEDS.map(([rate, text]) => {
      const speed = button(text, () => {
        video.playbackRate = rate;
        for (const other of speeds) other.setAttribute("aria-pressed", String(other === speed));
      });
      speed.setAttribute("aria-pressed", String(rate === 1));
      speed.setAttribute("aria-label", `Tempo ${text}`);
      return speed;
    });
    // A seek or the end of a loop keeps the speed; a new source would not.
    video.addEventListener("loadedmetadata", () => {
      const pressed = speeds.findIndex((speed) => speed.getAttribute("aria-pressed") === "true");
      video.playbackRate = SPEEDS[pressed][0];
    });
    const controls = Object.assign(document.createElement("div"), { className: "video-controls" });
    controls.append(play, restart, label, ...speeds);
    const player = Object.assign(document.createElement("div"), { className: "player" });
    video.replaceWith(player);
    player.append(video, controls);
  }
}

// ------------------------------------------------------------- theme

function currentTheme() {
  const set = document.documentElement.dataset.theme;
  if (set) return set;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function showTheme() {
  $("#theme").setAttribute("aria-pressed", String(currentTheme() === "dark"));
}

$("#theme").addEventListener("click", () => {
  const next = currentTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("hilfe:theme", next); } catch { /* ignore */ }
  showTheme();
});
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", showTheme);

showTheme();
load();
