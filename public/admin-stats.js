import { getApps, getApp, initializeApp } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-auth.js";
import { getFirestore, collection, getCountFromServer, getDocs, doc, getDoc } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCx0t1uGNSQ1hsb7CJ-nFGFzXqnfeDWtVk",
  authDomain: "the-electric-plug.firebaseapp.com",
  projectId: "the-electric-plug",
  storageBucket: "the-electric-plug.firebasestorage.app",
  messagingSenderId: "184874142487",
  appId: "1:184874142487:web:114c0bcada902d354b0552"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const ADMIN_EMAIL = "electricplug.ng@gmail.com";
const labels = {
  products: "TOTAL PRODUCTS",
  orders: "ALL ORDERS",
  users: "REGISTERED USERS"
};
let latestCounts = null;
let countLoadStarted = false;
let dashboardObserver = null;

function isAdminRoute() {
  return /^\/admin(?:\/|$)/i.test(location.pathname);
}

function paintCounts() {
  if (!isAdminRoute() || !latestCounts) return;
  for (const [key, label] of Object.entries(labels)) {
    const labelNode = [...document.querySelectorAll("div,span,p")]
      .find(el => el.children.length === 0 && el.textContent.trim().toUpperCase() === label);
    const valueNode = labelNode?.previousElementSibling;
    if (valueNode) {
      valueNode.textContent = Number(latestCounts[key]).toLocaleString("en-NG");
      valueNode.setAttribute("data-live-count", key);
    }
  }
}

async function countCollection(name) {
  try {
    const result = await getCountFromServer(collection(db, name));
    return result.data().count;
  } catch (aggregationError) {
    // Some Firestore rules/projects do not allow aggregation queries.
    const result = await getDocs(collection(db, name));
    return result.size;
  }
}

async function verifyAdministrator(user) {
  if (user.email?.toLowerCase() === ADMIN_EMAIL) return true;
  try {
    const profile = await getDoc(doc(db, "users", user.uid));
    return profile.exists() && profile.data().isAdmin === true;
  } catch (error) {
    console.warn("Could not read admin profile; dashboard counts remain protected.", error);
    return false;
  }
}

async function loadDashboardCounts(user) {
  if (!user || !isAdminRoute() || countLoadStarted) return;
  countLoadStarted = true;
  try {
    if (!(await verifyAdministrator(user))) return;
    const [products, orders, users] = await Promise.all([
      countCollection("products"),
      countCollection("orders"),
      countCollection("users")
    ]);
    latestCounts = { products, orders, users };
    paintCounts();
  } catch (error) {
    console.error("Could not load live admin dashboard counts:", error);
    countLoadStarted = false;
  }
}

function applyBrandAndPerformanceFixes() {
  // The app still references /logo.jpeg in its compiled header/footer.
  // Point those exact references directly at the working supplied logo asset.
  document.querySelectorAll('img[src="/logo.jpeg"], img[src$="/logo.jpeg"]').forEach(img => {
    img.src = "/logo.svg";
    img.alt = "The Electric Plug — Giving Quality you can always trust";
  });

  // Defer off-screen product imagery so the first screen can render sooner.
  let visibleImageCount = 0;
  document.querySelectorAll("img").forEach(img => {
    if (img.closest(".logo-img-wrap, .site-logo, .footer-brand")) {
      img.loading = "eager";
      img.decoding = "async";
      return;
    }
    visibleImageCount++;
    if (visibleImageCount > 3) img.loading = "lazy";
    img.decoding = "async";
  });

  // Keep the admin dashboard compact and readable on phones and desktop.
  if (isAdminRoute()) {
    const main = document.querySelector(".admin-main-content");
    const dashboard = main?.firstElementChild;
    const statGrid = dashboard?.querySelector('div[style*="220px"]');
    if (statGrid) {
      statGrid.classList.add("ep-admin-stat-grid");
      const cols = window.innerWidth < 760 ? 2 : 3;
      statGrid.style.setProperty("grid-template-columns", `repeat(${cols}, minmax(0, 1fr))`, "important");
      statGrid.querySelectorAll(":scope > a > div").forEach(card => {
        card.classList.add("ep-admin-stat-card");
        card.style.setProperty("padding", window.innerWidth < 480 ? "13px 10px" : "18px", "important");
        card.style.setProperty("gap", "10px", "important");
      });
      statGrid.querySelectorAll(":scope > a > div > div:first-child").forEach(icon => {
        icon.style.setProperty("width", "38px", "important");
        icon.style.setProperty("height", "38px", "important");
      });
      statGrid.querySelectorAll(":scope > a > div > div:last-child > div:first-child").forEach(value => {
        value.style.setProperty("font-size", window.innerWidth < 480 ? "19px" : "23px", "important");
      });
    }
    const quickTitle = [...(dashboard?.querySelectorAll("h2") || [])]
      .find(el => el.textContent.trim().toLowerCase() === "quick actions");
    const quickGrid = quickTitle?.nextElementSibling;
    if (quickGrid) {
      quickGrid.style.setProperty("grid-template-columns", window.innerWidth < 760 ? "repeat(2, minmax(0, 1fr))" : "repeat(3, minmax(0, 1fr))", "important");
      quickGrid.style.setProperty("gap", "12px", "important");
      quickGrid.querySelectorAll(":scope > a > div").forEach(card => {
        card.style.setProperty("padding", window.innerWidth < 480 ? "12px" : "16px", "important");
        card.style.setProperty("gap", "10px", "important");
      });
    }
  }
}

function startObservers() {
  if (dashboardObserver) return;
  dashboardObserver = new MutationObserver(() => {
    applyBrandAndPerformanceFixes();
    paintCounts();
  });
  dashboardObserver.observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("resize", applyBrandAndPerformanceFixes, { passive: true });
  for (const method of ["pushState", "replaceState"]) {
    const original = history[method];
    history[method] = function(...args) {
      const result = original.apply(this, args);
      if (isAdminRoute() && auth.currentUser) {
        countLoadStarted = false;
        loadDashboardCounts(auth.currentUser).catch(console.error);
      }
      queueMicrotask(applyBrandAndPerformanceFixes);
      return result;
    };
  }
  window.addEventListener("popstate", () => {
    if (isAdminRoute() && auth.currentUser) {
      countLoadStarted = false;
      loadDashboardCounts(auth.currentUser).catch(console.error);
    }
    applyBrandAndPerformanceFixes();
  });
}

startObservers();
onAuthStateChanged(auth, user => {
  if (user && isAdminRoute()) {
    countLoadStarted = false;
    loadDashboardCounts(user).catch(console.error);
  }
});
applyBrandAndPerformanceFixes();
