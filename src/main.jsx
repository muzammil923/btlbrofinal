import React, { useState, useCallback, useEffect, Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import Navbar from "./components/Navbar.jsx";
import { CartProvider, useCart } from "./components/CartContext.jsx";
import App from "./pages/Landing.jsx";
import { getToken, getUser, me } from "./services/shopClient.js";
import CheckoutGate from "./components/CheckoutGate.jsx";
import "./styles/responsive.css";
import "./styles/pageContainer.css";
import "./styles/checkoutGate.css";

const AdminPanel = lazy(() => import("./pages/admin/AdminPanel.jsx"));
const CustomerForm = lazy(() => import("./pages/CustomerForm.jsx"));
const QuickCheckout = lazy(() => import("./pages/QuickCheckout.jsx"));
const ProductsPage = lazy(() => import("./pages/ProductsPage.jsx"));
const ShopCheckout = lazy(() => import("./pages/ShopCheckout.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const LoginPage = lazy(() => import("./pages/LoginPage.jsx"));
const ReceeScreen = lazy(() => import("./pages/ReceeScreen.jsx"));
const PaymentDetailsPage = lazy(() => import("./pages/admin/PaymentDetailsPage.jsx"));
const ClientProjectTracking = lazy(() => import("./pages/ClientProjectTracking.jsx"));
const ClientReport = lazy(() => import("./pages/ClientReport.jsx"));

function useLocation() {
  const [loc, setLoc] = useState({ path: window.location.pathname, search: window.location.search });
  useEffect(() => {
    const onPop = () => setLoc({ path: window.location.pathname, search: window.location.search });
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  return loc;
}

function navigate(path) {
  if (window.location.pathname + window.location.search === path) return;
  window.history.pushState(null, "", path);
  window.dispatchEvent(new Event("popstate"));
}

function Router() {
  const { path, search } = useLocation();
  const urlTab = new URLSearchParams(search).get("tab");
  const [activeTab, setActiveTab] = useState(urlTab || "marketing");
  const { count: cartCount, openCart } = useCart();
  const campaignPath = path === "/checkout" || path === "/customize";
  const [authRevision, setAuthRevision] = useState(0);
  const [campaignAccess, setCampaignAccess] = useState(null);
  const token = getToken();
  const access = !token ? "required" : campaignAccess?.token === token && campaignAccess?.revision === authRevision && campaignAccess?.path === path
    ? campaignAccess.status : "checking";

  useEffect(() => {
    const recheck = () => setAuthRevision(value => value + 1);
    window.addEventListener("btl-auth-change", recheck);
    window.addEventListener("btl-session-recheck", recheck);
    window.addEventListener("storage", recheck);
    return () => {
      window.removeEventListener("btl-auth-change", recheck);
      window.removeEventListener("btl-session-recheck", recheck);
      window.removeEventListener("storage", recheck);
    };
  }, []);

  useEffect(() => {
    if (!campaignPath || !token) return;
    const controller = new AbortController();
    const update = status => {
      if (!controller.signal.aborted) setCampaignAccess({ token, revision: authRevision, status, path });
    };
    me({ signal: controller.signal }).then(({ user }) => {
      update(user?.is_team ? "staff" : user && user.is_active !== false ? "allowed" : "required");
    }).catch(error => update(error.status === 401 ? "expired" : "unavailable"));
    return () => controller.abort();
  }, [path, campaignPath, token, authRevision]);

  useEffect(() => {
    if (urlTab) setActiveTab(urlTab);
  }, [urlTab]);

  // Login redirects by account: recee team → /recee, other staff → /dashboard
  const handleNavigate = useCallback((p) => {
    navigate(p);
  }, []);
  if (path.startsWith("/track/")) {
    const rawToken = path.slice("/track/".length).split("/")[0];
    let token = "";
    try { token = decodeURIComponent(rawToken); } catch { token = rawToken; }
    return <ClientProjectTracking token={token} />;
  }
  if (path.startsWith("/report/")) {
    const rawToken = path.slice("/report/".length).split("/")[0];
    let token = "";
    try { token = decodeURIComponent(rawToken); } catch { token = rawToken; }
    return <ClientReport token={token} />;
  }
  if (path === "/login") {
    return <LoginPage onNavigate={handleNavigate} />;
  }
  if (path === "/recee") {
    return <ReceeScreen onNavigate={handleNavigate} />;
  }
  if (path === "/projects") {
    const user = getUser();
    if (user && user.is_team) return <AdminPanel />;
    return <Dashboard onNavigate={handleNavigate} />;
  }
  if (path === "/payment-details") {
    return <PaymentDetailsPage />;
  }
  if (path === "/dashboard" || path === "/admin") {
    const user = getUser();
    if (user && user.is_team) {
      if (user.role === "recee") {
        return <ReceeScreen onNavigate={handleNavigate} />;
      }
      return <AdminPanel />;
    }
    return <Dashboard onNavigate={handleNavigate} />;
  }

  const hideNavbar = (campaignPath && access === "allowed") || path === "/shop/checkout";
  const campaignAction = path === "/checkout" ? "continue to checkout" : "customize your campaign";
  const page = path === "/products" ? "products" : "landing";

  return (
    <>
      {!hideNavbar && (
        <Navbar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          page={page}
          cartCount={cartCount}
          onCartClick={openCart}
          onNavigate={handleNavigate}
          campaignAuthAction={campaignPath && ["staff", "required", "expired"].includes(access) ? campaignAction : null}
          campaignAuthStatus={access}
        />
      )}
      {campaignPath && access !== "allowed" && (
        <CheckoutGate status={access} action={campaignAction} onRetry={() => setAuthRevision(value => value + 1)} />
      )}
      {path === "/customize" && access === "allowed" && <Suspense fallback={<CheckoutGate status="checking" action={campaignAction} />}><CustomerForm /></Suspense>}
      {path === "/checkout" && access === "allowed" && <Suspense fallback={<CheckoutGate status="checking" />}><QuickCheckout /></Suspense>}
      {path === "/products" && <ProductsPage />}
      {path === "/shop/checkout" && <ShopCheckout />}
      {(!path || path === "/") && <App activeTab={activeTab} setActiveTab={setActiveTab} onNavigate={handleNavigate} />}
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <CartProvider>
      <Suspense fallback={<div style={{ minHeight: "100vh", background: "#F7F6F3" }} aria-busy="true" />}>
        <Router />
      </Suspense>
    </CartProvider>
  </React.StrictMode>
);
