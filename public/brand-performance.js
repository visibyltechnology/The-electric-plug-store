(() => {
  const STYLE_ID = "electric-plug-dashboard-polish-v2";
  const isAdmin = () => /^\/admin(?:\/|$)/i.test(location.pathname);

  function styles() {
    if (document.getElementById(STYLE_ID)) return;
    const s = document.createElement("style");
    s.id = STYLE_ID;
    s.textContent = `
      .admin-main-content .ep-admin-stat-grid {
        display:grid !important;
        grid-template-columns:repeat(2,minmax(0,1fr)) !important;
        gap:12px !important;
        width:100% !important;
      }
      .admin-main-content .ep-admin-quick-grid {
        display:grid !important;
        grid-template-columns:repeat(2,minmax(0,1fr)) !important;
        gap:12px !important;
        width:100% !important;
      }
      @media(min-width:900px) {
        .admin-main-content .ep-admin-stat-grid,
        .admin-main-content .ep-admin-quick-grid { grid-template-columns:repeat(3,minmax(0,1fr)) !important; }
      }
      .admin-main-content .ep-admin-stat-grid > a > div,
      .admin-main-content .ep-admin-quick-grid > a > div {
        display:flex !important; flex-direction:row !important; align-items:center !important;
        justify-content:flex-start !important; gap:12px !important; min-width:0 !important;
        box-sizing:border-box !important; padding:14px !important;
      }
      .admin-main-content .ep-admin-stat-grid > a > div { min-height:86px !important; }
      .admin-main-content .ep-admin-stat-grid > a > div > div:first-child,
      .admin-main-content .ep-admin-quick-grid > a > div > div:first-child {
        flex:0 0 40px !important; width:40px !important; height:40px !important;
      }
      .admin-main-content .ep-admin-stat-grid > a > div > div:last-child,
      .admin-main-content .ep-admin-quick-grid > a > div > div:last-child { min-width:0 !important; }
      .admin-main-content .ep-admin-stat-grid > a > div > div:last-child > div:first-child {
        font-size:clamp(18px,4vw,24px) !important; line-height:1.1 !important;
      }
      .admin-main-content .ep-admin-stat-grid > a > div > div:last-child > div:last-child {
        font-size:10px !important; line-height:1.25 !important; letter-spacing:.03em !important;
      }
      .admin-main-content .ep-admin-quick-grid > a > div > div:last-child > div:first-child { font-size:13px !important; }
      .admin-main-content .ep-admin-quick-grid > a > div > div:last-child > div:last-child { font-size:10px !important; line-height:1.3 !important; }
      @media(max-width:380px) {
        .admin-main-content .ep-admin-stat-grid,
        .admin-main-content .ep-admin-quick-grid { gap:8px !important; }
        .admin-main-content .ep-admin-stat-grid > a > div,
        .admin-main-content .ep-admin-quick-grid > a > div { padding:10px !important; gap:8px !important; }
      }
      .logo-img-wrap img { display:block !important; width:100% !important; height:100% !important; object-fit:contain !important; }
    `;
    document.head.appendChild(s);
  }

  function fixLogo(img) {
    const src = img.getAttribute("src") || "";
    if (/logo\.jpeg(?:[?#].*)?$/i.test(src) || /logo\.png(?:[?#].*)?$/i.test(src)) {
      img.setAttribute("src", "/logo.svg");
      img.setAttribute("alt", "The Electric Plug logo");
    }
  }

  function optimizeImages() {
    let count = 0;
    document.querySelectorAll("img").forEach(img => {
      fixLogo(img);
      if (img.closest(".logo-img-wrap,.site-logo,.footer-brand") || img.hasAttribute("data-priority")) {
        img.loading = "eager";
        img.fetchPriority = "high";
      } else {
        count++;
        if (count > 3) img.loading = "lazy";
      }
      img.decoding = "async";
    });
  }

  function arrangeAdmin() {
    if (!isAdmin()) return;
    const main = document.querySelector(".admin-main-content");
    if (!main) return;
    // Find the summary grid from its visible labels, rather than relying on a brittle inline-style selector.
    const productLabel = [...main.querySelectorAll("*")].find(el =>
      el.children.length === 0 && el.textContent.trim().toUpperCase() === "TOTAL PRODUCTS"
    );
    const statGrid = productLabel?.closest("a")?.parentElement;
    if (statGrid) statGrid.classList.add("ep-admin-stat-grid");

    const quickHeading = [...main.querySelectorAll("h2")].find(el =>
      el.textContent.trim().toLowerCase() === "quick actions"
    );
    const quickGrid = quickHeading?.nextElementSibling;
    if (quickGrid) quickGrid.classList.add("ep-admin-quick-grid");
  }

  function run() {
    styles();
    optimizeImages();
    arrangeAdmin();
  }

  run();
  const observer = new MutationObserver(() => run());
  observer.observe(document.documentElement, { childList:true, subtree:true });
  addEventListener("resize", run, { passive:true });
  for (const method of ["pushState","replaceState"]) {
    const original = history[method];
    history[method] = function(...args) {
      const result = original.apply(this,args);
      queueMicrotask(run);
      return result;
    };
  }
  addEventListener("popstate", run);
})();