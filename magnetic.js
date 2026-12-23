(() => {
  const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!supportsHover || prefersReducedMotion || !CSS.supports("translate", "1px 1px")) return;

  const targets = new Map();
  let activeButton = null;
  let animationFrame = 0;

  function getButton(target) {
    if (!(target instanceof Element)) return null;
    const button = target.closest("button, a.button");
    if (
      !button ||
      button.matches(":disabled, [aria-disabled='true'], [hidden]") ||
      button.closest("[hidden]") ||
      button.getClientRects().length === 0
    ) {
      return null;
    }
    return button;
  }

  function animate() {
    animationFrame = 0;

    targets.forEach((state, button) => {
      state.x += (state.targetX - state.x) * 0.28;
      state.y += (state.targetY - state.y) * 0.28;

      if (
        state.targetX === 0 &&
        state.targetY === 0 &&
        Math.abs(state.x) < 0.08 &&
        Math.abs(state.y) < 0.08
      ) {
        button.style.removeProperty("--magnetic-x");
        button.style.removeProperty("--magnetic-y");
        button.classList.remove("magnetic-button");
        targets.delete(button);
        return;
      }

      button.style.setProperty("--magnetic-x", `${state.x}px`);
      button.style.setProperty("--magnetic-y", `${state.y}px`);
      if (Math.abs(state.x - state.targetX) >= 0.08 || Math.abs(state.y - state.targetY) >= 0.08) {
        animationFrame ||= window.requestAnimationFrame(animate);
      }
    });
  }

  function updateButton(button, targetX = 0, targetY = 0) {
    if (!button) return;
    let state = targets.get(button);
    if (!state) {
      state = { x: 0, y: 0, targetX: 0, targetY: 0 };
      targets.set(button, state);
      button.classList.add("magnetic-button");
    }
    state.targetX = targetX;
    state.targetY = targetY;
    animationFrame ||= window.requestAnimationFrame(animate);
  }

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const button = getButton(event.target);
    if (!button) {
      if (activeButton) updateButton(activeButton);
      activeButton = null;
      return;
    }

    if (activeButton && activeButton !== button) updateButton(activeButton);
    activeButton = button;

    const bounds = button.getBoundingClientRect();
    const maxOffset = 8;
    const offsetX = Math.max(-maxOffset, Math.min(maxOffset, (event.clientX - bounds.left - bounds.width / 2) * 0.18));
    const offsetY = Math.max(-maxOffset, Math.min(maxOffset, (event.clientY - bounds.top - bounds.height / 2) * 0.18));
    updateButton(button, offsetX, offsetY);
  });

  document.addEventListener("pointerout", (event) => {
    if (!activeButton || activeButton.contains(event.relatedTarget)) return;
    updateButton(activeButton);
    activeButton = null;
  });

  document.addEventListener("pointercancel", () => {
    if (activeButton) updateButton(activeButton);
    activeButton = null;
  });
})();
