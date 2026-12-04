const loadButton = document.querySelector("[data-spotify-load]");
const facade = document.querySelector("[data-spotify-facade]");
const frameWrap = document.querySelector("[data-spotify-frame]");
let iframe = null;

function translated(key, fallback) {
  return window.siteText?.(key) ?? fallback;
}

function loadSpotify() {
  if (!loadButton || !frameWrap || iframe) return;
  const source = loadButton.dataset.spotifySrc;
  if (!source) return;

  iframe = document.createElement("iframe");
  iframe.src = source;
  iframe.title = translated("music.iframeTitle", "Spotify playlist: favourite - yui");
  iframe.loading = "lazy";
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  iframe.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
  iframe.setAttribute("data-spotify-embed", "");
  iframe.addEventListener("load", () => {
    iframe.removeAttribute("aria-busy");
    loadButton.removeAttribute("aria-busy");
  });
  iframe.setAttribute("aria-busy", "true");

  loadButton.disabled = true;
  loadButton.setAttribute("aria-busy", "true");
  frameWrap.replaceChildren(iframe);
  frameWrap.hidden = false;
  if (facade) facade.hidden = true;
  iframe.focus?.();
}

loadButton?.addEventListener("click", loadSpotify);

window.addEventListener("site:language", () => {
  if (iframe) iframe.title = translated("music.iframeTitle", "Spotify playlist: favourite - yui");
});
