(() => {
  const transitionKey = "dpm-page-transition";
  const transitionTitleKey = "dpm-page-transition-title";
  const transitionDuration = 0.74;
  const captionDuration = 0.56;
  const captionStart = 0.08;
  const accentDuration = 0.46;
  const accentStart = 0.16;
  const root = document.documentElement;
  const reducedMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const destinationTitles = new Map([
    ["/", "Beranda"],
    ["/index.html", "Beranda"],
    ["/about.html", "Struktur"],
    ["/legislation.html", "Undang-Undang"],
    ["/legislation-history.html", "Perubahan & Status"],
    ["/news.html", "Pengarsipan"],
    ["/services.html", "Transparansi & Kegiatan"],
    ["/admin.html", "Dashboard Admin"],
    ["/arsip/transparansi-anggaran-contoh.html", "Pratinjau Contoh Transparansi Anggaran"],
  ]);
  let shouldEnter = false;
  let enteringTitle = "";
  let isLeaving = false;

  try {
    shouldEnter = window.sessionStorage.getItem(transitionKey) === "enter";
    enteringTitle = window.sessionStorage.getItem(transitionTitleKey) || "";
    window.sessionStorage.removeItem(transitionKey);
    window.sessionStorage.removeItem(transitionTitleKey);
  } catch (error) {
    console.warn("Status transisi halaman tidak dapat dibaca untuk sesi ini.", error);
  }

  if (shouldEnter && !reducedMotionPreference.matches) {
    root.classList.add("page-transition-entering");
    root.style.setProperty("--page-transition-progress", "1");
  }

  function createCaption(title) {
    const caption = document.createElement("div");
    caption.className = "page-transition-caption";
    caption.setAttribute("aria-hidden", "true");

    const content = document.createElement("div");
    content.className = "page-transition-caption__content";

    const label = document.createElement("span");
    label.className = "page-transition-caption__label";
    label.textContent = "MEMBUKA HALAMAN";

    const heading = document.createElement("strong");
    heading.className = "page-transition-caption__title";
    heading.textContent = title;

    const accent = document.createElement("span");
    accent.className = "page-transition-caption__accent";
    content.append(label, heading, accent);
    caption.append(content);
    root.append(caption);
    return { caption, accent };
  }

  function getCurrentPageTitle() {
    return document.title.split("—")[0].trim() || "Halaman";
  }

  function animateTransition(entering, caption, accent, onComplete) {
    const from = entering ? 1 : 0;
    const to = entering ? 0 : 1;
    const timeline = window.gsap.timeline({ onComplete });

    timeline.fromTo(root, { "--page-transition-progress": from }, {
      "--page-transition-progress": to,
      duration: transitionDuration,
      ease: "power3.inOut",
    }, 0)
      .fromTo(caption, {
        autoAlpha: entering ? 1 : 0,
        y: entering ? 0 : 18,
        scale: entering ? 1 : 0.97,
      }, {
        autoAlpha: entering ? 0 : 1,
        y: entering ? -12 : 0,
        scale: entering ? 1.015 : 1,
        duration: captionDuration,
        ease: entering ? "power2.in" : "power2.out",
      }, captionStart)
      .fromTo(accent, {
        autoAlpha: entering ? 1 : 0,
        scaleX: entering ? 1 : 0.35,
      }, {
        autoAlpha: entering ? 0 : 1,
        scaleX: entering ? 0.35 : 1,
        duration: accentDuration,
        ease: entering ? "power2.in" : "power2.out",
      }, accentStart);

    return timeline;
  }

  function finishEntrance() {
    if (!root.classList.contains("page-transition-entering")) return;
    if (reducedMotionPreference.matches || !window.gsap) {
      root.classList.remove("page-transition-entering");
      root.style.removeProperty("--page-transition-progress");
      return;
    }

    const { caption, accent } = createCaption(enteringTitle || getCurrentPageTitle());
    const clearEntrance = () => {
      root.classList.remove("page-transition-entering");
      root.style.removeProperty("--page-transition-progress");
      caption.remove();
    };

    animateTransition(true, caption, accent, clearEntrance);
  }

  function startEntranceAfterLoading() {
    if (!root.classList.contains("page-transition-entering")) return;
    const splash = document.querySelector("#intro-splash");
    if (!splash) {
      finishEntrance();
      return;
    }

    const splashObserver = new MutationObserver(() => {
      if (document.querySelector("#intro-splash")) return;
      splashObserver.disconnect();
      finishEntrance();
    });
    splashObserver.observe(document.body, { childList: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startEntranceAfterLoading, { once: true });
  } else {
    startEntranceAfterLoading();
  }

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element)) return;
    const anchor = event.target.closest("a[href]");
    if (!anchor || anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return;

    const destination = new URL(anchor.href, window.location.href);
    if (
      destination.origin !== window.location.origin ||
      !["http:", "https:"].includes(destination.protocol) ||
      (destination.pathname === window.location.pathname &&
        destination.search === window.location.search)
    ) {
      return;
    }

    const title = destinationTitles.get(destination.pathname) ||
      anchor.getAttribute("aria-label") ||
      anchor.textContent.trim().replace(/\s+/g, " ") ||
      decodeURIComponent(destination.pathname.split("/").filter(Boolean).pop() || "Halaman")
        .replace(/\.html$/i, "")
        .replace(/[-_]+/g, " ");

    event.preventDefault();
    if (isLeaving) return;
    isLeaving = true;

    if (reducedMotionPreference.matches || !window.gsap) {
      window.location.assign(destination.href);
      return;
    }

    try {
      window.sessionStorage.setItem(transitionKey, "enter");
      window.sessionStorage.setItem(transitionTitleKey, title);
    } catch (error) {
      console.warn("Status transisi halaman tidak dapat disimpan untuk sesi ini.", error);
    }

    const { caption, accent } = createCaption(title);
    root.classList.remove("page-transition-entering");
    root.classList.add("page-transition-exiting");
    root.style.setProperty("--page-transition-progress", "0");
    animateTransition(false, caption, accent, () => window.location.assign(destination.href));
  });
})();
