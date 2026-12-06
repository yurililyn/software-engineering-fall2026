function reducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

function effectsEnabled() {
  return document.documentElement.dataset.fx !== "off" && !reducedMotion();
}

function isSameSiteLink(link, event) {
  if (!link || event.defaultPrevented || event.button !== 0) return false;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  if (link.target && link.target !== "_self") return false;
  if (link.hasAttribute("download")) return false;
  const url = new URL(link.href, window.location.href);
  if (url.origin !== window.location.origin) return false;
  if (url.pathname === window.location.pathname && url.hash) return false;
  if (url.href === window.location.href) return false;
  return true;
}

export function initializePageTransition() {
  const overlay = document.querySelector("[data-page-transition]");
  if (!overlay) return;

  let leaving = false;

  const showPage = () => {
    leaving = false;
    overlay.classList.remove("is-leaving");
    window.requestAnimationFrame(() => overlay.classList.add("is-ready"));
  };

  showPage();

  const leave = (href) => {
    if (leaving) return;
    leaving = true;
    if (!effectsEnabled()) {
      window.location.href = href;
      return;
    }
    overlay.classList.remove("is-ready");
    overlay.classList.add("is-leaving");
    window.setTimeout(() => {
      window.location.href = href;
    }, 260);
  };

  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!isSameSiteLink(link, event)) return;
    event.preventDefault();
    leave(link.href);
  });

  window.addEventListener("pageshow", showPage);
  window.addEventListener("site:fx", () => {
    if (!effectsEnabled()) overlay.classList.add("is-ready");
  });
}
