import { getApps, getApp, initializeApp } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-auth.js";
import { getFirestore, collection, getCountFromServer, getDocs, doc, getDoc } from "https://www.gstatic.com/firebasejs/12.14.0/firebase-firestore.js";

const config = {
  apiKey: "AIzaSyCx0t1uGNSQ1hsb7CJ-nFGFzXqnfeDWtVk",
  authDomain: "the-electric-plug.firebaseapp.com",
  projectId: "the-electric-plug",
  storageBucket: "the-electric-plug.firebasestorage.app",
  messagingSenderId: "184874142487",
  appId: "1:184874142487:web:114c0bcada902d354b0552"
};
const app = getApps().length ? getApp() : initializeApp(config);
const auth = getAuth(app);
const db = getFirestore(app);
const ADMIN_EMAIL = "electricplug.ng@gmail.com";
const labelMap = { products: "TOTAL PRODUCTS", orders: "ALL ORDERS", users: "REGISTERED USERS" };
let counts = null;
let loading = false;

const onAdmin = () => /^\/admin(?:\/|$)/i.test(location.pathname);

async function isAdmin(user) {
  // Check the explicitly authorised admin email before reading the profile document.
  if (user.email?.toLowerCase() === ADMIN_EMAIL) return true;
  try {
    const profile = await getDoc(doc(db, "users", user.uid));
    return profile.exists() && profile.data().isAdmin === true;
  } catch (error) {
    console.error("Admin profile verification failed:", error);
    return false;
  }
}

async function getCount(name) {
  try {
    return (await getCountFromServer(collection(db, name))).data().count;
  } catch (error) {
    return (await getDocs(collection(db, name))).size;
  }
}

function paint() {
  if (!onAdmin() || !counts) return;
  for (const [key, label] of Object.entries(labelMap)) {
    const labelEl = [...document.querySelectorAll("div,span,p")]
      .find(el => el.children.length === 0 && el.textContent.trim().toUpperCase() === label);
    const valueEl = labelEl?.previousElementSibling;
    if (valueEl) {
      valueEl.textContent = Number(counts[key]).toLocaleString("en-NG");
      valueEl.dataset.liveCount = key;
    }
  }
}

async function load(user) {
  if (!user || !onAdmin() || loading) return;
  loading = true;
  try {
    if (!(await isAdmin(user))) return;
    const [products, orders, users] = await Promise.all([
      getCount("products"), getCount("orders"), getCount("users")
    ]);
    counts = { products, orders, users };
    paint();
  } catch (error) {
    console.error("Admin dashboard counts could not be loaded:", error);
  } finally {
    loading = false;
  }
}

const observer = new MutationObserver(paint);
observer.observe(document.documentElement, { childList: true, subtree: true });
for (const method of ["pushState", "replaceState"]) {
  const original = history[method];
  history[method] = function(...args) {
    const result = original.apply(this, args);
    if (onAdmin() && auth.currentUser) load(auth.currentUser);
    return result;
  };
}
addEventListener("popstate", () => { if (onAdmin() && auth.currentUser) load(auth.currentUser); });
onAuthStateChanged(auth, user => { if (user && onAdmin()) load(user); });
