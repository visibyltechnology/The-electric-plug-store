(() => {
  "use strict";
  const onAdminPage = () => /^\/admin(?:\/|$)/i.test(window.location.pathname);
  const addLauncher = () => {
    if (!onAdminPage()) {
      document.getElementById("electricplug-catalogue-launcher")?.remove();
      document.getElementById("electricplug-catalogue-overlay")?.remove();
      return;
    }
    if (document.getElementById("electricplug-catalogue-launcher")) return;
    const button = document.createElement("button");
    button.id = "electricplug-catalogue-launcher";
    button.type = "button";
    button.textContent = "⇧  Migrate Catalogue";
    button.setAttribute("aria-label", "Open supplier catalogue migration");
    button.style.cssText = "position:fixed;right:20px;bottom:22px;z-index:2147483000;border:0;border-radius:999px;padding:15px 21px;background:#155eef;color:#fff;font:700 14px Arial,sans-serif;box-shadow:0 8px 26px rgba(0,0,0,.25);cursor:pointer;min-height:48px";
    button.addEventListener("click", openMigration);
    document.body.appendChild(button);
  };

  function openMigration() {
    if (document.getElementById("electricplug-catalogue-overlay")) return;
    const overlay = document.createElement("div");
    overlay.id = "electricplug-catalogue-overlay";
    overlay.style.cssText = "position:fixed;inset:0;z-index:2147483001;background:rgba(8,15,28,.72);display:flex;align-items:center;justify-content:center;padding:14px";
    const panel = document.createElement("section");
    panel.setAttribute("role","dialog");
    panel.setAttribute("aria-modal","true");
    panel.setAttribute("aria-label","Catalogue migration");
    panel.style.cssText = "position:relative;width:min(100%,980px);height:min(92vh,850px);background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 20px 70px rgba(0,0,0,.35);display:flex;flex-direction:column";
    const header = document.createElement("div");
    header.style.cssText = "height:54px;flex:0 0 54px;display:flex;align-items:center;justify-content:space-between;padding:0 16px;background:#fff;border-bottom:1px solid #e5e7eb;font:700 15px Arial,sans-serif;color:#172033";
    const title = document.createElement("span");
    title.textContent = "The Electric Plug — Catalogue Migration";
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "✕  Close";
    close.style.cssText = "border:0;border-radius:8px;background:#f1f3f7;padding:9px 12px;font:600 13px Arial,sans-serif;color:#263244;cursor:pointer";
    const frame = document.createElement("iframe");
    frame.title = "Supplier catalogue migration";
    frame.src = "/import-catalogue.html?embedded=1";
    frame.style.cssText = "border:0;width:100%;height:calc(100% - 54px);flex:1;background:#f4f6fa";
    // The dashboard button is the user's explicit instruction to begin the agreed migration.
    // Wait until Firebase confirms the signed-in administrator and enables the importer button.
    frame.addEventListener("load", () => {
      let attempts = 0;
      const timer = window.setInterval(() => {
        attempts++;
        try {
          const doc = frame.contentDocument;
          const importButton = doc && doc.getElementById("importBtn");
          const status = doc && doc.getElementById("status");
          if (importButton && !importButton.hidden && !importButton.disabled) {
            window.clearInterval(timer);
            importButton.click();
            return;
          }
          if (status && /no administrator session|not marked as an administrator|could not verify/i.test(status.textContent)) {
            window.clearInterval(timer);
            return;
          }
        } catch (_) {}
        if (attempts >= 120) window.clearInterval(timer);
      }, 500);
    });
    const dismiss = () => overlay.remove();
    close.addEventListener("click", dismiss);
    overlay.addEventListener("click", e => { if (e.target === overlay) dismiss(); });
    document.addEventListener("keydown", function esc(e) { if (e.key === "Escape" && document.getElementById("electricplug-catalogue-overlay")) { dismiss(); document.removeEventListener("keydown", esc); } });
    header.append(title, close);
    panel.append(header, frame);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addLauncher);
  else addLauncher();
  new MutationObserver(addLauncher).observe(document.documentElement, { childList:true, subtree:true });
  window.addEventListener("popstate", addLauncher);
  for (const method of ["pushState","replaceState"]) {
    const original = history[method];
    history[method] = function(...args) {
      const result = original.apply(this, args);
      queueMicrotask(addLauncher);
      return result;
    };
  }
})();