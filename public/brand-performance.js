(() => {
  const STYLE_ID = "electric-plug-dashboard-polish";
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      @media (max-width: 759px) {
        .admin-main-content .ep-admin-stat-grid { grid-template-columns: repeat(2,minmax(0,1fr)) !important; gap:10px !important; }
        .admin-main-content .ep-admin-quick-grid { grid-template-columns: repeat(2,minmax(0,1fr)) !important; gap:10px !important; }
      }
      @media (min-width: 760px) {
        .admin-main-content .ep-admin-stat-grid { grid-template-columns: repeat(3,minmax(0,1fr)) !important; }
        .admin-main-content .ep-admin-quick-grid { grid-template-columns: repeat(3,minmax(0,1fr)) !important; }
      }
      .admin-main-content .ep-admin-stat-grid > a > div,
      .admin-main-content .ep-admin-quick-grid > a > div {
        min-width:0 !important; box-sizing:border-box !important; display:flex !important;
        flex-direction:row !important; align-items:center !important; gap:10px !important;
      }
      .admin-main-content .ep-admin-stat-grid > a > div { padding:14px 12px !important; min-height:88px; }
      .admin-main-content .ep-admin-stat-grid > a > div > div:first-child {
        width:38px !important; height:38px !important; flex:0 0 38px !important;
      }
      .admin-main-content .ep-admin-stat-grid > a > div > div:last-child { min-width:0; }
      .admin-main-content .ep-admin-stat-grid [data-live-count],
      .admin-main-content .ep-admin-stat-grid > a > div > div:last-child > div:first-child {
        font-size:clamp(17px,4vw,23px) !important; line-height:1.15 !important;
      }
      .admin-main-content .ep-admin-stat-grid > a > div > div:last-child > div:last-child {
        font-size:10px !important; line-height:1.25 !important; letter-spacing:.035em !important;
      }
      .admin-main-content .ep-admin-quick-grid > a > div { padding:12px !important; }
      .admin-main-content .ep-admin-quick-grid > a > div > div:first-child {
        width:38px !important; height:38px !important; flex:0 0 38px !important;
      }
      .admin-main-content .ep-admin-quick-grid > a > div > div:last-child { min-width:0; }
      .admin-main-content .ep-admin-quick-grid > a > div > div:last-child > div:first-child { font-size:13px !important; }
      .admin-main-content .ep-admin-quick-grid > a > div > div:last-child > div:last-child { font-size:10px !important; line-height:1.35 !important; }
      .logo-img-wrap img { display:block !important; width:100% !important; height:100% !important; object-fit:cover !important; }
    `;
    document.head.appendChild(style);
  }

  function fixLogo(img) {
    const src = img.getAttribute("src") || "";
    if (/^\/?logo\.jpeg(?:[?#].*)?$/i.test(src) || /\/logo\.jpeg(?:[?#].*)?$/i.test(src)) {
      img.setAttribute("src", "/logo.svg");
      img.setAttribute("alt", "The Electric Plug — Giving Quality you can always trust");
    }
  }

  function optimizeImages() {
    let visibleCandidates = 0;
    document.querySelectorAll("img").forEach(img => {
      fixLogo(img);
      if (img.closest(".logo-img-wrap,.site-logo,.footer-brand") || img.hasAttribute("data-priority")) {
        img.loading = "eager";
        img.fetchPriority = "high";
      } else {
        visibleCandidates++;
        if (visibleCandidates > 3) img.loading = "lazy";
      }
      img.decoding = "async";
    });
  }

  function polishDashboard() {
    const main = document.querySelector(".admin-main-content");
    const dashboard = main?.firstElementChild;
    if (!dashboard) return;
    const statGrid = [...dashboard.querySelectorAll('div[style*="220px"]')][0];
    if (statGrid) statGrid.classList.add("ep-admin-stat-grid");
    const heading = [...dashboard.querySelectorAll("h2")].find(el => el.textContent.trim().toLowerCase() === "quick actions");
    const quickGrid = heading?.nextElementSibling;
    if (quickGrid) quickGrid.classList.add("ep-admin-quick-grid");
  }

  function run() {
    injectStyles();
    optimizeImages();
    if (/^\/admin(?:\/|$)/i.test(location.pathname)) polishDashboard();
  }

  run();
  const observer = new MutationObserver(run);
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