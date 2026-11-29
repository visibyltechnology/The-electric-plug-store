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
const labels = {
  "Total Products": "TOTAL PRODUCTS",
  "All Orders": "ALL ORDERS",
  "Registered Users": "REGISTERED USERS"
};
let latestCounts = null;
let routeObserverStarted = false;

function onAdminRoute() {
  return /^\/admin(?:\/|$)/i.test(location.pathname);
}

function paintCounts() {
  if (!onAdminRoute() || !latestCounts) return;
  for (const [key, label] of Object.entries(labels)) {
    const labelNode = [...document.querySelectorAll("div,span,p")]
      .find(el => el.children.length === 0 && el.textContent.trim().toUpperCase() === label);
    const valueNode = labelNode?.previousElementSibling;
    if (valueNode) valueNode.textContent = latestCounts[key].toLocaleString("en-NG");
  }
}

async function countCollection(name) {
  const ref = collection(db, name);
  try {
    const result = await getCountFromServer(ref);
    return result.data().count;
  } catch (error) {
    // Fallback for Firebase projects where aggregation queries are unavailable.
    const result = await getDocs(ref);
    return result.size;
  }
}

async function loadDashboardCounts(user) {
  if (!user || !onAdminRoute()) return;
  const profile = await getDoc(doc(db, "users", user.uid));
  const isAdmin = profile.exists() && profile.data().isAdmin === true;
  if (!isAdmin && user.email?.toLowerCase() !== "electricplug.ng@gmail.com") return;

  const [products, orders, users] = await Promise.all([
    countCollection("products"),
    countCollection("orders"),
    countCollection("users")
  ]);
  latestCounts = {
    "Total Products": products,
    "All Orders": orders,
    "Registered Users": users
  };
  paintCounts();
}

function startRouteWatch() {
  if (routeObserverStarted) return;
  routeObserverStarted = true;
  const observer = new MutationObserver(() => paintCounts());
  observer.observe(document.documentElement, { childList: true, subtree: true });
  for (const method of ["pushState", "replaceState"]) {
    const original = history[method];
    history[method] = function(...args) {
      const result = original.apply(this, args);
      if (onAdminRoute() && auth.currentUser) loadDashboardCounts(auth.currentUser).catch(console.error);
      return result;
    };
  }
  addEventListener("popstate", () => {
    if (onAdminRoute() && auth.currentUser) loadDashboardCounts(auth.currentUser).catch(console.error);
  });
}
startRouteWatch();
onAuthStateChanged(auth, user => {
  if (user && onAdminRoute()) loadDashboardCounts(user).catch(error => console.error("Admin dashboard counts:", error));
});
