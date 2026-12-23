import React, { useState, useCallback, useEffect, Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import Navbar from "./components/Navbar.jsx";
import { CartProvider, useCart } from "./components/CartContext.jsx";
import App from "./pages/Landing.jsx";
import { getUser } from "./services/shopClient.js";
import "./styles/responsive.css";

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

  const hideNavbar = path === "/customize" || path === "/checkout" || path === "/shop/checkout";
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
        />
      )}
      {path === "/customize" && <CustomerForm />}
      {path === "/checkout" && <QuickCheckout />}
      {path === "/products" && <ProductsPage />}
      {path === "/shop/checkout" && <ShopCheckout />}
      {(!path || path === "/") && <App activeTab={activeTab} setActiveTab={setActiveTab} />}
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
