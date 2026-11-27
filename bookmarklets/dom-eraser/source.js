(function () {
  const ACTIVE_ID = "__dom-eraser-active"; // id of the injected <style>; marks eraser mode as active

  // Prevent running multiple instances
  if (document.getElementById(ACTIVE_ID)) {
    alert("DOM Eraser is already active!");
    return;
  }

  // Inject styles for the highlight outline and crosshair cursor
  const style = document.createElement("style");
  style.id = ACTIVE_ID;
  style.textContent =
    ".__eraser-highlight { outline: 2px solid #e74c3c !important; outline-offset: -1px; background: rgba(231,76,60,0.15) !important; cursor: crosshair !important; }";
  document.head.appendChild(style);

  let currentTarget = null;
  let removed = 0;

  // --- Done button (fixed, top-right) ---
  // Clicking this exits eraser mode and leaves the page with removed elements gone
  const doneBtn = document.createElement("button");
  doneBtn.style.cssText =
    "position:fixed;top:10px;right:10px;background:#27ae60;color:white;border:none;" +
    "padding:10px 20px;border-radius:8px;font-size:14px;font-family:system-ui,sans-serif;" +
    "cursor:pointer;z-index:2147483647;box-shadow:0 2px 8px rgba(0,0,0,0.3);";
  doneBtn.textContent = "Done (0 removed)";
  document.body.appendChild(doneBtn);

  // Elements that should never be highlighted or removed
  function shouldIgnore(el) {
    if (!el || el.nodeType !== 1) return true;
    const tag = el.tagName.toLowerCase();
    if (
      ["html", "body", "head", "script", "style", "link", "meta"].indexOf(
        tag
      ) >= 0
    )
      return true;
    if (el === doneBtn || el === style) return true;
    return false;
  }

  function clearHighlight() {
    if (currentTarget) {
      currentTarget.classList.remove("__eraser-highlight");
      currentTarget = null;
    }
  }

  // Remove the currently highlighted element from the page
  function removeCurrentTarget() {
    if (!currentTarget) return;
    const el = currentTarget;
    currentTarget = null;
    el.remove();
    removed++;
    doneBtn.textContent = "Done (" + removed + " removed)";
  }

  // --- Event handlers (capture phase to intercept before page handlers) ---

  function onMouseOver(e) {
    const target = e.target;
    if (shouldIgnore(target)) return;
    if (target === currentTarget) return;

    clearHighlight();
    currentTarget = target;
    target.classList.add("__eraser-highlight");
  }

  function onMouseOut(e) {
    if (e.target !== currentTarget) return;
    // Don't clear if moving to a child of the target
    if (currentTarget && currentTarget.contains(e.relatedTarget)) return;
    clearHighlight();
  }

  function onClick(e) {
    // Clicking the highlighted element removes it
    if (
      currentTarget &&
      (e.target === currentTarget || currentTarget.contains(e.target))
    ) {
      e.preventDefault();
      e.stopPropagation();
      removeCurrentTarget();
    }
  }

  // --- Cleanup: remove all eraser UI, restore normal page interaction ---
  function cleanup() {
    document.removeEventListener("mouseover", onMouseOver, true);
    document.removeEventListener("mouseout", onMouseOut, true);
    document.removeEventListener("click", onClick, true);
    clearHighlight();
    doneBtn.remove();
    style.remove();
  }

  doneBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    cleanup();
  });

  // Attach listeners in capture phase so they fire before the page's own handlers
  document.addEventListener("mouseover", onMouseOver, true);
  document.addEventListener("mouseout", onMouseOut, true);
  document.addEventListener("click", onClick, true);
})();
