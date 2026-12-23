(() => {
  const { gsap, ScrollTrigger } = window;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isPrintPreview = window.matchMedia("print").matches;
  if (!gsap || !ScrollTrigger || prefersReducedMotion || isPrintPreview) return;

  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add("gsap-enabled");

  const selector = [
    ".admin-header",
    ".login-panel",
    ".dashboard-heading",
    ".admin-tabs",
    ".dashboard-panel",
    ".dashboard-notice",
    ".editor-form",
    ".news-list-panel",
    ".news-item",
    ".content-form-section",
    ".content-item-card",
    ".sheet",
  ].join(", ");
  const registeredTargets = new WeakSet();
  let refreshFrame = 0;

  function scheduleRefresh() {
    if (refreshFrame) return;
    refreshFrame = window.requestAnimationFrame(() => {
      refreshFrame = 0;
      ScrollTrigger.refresh();
    });
  }

  function registerTargets(scope = document) {
    const targets = [...scope.querySelectorAll(selector)];
    if (scope instanceof Element && scope.matches(selector)) targets.unshift(scope);
    let hasNewTargets = false;

    targets.forEach((target, index) => {
      if (registeredTargets.has(target) || target.closest("[hidden]")) return;
      registeredTargets.add(target);
      target.classList.add("gsap-scroll-reveal");
      const from = { autoAlpha: 0, y: 22, scale: 0.99, filter: "blur(4px)" };
      const to = {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        filter: "blur(0px)",
        duration: 0.75,
        delay: (index % 4) * 0.055,
        ease: "power3.out",
        clearProps: "filter,opacity,transform,visibility",
      };
      if (target.getBoundingClientRect().top < window.innerHeight * 0.9) {
        gsap.fromTo(target, from, to);
      } else {
        gsap.fromTo(target, from, {
          ...to,
          scrollTrigger: { trigger: target, start: "top 90%", once: true },
        });
      }
      hasNewTargets = true;
    });

    if (hasNewTargets) scheduleRefresh();
  }

  registerTargets();

  const observer = new MutationObserver((records) => {
    let needsRefresh = false;
    records.forEach((record) => {
      if (record.type === "attributes") {
        registerTargets(record.target);
        needsRefresh = true;
        return;
      }

      record.addedNodes.forEach((node) => {
        if (!(node instanceof Element)) return;
        registerTargets(node);
        needsRefresh = true;
      });
    });
    if (needsRefresh) scheduleRefresh();
  });

  observer.observe(document.body, {
    attributes: true,
    attributeFilter: ["hidden"],
    childList: true,
    subtree: true,
  });

  window.addEventListener("beforeprint", () => {
    ScrollTrigger.getAll().forEach((trigger) => trigger.disable());
  });
  window.addEventListener("afterprint", () => {
    ScrollTrigger.getAll().forEach((trigger) => trigger.enable());
    scheduleRefresh();
  });
})();
