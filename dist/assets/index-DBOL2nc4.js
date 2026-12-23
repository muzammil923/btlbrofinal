const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/MarketingTool-CUTZAXeQ.js","assets/vendor-icons-gI_Bd12s.js","assets/vendor-leaflet-Dk2-LrQS.js","assets/vendor-react-Db81ijDJ.js","assets/leaflet-CIGW-MKW.css","assets/AdminPanel-Dh9kTNLo.js","assets/AccountingLedger-CnKpN4bL.js","assets/browser-BJzWpxwN.js","assets/AccountingLedger-BR8xDCUH.css","assets/index-C040XL7Y.js","assets/CustomerForm-Zs5n9Ncy.js","assets/QuickCheckout-DYkpiJ6a.js","assets/ProductsPage-DyBhp5nv.js","assets/ShopCheckout-BRLQb7Sm.js","assets/Dashboard--8T7Ag8t.js","assets/LoginPage-CXzzbEgh.js","assets/ReceeScreen-BZVHaPHQ.js","assets/PaymentDetailsPage-CSk4JCCc.js","assets/ClientProjectTracking-e79zTBYD.js"])))=>i.map(i=>d[i]);
import{r as l,S as re,C as lt,P as ct,L as dt,U as pt,X as Z,M as mt,E as ye,a as we,T as ht,F as xt,b as ut,d as gt,e as Te,I as Re,f as Le,Y as De,B as ft,h as bt,i as vt,j as yt,H as wt,G as jt,k as kt,l as Nt,D as zt,m as St,n as Et,o as Be,p as Ie,q as fe,s as Me,t as Ct,A as xe,u as O,R as be,v as Ft,w as Pe,x as Oe,y as _t,W as At,Q as Tt,z as Rt,J as Lt}from"./vendor-icons-gI_Bd12s.js";import{r as Dt}from"./vendor-react-Db81ijDJ.js";(function(){const a=document.createElement("link").relList;if(a&&a.supports&&a.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))r(i);new MutationObserver(i=>{for(const o of i)if(o.type==="childList")for(const c of o.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&r(c)}).observe(document,{childList:!0,subtree:!0});function n(i){const o={};return i.integrity&&(o.integrity=i.integrity),i.referrerPolicy&&(o.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?o.credentials="include":i.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function r(i){if(i.ep)return;i.ep=!0;const o=n(i);fetch(i.href,o)}})();const Bt="modulepreload",It=function(t){return"/"+t},je={},$=function(a,n,r){let i=Promise.resolve();if(n&&n.length>0){document.getElementsByTagName("link");const c=document.querySelector("meta[property=csp-nonce]"),s=(c==null?void 0:c.nonce)||(c==null?void 0:c.getAttribute("nonce"));i=Promise.allSettled(n.map(d=>{if(d=It(d),d in je)return;je[d]=!0;const x=d.endsWith(".css"),m=x?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${d}"]${m}`))return;const p=document.createElement("link");if(p.rel=x?"stylesheet":Bt,x||(p.as="script"),p.crossOrigin="",p.href=d,s&&p.setAttribute("nonce",s),document.head.appendChild(p),x)return new Promise((g,w)=>{p.addEventListener("load",g),p.addEventListener("error",()=>w(new Error(`Unable to preload CSS for ${d}`)))})}))}function o(c){const s=new Event("vite:preloadError",{cancelable:!0});if(s.payload=c,window.dispatchEvent(s),!s.defaultPrevented)throw c}return i.then(c=>{for(const s of c||[])s.status==="rejected"&&o(s.reason);return a().catch(o)})};var $e={exports:{}},oe={};/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Mt=l,Pt=Symbol.for("react.element"),Ot=Symbol.for("react.fragment"),$t=Object.prototype.hasOwnProperty,qt=Mt.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,Wt={key:!0,ref:!0,__self:!0,__source:!0};function qe(t,a,n){var r,i={},o=null,c=null;n!==void 0&&(o=""+n),a.key!==void 0&&(o=""+a.key),a.ref!==void 0&&(c=a.ref);for(r in a)$t.call(a,r)&&!Wt.hasOwnProperty(r)&&(i[r]=a[r]);if(t&&t.defaultProps)for(r in a=t.defaultProps,a)i[r]===void 0&&(i[r]=a[r]);return{$$typeof:Pt,type:t,key:o,ref:c,props:i,_owner:qt.current}}oe.Fragment=Ot;oe.jsx=qe;oe.jsxs=qe;$e.exports=oe;var e=$e.exports,ue={},ke=Dt;ue.createRoot=ke.createRoot,ue.hydrateRoot=ke.hydrateRoot;function We(){return localStorage.getItem("btl_shop_token")||""}function U(){try{return JSON.parse(localStorage.getItem("btl_shop_user")||"null")}catch{return null}}function ve(t,a){localStorage.setItem("btl_shop_user",JSON.stringify(t)),localStorage.setItem("btl_shop_token",a)}function Ue(){localStorage.removeItem("btl_shop_user"),localStorage.removeItem("btl_shop_token")}async function I(t,a={}){const n={"Content-Type":"application/json",...a.headers||{}},r=We();r&&(n.Authorization=`Bearer ${r}`);const i=await fetch(t,{...a,headers:n}),o=await i.json().catch(()=>({}));if(!i.ok)throw new Error(o.error||`Request failed (${i.status})`);return o}const He=(t,a,n)=>I("/api/auth/register",{method:"POST",body:JSON.stringify({name:t,email:a,password:n})}),Ge=async(t,a)=>{const n=await I("/api/auth/login",{method:"POST",body:JSON.stringify({email:t,password:a})});return ve(n.user,n.token),n},Ye=()=>I("/api/auth/logout",{method:"POST"}).finally(Ue),Ve=()=>I("/api/auth/me"),ge=()=>I("/api/shop/cart");async function Je(t){if(!Array.isArray(t)||t.length===0)return{cart:[]};const a=await I("/api/shop/cart",{method:"POST",body:JSON.stringify({items:t})});return localStorage.removeItem("btl_cart"),a}const Xe=t=>I("/api/shop/cart/item",{method:"POST",body:JSON.stringify(t)}),Ke=t=>I(`/api/shop/cart/item/${encodeURIComponent(t)}`,{method:"DELETE"}),Ut=()=>I("/api/shop/wishlist"),Ht=()=>I("/api/shop/orders"),Gt=t=>I("/api/shop/wishlist",{method:"POST",body:JSON.stringify(t)}),Yt=t=>I("/api/shop/checkout",{method:"POST",body:JSON.stringify(t)}),Vt=t=>I("/api/shop/checkout/verify",{method:"POST",body:JSON.stringify(t)}),yr=Object.freeze(Object.defineProperty({__proto__:null,addToCart:Xe,checkout:Yt,clearSession:Ue,getCart:ge,getOrders:Ht,getToken:We,getUser:U,getWishlist:Ut,login:Ge,logout:Ye,me:Ve,mergeGuestCart:Je,register:He,removeFromCart:Ke,setSession:ve,toggleWishlist:Gt,verifyPayment:Vt},Symbol.toStringTag,{value:"Module"})),Ne=[{id:"marketing",label:"Marketing Tool"},{id:"website",label:"Website"},{id:"products",label:"Products"}],Jt="/btlbro-logo.png";function Xt({activeTab:t,onTabChange:a,page:n,cartCount:r=0,onCartClick:i,onNavigate:o}){var B;const[c,s]=l.useState(!1),d=!n||n==="landing",m=n==="products"?"products":t||"marketing",p=l.useRef(null),[g,w]=l.useState({left:0,width:0,ready:!1}),b=l.useRef(null),[y,z]=l.useState(()=>U()),[T,R]=l.useState(!1),[S,f]=l.useState("signin"),[j,L]=l.useState({name:"",email:"",password:"",confirmPassword:""}),[F,C]=l.useState(""),[M,D]=l.useState(!1),[H,ee]=l.useState(!1),[Y,te]=l.useState(!1),[se,_]=l.useState(!1),K=l.useRef(null);l.useEffect(()=>{Ve().then(u=>z(u.user)).catch(()=>{})},[]),l.useEffect(()=>{const u=k=>{var A;z(((A=k.detail)==null?void 0:A.user)??null)};return window.addEventListener("btl-auth-change",u),()=>window.removeEventListener("btl-auth-change",u)},[]),l.useEffect(()=>{const u=()=>{f("signin"),C(""),R(!0)};return window.addEventListener("btl-request-auth",u),()=>window.removeEventListener("btl-request-auth",u)},[]),l.useEffect(()=>{const u=k=>{K.current&&!K.current.contains(k.target)&&_(!1)};return document.addEventListener("mousedown",u),()=>document.removeEventListener("mousedown",u)},[]);const G=()=>{const u=p.current;if(!u)return;const k=u.querySelector(".navbar-tab-active");if(!k){w(A=>({...A,width:0}));return}w({left:k.offsetLeft,width:k.offsetWidth,ready:!0})};l.useLayoutEffect(()=>{G()},[m,c]),l.useEffect(()=>{var k;window.addEventListener("resize",G),(k=document.fonts)!=null&&k.ready&&document.fonts.ready.then(G);const u=setTimeout(G,300);return()=>{window.removeEventListener("resize",G),clearTimeout(u)}},[]),l.useEffect(()=>(b.current&&(window.__btlNavbarCartRef=b.current),()=>{window.__btlNavbarCartRef=null}));const V=u=>{u.id==="products"?o==null||o("/products"):d?a==null||a(u.id):o==null||o("/?tab="+u.id)},h=async u=>{var k;u.preventDefault(),C(""),D(!0);try{if(S==="register"&&j.password!==j.confirmPassword){C("Passwords don't match"),D(!1);return}let A;S==="signin"?A=await Ge(j.email,j.password):(A=await He(j.name,j.email,j.password),ve(A.user,A.token)),z(A.user),R(!1),L({name:"",email:"",password:"",confirmPassword:""}),ee(!1),te(!1),window.dispatchEvent(new CustomEvent("btl-auth-change",{detail:{user:A.user}})),(k=A.user)!=null&&k.is_team&&S==="signin"&&(o==null||o(A.user.role==="recee"?"/recee":"/dashboard"))}catch(A){C(A.message||"Something went wrong")}finally{D(!1)}},v=async()=>{await Ye(),z(null),_(!1),window.dispatchEvent(new CustomEvent("btl-auth-change",{detail:{user:null}}))},N=y!=null&&y.name?y.name.split(" ").map(u=>u[0]).join("").toUpperCase().slice(0,2):"";return e.jsxs(e.Fragment,{children:[e.jsx("style",{children:Kt}),e.jsxs("header",{className:"navbar",id:"btl-navbar",children:[e.jsxs("div",{className:"navbar-inner",children:[e.jsx("a",{href:"/",className:"logo","aria-label":"BTLbro home",children:e.jsx("img",{src:Jt,alt:"BTLbro",className:"logo-img"})}),e.jsxs("div",{className:"navbar-tabs",ref:p,children:[e.jsx("span",{className:"navbar-pill",style:{transform:`translateX(${g.left}px)`,width:g.width,opacity:g.ready&&g.width>0?1:0},"aria-hidden":"true"}),Ne.map(u=>{const k=m===u.id;return e.jsx("button",{className:`navbar-tab ${k?"navbar-tab-active":""}`,onClick:()=>V(u),children:u.label},u.id)})]}),e.jsxs("div",{className:"navbar-right",children:[e.jsxs("button",{className:"navbar-cart-btn",ref:b,onClick:()=>{s(!1),i==null||i()},"aria-label":"Open cart",children:[e.jsx(re,{size:20}),r>0&&e.jsx("span",{className:"navbar-cart-badge",children:r})]}),y?e.jsxs("div",{className:"navbar-user-wrap",ref:K,children:[e.jsxs("button",{className:"navbar-user-btn",onClick:()=>_(u=>!u),children:[e.jsx("span",{className:"navbar-avatar",children:N}),e.jsx("span",{className:"navbar-user-name",children:(B=y.name)==null?void 0:B.split(" ")[0]}),e.jsx(lt,{size:14})]}),se&&e.jsxs("div",{className:"navbar-dropdown",children:[e.jsxs("div",{className:"navbar-dropdown-header",children:[e.jsx("span",{className:"navbar-avatar navbar-avatar-lg",children:N}),e.jsxs("div",{children:[e.jsx("div",{className:"navbar-dd-name",children:y.name}),e.jsx("div",{className:"navbar-dd-email",children:y.email})]})]}),e.jsx("div",{className:"navbar-dropdown-divider"}),e.jsxs("button",{className:"navbar-dropdown-item",onClick:()=>{_(!1),o==null||o("/dashboard")},children:[e.jsx(ct,{size:16})," My Orders"]}),e.jsxs("button",{className:"navbar-dropdown-item",onClick:v,children:[e.jsx(dt,{size:16})," Sign Out"]})]})]}):e.jsxs("button",{className:"navbar-login-btn",onClick:()=>R(!0),"aria-label":"Sign in",children:[e.jsx(pt,{size:16})," ",e.jsx("span",{className:"navbar-login-label",children:"Sign In"})]}),e.jsx("button",{className:"navbar-burger",onClick:()=>s(u=>!u),"aria-label":"Toggle menu",children:c?e.jsx(Z,{size:22}):e.jsx(mt,{size:22})})]})]}),c&&e.jsxs("div",{className:"navbar-mobile",children:[Ne.map(u=>{const k=m===u.id;return e.jsx("button",{className:`navbar-tab ${k?"navbar-tab-active":""}`,onClick:()=>{s(!1),V(u)},children:u.label},u.id)}),e.jsx("div",{className:"navbar-mobile-divider"}),y?e.jsxs(e.Fragment,{children:[e.jsx("button",{className:"navbar-tab",onClick:()=>{s(!1),o==null||o("/dashboard")},children:"My Orders"}),e.jsx("button",{className:"navbar-tab",onClick:()=>{v(),s(!1)},children:"Sign Out"})]}):e.jsx("button",{className:"navbar-tab",onClick:()=>{s(!1),R(!0)},children:"Sign In / Register"})]})]}),T&&e.jsx("div",{className:"auth-overlay",onClick:()=>R(!1),children:e.jsxs("div",{className:"auth-modal",onClick:u=>u.stopPropagation(),children:[e.jsx("button",{className:"auth-close",onClick:()=>R(!1),"aria-label":"Close dialog",children:e.jsx(Z,{size:18})}),e.jsx("div",{className:"auth-brand",children:e.jsx("div",{className:"auth-brand-text",children:e.jsxs("span",{className:"auth-brand-name",children:["BTL",e.jsx("span",{style:{color:"#F2701D"},children:"bro"})]})})}),e.jsx("h2",{className:"auth-title",children:S==="signin"?"Welcome back":"Create your account"}),e.jsx("p",{className:"auth-subtitle",children:S==="signin"?"Sign in to track orders and manage your bookings.":"Join BTLbro to start your marketing journey."}),e.jsxs("div",{className:"auth-tabs",children:[e.jsx("button",{className:`auth-tab ${S==="signin"?"auth-tab-active":""}`,onClick:()=>{f("signin"),C("")},children:"Sign In"}),e.jsx("button",{className:`auth-tab ${S==="register"?"auth-tab-active":""}`,onClick:()=>{f("register"),C("")},children:"Register"})]}),e.jsxs("form",{className:"auth-form",onSubmit:h,children:[e.jsx("div",{className:`auth-field-group ${S==="register"?"auth-field-group-open":""}`,children:e.jsxs("div",{className:"auth-field",children:[e.jsx("label",{className:"auth-label",htmlFor:"auth-name",children:"Full Name"}),e.jsx("input",{id:"auth-name",className:"auth-input",type:"text",placeholder:"Priya Sharma",autoComplete:"name",value:j.name,onChange:u=>L(k=>({...k,name:u.target.value})),required:S==="register"})]})}),e.jsxs("div",{className:"auth-field",children:[e.jsx("label",{className:"auth-label",htmlFor:"auth-email",children:"Email"}),e.jsx("input",{id:"auth-email",className:"auth-input",type:"email",placeholder:"you@example.com",autoComplete:"email",value:j.email,onChange:u=>L(k=>({...k,email:u.target.value})),required:!0})]}),e.jsxs("div",{className:"auth-field",children:[e.jsx("label",{className:"auth-label",htmlFor:"auth-password",children:"Password"}),e.jsxs("div",{className:"auth-input-wrap",children:[e.jsx("input",{id:"auth-password",className:"auth-input auth-input-pass",type:H?"text":"password",placeholder:"Min 6 characters",autoComplete:S==="signin"?"current-password":"new-password",value:j.password,onChange:u=>L(k=>({...k,password:u.target.value})),required:!0,minLength:6}),e.jsx("button",{type:"button",className:"auth-eye",onClick:()=>ee(u=>!u),"aria-label":H?"Hide password":"Show password",children:H?e.jsx(ye,{size:18}):e.jsx(we,{size:18})})]})]}),e.jsx("div",{className:`auth-field-group ${S==="register"?"auth-field-group-open":""}`,children:e.jsxs("div",{className:"auth-field",children:[e.jsx("label",{className:"auth-label",htmlFor:"auth-confirm-password",children:"Confirm Password"}),e.jsxs("div",{className:"auth-input-wrap",children:[e.jsx("input",{id:"auth-confirm-password",className:"auth-input auth-input-pass",type:Y?"text":"password",placeholder:"Re-enter password",autoComplete:"new-password",value:j.confirmPassword,onChange:u=>L(k=>({...k,confirmPassword:u.target.value})),required:S==="register",minLength:6}),e.jsx("button",{type:"button",className:"auth-eye",onClick:()=>te(u=>!u),"aria-label":Y?"Hide confirm password":"Show confirm password",children:Y?e.jsx(ye,{size:18}):e.jsx(we,{size:18})})]})]})}),F&&e.jsx("div",{className:"auth-error",children:F}),e.jsx("button",{className:"auth-submit",type:"submit",disabled:M,children:M?"Please wait...":S==="signin"?"Sign In":"Create Account"})]}),e.jsx("p",{className:"auth-footer",children:S==="signin"?e.jsxs(e.Fragment,{children:["Don't have an account? ",e.jsx("button",{className:"auth-link",onClick:()=>{f("register"),C("")},children:"Create one"})]}):e.jsxs(e.Fragment,{children:["Already have an account? ",e.jsx("button",{className:"auth-link",onClick:()=>{f("signin"),C("")},children:"Sign in"})]})})]})})]})}const Kt=`
.navbar {
  --torange: #F2701D;
  --tink: #1A1A1A;
  --tborder: #E7E2D8;
  --tbg: #FFFFFF;
  --tmax-w: 1400px;
  font-family: 'Inter', sans-serif;
  color: var(--tink);
  background: var(--tbg);
  position: sticky;
  top: 0;
  z-index: 900;
  box-shadow: 0 1px 0 var(--tborder);
}
.navbar a { color: inherit; text-decoration: none; }
/* :where() contributes 0 specificity, so this reset only has to beat the browser's
   default button styling. Written as ".navbar .navbar-cart-btn" it scored 0,2,0 and
   silently beat the 0,1,0 component rules below it, so their background fills never
   rendered and the cart/user buttons came out transparent. Keep the parts inside
   :where() so the rules below win on source order alone. */
.navbar :where(.navbar-tab, .navbar-burger, .navbar-cart-btn, .navbar-user-btn, .navbar-dropdown-item, .navbar-login-btn) { font-family: inherit; cursor: pointer; background: none; border: none; }

.navbar-inner { max-width: var(--tmax-w); margin: 0 auto; display: flex; align-items: center; justify-content: space-between; padding: 16px 32px 14px; gap: 20px; }
@media (max-width: 640px) { .navbar-inner { padding: 14px 18px; } }

.logo { display: flex; align-items: center; gap: 6px; }
.logo-img { display: block; max-height: 44px; max-width: 220px; width: auto; object-fit: contain; }

.navbar-tabs { display: flex; align-items: center; background: #F0F0F0; border-radius: 999px; padding: 4px; position: relative; flex-shrink: 0; }
.navbar-pill {
  position: absolute;
  top: 4px; bottom: 4px; left: 0;
  border-radius: 999px;
  background: var(--torange);
  box-shadow: 0 2px 8px rgba(242,112,29,0.25);
  transition: transform 0.35s cubic-bezier(0.45, 0, 0.15, 1), width 0.35s cubic-bezier(0.45, 0, 0.15, 1), opacity 0.2s ease;
  pointer-events: none;
  will-change: transform, width;
}
.navbar-tab { position: relative; z-index: 1; padding: 8px 20px; border-radius: 999px; font-size: 13.5px; font-weight: 600; color: var(--tsec, #6B6B6B); background: none; transition: color .25s ease; white-space: nowrap; }
.navbar-tab:hover { color: var(--tink); }
.navbar .navbar-tab-active { color: #fff !important; }
.navbar .navbar-tab-active:hover { color: #fff !important; }

.navbar-right { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
/* 44px keeps the burger on the recommended minimum tap target. */
.navbar-burger {
  display: none;
  width: 44px; height: 44px; flex-shrink: 0;
  align-items: center; justify-content: center;
  border-radius: 999px;
  background: #F0F0F0; color: var(--tink);
  transition: background 0.15s ease, transform 0.15s ease;
}
.navbar-burger:hover { background: #E4E0DA; }
/* Mobile: the tab pill collapses into the burger, and the cart stays visible
   as a standalone button immediately before it. Sign-in stays in the header too,
   but shrinks to a bare icon so the row does not crowd. */
@media (max-width: 980px) {
  .navbar-tabs { display: none; }
  .navbar-right { display: flex; margin-left: auto; gap: 6px; }
  .navbar-user-wrap { display: none; }
  /* Bare icons on mobile — no filled circle behind them. Prefixed with .navbar
     because the cart/burger base rules score (0,1,0) and the cart one is
     declared AFTER this media query, so an unprefixed override would lose on
     source order. Desktop keeps the cart's circle. */
  .navbar .navbar-cart-btn,
  .navbar .navbar-burger { background: none; }
  /* Keep a light tint on hover/press so a tap still gives feedback now that
     there is no resting fill. */
  .navbar .navbar-cart-btn:hover,
  .navbar .navbar-burger:hover { background: #F4F1EC; }
  .navbar .navbar-login-btn {
    display: flex;
    width: 44px;
    height: 44px;
    padding: 0;
    gap: 0;
    justify-content: center;
    border: none;
    border-radius: 999px;
    background: none !important;
    color: var(--tink);
  }
  .navbar .navbar-login-btn:hover { background: #F4F1EC !important; }
  /* Icon-only on mobile: the text label is dropped, not the button. */
  .navbar-login-label { display: none; }
  /* No extra margin: the burger now lives inside .navbar-right, so the row's
     single gap spaces it evenly from the cart and the sign-in icon. */
  .navbar-burger { display: flex; }
}
.navbar-mobile { display: flex; flex-direction: column; gap: 14px; padding: 0 20px 22px; }
.navbar-mobile .navbar-tab-active { background: var(--torange); color: #fff; }
.navbar-mobile-divider { border-top: 1px solid var(--tborder); margin: 4px 0; }

.navbar-cart-btn {
  position: relative;
  display: flex; align-items: center; justify-content: center;
  width: 44px; height: 44px; flex-shrink: 0; border-radius: 999px;
  background: #F0F0F0; color: var(--tink);
  transition: background 0.15s ease, transform 0.15s ease;
}
.navbar-cart-btn:hover { background: #E4E0DA; transform: scale(1.05); }
.navbar-cart-badge {
  position: absolute; top: -2px; right: -2px;
  min-width: 18px; height: 18px; padding: 0 5px;
  border-radius: 999px; background: var(--torange); color: #fff;
  font-size: 11px; font-weight: 700;
  display: flex; align-items: center; justify-content: center; line-height: 1;
  animation: badgePop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}
@keyframes badgePop { 0% { transform: scale(0); } 60% { transform: scale(1.3); } 100% { transform: scale(1); } }

.navbar-login-btn {
  display: flex; align-items: center; gap: 6px;
  padding: 9px 20px; min-height: 44px; border-radius: 999px;
  background: var(--tink) !important; color: #fff;
  font-size: 13.5px; font-weight: 600;
  transition: background 0.15s ease, transform 0.15s ease;
}
.navbar-login-btn:hover { background: #333 !important; transform: scale(1.03); }

.navbar-user-wrap { position: relative; }
.navbar-user-btn {
  display: flex; align-items: center; gap: 8px;
  padding: 6px 14px 6px 6px; border-radius: 999px;
  background: #F0F0F0; transition: background 0.15s ease;
}
.navbar-user-btn:hover { background: #E4E0DA; }
.navbar-avatar {
  display: flex; align-items: center; justify-content: center;
  width: 32px; height: 32px; border-radius: 999px;
  background: var(--torange); color: #fff;
  font-size: 12px; font-weight: 700; flex-shrink: 0;
}
.navbar-avatar-lg { width: 40px; height: 40px; font-size: 14px; }
.navbar-user-name { font-size: 13.5px; font-weight: 600; color: var(--tink); }

.navbar-dropdown {
  position: absolute; top: calc(100% + 8px); right: 0;
  width: 240px; background: #fff; border-radius: 14px;
  box-shadow: 0 8px 30px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06);
  padding: 8px; z-index: 999;
  animation: ddFadeIn 0.15s ease;
}
@keyframes ddFadeIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
.navbar-dropdown-header { display: flex; align-items: center; gap: 10px; padding: 10px 8px; }
.navbar-dd-name { font-size: 14px; font-weight: 600; }
.navbar-dd-email { font-size: 12px; color: #999; }
.navbar-dropdown-divider { border-top: 1px solid #F0F0F0; margin: 4px 0; }
.navbar-dropdown-item {
  display: flex; align-items: center; gap: 8px;
  width: 100%; padding: 10px 12px; border-radius: 8px;
  font-size: 13.5px; font-weight: 500; color: var(--tink);
  transition: background 0.12s ease;
}
.navbar-dropdown-item:hover { background: #F5F5F5; }

.btl-fly-ghost {
  position: fixed; z-index: 9999; pointer-events: none;
  font-size: 32px; line-height: 1;
  transition: all 0.55s cubic-bezier(0.34, 1.2, 0.64, 1);
  will-change: transform, opacity;
}
.btl-fly-ghost.btl-fly-end { transform: scale(0.3) !important; opacity: 0 !important; }

.auth-overlay {
  position: fixed; inset: 0; z-index: 9998;
  background: rgba(0,0,0,0.5); backdrop-filter: blur(8px);
  display: flex; align-items: center; justify-content: center;
  /* The overlay itself scrolls. Without this a tall modal (the register tab on
     a short phone) is clipped at both ends and the top of the form — including
     the only close control — is unreachable. */
  overflow-y: auto; -webkit-overflow-scrolling: touch;
  padding: 24px 16px;
  animation: fadeIn 0.2s ease;
}
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
.auth-modal {
  background: #fff; border-radius: 20px; padding: 0;
  width: 420px; max-width: 92vw; position: relative;
  box-shadow: 0 25px 80px rgba(0,0,0,0.2), 0 4px 20px rgba(0,0,0,0.08);
  animation: modalSlideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  /* margin:auto keeps a modal taller than the viewport genuinely scrollable
     inside a centred flexbox (a plain centred child gets its top cut off). */
  margin: auto;
}
@keyframes modalSlideUp { from { opacity: 0; transform: translateY(20px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
.auth-close {
  position: absolute; top: 16px; right: 16px;
  width: 44px; height: 44px; border-radius: 999px;
  display: flex; align-items: center; justify-content: center;
  color: #F2701D; border: 1.5px solid #F2701D; background: #fff;
  transition: all 0.15s ease; z-index: 2; cursor: pointer;
}
.auth-close:hover { background: rgba(242,112,29,0.1); color: #d8620f; border-color: #d8620f; }
@media (max-width: 480px) {
  .auth-overlay { padding: 16px 12px; }
  .auth-brand { padding: 24px 20px 0; }
  .auth-title, .auth-subtitle { padding-left: 20px; padding-right: 20px; }
  .auth-tabs { margin-left: 20px; margin-right: 20px; }
  .auth-form { padding: 0 20px; }
  .auth-footer { padding: 18px 20px 24px; }
}
.auth-brand {
  display: flex; align-items: center; justify-content: center; gap: 8px;
  padding: 28px 32px 0;
}
.auth-brand-text { display: flex; flex-direction: column; }
.auth-brand-name { font-family: 'Zilla Slab', serif; font-size: 22px; font-weight: 700; color: #1A1A1A; }
.auth-title {
  text-align: center; font-size: 20px; font-weight: 700; color: #1A1A1A;
  margin: 14px 0 4px; padding: 0 32px;
}
.auth-subtitle {
  text-align: center; font-size: 13.5px; color: #888;
  margin: 0 0 24px; padding: 0 32px; line-height: 1.5;
}
.auth-tabs {
  display: flex; gap: 4px; background: #F3F3F3; border-radius: 12px;
  padding: 4px; margin: 0 32px 24px;
}
.auth-tab {
  flex: 1; padding: 10px 0; border-radius: 8px;
  font-size: 13.5px; font-weight: 600; color: #888;
  transition: all 0.2s ease; border: none; cursor: pointer; background: none; font-family: inherit;
}
.auth-tab:hover { color: #555; }
.auth-tab-active { background: #fff; color: #1A1A1A; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
.auth-form { display: flex; flex-direction: column; gap: 16px; padding: 0 32px; }
.auth-field-group {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease, margin 0.3s ease;
  opacity: 0;
  margin-top: 0;
}
.auth-field-group > * { overflow: hidden; }
.auth-field-group-open {
  grid-template-rows: 1fr;
  opacity: 1;
  margin-top: 0;
}
.auth-field { display: flex; flex-direction: column; gap: 6px; }
.auth-label { font-size: 13px; font-weight: 600; color: #444; }
.auth-input {
  width: 100%; padding: 12px 14px; border: 1.5px solid #E0E0E0; border-radius: 10px;
  font-size: 14px; font-family: inherit; outline: none; color: #1A1A1A;
  background: #FAFAFA; transition: all 0.2s ease; box-sizing: border-box;
}
.auth-input::placeholder { color: #BBB; }
.auth-input:focus { border-color: #F2701D; background: #fff; box-shadow: 0 0 0 3px rgba(242,112,29,0.1); }
.auth-input-wrap { position: relative; }
.auth-input-pass { padding-right: 44px; }
.auth-eye {
  position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
  display: flex; align-items: center; justify-content: center;
  width: 28px; height: 28px; border-radius: 6px;
  color: #AAA; background: none; border: none; cursor: pointer; padding: 0;
  transition: color 0.15s ease;
}
.auth-eye:hover { color: #666; }
.auth-error {
  font-size: 13px; color: #D32F2F; padding: 10px 14px;
  background: #FFF5F5; border-radius: 8px; border: 1px solid #FFCDD2;
}
.auth-submit {
  width: 100%; padding: 13px; border-radius: 10px; border: none;
  background: linear-gradient(135deg, #F2701D, #E8600A); color: #fff;
  font-size: 15px; font-weight: 600; font-family: inherit; cursor: pointer;
  transition: all 0.2s ease; margin-top: 4px;
}
.auth-submit:hover { transform: translateY(-1px); box-shadow: 0 4px 16px rgba(242,112,29,0.35); }
.auth-submit:active { transform: translateY(0); }
.auth-submit:disabled { opacity: 0.5; cursor: not-allowed; transform: none; box-shadow: none; }
.auth-footer {
  text-align: center; font-size: 13px; color: #888;
  padding: 20px 32px 28px; margin: 0; border-top: 1px solid #F0F0F0;
  margin-top: 20px;
}
.auth-link {
  color: #F2701D; font-weight: 600; cursor: pointer;
  background: none; border: none; font-family: inherit; font-size: inherit;
  padding: 0; transition: color 0.15s ease;
}
.auth-link:hover { color: #d8620f; text-decoration: underline; }
`,ze=t=>`₹${Math.round(t||0).toLocaleString("en-IN")}`;function Zt({items:t,onClose:a,onRemove:n,onCheckout:r}){const i=t.reduce((o,c)=>o+(c.unit_price||0)*(c.qty||1),0);return e.jsxs(e.Fragment,{children:[e.jsx("style",{children:Qt}),e.jsx("div",{className:"cart-overlay",onClick:a,children:e.jsxs("div",{className:"cart-drawer",onClick:o=>o.stopPropagation(),children:[e.jsxs("div",{className:"cart-head",children:[e.jsxs("h3",{children:[e.jsx(re,{size:17})," Your Cart (",t.length,")"]}),e.jsx("button",{onClick:a,"aria-label":"Close cart",children:e.jsx(Z,{size:18})})]}),t.length===0?e.jsxs("div",{className:"cart-empty",children:[e.jsx("div",{className:"cart-empty-icon",children:e.jsx(re,{size:26})}),"Cart is empty. Customize a product to get started."]}):e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"cart-items",children:t.map(o=>e.jsxs("div",{className:"cart-item",children:[e.jsx("span",{className:"cart-item-icon",children:o.icon||"📦"}),e.jsxs("div",{className:"cart-item-info",children:[e.jsx("div",{className:"cart-item-name",children:o.name}),e.jsxs("div",{className:"cart-item-meta",children:[o.size_label," × ",o.qty]})]}),e.jsxs("div",{className:"cart-item-right",children:[e.jsx("div",{className:"cart-item-price",children:ze((o.unit_price||0)*(o.qty||1))}),e.jsx("button",{className:"cart-item-remove",onClick:()=>n(o.key),"aria-label":`Remove ${o.name}`,children:e.jsx(ht,{size:13})})]})]},o.key))}),e.jsxs("div",{className:"cart-foot",children:[e.jsxs("div",{className:"cart-subtotal",children:[e.jsx("span",{children:"Subtotal"}),e.jsx("strong",{children:ze(i)})]}),e.jsxs("button",{className:"cart-quote-btn",onClick:r,children:[e.jsx(re,{size:15})," Checkout — Pay Securely"]}),e.jsxs("button",{type:"button",className:"cart-ghost-btn",onClick:()=>{a(),window.location.href="/customize"},children:[e.jsx(xt,{size:14})," Request a Quote Instead"]})]})]})]})})]})}const Qt=`
.cart-overlay { position: fixed; inset: 0; background: rgba(22,22,22,.35); z-index: 3000; display: flex; justify-content: flex-end; font-family: 'Inter', sans-serif; }
.cart-drawer { width: 380px; max-width: 92vw; background: #fff; height: 100%; display: flex; flex-direction: column; animation: cartIn .25s ease; }
@keyframes cartIn { from { transform: translateX(30px); opacity: 0; } to { transform: none; opacity: 1; } }
.cart-head { display: flex; justify-content: space-between; align-items: center; padding: 18px 20px; border-bottom: 1px solid #E7E2D8; }
.cart-head h3 { margin: 0; font-family: 'Manrope', sans-serif; font-size: 16px; display: flex; align-items: center; gap: 8px; color: #161616; }
.cart-head button { border: none; background: none; color: #949494; cursor: pointer; display: flex; }
.cart-head button:hover { color: #161616; }
.cart-empty { padding: 48px 24px; text-align: center; color: #949494; font-size: 13.5px; line-height: 1.6; }
.cart-empty-icon { color: #E7E2D8; margin-bottom: 10px; }
.cart-items { flex: 1; overflow-y: auto; padding: 12px 20px; }
.cart-item { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid #F0EDE8; }
.cart-item-icon { font-size: 26px; }
.cart-item-info { flex: 1; min-width: 0; }
.cart-item-name { font-weight: 600; font-size: 13.5px; color: #161616; }
.cart-item-meta { font-size: 11.5px; color: #949494; margin-top: 2px; }
.cart-item-right { text-align: right; flex-shrink: 0; }
.cart-item-price { font-weight: 700; font-size: 13.5px; color: #161616; }
.cart-item-remove { border: none; background: none; color: #949494; margin-top: 3px; cursor: pointer; }
.cart-item-remove:hover { color: #dc2626; }
.cart-foot { border-top: 1px solid #E7E2D8; padding: 16px 20px 20px; }
.cart-subtotal { display: flex; justify-content: space-between; font-size: 14px; margin-bottom: 12px; }
.cart-quote-btn { display: flex; justify-content: center; align-items: center; gap: 8px; background: #F2701D; color: #fff; padding: 13px; border-radius: 999px; font-weight: 700; font-size: 14px; text-decoration: none; border: none; cursor: pointer; font-family: inherit; width: 100%; }
.cart-quote-btn:hover { background: #D8620F; }
.cart-ghost-btn { display: flex; justify-content: center; align-items: center; gap: 6px; background: none; border: none; color: #656565; font-weight: 600; font-size: 12.5px; text-decoration: none; cursor: pointer; padding: 8px 0 0; font-family: inherit; width: 100%; }
.cart-ghost-btn:hover { color: #F2701D; }
`,Ze=l.createContext(null);function Se(){try{const t=JSON.parse(localStorage.getItem("btl_cart")||"[]");return Array.isArray(t)?t:[]}catch{return[]}}function ea({children:t}){const[a,n]=l.useState(Se),[r,i]=l.useState(!1),[o,c]=l.useState(()=>U());l.useEffect(()=>{const p=g=>{var w;return c(((w=g.detail)==null?void 0:w.user)??null)};return window.addEventListener("btl-auth-change",p),()=>window.removeEventListener("btl-auth-change",p)},[]),l.useEffect(()=>{if(!o)return;const p=Se();if(p.length===0){ge().then(g=>n(g.cart||[])).catch(()=>{});return}Je(p).then(g=>{g.cart&&n(g.cart)}).catch(()=>{ge().then(g=>n([...p,...g.cart||[]])).catch(()=>{})})},[o==null?void 0:o.id]),l.useEffect(()=>{o||localStorage.setItem("btl_cart",JSON.stringify(a)),window.dispatchEvent(new CustomEvent("btl-cart-change",{detail:{count:a.length}}))},[a,o]),l.useEffect(()=>{const p=()=>i(!0);return window.addEventListener("btl-open-cart",p),()=>window.removeEventListener("btl-open-cart",p)},[]),l.useEffect(()=>{if(!r)return;const p=g=>{g.key==="Escape"&&i(!1)};return document.addEventListener("keydown",p),document.body.style.overflow="hidden",()=>{document.removeEventListener("keydown",p),document.body.style.overflow=""}},[r]);const s=l.useCallback(async p=>{if(n(g=>{const w=[...g.filter(b=>b.key!==p.key),p];return U()||localStorage.setItem("btl_cart",JSON.stringify(w)),w}),o)try{await Xe(p)}catch{}},[o]),d=l.useCallback(async p=>{if(n(g=>{const w=g.filter(b=>b.key!==p);return U()||localStorage.setItem("btl_cart",JSON.stringify(w)),w}),o)try{await Ke(p)}catch{}},[o]),x=l.useCallback(()=>{n([]),U()||localStorage.removeItem("btl_cart")},[]),m={items:a,count:a.length,open:r,setOpen:i,openCart:()=>i(!0),addItem:s,removeItem:d,clearCart:x,user:o,checkout:()=>{if(!U()){i(!1),window.dispatchEvent(new CustomEvent("btl-request-auth"));return}i(!1),sessionStorage.setItem("btl_shop_checkout",JSON.stringify({items:a})),window.location.href="/shop/checkout"}};return e.jsxs(Ze.Provider,{value:m,children:[t,r&&e.jsx(Zt,{items:a,onClose:()=>i(!1),onRemove:d,onCheckout:m.checkout})]})}function ta(){const t=l.useContext(Ze);if(!t)throw new Error("useCart must be used inside <CartProvider>");return t}const aa=[{heading:"Solutions",links:["Creative & Brand","Business Growth","Media & Activations","Research & Impact"]},{heading:"Services",links:["Brand Marketing","Business Development","Lead Generation","BTL / ATL / TTL","Digital Marketing","Field Research"]},{heading:"Company",links:["About","Our Work","Insights","Careers","Contact"]}];function ra({dark:t=!1}){return e.jsxs("div",{className:"logo",children:[e.jsxs("svg",{width:"20",height:"20",viewBox:"0 0 22 22",fill:"none","aria-hidden":"true",children:[e.jsx("circle",{cx:"11",cy:"4",r:"1.8",fill:"#FF7900"}),e.jsx("circle",{cx:"4",cy:"11",r:"1.8",fill:"#FF7900"}),e.jsx("circle",{cx:"18",cy:"11",r:"1.8",fill:"#FF7900"}),e.jsx("circle",{cx:"11",cy:"18",r:"1.8",fill:"#FF7900"}),e.jsx("circle",{cx:"11",cy:"11",r:"2.3",fill:t?"#ffffff":"#161616"})]}),e.jsxs("span",{className:"logo-text",children:[e.jsxs("span",{className:"logo-word",children:[e.jsx("span",{style:{color:t?"#fff":"#161616"},children:"BTL"}),e.jsx("span",{style:{color:"#FF7900"},children:"bro"})]}),e.jsx("span",{className:"logo-tag",style:{color:t?"rgba(255,255,255,.55)":"#949494"},children:"Hyperlocal marketing, simplified."})]})]})}function ia(){return e.jsxs(e.Fragment,{children:[e.jsx("style",{children:na}),e.jsxs("footer",{className:"footer",children:[e.jsxs("div",{className:"footer-top",children:[e.jsxs("div",{className:"footer-brand",children:[e.jsx(ra,{dark:!0}),e.jsx("p",{children:"Integrated marketing, activation and business growth solutions for ambitious brands."})]}),aa.map(t=>e.jsxs("div",{className:"footer-col",children:[e.jsx("h6",{children:t.heading}),t.links.map(a=>e.jsx("a",{href:"#solutions",children:a},a))]},t.heading)),e.jsxs("div",{className:"footer-col",children:[e.jsx("h6",{children:"Connect"}),e.jsxs("a",{href:"tel:+918012345678",children:[e.jsx(ut,{size:14})," +91 80 1234 5678"]}),e.jsxs("a",{href:"mailto:hello@btlbro.com",children:[e.jsx(gt,{size:14})," hello@btlbro.com"]}),e.jsxs("div",{className:"footer-social",children:[e.jsx(Te,{size:16}),e.jsx(Re,{size:16}),e.jsx(Le,{size:16}),e.jsx(De,{size:16})]})]})]}),e.jsxs("div",{className:"footer-bottom",children:[e.jsxs("span",{children:["© ",new Date().getFullYear()," BTLbro. All rights reserved."]}),e.jsxs("div",{className:"footer-legal",children:[e.jsx("a",{href:"#privacy",children:"Privacy Policy"}),e.jsx("a",{href:"#terms",children:"Terms"}),e.jsx("a",{href:"#cookies",children:"Cookies"})]})]})]})]})}const na=`
@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@500;700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500;600&display=swap');

.footer {
  --ink: #161616;
  --orange: #FF7900;
  --font-display: 'Manrope', sans-serif;
  --font-body: 'Inter', sans-serif;
  --font-mono: 'IBM Plex Mono', monospace;
  --max-w: 1360px;
  --pad-desktop: 56px;
  background: var(--ink);
  color: rgba(255,255,255,.7);
  padding: 72px var(--pad-desktop) 0;
  font-family: var(--font-body);
}
.footer a { color: inherit; text-decoration: none; }
.footer p, .footer h6 { margin: 0; }

.footer .logo { display: flex; align-items: center; gap: 8px; }
.footer .logo-text { display: flex; flex-direction: column; line-height: 1.1; }
.footer .logo-word { font-family: var(--font-display); font-size: 21px; font-weight: 800; letter-spacing: -0.01em; }
.footer .logo-tag { font-size: 9px; font-weight: 500; }

.footer-top { max-width: var(--max-w); margin: 0 auto; display: grid; grid-template-columns: 1.4fr 1fr 1fr 1fr; gap: 40px; padding-bottom: 56px; border-bottom: 1px solid rgba(255,255,255,.1); }
@media (max-width: 900px) { .footer-top { grid-template-columns: 1fr 1fr; } }
@media (max-width: 560px) { .footer-top { grid-template-columns: 1fr; } }
.footer-brand p { font-family: var(--font-body); font-size: 13.5px; margin-top: 14px; line-height: 1.6; max-width: 260px; color: rgba(255,255,255,.5); }
.footer-col h6 { font-family: var(--font-mono); color: #fff; font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 16px; }
.footer-col a { display: flex; align-items: center; gap: 8px; font-family: var(--font-body); font-size: 13.5px; padding: 6px 0; color: rgba(255,255,255,.62); }
.footer-col a:hover { color: var(--orange); }
.footer-social { display: flex; gap: 14px; margin-top: 10px; color: rgba(255,255,255,.62); }
.footer-bottom { max-width: var(--max-w); margin: 0 auto; display: flex; justify-content: space-between; align-items: center; padding: 22px 0; font-family: var(--font-mono); font-size: 11.5px; flex-wrap: wrap; gap: 12px; }
.footer-legal { display: flex; gap: 20px; }
.footer-legal a:hover { color: var(--orange); }
`,Qe=[{label:"Residential Communities",icon:ft},{label:"Corporate & Workspaces",icon:bt},{label:"Food & Hospitality",icon:vt},{label:"Retail & Shopping",icon:yt},{label:"Healthcare & Wellness",icon:wt},{label:"Education & Institutions",icon:jt},{label:"Parks & Public Spaces",icon:kt},{label:"Transport & Mobility",icon:Nt},{label:"Lifestyle & Fitness",icon:zt},{label:"Entertainment & Recreation",icon:St},{label:"Religious & Cultural Spaces",icon:Et},{label:"Events & Exhibition Venues",icon:Be}],oa=290,et=Qe.length,sa=360/et,la=[0,10,-10,8,-10,10,0,-8,10,-10,8,-10],ca=[0,.8,-.8,1,-.8,.8,0,-1,.8,-.8,1,-.8],da=[130,126,130,124,130,126,130,124,130,126,130,124],pa=[{size:250,base:"rgba(24,24,24,0.07)",arc:"rgba(242,112,29,0.6)",deg:46,dur:7,rev:!1},{size:340,base:"rgba(242,112,29,0.14)",arc:"rgba(242,112,29,0.55)",deg:60,dur:9,rev:!0},{size:420,base:"rgba(24,24,24,0.06)",arc:"rgba(242,112,29,0.5)",deg:38,dur:12,rev:!1},{size:500,base:"rgba(242,112,29,0.11)",arc:"rgba(242,112,29,0.45)",deg:54,dur:14,rev:!0},{size:580,base:"rgba(24,24,24,0.05)",arc:"rgba(242,112,29,0.4)",deg:34,dur:17,rev:!1},{size:660,base:"rgba(242,112,29,0.09)",arc:"rgba(242,112,29,0.35)",deg:48,dur:20,rev:!0}];function ma(t,a){const n=t*Math.PI/180;return{x:Math.sin(n)*a,y:-Math.cos(n)*a}}let le=null;function tt(){try{return le||(le=new(window.AudioContext||window.webkitAudioContext)),le}catch{return null}}function at(){var t;return((t=window.matchMedia)==null?void 0:t.call(window,"(prefers-reduced-motion: reduce)").matches)??!1}function ha(){if(at())return;const t=tt();if(!t)return;const a=.45,n=t.currentTime,r=t.sampleRate*a,i=t.createBuffer(1,r,t.sampleRate),o=i.getChannelData(0);for(let x=0;x<r;x++)o[x]=Math.random()*2-1;const c=t.createBufferSource();c.buffer=i;const s=t.createBiquadFilter();s.type="bandpass",s.frequency.setValueAtTime(300,n),s.frequency.exponentialRampToValueAtTime(1800,n+a*.6),s.frequency.exponentialRampToValueAtTime(400,n+a),s.Q.value=.8;const d=t.createGain();d.gain.setValueAtTime(0,n),d.gain.linearRampToValueAtTime(.12,n+.08),d.gain.linearRampToValueAtTime(0,n+a),c.connect(s).connect(d).connect(t.destination),c.start(n),c.stop(n+a)}function xa(){if(at())return;const t=tt();if(!t)return;const a=t.currentTime;[523,659,784].forEach((r,i)=>{const o=t.createOscillator();o.type="sine",o.frequency.value=r;const c=t.createGain(),s=a+i*.12;c.gain.setValueAtTime(0,s),c.gain.linearRampToValueAtTime(.09,s+.03),c.gain.exponentialRampToValueAtTime(.001,s+.9),o.connect(c).connect(t.destination),o.start(s),o.stop(s+.9)})}function ua({onComplete:t}){const a=l.useRef(null),n=l.useRef(null),r=l.useRef([]),[i,o]=l.useState(""),[c,s]=l.useState(1),[d,x]=l.useState(null);return l.useEffect(()=>{function m(){const g=Math.min(window.innerWidth-40,window.innerHeight-40);s(Math.max(.38,Math.min(1,g/920)))}return m(),window.addEventListener("resize",m),()=>window.removeEventListener("resize",m)},[]),l.useEffect(()=>{var g;const m=[{cls:"stage-logo",delay:150},{cls:"stage-cards-out",delay:500},{cls:"stage-rings",delay:500},{cls:"stage-spin",delay:1200},{cls:"stage-collapse",delay:6200},{cls:"stage-fly",delay:6800},{cls:"stage-fade",delay:7500}],p=[{cls:"stage-cards-out",delay:6200},{cls:"stage-collapse",delay:7200}];return r.current.forEach(clearTimeout),r.current=[],o(""),(g=a.current)==null||g.offsetWidth,r.current.push(setTimeout(()=>ha(),150)),r.current.push(setTimeout(()=>xa(),6800)),m.forEach(({cls:w,delay:b})=>{r.current.push(setTimeout(()=>o(y=>y?`${y} ${w}`:w),b))}),p.forEach(({cls:w,delay:b})=>{r.current.push(setTimeout(()=>{o(y=>y&&y.split(" ").filter(z=>z!==w).join(" "))},b))}),r.current.push(setTimeout(()=>{var b;const w=document.querySelector(".logo");if(w){const y=w.getBoundingClientRect(),z=(b=a.current)==null?void 0:b.querySelector(".intro-hub");if(z){const T=z.getBoundingClientRect(),R=T.left+T.width/2,S=T.top+T.height/2,f=y.left+y.width/2,j=y.top+y.height/2,L=f-R,F=j-S;x({dx:L,dy:F,scale:.45})}}},6800)),r.current.push(setTimeout(()=>{t==null||t()},8200)),()=>r.current.forEach(clearTimeout)},[t]),e.jsxs(e.Fragment,{children:[e.jsx("style",{children:ga}),e.jsxs("div",{ref:a,className:`intro-screen ${i}`,children:[e.jsx("div",{className:"intro-vignette"}),e.jsxs("div",{className:"intro-canvas",ref:n,style:{transform:`scale(${c})`},children:[e.jsx("div",{className:"intro-rings",children:pa.map((m,p)=>e.jsx("div",{className:"intro-ring",style:{width:m.size,height:m.size,"--rb":m.base,"--ra":m.arc,"--deg":`${m.deg}deg`,"--dur":`${m.dur}s`,"--dir":m.rev?"reverse":"normal"}},p))}),e.jsx("div",{className:"intro-items",children:Qe.map((m,p)=>{const g=p*sa+ca[p],w=oa+la[p],{x:b,y}=ma(g,w),z=da[p],T=m.icon;return e.jsx("div",{className:"intro-item",style:{"--tx":`${b.toFixed(1)}px`,"--ty":`${y.toFixed(1)}px`,"--delay":`${p*.07}s`,"--delay-back":`${(et-1-p)*.06}s`},children:e.jsx("div",{className:"intro-item-inner",children:e.jsxs("div",{className:"intro-bubble",style:{width:z,height:z},children:[e.jsx(T,{size:22,strokeWidth:1.7,color:"#F2701D"}),e.jsx("span",{className:"intro-bubble-label",children:m.label})]})})},p)})}),e.jsxs("div",{className:"intro-hub",style:d?{transform:`translate(calc(-50% + ${d.dx}px), calc(-50% + ${d.dy}px)) scale(${d.scale})`,transition:"transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.9s ease",opacity:.95}:void 0,children:[e.jsxs("div",{className:"intro-wordmark",children:["BTL",e.jsx("span",{children:"bro"})]}),e.jsx("div",{className:"intro-tagline",children:"Your growth ecosystem"})]})]}),e.jsxs("button",{className:"intro-skip",onClick:()=>t==null?void 0:t(),children:["Skip Intro",e.jsxs("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("polyline",{points:"13 17 18 12 13 7"}),e.jsx("polyline",{points:"6 17 11 12 6 7"})]})]})]})]})}const ga=`
@import url('https://fonts.googleapis.com/css2?family=Zilla+Slab:wght@600;700&family=Inter:wght@400;500;600;700&display=swap');

.intro-screen {
  --orange: #F2701D;
  --ink: #181818;
  --cream: #FFFEFC;
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(circle at center, rgba(255,120,0,0.05), transparent 55%), var(--cream);
  overflow: hidden;
  transition: opacity 0.6s ease;
}
.stage-fly .intro-items { opacity: 0; transition: opacity 0.6s ease; }
.stage-fade { opacity: 0; pointer-events: none; }

.intro-vignette {
  position: absolute; inset: 0;
  background: radial-gradient(circle at center, transparent 55%, rgba(24,24,24,0.05) 100%);
  pointer-events: none;
}

.intro-canvas {
  position: relative;
  width: 900px; height: 900px;
  transform-origin: center center;
}

/* ---------- Rings ---------- */
.intro-rings {
  position: absolute; inset: 0;
  opacity: 0; transition: opacity 0.9s ease;
}
.stage-rings .intro-rings,
.stage-spin .intro-rings,
.stage-collapse .intro-rings { opacity: 1; }
.stage-fly .intro-rings { opacity: 0; transition: opacity 0.6s ease; }
.stage-fade .intro-rings { opacity: 0; }

.intro-ring {
  position: absolute; top: 50%; left: 50%;
  transform: translate(-50%, -50%);
  border-radius: 50%;
}
.intro-ring::before {
  content: ""; position: absolute; inset: 0; border-radius: 50%;
  border: 1px solid var(--rb, rgba(24,24,24,0.06));
}
.intro-ring::after {
  content: ""; position: absolute; inset: 0; border-radius: 50%;
  background: conic-gradient(from 0deg, var(--ra, rgba(242,112,29,0.5)) 0deg, rgba(242,112,29,0) var(--deg, 42deg), rgba(242,112,29,0) 360deg);
  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 1.5px), #000 calc(100% - 1.5px));
  mask: radial-gradient(farthest-side, transparent calc(100% - 1.5px), #000 calc(100% - 1.5px));
  animation: introRingSweep var(--dur, 24s) linear infinite;
  animation-direction: var(--dir, normal);
}
.stage-spin .intro-ring::after {
  animation-name: introRingSweep;
}
@keyframes introRingSweep { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

/* ---------- Items ---------- */
.intro-items {
  position: absolute; inset: 0;
}

.intro-item {
  position: absolute; top: 50%; left: 50%;
  transform: translate(-50%, -50%) scale(0);
  opacity: 0; z-index: 6;
  transition: transform 0.95s cubic-bezier(0.2, 0.85, 0.25, 1), opacity 0.7s ease;
  transition-delay: var(--delay, 0s);
}
.stage-cards-out .intro-item {
  transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(1);
  opacity: 1;
}
.stage-collapse .intro-item {
  transform: translate(-50%, -50%) scale(0);
  opacity: 0;
  transition: transform 0.8s cubic-bezier(0.5, 0, 0.75, 0), opacity 0.5s ease;
  transition-delay: var(--delay-back, 0s);
}

.intro-item-inner { transform: rotate(0deg); }

.intro-bubble {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;
  border-radius: 50%; background: #fff; border: 1px solid rgba(20,20,20,0.05);
  box-shadow: 0 16px 40px rgba(25,20,15,0.07), 0 6px 16px rgba(25,20,15,0.04);
  padding: 12px; text-align: center;
}
.intro-bubble-label {
  font-size: 11px; font-weight: 600; color: var(--ink); line-height: 1.25; max-width: 86%;
  overflow-wrap: break-word;
}

/* ---------- Hub / Logo ---------- */
.intro-hub {
  position: absolute; top: 50%; left: 50%;
  transform: translate(-50%, -50%) scale(0.3);
  opacity: 0;
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  z-index: 5;
  transition: transform 1s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.9s ease;
  filter: drop-shadow(0 8px 24px rgba(242,112,29,0.0));
}
.stage-logo .intro-hub { opacity: 1; transform: translate(-50%, -50%) scale(1); }
.stage-complete .intro-hub {
  animation: introHubPulse 2.4s ease-in-out infinite;
}
@keyframes introHubPulse {
  0%, 100% { filter: drop-shadow(0 8px 24px rgba(242,112,29,0.0)); transform: translate(-50%, -50%) scale(1); }
  50% { filter: drop-shadow(0 8px 30px rgba(242,112,29,0.28)); transform: translate(-50%, -50%) scale(1.035); }
}

.intro-wordmark {
  font-family: 'Zilla Slab', serif; font-weight: 700;
  font-size: 52px; letter-spacing: -0.01em; color: var(--ink);
  white-space: nowrap; position: relative; z-index: 2;
}
.intro-wordmark span { color: var(--orange); }

.intro-tagline {
  font-family: 'Inter', sans-serif; font-size: 13px; font-weight: 600;
  letter-spacing: 0.16em; text-transform: uppercase; color: rgba(24,24,24,0.45);
  opacity: 0; transform: translateY(6px);
  transition: opacity 0.8s ease, transform 0.8s ease;
}
.stage-complete .intro-tagline { opacity: 1; transform: translateY(0); }

/* ---------- Skip button ---------- */
.intro-skip {
  position: absolute; bottom: 36px; left: 50%;
  transform: translateX(-50%);
  display: flex; align-items: center; gap: 8px;
  padding: 11px 20px; border-radius: 999px;
  background: #fff; border: 1px solid rgba(20,20,20,0.08);
  box-shadow: 0 10px 30px rgba(25,20,15,0.08);
  font-family: 'Inter', sans-serif; font-weight: 600; font-size: 13px; color: var(--ink);
  cursor: pointer; z-index: 10;
  transition: box-shadow 0.2s ease, opacity 0.3s ease;
}
.intro-skip:hover {
  box-shadow: 0 14px 36px rgba(242,112,29,0.18);
}
.stage-fade .intro-skip { opacity: 0; pointer-events: none; }

@media (prefers-reduced-motion: reduce) {
  .intro-items, .intro-ring::after { animation: none !important; }
}
`,wr=["BTL","TTL","ATL","Gamified"];function fa(t={}){return!!(String(t.title||"").trim()&&t.category&&t.start_date&&t.end_date&&!(String(t.end_date)<String(t.start_date)))}function ie(t,a){const n=Number(t),r=Number(a);if(!isFinite(n)||!isFinite(r)||r<=0||n<0)return"N/A";const i=n/r*100;return isFinite(i)?Math.round(i*10)/10:"N/A"}function ba(t,a){if(!t||!a)return 0;const n=new Date(t),r=new Date(a);if(isNaN(n.getTime())||isNaN(r.getTime()))return 0;const i=r.setHours(0,0,0,0)-new Date(n).setHours(0,0,0,0);return Math.max(0,Math.round(i/864e5))}function va(t,a){const n=ba(t,a);return n<=0?"N/A":`${n} ${n===1?"Day":"Days"}`}function q(t){const a=Number(t);return!isFinite(a)||a<0?"N/A":a.toLocaleString("en-IN")}function Q(t){const a=Number(t);return!isFinite(a)||a<0?"N/A":`₹${a.toLocaleString("en-IN")}`}function X(t){if(!t)return"";const a=new Date(t);return isNaN(a.getTime())?"":a.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}function ce(t,a={}){const n=Number(t);if(!isFinite(n)||n<=0)return[];const r=6,i=a.start_date?new Date(a.start_date):null,o=a.end_date?new Date(a.end_date):null,c=i&&o&&!isNaN(i.getTime())&&!isNaN(o.getTime())&&o>i,s=x=>x*x*(3-2*x),d=[];for(let x=0;x<=r;x++){const m=x/r,p={value:Math.round(n*s(m))};c?p.date=new Date(i.getTime()+(o.getTime()-i.getTime())*m).toISOString().slice(0,10):p.label=`P${x+1}`,d.push(p)}return d}function jr(t={}){const a=m=>{const p=Number(m);return isFinite(p)&&p>0?p:0},n=a(t.actual_reach)||a(t.estimated_reach),r=a(t.actual_return)||a(t.estimated_return);if(!n&&!r)return[];const i=6,o=t.start_date?new Date(t.start_date):null,c=t.end_date?new Date(t.end_date):null,s=o&&c&&!isNaN(o.getTime())&&!isNaN(c.getTime())&&c>o,d=m=>m*m*(3-2*m),x=[];for(let m=0;m<=i;m++){const p=m/i,g={reach:Math.round(n*d(p)),returns:Math.round(r*d(p))};s?g.date=new Date(o.getTime()+(c.getTime()-o.getTime())*p).toISOString().slice(0,10):g.label=`P${m+1}`,x.push(g)}return x}function ya(t){const a=Number(t);return!isFinite(a)||a<=0?"0":a>=1e7?`${de(a/1e7)} Cr`:a>=1e5?`${de(a/1e5)} L`:a>=1e3?`${de(a/1e3)} K`:String(Math.round(a))}function de(t){return(t>=100?String(Math.round(t)):t.toFixed(1)).replace(/\.0$/,"")}const ne="#2563EB",J="#F97316";function wa({points:t,autoSource:a}){const n=l.useRef(null),[r,i]=l.useState({w:560,h:300}),[o,c]=l.useState(null),s=a||{},d=l.useMemo(()=>{const h=[...t||[]].map(N=>({date:N.date,label:N.label,reach:Number(N.reach)||0,returns:Number(N.returns)||0})).filter(N=>N.date||N.label).sort((N,B)=>new Date(N.date)-new Date(B.date));if(h.length>0)return h;const v=Number(s.actual_reach)>0?Number(s.actual_reach):Number(s.estimated_reach)||0;return ce(v,s).map(N=>({...N,reach:N.value}))},[t,s]),x=l.useMemo(()=>ce(Number(s.estimated_reach)>0?Number(s.estimated_reach):0,s),[s]),m=l.useMemo(()=>{const h=Number(s.actual_return)>0?Number(s.actual_return):Number(s.estimated_return)||0;return ce(h,s)},[s]);l.useEffect(()=>{const h=n.current;if(!h||typeof ResizeObserver>"u")return;const v=new ResizeObserver(()=>i({w:h.offsetWidth,h:h.offsetHeight}));return v.observe(h),i({w:h.offsetWidth,h:h.offsetHeight}),()=>v.disconnect()},[]);const p=Math.max(210,Math.min(420,r.h||300)),g=Math.max(240,r.w||560),w=g<400,b=w?{top:20,right:12,bottom:26,left:40}:{top:24,right:26,bottom:30,left:62},y=Math.max(60,g-b.left-b.right),z=Math.max(60,p-b.top-b.bottom),T=w?8:9.5,R=w?9:10;if(d.length===0&&x.length===0)return e.jsx("div",{className:"cmod-chart",ref:n,children:e.jsx("div",{className:"cmod-chart-empty",children:"No data to plot yet — enter estimated/actual reach in the admin."})});const S=s.start_date?new Date(s.start_date):null,f=s.end_date?new Date(s.end_date):null,j=S&&f&&!isNaN(S.getTime())&&!isNaN(f.getTime())&&f>S,L=(h,v,N)=>{if(j&&h.date){const B=(new Date(h.date).getTime()-S.getTime())/(f.getTime()-S.getTime());return Math.min(1,Math.max(0,B))}return N===1?.5:v/(N-1)},F=d.map((h,v)=>({fx:L(h,v,d.length),v:h.reach,it:h})),C=x.map((h,v)=>({fx:L(h,v,x.length),v:h.value,it:h})),M=Math.max(...F.map(h=>h.v),...C.map(h=>h.v),0);if(!(M>0))return e.jsx("div",{className:"cmod-chart",ref:n,children:e.jsx("div",{className:"cmod-chart-empty",children:"No data to plot yet — enter estimated/actual reach in the admin."})});const D=h=>h*y,H=h=>z-h/M*z,ee=h=>{if(h.length===0)return"";if(h.length===1)return`M${h[0].x.toFixed(1)},${h[0].y.toFixed(1)}`;let v=`M${h[0].x.toFixed(1)},${h[0].y.toFixed(1)}`;for(let N=0;N<h.length-1;N++){const B=h[N-1]||h[N],u=h[N],k=h[N+1],A=h[N+2]||k,it=u.x+(k.x-B.x)/6,nt=u.y+(k.y-B.y)/6,ot=k.x-(A.x-u.x)/6,st=k.y-(A.y-u.y)/6;v+=` C${it.toFixed(1)},${nt.toFixed(1)} ${ot.toFixed(1)},${st.toFixed(1)} ${k.x.toFixed(1)},${k.y.toFixed(1)}`}return v},Y=h=>ee(h.map(v=>({x:D(v.fx),y:H(v.v)}))),te=h=>`${Y(h)} L${D(h[h.length-1].fx).toFixed(1)},${z} L${D(h[0].fx).toFixed(1)},${z} Z`,se=h=>{const v=Math.pow(10,Math.floor(Math.log10(h)))/2,N=[];for(let B=0;B<=h*1.0001;B+=v)N.push(B);return N},_=o!=null?F[o]:null,K=h=>C.length?C[Math.round(h*(C.length-1))].v:null,G=(h,v)=>v&&v.returns?v.returns:m.length?m[Math.round(h*(m.length-1))].value:null,V=F.length>0?F:C;return e.jsxs("div",{className:"cmod-chart",ref:n,children:[e.jsxs("svg",{width:"100%",height:p,viewBox:`0 0 ${g} ${p}`,preserveAspectRatio:"xMidYMid meet",role:"img","aria-label":"Campaign performance: Actual reach (blue) vs Estimated target (orange)",onMouseLeave:()=>c(null),children:[e.jsx("text",{x:b.left-4,y:11,fontSize:R,fontWeight:"600",fill:"#64748B",children:"Reach"}),F.map((h,v)=>e.jsx("line",{x1:b.left+D(h.fx),x2:b.left+D(h.fx),y1:b.top,y2:b.top+z,stroke:"#DDE4EE",strokeWidth:"1"},`v${v}`)),se(M).map((h,v)=>e.jsx("text",{x:b.left-8,y:b.top+H(h)+3,textAnchor:"end",fontSize:T,fill:"#64748B",children:ya(h)},`y${v}`)),V.map((h,v)=>{const N=w?4:8,B=Math.max(1,Math.ceil(V.length/N));return v%B!==0&&v!==V.length-1?null:e.jsx("text",{x:b.left+D(h.fx),y:p-10,textAnchor:"middle",fontSize:T,fill:"#64748B",children:h.it.date?X(h.it.date).replace(/ \d{4}$/,""):h.it.label||""},`x${v}`)}),e.jsx("defs",{children:e.jsxs("linearGradient",{id:"cmodEstFill",x1:"0",y1:"0",x2:"0",y2:"1",children:[e.jsx("stop",{offset:"0%",stopColor:J,stopOpacity:"0.5"}),e.jsx("stop",{offset:"100%",stopColor:J,stopOpacity:"0.06"})]})}),e.jsxs("g",{transform:`translate(${b.left},${b.top})`,children:[e.jsx("line",{x1:0,x2:0,y1:0,y2:z,stroke:"#CBD5E1",strokeWidth:"1"}),e.jsx("line",{x1:0,x2:y,y1:z,y2:z,stroke:"#CBD5E1",strokeWidth:"1"}),C.length>0&&e.jsx("path",{d:te(C),fill:"url(#cmodEstFill)"}),C.length>0&&e.jsx("path",{d:Y(C),fill:"none",stroke:J,strokeWidth:"2.6",strokeLinejoin:"round",strokeLinecap:"round"}),e.jsx("path",{d:Y(F),fill:"none",stroke:ne,strokeWidth:"2.6",strokeLinejoin:"round",strokeLinecap:"round"}),C.map((h,v)=>e.jsx("circle",{cx:D(h.fx),cy:H(h.v),r:3.4,fill:"#fff",stroke:J,strokeWidth:"2.2"},`e${v}`)),F.map((h,v)=>e.jsxs("g",{children:[e.jsx("circle",{cx:D(h.fx),cy:H(h.v),r:o===v?5:3.6,fill:"#fff",stroke:ne,strokeWidth:"2.2"}),e.jsx("rect",{x:D(h.fx)-y/Math.max(1,F.length*2),y:-b.top,width:y/Math.max(1,F.length),height:z+b.bottom+b.top,fill:"transparent",onMouseEnter:()=>c(v)})]},`a${v}`)),_&&e.jsx("line",{x1:D(_.fx),x2:D(_.fx),y1:0,y2:z,stroke:"#94A3B8",strokeDasharray:"3 3"})]})]}),_&&e.jsxs("div",{className:"cmod-tooltip",children:[e.jsx("div",{className:"cmod-tooltip-date",children:_.it.date?X(_.it.date):_.it.label||""}),e.jsxs("div",{className:"cmod-tooltip-row",children:[e.jsx("span",{className:"cmod-dot",style:{background:ne}})," Actual: ",q(_.v)]}),C.length>0&&e.jsxs("div",{className:"cmod-tooltip-row",children:[e.jsx("span",{className:"cmod-dot",style:{background:J}})," Estimated: ",q(K(_.fx))]}),G(_.fx,_.it)!=null&&e.jsxs("div",{className:"cmod-tooltip-row",children:[e.jsx("span",{className:"cmod-dot",style:{background:"#0B915F"}})," Returns: ",Q(G(_.fx,_.it))]})]})]})}function ae({label:t,value:a,variant:n}){return e.jsxs("div",{className:`cmod-metric${n?` cmod-metric-${n}`:""}`,children:[e.jsx("div",{className:"cmod-metric-label",children:t}),e.jsx("div",{className:"cmod-metric-value",children:a})]})}function pe({label:t,value:a,accent:n}){return e.jsxs("div",{className:`cmod-pill${n?" cmod-pill-accent":""}`,children:[e.jsx("div",{className:"cmod-pill-label",children:t}),e.jsx("div",{className:"cmod-pill-value",children:a})]})}function ja({campaign:t,onClose:a}){const n=l.useRef(null);l.useEffect(()=>{var x;const d=m=>{m.key==="Escape"&&(m.stopImmediatePropagation(),a())};return document.addEventListener("keydown",d,!0),(x=n.current)==null||x.focus(),()=>document.removeEventListener("keydown",d,!0)},[a]);const r=t,i=ie(r.actual_reach,r.estimated_reach),o=ie(r.actual_return,r.estimated_return),c=ie(r.resources_utilized,r.total_resources),s=({label:d,est:x,act:m,achv:p,color:g})=>e.jsxs("div",{className:"cmod-ins-row",children:[e.jsxs("div",{className:"cmod-ins-row-head",children:[e.jsx("span",{children:d}),e.jsx("b",{children:typeof p=="number"?`${p}%`:p})]}),typeof p=="number"&&e.jsx("div",{className:"cmod-ins-bar",children:e.jsx("div",{className:"cmod-ins-bar-fill",style:{width:`${Math.min(100,Math.max(0,p))}%`,background:g}})}),e.jsxs("div",{className:"cmod-ins-vals",children:[e.jsxs("span",{children:["Estimated: ",e.jsx("b",{children:x})]}),e.jsxs("span",{children:["Actual: ",e.jsx("b",{children:m})]})]})]});return e.jsx("div",{className:"cmod-ins-backdrop",role:"presentation",onMouseDown:d=>d.stopPropagation(),children:e.jsxs("div",{className:`cmod-ins${r.image?"":" cmod-nobg"}`,style:r.image?{backgroundImage:`url(${r.image})`}:void 0,role:"dialog","aria-modal":"true","aria-label":`Campaign insights: ${r.title||"Campaign"}`,children:[e.jsx("div",{className:"cmod-ins-overlay","aria-hidden":"true"}),e.jsxs("div",{className:"cmod-ins-body",children:[e.jsxs("div",{className:"cmod-title-row",children:[e.jsx("h3",{className:"cmod-ins-title",children:r.title||"Untitled Campaign"}),r.category?e.jsx("span",{className:`cmod-badge cmod-badge-${r.category.toLowerCase()}`,children:r.category}):null]}),e.jsxs("div",{className:"cmod-ins-period",children:[e.jsx(Be,{size:14}),e.jsxs("span",{children:[X(r.start_date)||"—"," → ",X(r.end_date)||"—"]}),e.jsx(Ct,{size:13}),e.jsx("span",{children:va(r.start_date,r.end_date)})]}),e.jsxs("div",{className:"cmod-ins-chips",children:[e.jsxs("div",{className:"cmod-ins-chip",children:[e.jsx("div",{className:"cmod-ins-chip-value",children:typeof i=="number"?`${i}%`:i}),e.jsx("div",{className:"cmod-ins-chip-label",children:"Reach Achievement"})]}),e.jsxs("div",{className:"cmod-ins-chip",children:[e.jsx("div",{className:"cmod-ins-chip-value",children:typeof o=="number"?`${o}%`:o}),e.jsx("div",{className:"cmod-ins-chip-label",children:"Return Achievement"})]}),e.jsxs("div",{className:"cmod-ins-chip",children:[e.jsx("div",{className:"cmod-ins-chip-value",children:typeof c=="number"?`${c}%`:c}),e.jsx("div",{className:"cmod-ins-chip-label",children:"Resource Utilization"})]})]}),e.jsx("div",{className:"cmod-ins-sec",children:"Estimated vs Actual"}),e.jsxs("div",{className:"cmod-ins-cmp",children:[e.jsx(s,{label:"Reach",est:q(r.estimated_reach),act:q(r.actual_reach),achv:i,color:"linear-gradient(90deg, #2563EB, #5B8DEF)"}),e.jsx(s,{label:"Return ₹",est:Q(r.estimated_return),act:Q(r.actual_return),achv:o,color:"linear-gradient(90deg, #F97316, #FB9A4B)"})]}),e.jsx("div",{className:"cmod-ins-sec",children:"Human Resources"}),e.jsxs("div",{className:"cmod-ins-row",children:[e.jsxs("div",{className:"cmod-ins-row-head",children:[e.jsx("span",{children:"HR Utilized"}),e.jsxs("b",{children:[q(r.resources_utilized)," / ",q(r.total_resources)]})]}),typeof c=="number"&&e.jsx("div",{className:"cmod-ins-bar",children:e.jsx("div",{className:"cmod-ins-bar-fill",style:{width:`${Math.min(100,Math.max(0,c))}%`,background:"linear-gradient(90deg, #0B915F, #10B981)"}})}),e.jsx("div",{className:"cmod-ins-vals",children:e.jsxs("span",{children:["Utilization: ",e.jsx("b",{children:typeof c=="number"?`${c}%`:c})]})})]}),e.jsxs("button",{ref:n,className:"cmod-ins-btn",onClick:a,children:[e.jsx(Z,{size:15})," Close Insights"]})]})]})})}function ka({campaign:t,onClose:a}){const[n,r]=l.useState(!1),i=l.useRef(!1);l.useEffect(()=>{i.current=n},[n]),l.useEffect(()=>{if(!t)return;const m=g=>{g.key==="Escape"&&!i.current&&a()};document.addEventListener("keydown",m);const p=document.body.style.overflow;return document.body.style.overflow="hidden",()=>{document.removeEventListener("keydown",m),document.body.style.overflow=p}},[t,a]),l.useEffect(()=>{t||r(!1)},[t]);const o=l.useRef(null);l.useEffect(()=>{var m;t&&((m=o.current)==null||m.focus())},[t]);const c=l.useRef(null),s=l.useCallback(m=>{var p,g;i.current||(g=(p=m.target)==null?void 0:p.closest)!=null&&g.call(p,".cmod-ins-backdrop")||c.current&&!c.current.contains(m.target)&&a()},[a]);if(!t)return null;const d=t,x=ie(d.resources_utilized,d.total_resources);return e.jsxs("div",{className:"cmod-backdrop",onMouseDown:s,role:"presentation",children:[e.jsxs("div",{className:`cmod-dialog${d.image?"":" cmod-nobg"}`,style:d.image?{backgroundImage:`url(${d.image})`}:void 0,ref:c,role:"dialog","aria-modal":"true","aria-label":d.title?`Campaign performance: ${d.title}`:"Campaign performance",children:[e.jsx("div",{className:"cmod-bg-overlay","aria-hidden":"true"}),e.jsx("button",{ref:o,className:"cmod-close",onClick:a,"aria-label":"Close campaign details",children:e.jsx(Z,{size:18})}),e.jsxs("div",{className:"cmod-main",children:[e.jsxs("div",{className:"cmod-left",children:[e.jsxs("div",{className:"cmod-title-row",children:[e.jsx("h3",{className:"cmod-title",children:d.title||"Untitled Campaign"}),d.category?e.jsx("span",{className:`cmod-badge cmod-badge-${d.category.toLowerCase()}`,children:d.category}):null]}),d.desc?e.jsx("p",{className:"cmod-desc",children:d.desc}):null,e.jsxs("div",{className:"cmod-sec-label",style:{marginTop:"auto",paddingTop:14},children:[e.jsx(Ie,{size:16})," Campaign Performance"]}),e.jsxs("div",{className:"cmod-grid",children:[e.jsx(ae,{label:"Estimated Reach",value:q(d.estimated_reach)}),e.jsx(ae,{label:"Actual Reach",value:q(d.actual_reach),variant:"blue"}),e.jsx(ae,{label:"Estimated Return ₹",value:Q(d.estimated_return)}),e.jsx(ae,{label:"Actual Return ₹",value:Q(d.actual_return),variant:"orange"})]}),e.jsxs("div",{className:"cmod-sec-label",children:[e.jsx(fe,{size:16})," Human Resource Utilisation"]}),e.jsxs("div",{className:"cmod-hr-grid",children:[e.jsx(pe,{label:"Total Human Resources",value:q(d.total_resources)}),e.jsx(pe,{label:"HR Utilized",value:q(d.resources_utilized)}),e.jsx(pe,{label:"Resource Utilization %",value:typeof x=="number"?`${x}%`:x,accent:!0})]})]}),e.jsxs("div",{className:"cmod-right",children:[e.jsxs("div",{className:"cmod-range",children:[e.jsxs("span",{className:"cmod-range-chip",children:[e.jsx("span",{className:"cmod-range-chip-label",children:"Start Date"}),e.jsx("span",{className:"cmod-range-chip-value",children:X(d.start_date)||"—"})]}),e.jsx("span",{className:"cmod-range-arrow","aria-hidden":"true",children:"→"}),e.jsxs("span",{className:"cmod-range-chip",children:[e.jsx("span",{className:"cmod-range-chip-label",children:"End Date"}),e.jsx("span",{className:"cmod-range-chip-value",children:X(d.end_date)||"—"})]}),e.jsx("span",{className:"cmod-range-spacer"}),e.jsxs("div",{className:"cmod-legend",children:[e.jsxs("span",{className:"cmod-legend-item",children:[e.jsx("span",{className:"cmod-dot",style:{background:ne}})," Actual"]}),e.jsxs("span",{className:"cmod-legend-item",children:[e.jsx("span",{className:"cmod-dot",style:{background:J}})," Estimated"]})]})]}),e.jsx(wa,{points:d.analytics||[],autoSource:{start_date:d.start_date,end_date:d.end_date,estimated_reach:d.estimated_reach,actual_reach:d.actual_reach,estimated_return:d.estimated_return,actual_return:d.actual_return}}),e.jsxs("button",{className:"cmod-btn-insights",onClick:()=>r(!0),children:[e.jsx(Me,{size:17})," Campaign Insights"]})]})]})]}),n&&e.jsx(ja,{campaign:d,onClose:()=>r(!1)})]})}const Na=l.lazy(()=>$(()=>import("./MarketingTool-CUTZAXeQ.js"),__vite__mapDeps([0,1,2,3,4]))),P={hero:"https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=1800&q=80",creative:"https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1000&q=75",growth:"https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1000&q=75",media:"https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=1000&q=75",research:"https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=75",case1:"https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1000&q=75",case2:"https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80",case3:"https://images.unsplash.com/photo-1560264280-88b68371db39?auto=format&fit=crop&w=1000&q=75",csr:"https://images.unsplash.com/photo-1593113646773-028c64a8f1b8?auto=format&fit=crop&w=1400&q=75",bizdev:"https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=1000&q=75"};function za(){const[t,a]=l.useState({});return l.useEffect(()=>{fetch("/api/content").then(n=>n.json()).then(n=>{n.content&&a(n.content)}).catch(()=>{})},[]),t}const rt=[{stage:"Attention",note:"Creative media & brand marketing get you noticed."},{stage:"Engagement",note:"Retail, social and digital create real interaction."},{stage:"Activation",note:"BTL / TTL / ATL put you in front of the right rooms."},{stage:"Leads",note:"Field campaigns convert interest into qualified pipeline."},{stage:"Partnerships",note:"B2B tie-ups turn pipeline into structured deals."},{stage:"Revenue",note:"Business development closes the loop on growth."}],me=[{n:"01",tag:"Creative & Brand",headline:"Make your brand impossible to ignore.",body:"Build identity, visibility and communication that gets your brand noticed by the right audience.",services:"Creative Media, Brand Marketing, Retail Branding, Social Media Marketing, Digital Marketing",cta:"Explore Creative & Brand",img:P.creative},{n:"02",tag:"Business Growth",headline:"Turn opportunities into revenue.",body:"We connect marketing activity to the pipeline — qualified leads, B2B tie-ups and revenue opportunities.",services:"Business Development, Revenue Generation, Lead Generation, B2B Tie-ups",cta:"Explore Business Growth",img:P.growth},{n:"03",tag:"Media & Activations",headline:"Put your brand where people are.",body:"From corporate parks to retail aisles and residential communities, we plan and execute activations.",services:"Brand Activation, BTL, TTL, ATL, Corporate Activations, RWA Activations, Retail Activations",cta:"Explore Activations",img:P.media},{n:"04",tag:"Research & Impact",headline:"Understand markets. Create impact.",body:"Field research and CSR programs that help brands make better decisions.",services:"Field Research, Consumer Research, Market Insights, CSR Campaigns",cta:"Explore Research & Impact",img:P.research}],Sa=[{title:"Build Brand Awareness",detail:"Reach new audiences and increase visibility through creative media, brand marketing and retail placement designed to get you noticed."},{title:"Generate Leads",detail:"Field and digital campaigns engineered to capture qualified prospects, not just impressions — with clear hand-off to your sales team."},{title:"Increase Revenue",detail:"Marketing activity mapped directly to business opportunities: pipeline, partnerships and measurable commercial outcomes."},{title:"Enter New Markets",detail:"Field research, activations and local partnerships that de-risk expansion into a new city, category or customer segment."},{title:"Build B2B Partnerships",detail:"Strategic tie-ups and business development that turn brand relationships into structured commercial agreements."},{title:"Engage Consumers",detail:"Real-world and digital interactions designed around genuine participation, not passive impressions."}],Ea=[{key:"ATL",title:"Build mass awareness.",items:"Outdoor · Mass Media · Large-scale campaigns",width:"30%"},{key:"BTL",title:"Create direct engagement.",items:"Activations · Retail · Corporate · Communities",width:"40%"},{key:"TTL",title:"Connect both worlds.",items:"Integrated campaigns · Digital amplification · Offline + online",width:"30%"}],he=[{client:"Placeholder Client",type:"Corporate Activation",title:"Engaging a distributed tech workforce",challenge:"Low in-person engagement across five tech parks.",solution:"A five-city corporate activation series with live product sampling.",result:"8,000+ employees engaged in six weeks.",img:P.case1},{client:"Placeholder Client",type:"RWA Activation",title:"Reaching families where they live",challenge:"Category awareness was flat in residential catchments.",solution:"Weekend community activations across twenty-plus gated communities.",result:"Strong sampling and sign-up volume across communities.",img:P.case2},{client:"Placeholder Client",type:"Retail Promotion",title:"Driving trial at the shelf",challenge:"A new SKU needed visibility inside high-footfall retail.",solution:"In-mall promoters and branded sampling counters.",result:"Strong footfall-to-trial conversion across malls.",img:P.case3}],Ee=[{n:"01",title:"Understand",items:"Business objective, Audience, Market, Challenge"},{n:"02",title:"Strategize",items:"Channel, Creative, Activation, Growth plan"},{n:"03",title:"Execute",items:"Digital, On-ground, Media, Partnerships"},{n:"04",title:"Amplify",items:"Content, Social, Media, B2B opportunities"},{n:"05",title:"Measure",items:"Reach, Leads, Engagement, Business outcomes"}],Ca=["FMCG","Consumer Tech","Healthcare","Fintech","Retail","Food & Beverage","Automotive","Real Estate","Education","D2C","Corporate","Lifestyle"],Fa=["Lead Generation","B2B Partnerships","Business Development","Revenue Opportunities","Market Expansion","Strategic Tie-ups"],_a=["Third Wave Coffee","Anand Diagnostics","Ceyone","HDFC Bank","IDFC FIRST Bank","Equitas Small Finance Bank","LuLu Mall","Godrej","Life Skill","Decathlon"],Aa=[{title:"Creative Strategy",desc:"Insight-led ideas that build brands"},{title:"On-ground Execution",desc:"Flawless execution where it matters"},{title:"Business Growth",desc:"From engagement to measurable results"}],Ta=[{value:"500+",label:"Activations Executed"},{value:"50+",label:"Cities Covered"},{value:"250+",label:"Brands Served"}],Ra=[{cat:"Brand",items:"Creative Media · Brand Marketing · Retail Branding & Placement"},{cat:"Growth",items:"Business Development · Revenue Generation · Lead Generation · B2B Tie-ups"},{cat:"Media",items:"BTL · TTL · ATL · Brand Activation"},{cat:"Digital",items:"Social Media Marketing · Digital Marketing"},{cat:"Insights",items:"Field Research · Market Research"},{cat:"Impact",items:"CSR Campaigns"}],La=[{title:"How BTL Marketing Drives Measurable Business Growth",tag:"Strategy"},{title:"ATL vs BTL vs TTL: Choosing the Right Strategy",tag:"Guide"},{title:"How Hyperlocal Marketing Helps Brands Enter New Markets",tag:"Growth"}],Da=[{quote:"BTLbro helped us connect with our audience in the right places. The execution was seamless from planning through to on-ground delivery.",name:"Placeholder Name",role:"Marketing Lead, Placeholder Co."},{quote:"Their team thinks about business outcomes, not just campaign metrics. That distinction changed how we brief them.",name:"Placeholder Name",role:"Brand Manager, Placeholder Co."}];function Ba(){const t=l.useRef(null),[a,n]=l.useState(!1);return l.useEffect(()=>{const r=t.current;if(!r)return;const i=new IntersectionObserver(([o])=>{o.isIntersecting&&(n(!0),i.unobserve(r))},{threshold:.12});return i.observe(r),()=>i.disconnect()},[]),[t,a]}function E({children:t,className:a="",delay:n=0,as:r="div"}){const[i,o]=Ba(),c=r;return e.jsx(c,{ref:i,className:`reveal ${o?"reveal-in":""} ${a}`,style:{transitionDelay:`${n}ms`},children:t})}function W({index:t,label:a}){return e.jsxs("div",{className:"section-mark",children:[e.jsx("span",{className:"section-mark-index",children:t}),e.jsx("span",{className:"section-mark-line"}),e.jsx("span",{className:"section-mark-label",children:a})]})}const Ia=Aa,Ma=Ta,Pa=_a,Ce=[Pe,Oe,fe,Ie];function Oa({cms:t}){var c,s;const a=t.hero||{},n=((c=t.hero_features)==null?void 0:c.items)||(Array.isArray(t.hero_features)?t.hero_features:null)||Ia,r=((s=t.hero_stats)==null?void 0:s.items)||(Array.isArray(t.hero_stats)?t.hero_stats:null)||Ma,i=a.hero_image||P.hero,o=a.collage_retail_image||P.case2;return e.jsxs("section",{className:"hero",id:"top",children:[e.jsx("div",{className:"hero-bg","aria-hidden":"true"}),e.jsxs("div",{className:"hero-grid",children:[e.jsxs("div",{className:"hero-left",children:[e.jsxs("span",{className:"hero-eyebrow",children:[e.jsx("span",{className:"hero-eyebrow-dot"}),a.eyebrow||"Your Neighbourhood Marketing Partner"]}),e.jsxs("h1",{className:"hero-heading",children:[e.jsx("span",{className:"hero-heading-line",children:a.headline?a.headline.split(".").slice(0,-1).join(".")+".":"Your Neighbourhood."}),e.jsx("span",{className:"hero-heading-line accent",children:a.headline_accent||"Your Marketing Partner."})]}),e.jsx("p",{className:"hero-copy",children:a.copy||"BTLbro helps brands discover nearby catchments, plan hyperlocal campaigns, and turn neighbourhood attention into measurable growth."}),e.jsxs("div",{className:"hero-ctas",children:[e.jsxs("a",{href:a.cta_primary_link||"#marketing-tool",className:"btn btn-primary btn-lg hero-cta-primary",children:[a.cta_primary||"Plan My Campaign"," ",e.jsx(xe,{size:16})]}),e.jsxs("a",{href:a.cta_secondary_link||"#solutions",className:"hero-text-link",children:[a.cta_secondary||"Explore Our Solutions"," ",e.jsx(O,{size:15})]})]}),e.jsx("div",{className:"hero-features",children:n.map((d,x)=>e.jsxs(be.Fragment,{children:[e.jsxs("div",{className:"hero-feature",children:[e.jsx("span",{className:"hero-feature-icon",children:e.jsx(Me,{size:18,color:"#F2701D",strokeWidth:1.9})}),e.jsxs("div",{children:[e.jsx("div",{className:"hero-feature-title",children:d.title}),e.jsx("div",{className:"hero-feature-desc",children:d.desc})]})]}),x<n.length-1&&e.jsx("span",{className:"hero-feature-divider"})]},d.title))}),e.jsx("p",{style:{marginTop:14,fontSize:12,color:"#858585",fontFamily:"'Inter', sans-serif"},children:"A Unispirit Ventures initiative"})]}),e.jsx("div",{className:"hero-right",children:e.jsxs("div",{className:"hero-media",children:[e.jsx("span",{className:"hero-media-glow","aria-hidden":"true"}),e.jsx("div",{className:"hero-media-main",children:e.jsx("img",{src:i,alt:"Brand activation"})}),e.jsxs("div",{className:"hero-note",children:[e.jsx("span",{className:"hero-note-label",children:"Digital"}),e.jsx("h4",{children:a.phone_overlay_title||"Digital Amplification"}),e.jsx("p",{children:a.phone_overlay_text||"Extend reach. Drive engagement. Multiply impact."}),e.jsxs("div",{className:"hero-note-socials",children:[e.jsx("span",{children:e.jsx(Re,{size:14})}),e.jsx("span",{children:e.jsx(Le,{size:14})}),e.jsx("span",{children:e.jsx(De,{size:14})}),e.jsx("span",{children:e.jsx(Te,{size:14})})]})]}),e.jsxs("a",{href:"#work",className:"hero-story",children:[e.jsx("img",{src:o,alt:"Watch our story"}),e.jsx("span",{className:"hero-story-shade","aria-hidden":"true"}),e.jsxs("span",{className:"hero-story-body",children:[e.jsx("span",{className:"hero-story-play",children:e.jsx(Ft,{size:14,fill:"currentColor",strokeWidth:0})}),e.jsx("span",{className:"hero-story-title",children:"Watch Our Story"}),e.jsx(xe,{size:15,className:"hero-story-arrow"})]})]})]})})]}),e.jsx("div",{className:"hero-stats-band",children:r.map((d,x)=>{const m=Ce[x%Ce.length];return e.jsxs("div",{className:"hero-stat",children:[e.jsx("span",{className:"hero-stat-icon",children:e.jsx(m,{size:20,strokeWidth:1.8})}),e.jsxs("span",{className:"hero-stat-text",children:[e.jsx("span",{className:"hero-stat-value",children:d.value}),e.jsx("span",{className:"hero-stat-label",children:d.label})]})]},d.label)})})]})}function $a({cms:t}){const a=t.trust||{},n=a.logos||Pa;return e.jsxs("section",{className:"trust",children:[e.jsx("span",{className:"trust-label",children:a.label||"Trusted by ambitious brands across industries"}),e.jsx("div",{className:"trust-marquee",children:e.jsx("div",{className:"trust-marquee-track",children:[...n,...n].map((r,i)=>e.jsx("span",{className:"trust-marquee-item",children:r},i))})})]})}const qa=600;function Wa({campaigns:t,speedSeconds:a=5,onOpenCard:n}){const r=Array.isArray(t)?t:[],i=r.length,o=Math.max(1,parseInt(a,10)||5)*1e3,[c,s]=l.useState(null),[d,x]=l.useState(!1),[m,p]=l.useState(0),[g,w]=l.useState(0),b=l.useRef(null),y=l.useRef([]);if(l.useLayoutEffect(()=>{const f=y.current[0],j=b.current;if(!f||!j)return;const L=()=>{const C=window.getComputedStyle(f);p(f.offsetWidth+parseFloat(C.marginLeft||0)+parseFloat(C.marginRight||0)),w(j.offsetWidth)};L();const F=new ResizeObserver(L);return F.observe(f),F.observe(j),()=>F.disconnect()},[i]),l.useEffect(()=>{s(f=>f===null||f>=i*2?i:f)},[i]),l.useEffect(()=>{if(i<=1)return;const f=setInterval(()=>{s(j=>j===null?j:j+1)},o);return()=>clearInterval(f)},[i,o]),l.useEffect(()=>{if(c===null||c<i*2)return;const f=setTimeout(()=>{x(!0),s(j=>j-i)},qa+60);return()=>clearTimeout(f)},[c,i]),l.useEffect(()=>{if(!d)return;const f=requestAnimationFrame(()=>x(!1));return()=>cancelAnimationFrame(f)},[d]),i===0)return null;const z=Math.max(3,Math.ceil((g/Math.max(1,m)+4)/Math.max(1,i))),T=[];for(let f=0;f<z;f++)for(let j=0;j<i;j++)T.push(r[j]);const R=c===null?i:c,S=Math.max(0,R*m-Math.max(0,(g-m)/2));return e.jsx("section",{className:"campaign-marquee","aria-label":"Campaign highlights",children:e.jsx("div",{className:"carousel-viewport",ref:b,children:e.jsx("div",{className:"carousel-track",style:{transform:`translate3d(${-S}px, 0, 0)`,transition:d?"none":void 0},children:T.map((f,j)=>{var F,C;const L=j%i;return e.jsxs("article",{className:`carousel-card${j===R?" is-active":""}${n?" is-clickable":""}`,ref:M=>{y.current[j]=M},...n?{role:"button",tabIndex:0,"aria-label":`Open campaign details: ${f.title||"Untitled"}`,onClick:()=>n(f),onKeyDown:M=>{(M.key==="Enter"||M.key===" ")&&(M.preventDefault(),n(f))}}:{},children:[n&&e.jsx("span",{className:"campaign-card-open-hint","aria-hidden":"true",children:"View details →"}),f.image?e.jsx("img",{src:f.image,srcSet:(C=(F=f.image)==null?void 0:F.includes)!=null&&C.call(F,"images.unsplash.com")?`${f.image.replace(/w=\d+/,"w=600")} 600w, ${f.image.replace(/w=\d+/,"w=1000")} 1000w`:void 0,sizes:"(max-width: 768px) 80vw, 320px",alt:f.title||"Campaign",loading:"lazy",decoding:"async"}):e.jsx("div",{className:"campaign-card-fallback","aria-hidden":"true",children:String(L+1).padStart(2,"0")}),e.jsx("div",{className:"campaign-card-shade"}),e.jsxs("div",{className:"campaign-card-text",children:[e.jsx("h4",{children:f.title||""}),f.desc?e.jsx("p",{children:f.desc}):null]})]},j)})})})})}function Ua({cms:t}){const[a,n]=l.useState(null),r=t.value_chain||{},i=r.stages||rt,o=r.trust_names||[];return e.jsxs("section",{className:"growth-line",children:[e.jsx("p",{className:"growth-line-lede",children:r.lede||"BTLbro doesn't stop at advertising. Every engagement moves a brand along the same line —"}),e.jsx("div",{className:"chain",children:i.map((c,s)=>e.jsxs("div",{className:`chain-node ${a===s?"chain-node-active":""}`,onMouseEnter:()=>n(s),onMouseLeave:()=>n(null),children:[e.jsx("span",{className:"chain-index",children:String(s+1).padStart(2,"0")}),e.jsx("span",{className:"chain-stage",children:c.stage}),s<i.length-1&&e.jsx("span",{className:"chain-arrow",children:e.jsx(O,{size:14})})]},c.stage))}),e.jsx("div",{className:"chain-note",children:a!==null?i[a].note:"Hover a stage to see how BTLbro moves you through it."}),e.jsxs("div",{className:"trust-row",children:[e.jsx("span",{className:"mono-label",children:r.trust_label||"Built for brands that want more than impressions"}),e.jsx("div",{className:"trust-names",children:o.map((c,s)=>e.jsx("span",{children:c},s))})]})]})}function Ha({cms:t}){var r;const a=((r=t.pillars)==null?void 0:r.items)||(Array.isArray(t.pillars)?t.pillars:null),n=Array.isArray(a)&&a.length>0?a.map((i,o)=>{var c;return{...me[o],...i,img:i.image||((c=me[o])==null?void 0:c.img)}}):me;return e.jsxs("section",{className:"pillars",id:"solutions",children:[e.jsx(W,{index:"01",label:"Core Solutions"}),e.jsx(E,{children:e.jsx("h2",{className:"section-title",children:"Everything your brand needs to move forward."})}),e.jsx(E,{delay:80,children:e.jsx("p",{className:"section-sub",children:"From creating attention to generating revenue, BTLbro connects marketing, activation and business growth under one roof."})}),e.jsx("div",{className:"pillar-list",children:n.map((i,o)=>{const c=o%2===1;return e.jsxs(E,{className:`pillar-block ${c?"reversed":""}`,children:[e.jsxs("div",{className:"pillar-media",children:[e.jsx("img",{src:i.img,alt:i.headline,loading:"lazy",decoding:"async",width:"1200",height:"800"}),e.jsx("span",{className:"pillar-outline-num",children:i.n||String(o+1).padStart(2,"0")})]}),e.jsxs("div",{className:"pillar-content",children:[e.jsx("span",{className:"mono-label",children:i.tag}),e.jsx("h3",{className:"pillar-headline",children:i.headline}),e.jsx("p",{className:"pillar-body",children:i.body}),e.jsx("p",{className:"pillar-services",children:i.services}),e.jsxs("a",{href:"#capabilities",className:"text-link",children:[i.cta," ",e.jsx(O,{size:15})]})]})]},i.n||o)})})]})}function Ga({cms:t}){var n;const a=((n=t.capability_directory)==null?void 0:n.items)||(Array.isArray(t.capability_directory)?t.capability_directory:null)||Ra;return e.jsxs("section",{className:"capabilities",id:"capabilities",children:[e.jsx(W,{index:"02",label:"Complete Capabilities"}),e.jsx(E,{children:e.jsx("h2",{className:"section-title",children:"One partner. Multiple capabilities."})}),e.jsx("div",{className:"directory",children:a.map((r,i)=>e.jsxs(E,{delay:i*40,className:"directory-row",children:[e.jsx("span",{className:"directory-cat",children:r.cat}),e.jsx("span",{className:"directory-leader"}),e.jsx("span",{className:"directory-items",children:r.items})]},r.cat))})]})}function Ya({cms:t}){var i;const[a,n]=l.useState(0),r=((i=t.outcomes)==null?void 0:i.items)||(Array.isArray(t.outcomes)?t.outcomes:null)||Sa;return e.jsxs("section",{className:"outcomes",children:[e.jsx(W,{index:"03",label:"Business Outcomes"}),e.jsx(E,{children:e.jsx("h2",{className:"section-title",children:"What are you trying to achieve?"})}),e.jsxs("div",{className:"outcome-layout",children:[e.jsx("ul",{className:"outcome-list",children:r.map((o,c)=>e.jsx("li",{children:e.jsxs("button",{className:`outcome-item ${a===c?"outcome-item-active":""}`,onClick:()=>n(c),children:[e.jsx("span",{className:"outcome-num",children:String(c+1).padStart(2,"0")}),e.jsx("span",{children:o.title}),e.jsx(O,{size:16,className:"outcome-arrow"})]})},o.title))}),e.jsxs("div",{className:"outcome-detail",children:[e.jsxs("span",{className:"mono-label",children:[String(a+1).padStart(2,"0")," / ",String(r.length).padStart(2,"0")]}),e.jsx("h3",{children:r[a].title}),e.jsx("p",{children:r[a].detail}),e.jsxs("a",{href:"#contact",className:"btn btn-primary",children:["Tell Us Your Goal ",e.jsx(O,{size:15})]})]})]})]})}function Va({cms:t}){const a=t.channels||{},n=a.items||(Array.isArray(t.channels)?t.channels:null)||Ea,r=a.statement||"BTLbro plans around the business objective — not around a single channel.",i=n.filter(o=>o.key);return e.jsxs("section",{className:"channels",children:[e.jsx(W,{index:"04",label:"No Channel Boundaries"}),e.jsx(E,{children:e.jsx("h2",{className:"section-title",children:"Marketing without channel boundaries."})}),e.jsx(E,{className:"spectrum-bar",children:i.map(o=>e.jsx("span",{style:{width:o.width||"33%"}},o.key))}),e.jsx("div",{className:"channel-grid",children:i.map((o,c)=>e.jsxs(E,{delay:c*70,className:"channel-col",children:[e.jsx("div",{className:"channel-key",children:o.key}),e.jsx("p",{className:"channel-title",children:o.title}),e.jsx("p",{className:"channel-items",children:o.items})]},o.key))}),e.jsx(E,{className:"channel-statement",children:r})]})}function Ja({cms:t}){var o,c,s;const[a,n]=l.useState(0),r=((o=t.case_studies)==null?void 0:o.items)||(Array.isArray(t.case_studies)?t.case_studies:null),i=Array.isArray(r)&&r.length>0?r.map((d,x)=>{var m;return{...he[x],...d,img:d.image||((m=he[x])==null?void 0:m.img)}}):he;return e.jsxs("section",{className:"work",id:"work",children:[e.jsx(W,{index:"05",label:"Featured Work"}),e.jsx(E,{children:e.jsx("h2",{className:"section-title",children:"Work that creates movement."})}),e.jsx(E,{delay:70,children:e.jsx("p",{className:"section-sub",children:"Placeholder case studies shown for layout — replace with verified BTLbro results."})}),e.jsxs("div",{className:"work-layout",children:[e.jsx("ul",{className:"work-list",children:i.map((d,x)=>e.jsxs("li",{className:`work-row ${a===x?"work-row-active":""}`,onMouseEnter:()=>n(x),children:[e.jsx("span",{className:"work-index",children:String(x+1).padStart(2,"0")}),e.jsxs("div",{className:"work-row-text",children:[e.jsxs("span",{className:"mono-label",children:[d.client," · ",d.type]}),e.jsx("h4",{children:d.title}),e.jsxs("div",{className:"work-row-detail",children:[e.jsxs("p",{children:[e.jsx("span",{children:"Challenge"}),d.challenge]}),e.jsxs("p",{children:[e.jsx("span",{children:"Solution"}),d.solution]}),e.jsxs("p",{children:[e.jsx("span",{children:"Result"}),d.result]})]})]}),e.jsx(xe,{size:18,className:"work-row-icon"})]},d.title))}),e.jsx("div",{className:"work-preview",children:e.jsx("img",{src:(c=i[a])==null?void 0:c.img,alt:((s=i[a])==null?void 0:s.title)||"Case study",loading:"lazy",decoding:"async",width:"1200",height:"800"})})]})]})}function Xa({cms:t}){const a=t.why_btlbro||{};return e.jsxs("section",{className:"why",children:[e.jsx(W,{index:"06",label:"Why BTLbro"}),e.jsx(E,{children:e.jsx("h2",{className:"section-title",children:a.headline||"Why brands work with BTLbro."})}),e.jsx(E,{className:"why-statement",dangerouslySetInnerHTML:{__html:a.statement||"Brands choose BTLbro for <strong>integrated expertise</strong> — creative, marketing, activation and growth under one roof — backed by <strong>hyperlocal intelligence</strong> across audiences and markets, delivered through <strong>end-to-end execution</strong> from strategy to reporting, guided by <strong> business-first thinking</strong> rather than vanity metrics, supported by a genuine <strong> on-ground network</strong>, and proven with <strong>measurable impact</strong> at every stage."}})]})}function Ka({cms:t}){var r;const a=((r=t.process_steps)==null?void 0:r.items)||(Array.isArray(t.process_steps)?t.process_steps:null),n=Array.isArray(a)&&a.length>0?a.map((i,o)=>({...Ee[o],...i})):Ee;return e.jsxs("section",{className:"process",children:[e.jsx(W,{index:"07",label:"The BTLbro Method"}),e.jsx(E,{children:e.jsx("h2",{className:"section-title",children:"From brief to business impact."})}),e.jsxs("div",{className:"process-track",children:[n.map((i,o)=>e.jsxs(E,{delay:o*60,className:"process-step",children:[e.jsx("div",{className:"process-num",children:i.n||String(o+1).padStart(2,"0")}),e.jsx("h5",{children:i.title}),e.jsx("p",{children:i.items})]},i.n||o)),e.jsx("div",{className:"process-line"})]})]})}function Za(){const[t,a]=l.useState("Bengaluru"),n=["Bengaluru","Mumbai","Delhi NCR","Hyderabad","Pune","Chennai"];return e.jsxs("section",{className:"planner",id:"planner",children:[e.jsx(W,{index:"08",label:"Activation & Market Discovery"}),e.jsx(E,{children:e.jsx("h2",{className:"section-title",children:"Where do you want your brand to show up?"})}),e.jsxs(E,{className:"planner-panel",children:[e.jsxs("div",{className:"planner-fields",children:[e.jsxs("div",{className:"planner-field",children:[e.jsxs("label",{htmlFor:"planner-city",children:[e.jsx(Oe,{size:13})," City"]}),e.jsx("select",{id:"planner-city",value:t,onChange:r=>a(r.target.value),children:n.map(r=>e.jsx("option",{children:r},r))})]}),e.jsxs("div",{className:"planner-field",children:[e.jsxs("label",{htmlFor:"planner-audience",children:[e.jsx(fe,{size:13})," Audience"]}),e.jsxs("select",{id:"planner-audience",defaultValue:"Working Professionals",children:[e.jsx("option",{children:"Working Professionals"}),e.jsx("option",{children:"Families & Residents"}),e.jsx("option",{children:"Students"}),e.jsx("option",{children:"Retail Shoppers"})]})]}),e.jsxs("div",{className:"planner-field",children:[e.jsxs("label",{htmlFor:"planner-objective",children:[e.jsx(Pe,{size:13})," Objective"]}),e.jsxs("select",{id:"planner-objective",defaultValue:"Lead Generation",children:[e.jsx("option",{children:"Lead Generation"}),e.jsx("option",{children:"Brand Awareness"}),e.jsx("option",{children:"Product Trial"}),e.jsx("option",{children:"Market Entry"})]})]}),e.jsxs("div",{className:"planner-field",children:[e.jsxs("label",{htmlFor:"planner-channel",children:[e.jsx(_t,{size:13})," Channel"]}),e.jsxs("select",{id:"planner-channel",defaultValue:"BTL Activation",children:[e.jsx("option",{children:"BTL Activation"}),e.jsx("option",{children:"Retail Promotion"}),e.jsx("option",{children:"Digital Amplification"}),e.jsx("option",{children:"Corporate Activation"})]})]}),e.jsxs("div",{className:"planner-field",children:[e.jsxs("label",{htmlFor:"planner-budget",children:[e.jsx(At,{size:13})," Budget"]}),e.jsxs("select",{id:"planner-budget",defaultValue:"₹1L – ₹5L",children:[e.jsx("option",{children:"₹50K – ₹1L"}),e.jsx("option",{children:"₹1L – ₹5L"}),e.jsx("option",{children:"₹5L – ₹20L"}),e.jsx("option",{children:"₹20L+"})]})]}),e.jsxs("a",{href:"#contact",className:"btn btn-primary planner-cta",children:["Build My Campaign ",e.jsx(O,{size:15})]})]}),e.jsxs("div",{className:"planner-popular",children:[e.jsx("span",{className:"mono-label",children:"Popular Markets"}),e.jsx("div",{children:n.map(r=>e.jsx("button",{className:`chip ${r===t?"chip-active":""}`,onClick:()=>a(r),children:r},r))})]})]})]})}function Qa({cms:t}){var n;const a=((n=t.industries)==null?void 0:n.items)||(Array.isArray(t.industries)?t.industries:null)||Ca;return e.jsxs("section",{className:"industries",children:[e.jsx(W,{index:"09",label:"Industries"}),e.jsx(E,{children:e.jsx("h2",{className:"section-title",children:"Built for ambitious brands."})}),e.jsx(E,{className:"industry-inline",children:a.map((r,i)=>e.jsxs(be.Fragment,{children:[e.jsx("span",{children:r}),i<a.length-1&&e.jsx("span",{className:"industry-sep",children:"/"})]},r))})]})}function er({cms:t}){const a=t.growth_section||{},n=a.points||Fa;return e.jsx("section",{className:"growth-dark",children:e.jsxs("div",{className:"growth-inner",children:[e.jsxs("div",{className:"growth-text",children:[e.jsx("span",{className:"mono-label mono-label-light",children:a.label||"Beyond Marketing"}),e.jsx("h2",{children:a.headline||"We don't stop at visibility."}),e.jsx("p",{className:"growth-statement",children:a.statement||"We help turn attention into opportunity — and opportunity into business."}),e.jsx("ol",{className:"growth-list",children:n.map((r,i)=>e.jsxs("li",{children:[e.jsx("span",{children:String(i+1).padStart(2,"0")}),r]},r))}),e.jsxs("a",{href:"#contact",className:"btn btn-primary",children:[a.cta||"Explore Growth Solutions"," ",e.jsx(O,{size:15})]})]}),e.jsx("div",{className:"growth-media",children:e.jsx("img",{src:a.image||P.bizdev,alt:"Business development meeting",loading:"lazy",decoding:"async",width:"1200",height:"800"})})]})})}function tr({cms:t}){const a=t.research||{};return e.jsxs("section",{className:"research",children:[e.jsx("div",{className:"research-media",children:e.jsx("img",{src:a.image||P.research,alt:"Field research team at work",loading:"lazy",decoding:"async",width:"1200",height:"800"})}),e.jsxs("div",{className:"research-text",children:[e.jsx("span",{className:"mono-label",children:a.label||"Research & Insights"}),e.jsx("h2",{className:"section-title",children:a.headline||"Better decisions start with better insights."}),e.jsx("p",{className:"section-sub",children:a.sub||"BTLbro's field research capabilities help brands understand consumers, markets and opportunities before making critical decisions."}),e.jsx("p",{className:"inline-list",children:a.points||"Field Research · Consumer Surveys · Market Validation · Competitor Insights · Location Research · Campaign Feedback"}),e.jsxs("a",{href:"#contact",className:"text-link",children:[a.cta||"Explore Research"," ",e.jsx(O,{size:15})]})]})]})}function ar({cms:t}){const a=t.csr||{};return e.jsxs("section",{className:"csr",children:[e.jsx("div",{className:"csr-media",children:e.jsx("img",{src:a.image||P.csr,alt:"CSR community activation",loading:"lazy",decoding:"async",width:"1600",height:"900"})}),e.jsxs("div",{className:"csr-overlay",children:[e.jsx("span",{className:"mono-label mono-label-light",children:"Purpose With Impact"}),e.jsx("h2",{children:a.headline||"Campaigns that create more than visibility."}),e.jsx("p",{children:a.text||"Plan and execute CSR initiatives that connect brands with communities through meaningful, measurable action."}),e.jsx("p",{className:"inline-list inline-list-light",children:a.points||"Community Engagement · Awareness Campaigns · On-ground Execution · Impact Documentation · CSR Communication"}),e.jsxs("a",{href:"#contact",className:"btn btn-outline-light",children:[a.cta||"Explore CSR Campaigns"," ",e.jsx(O,{size:15})]})]})]})}function rr({cms:t}){var i,o,c,s;const a=((i=t.testimonials)==null?void 0:i.items)||(Array.isArray(t.testimonials)?t.testimonials:null)||Da,[n,r]=l.useState(0);return e.jsxs("section",{className:"testimonials",children:[e.jsx("span",{className:"mono-label",children:"Trusted Relationships"}),e.jsx(E,{children:e.jsx("h2",{className:"section-title",children:"Real outcomes, told plainly."})}),e.jsx(E,{delay:60,children:e.jsx("p",{className:"section-sub",style:{fontStyle:"italic"},children:"Placeholder quotes shown for layout — replace with verified testimonials."})}),e.jsxs(E,{className:"testimonial-block",children:[e.jsx(Tt,{size:26,color:"#FF7900"}),e.jsx("p",{className:"testimonial-quote",children:(o=a[n])==null?void 0:o.quote}),e.jsxs("div",{className:"testimonial-footer",children:[e.jsxs("div",{children:[e.jsx("div",{className:"testimonial-name",children:(c=a[n])==null?void 0:c.name}),e.jsx("div",{className:"testimonial-role",children:(s=a[n])==null?void 0:s.role})]}),e.jsxs("div",{className:"testimonial-nav",children:[e.jsx("button",{type:"button","aria-label":"Previous testimonial",onClick:()=>r((n-1+a.length)%a.length),children:e.jsx(Rt,{size:16})}),e.jsx("button",{type:"button","aria-label":"Next testimonial",onClick:()=>r((n+1)%a.length),children:e.jsx(Lt,{size:16})})]})]})]})]})}function ir({cms:t}){var n;const a=((n=t.insights)==null?void 0:n.items)||(Array.isArray(t.insights)?t.insights:null)||La;return e.jsxs("section",{className:"insights",children:[e.jsx(W,{index:"10",label:"Insights"}),e.jsx(E,{children:e.jsx("h2",{className:"section-title",children:"Ideas for marketers who want results."})}),e.jsx("ul",{className:"insight-list",children:a.map((r,i)=>e.jsxs(E,{as:"li",delay:i*50,className:"insight-row",children:[e.jsx("span",{className:"mono-label",children:r.tag}),e.jsx("h4",{children:r.title}),e.jsx(O,{size:16,className:"insight-arrow"})]},r.title))})]})}function nr({cms:t}){var r;const a=t.final_cta||{},n=(((r=t.value_chain)==null?void 0:r.stages)||rt).map(i=>i.stage);return e.jsx("section",{className:"final-cta",id:"contact",children:e.jsxs("div",{className:"final-cta-inner",children:[e.jsxs(E,{className:"final-cta-left",children:[e.jsx("span",{className:"mono-label mono-label-onorange",children:a.label||"Got a business challenge?"}),e.jsx("h2",{children:a.headline||"Let's turn it into an opportunity."}),e.jsx("p",{children:a.text||"Whether you need visibility, engagement, leads, partnerships or revenue growth — let's build the right strategy together."}),e.jsxs("div",{className:"final-cta-row",children:[e.jsxs("a",{href:a.cta_primary_link||"/customize",className:"btn btn-white",children:[a.cta_primary||"Customize Campaign"," ",e.jsx(O,{size:16})]}),e.jsxs("a",{href:"#contact",className:"final-cta-link",children:[a.cta_secondary||"Talk to Our Team"," ",e.jsx(O,{size:15})]})]})]}),e.jsx(E,{delay:100,className:"final-cta-chain",children:n.map((i,o)=>e.jsx("span",{className:o===n.length-1?"final-stage final-stage-last":"final-stage",children:i},i))})]})})}function or({activeTab:t,setActiveTab:a}){var g;const[n,r]=l.useState(()=>!sessionStorage.getItem("btl_intro_played")),[i,o]=l.useState("marketing"),c=t??i,s=za(),[d,x]=l.useState(null),m=l.useCallback(w=>{x(w),fetch("/api/content").then(b=>b.json()).then(b=>{var T,R;const y=(R=(T=b.content)==null?void 0:T.marquee)==null?void 0:R.items;if(!Array.isArray(y))return;const z=y.findIndex(S=>S.title===w.title&&S.image===w.image);z>=0&&x(y[z])}).catch(()=>{})},[]),p=l.useCallback(()=>{sessionStorage.setItem("btl_intro_played","1"),r(!1)},[]);return e.jsxs("div",{className:"btlbro-root",children:[e.jsx("style",{children:sr}),n&&e.jsx(ua,{onComplete:p}),e.jsx("div",{className:"tab-content-fade",children:c==="website"?e.jsxs(e.Fragment,{children:[e.jsxs("main",{id:"main-content",children:[e.jsxs("div",{className:"top",children:[e.jsx(Oa,{cms:s}),e.jsx($a,{cms:s})]}),e.jsx(Wa,{campaigns:((s.marquee&&Array.isArray(s.marquee.items)?s.marquee.items:null)||[]).filter(fa),speedSeconds:((g=s.marquee)==null?void 0:g.speed_seconds)||5,onOpenCard:m}),e.jsx(Ua,{cms:s}),e.jsx(Ha,{cms:s}),e.jsx(Ga,{cms:s}),e.jsx(Ya,{cms:s}),e.jsx(Va,{cms:s}),e.jsx(Ja,{cms:s}),e.jsx(Xa,{cms:s}),e.jsx(Ka,{cms:s}),e.jsx(Za,{}),e.jsx(Qa,{cms:s}),e.jsx(er,{cms:s}),e.jsx(tr,{cms:s}),e.jsx(ar,{cms:s}),e.jsx(rr,{cms:s}),e.jsx(ir,{cms:s}),e.jsx(nr,{cms:s})]}),e.jsx(ia,{}),e.jsx(ka,{campaign:d,onClose:()=>x(null)})]}):e.jsx("main",{id:"main-content",children:e.jsx(l.Suspense,{fallback:e.jsx("div",{style:{minHeight:"60vh"},"aria-busy":"true"}),children:e.jsx(Na,{})})})},c)]})}const sr=`
.btlbro-root {
  --orange: #FF7900;
  --ink: #161616;
  --secondary: #656565;
  --muted: #949494;
  --grey: #B8AFA6;
  --bg: #FFFFFF;
  --warm-bg: #FFFFFF;
  --border: #E5E1DA;
  --dark-bg: #171717;
  --max-w: 1360px;
  --pad-desktop: 56px;
  --pad-tablet: 30px;
  --pad-mobile: 18px;
  --font-display: 'Manrope', sans-serif;
  --font-body: 'Inter', sans-serif;
  --font-mono: 'IBM Plex Mono', monospace;
  font-family: var(--font-body);
  color: var(--ink);
  background: var(--bg);
  -webkit-font-smoothing: antialiased;
  overflow-x: clip;
}
.btlbro-root * { box-sizing: border-box; }
.btlbro-root h1, .btlbro-root h2, .btlbro-root h3, .btlbro-root h4, .btlbro-root h5, .btlbro-root h6 {
  margin: 0; font-family: var(--font-display); font-weight: 800; letter-spacing: -0.025em; color: var(--ink);
}
.btlbro-root p { margin: 0; }
.btlbro-root ul, .btlbro-root ol { list-style: none; margin: 0; padding: 0; }
.btlbro-root a { color: inherit; text-decoration: none; }
.btlbro-root button { font-family: inherit; cursor: pointer; background: none; border: none; }
.btlbro-root section { padding: 100px var(--pad-desktop); position: relative; max-width: var(--max-w); margin: 0 auto; }
.tab-content-fade { animation: tabFadeIn 0.4s ease; }
@keyframes tabFadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
@media (max-width: 1024px) { .btlbro-root section { padding: 76px var(--pad-tablet); } }
@media (max-width: 640px) { .btlbro-root section { padding: 58px var(--pad-mobile); } }

.mono-label { font-family: var(--font-mono); font-size: 11.5px; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; color: var(--orange); }
.mono-label-light { color: rgba(255,255,255,.72); }
.mono-label-onorange { color: rgba(255,255,255,.85); }

.section-mark { display: flex; align-items: center; gap: 14px; margin-bottom: 22px; }
.section-mark-index { font-family: var(--font-mono); font-size: 12px; color: var(--muted); }
.section-mark-line { width: 32px; height: 1px; background: var(--border); }
.section-mark-label { font-family: var(--font-mono); font-size: 11.5px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--secondary); }

.section-title { font-size: 36px; line-height: 1.16; margin-top: 6px; max-width: 700px; }
.section-sub { font-family: var(--font-body); font-size: 15.5px; color: var(--secondary); margin-top: 14px; line-height: 1.6; max-width: 620px; }
@media (max-width: 640px) { .section-title { font-size: 27px; } }

.reveal { opacity: 0; transform: translateY(16px); transition: opacity .55s ease, transform .55s ease; }
.reveal-in { opacity: 1; transform: translateY(0); }
@media (prefers-reduced-motion: reduce) { .reveal { opacity: 1; transform: none; transition: none; } }

.btn { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; font-size: 14px; padding: 11px 20px; border-radius: 3px; border: 1px solid transparent; transition: all .18s ease; white-space: nowrap; }
.btn-primary { background: var(--orange); color: #fff; }
.btn-primary:hover { background: #e56d00; }
.btn-outline-light { border-color: rgba(255,255,255,.4); color: #fff; }
.btn-outline-light:hover { background: rgba(255,255,255,.1); }
.btn-white { background: #fff; color: var(--orange); }
.btn-lg { padding: 13px 22px; font-size: 14.5px; }

.text-link { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; font-size: 14px; color: var(--ink); border-bottom: 1px solid var(--ink); padding-bottom: 2px; }
.text-link:hover { color: var(--orange); border-color: var(--orange); }
.text-link svg { transition: transform .2s ease; }
.text-link:hover svg { transform: translateX(3px); }

.top { --torange: #F2701D; --tink: #1A1A1A; --tsec: #6B6B6B; --tbg: #FFFFFF; --ttrust-bg: #F3F0EA; --tborder: #E7E2D8; --tmax-w: 1400px; font-family: 'Inter', sans-serif; color: var(--tink); background: var(--tbg); }
.top a { color: inherit; text-decoration: none; }
.top p, .top h1, .top h4 { margin: 0; }
.top .btn { display: inline-flex; align-items: center; gap: 7px; font-weight: 600; font-size: 14.5px; padding: 12px 20px; border-radius: 8px; white-space: nowrap; transition: all .15s ease; }
.top .btn-primary { background: var(--torange); color: #fff; }
.top .btn-primary:hover { background: #d8620f; }
.top .btn-outline { border: 1.5px solid #D8D2C6; color: var(--tink); }
.top .btn-outline:hover { border-color: var(--tink); }
.top .btn-lg { padding: 13px 22px; font-size: 15px; }

/* ---------- Hero (premium editorial split) ---------- */
.top .hero { position: relative; max-width: var(--tmax-w); margin: 0 auto; padding: 28px 40px 56px; display: flex; flex-direction: column; gap: 44px; min-height: 100vh; background: #fff; }
.top .hero-bg { position: absolute; inset: 0; pointer-events: none; z-index: 0;
  background:
    radial-gradient(42% 40% at 88% 6%, rgba(242,112,29,0.07), transparent 70%),
    radial-gradient(38% 38% at 4% 94%, rgba(242,112,29,0.045), transparent 72%);
}
.top .hero-grid { position: relative; z-index: 1; display: grid; grid-template-columns: 0.94fr 1.06fr; gap: 60px; align-items: center; flex: 1; width: 100%; }

.top .hero-eyebrow { display: inline-flex; align-items: center; gap: 9px; font-size: 11.5px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: var(--torange); }
.top .hero-eyebrow-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--torange); box-shadow: 0 0 0 4px rgba(242,112,29,0.14); }

.top .hero-heading { margin-top: 22px; color: var(--tink); max-width: 560px; }
.top .hero-heading-line { display: block; font-family: 'Zilla Slab', serif; font-weight: 700; font-size: clamp(42px, 4.4vw, 68px); line-height: 1.03; letter-spacing: -0.028em; text-wrap: balance; }
.top .hero-heading-line.accent { color: var(--torange); margin-top: 6px; }
.top .hero-copy { font-size: 16.5px; line-height: 1.7; color: var(--tsec); margin-top: 24px; max-width: 480px; }
.top .hero-ctas { display: flex; align-items: center; gap: 28px; margin-top: 32px; flex-wrap: wrap; }
.top .hero-cta-primary { border-radius: 10px; box-shadow: 0 16px 34px rgba(242,112,29,0.24); }
.top .hero-cta-primary svg { transition: transform .22s ease; }
.top .hero-cta-primary:hover { background: #d8620f; }
.top .hero-cta-primary:hover svg { transform: translate(2px, -2px); }
.top .hero-text-link { display: inline-flex; align-items: center; gap: 7px; font-weight: 600; font-size: 14.5px; color: var(--tink); padding-bottom: 2px; border-bottom: 1px solid var(--tborder); transition: color .2s ease, border-color .2s ease; }
.top .hero-text-link svg { transition: transform .22s ease; }
.top .hero-text-link:hover { color: var(--torange); border-color: var(--torange); }
.top .hero-text-link:hover svg { transform: translateX(3px); }

.top .hero-features { display: flex; align-items: flex-start; gap: 22px; margin-top: 48px; flex-wrap: wrap; }
.top .hero-feature { display: flex; align-items: flex-start; gap: 11px; max-width: 168px; }
.top .hero-feature-icon { width: 36px; height: 36px; flex: 0 0 36px; border-radius: 10px; background: #FCEBDD; display: flex; align-items: center; justify-content: center; }
.top .hero-feature-title { font-size: 13.5px; font-weight: 700; color: var(--tink); }
.top .hero-feature-desc { font-size: 12px; color: var(--tsec); line-height: 1.45; margin-top: 4px; }
.top .hero-feature-divider { width: 1px; align-self: stretch; background: var(--tborder); }

/* Media composition */
.top .hero-right { position: relative; }
.top .hero-media { position: relative; aspect-ratio: 3 / 2; max-height: 540px; }
.top .hero-media-glow { position: absolute; width: 64%; height: 64%; right: -7%; top: -9%; border-radius: 50%; background: radial-gradient(circle, rgba(242,112,29,0.16), rgba(242,112,29,0) 70%); filter: blur(8px); z-index: 0; }
.top .hero-media-main { position: absolute; inset: 0; border-radius: 22px; overflow: hidden; box-shadow: 0 44px 90px rgba(28,20,10,0.18), 0 12px 30px rgba(28,20,10,0.08); z-index: 1; }
.top .hero-media-main::after { content: ""; position: absolute; inset: 0; border-radius: 22px; border: 1px solid rgba(255,255,255,0.16); pointer-events: none; }
.top .hero-media-main img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .7s cubic-bezier(.2,.7,.2,1); }
.top .hero-media:hover .hero-media-main img { transform: scale(1.035); }

/* Digital amplification note card */
.top .hero-note { position: absolute; right: 22px; top: 22px; width: 236px; background: #fff; border: 1px solid rgba(20,20,20,0.05); border-radius: 16px; padding: 20px; box-shadow: 0 24px 50px rgba(20,15,5,0.16); z-index: 4; animation: heroCardIn .9s cubic-bezier(.2,.7,.2,1) .25s both; }
.top .hero-note-label { display: inline-block; font-size: 10px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--torange); }
.top .hero-note h4 { font-family: 'Zilla Slab', serif; font-size: 19px; font-weight: 700; line-height: 1.2; color: var(--tink); margin-top: 6px; }
.top .hero-note p { font-size: 12.5px; color: var(--tsec); line-height: 1.5; margin-top: 8px; }
.top .hero-note-socials { display: flex; gap: 8px; margin-top: 14px; }
.top .hero-note-socials span { width: 28px; height: 28px; border: 1px solid var(--tborder); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--tink); transition: background .18s ease, color .18s ease, border-color .18s ease; }
.top .hero-note-socials span:hover { background: var(--torange); border-color: var(--torange); color: #fff; }

/* Story preview card */
.top .hero-story { position: absolute; left: -26px; bottom: 40px; width: 212px; height: 150px; border-radius: 16px; overflow: hidden; border: 5px solid #fff; box-shadow: 0 24px 50px rgba(28,20,10,0.22); z-index: 3; display: block; animation: heroCardIn .9s cubic-bezier(.2,.7,.2,1) .4s both; }
.top .hero-story img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .6s ease; }
.top .hero-story:hover img { transform: scale(1.06); }
.top .hero-story-shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(10,10,10,0) 30%, rgba(10,10,10,0.78) 100%); }
.top .hero-story-body { position: absolute; left: 0; right: 0; bottom: 0; display: flex; align-items: center; gap: 9px; padding: 12px 14px; color: #fff; }
.top .hero-story-play { width: 30px; height: 30px; flex: 0 0 30px; border-radius: 50%; background: var(--torange); color: #fff; display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 14px rgba(242,112,29,0.4); }
.top .hero-story-title { font-size: 12.5px; font-weight: 600; white-space: nowrap; }
.top .hero-story-arrow { margin-left: auto; color: var(--torange); transition: transform .2s ease, color .2s ease; }
.top .hero-story:hover .hero-story-arrow { transform: translate(2px, -2px); color: #FFD9BD; }

@keyframes heroCardIn { from { opacity: 0; transform: translateY(16px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }

/* Stats strip */
.top .hero-stats-band { position: relative; z-index: 1; display: grid; grid-template-columns: repeat(3, 1fr); background: #fff; border: 1px solid var(--tborder); border-radius: 16px; box-shadow: 0 24px 60px rgba(28,20,10,0.07); overflow: hidden; }
.top .hero-stat { display: flex; align-items: center; gap: 15px; padding: 24px 30px; border-left: 1px solid var(--tborder); }
.top .hero-stat:first-child { border-left: none; }
.top .hero-stat-icon { width: 46px; height: 46px; flex: 0 0 46px; border-radius: 12px; background: #FCEBDD; color: var(--torange); display: flex; align-items: center; justify-content: center; }
.top .hero-stat-text { display: flex; flex-direction: column; }
.top .hero-stat-value { font-family: 'Zilla Slab', serif; font-size: 30px; font-weight: 700; color: var(--tink); line-height: 1; }
.top .hero-stat-label { font-size: 11px; font-weight: 600; letter-spacing: 0.09em; text-transform: uppercase; color: var(--tsec); margin-top: 7px; }

@media (max-width: 1100px) {
  .top .hero { padding: 24px 20px 40px; gap: 36px; }
  .top .hero-grid { grid-template-columns: 1fr; gap: 42px; }
  .top .hero-heading { max-width: 680px; }
  .top .hero-media { aspect-ratio: 16 / 9; max-height: none; }
  .top .hero-story { left: 14px; bottom: 16px; }
  .top .hero-features { margin-top: 34px; }
}
@media (max-width: 700px) {
  .top .hero { padding: 20px 16px 32px; gap: 28px; }
  .top .hero-heading-line { font-size: clamp(32px, 9vw, 46px); }
  .top .hero-copy { font-size: 15.5px; margin-top: 20px; }
  .top .hero-ctas { margin-top: 26px; gap: 18px; }
  .top .hero-feature-divider { display: none; }
  .top .hero-features { gap: 16px 20px; margin-top: 30px; }
  .top .hero-feature { max-width: 100%; flex: 1 1 100%; }
  .top .hero-media { aspect-ratio: auto; max-height: none; height: 420px; }
  .top .hero-media-glow { display: none; }
  .top .hero-note { width: 190px; right: 14px; top: 14px; padding: 15px; border-radius: 14px; }
  .top .hero-note h4 { font-size: 16px; }
  .top .hero-note p { font-size: 11.5px; margin-top: 6px; }
  .top .hero-note-socials { gap: 6px; margin-top: 10px; }
  .top .hero-note-socials span { width: 24px; height: 24px; }
  .top .hero-story { left: 14px; bottom: 14px; width: 186px; height: 118px; }
  .top .hero-stats-band { grid-template-columns: 1fr; }
  .top .hero-stat { padding: 16px 18px; border-left: none; }
  .top .hero-stat + .hero-stat { border-top: 1px solid var(--tborder); }
  .top .hero-stat-value { font-size: 26px; }
}
@media (prefers-reduced-motion: reduce) {
  .top .hero-note, .top .hero-story { animation: none !important; }
  .top .hero-media-main img, .top .hero-story img { transition: none !important; }
  .top .hero-media:hover .hero-media-main img, .top .hero-story:hover img { transform: none !important; }
}

/* ---------- Campaign card carousel (one line, sliding, infinite) ---------- */
.btlbro-root section.campaign-marquee { padding-top: 8px; padding-bottom: 8px; }
.carousel-viewport { overflow: hidden; width: 100%; padding: 18px 0 22px; }
.carousel-track { display: flex; flex-wrap: nowrap; align-items: center; will-change: transform; transition: transform 600ms cubic-bezier(.33,.1,.2,1); }
.carousel-card { position: relative; flex: 0 0 auto; width: 320px; height: 205px; margin-right: 18px; border-radius: 10px; overflow: hidden; background: #F0EDE9; border: 2px solid transparent; transform: scale(1); transform-origin: center; transition: transform 600ms cubic-bezier(.33,.1,.2,1), box-shadow 600ms ease, border-color 600ms ease; z-index: 1; }
.carousel-card img { width: 100%; height: 100%; object-fit: cover; display: block; transition: filter 600ms ease; }
.campaign-card-fallback { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-family: 'Zilla Slab', serif; font-size: 44px; font-weight: 700; color: #C9C4BE; background: linear-gradient(135deg, #F5F2EE, #EAE5DF); }
.campaign-card-shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,0) 42%, rgba(0,0,0,.72) 100%); transition: background 600ms ease; pointer-events: none; }
.campaign-card-text { position: absolute; left: 16px; right: 16px; bottom: 13px; color: #fff; }
/* Explicit white: the global .btlbro-root h4 { color: var(--ink) } rule would
   otherwise win and render dark titles on the dark image shade */
.campaign-card-text h4 { margin: 0; font-family: 'Zilla Slab', serif; font-size: 18px; font-weight: 700; line-height: 1.2; color: #fff; }
.campaign-card-text p { margin: 4px 0 0; font-size: 12.5px; line-height: 1.45; color: rgba(255,255,255,.78); white-space: pre-line; max-height: 0; opacity: 0; overflow: hidden; transition: max-height 600ms ease, opacity 600ms ease; }
.carousel-card.is-active { transform: scale(1.10); border-color: #FF7A00; box-shadow: 0 0 0 4px rgba(255,122,0,.16), 0 14px 44px rgba(255,122,0,.30); z-index: 5; }
.carousel-card.is-active img { filter: brightness(1.08); }
.carousel-card.is-active .campaign-card-shade { background: linear-gradient(180deg, rgba(0,0,0,.05) 30%, rgba(0,0,0,.85) 100%); }
.carousel-card.is-active .campaign-card-text p { max-height: 60px; opacity: 1; }
.carousel-card:hover:not(.is-active) { transform: scale(1.02); z-index: 2; }
@media (max-width: 1440px) { .carousel-card { width: 280px; height: 185px; } }
@media (max-width: 1200px) { .carousel-card { width: 250px; height: 170px; } }
@media (max-width: 640px) { .carousel-card { width: 240px; height: 160px; } .campaign-card-text h4 { font-size: 15px; } .campaign-card-text p { display: none; } }
@media (prefers-reduced-motion: reduce) { .carousel-track, .carousel-card { transition: none; } .carousel-card.is-active { transform: none; } }

.top .trust { background: var(--bg); padding: 38px 0 32px; text-align: center; overflow: hidden; }
@media (max-width: 640px) { .top .trust { padding: 28px 0 24px; } }
.top .trust-label { display: block; font-size: 11px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: var(--tsec); margin-bottom: 22px; }
.top .trust-marquee { width: 100%; overflow: hidden; }
.top .trust-marquee-track { display: flex; width: max-content; animation: trustScroll 30s linear infinite; }
.top .trust-marquee-track:hover { animation-play-state: paused; }
@keyframes trustScroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
.top .trust-marquee-item { flex-shrink: 0; padding: 0 40px; font-family: 'Zilla Slab', serif; font-size: 18px; font-weight: 600; color: #4A4A4A; opacity: .7; letter-spacing: -0.01em; white-space: nowrap; transition: opacity .2s ease; }
.top .trust-marquee-item:hover { opacity: 1; }

.growth-line { text-align: left; }
.growth-line-lede { font-family: var(--font-display); font-size: 22px; font-weight: 700; max-width: 640px; line-height: 1.4; }
.chain { display: flex; align-items: center; flex-wrap: wrap; gap: 0; margin-top: 40px; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
.chain-node { display: flex; align-items: center; gap: 10px; padding: 22px 18px; cursor: default; transition: background .2s ease; flex: 1; min-width: 150px; }
.chain-node-active { background: var(--warm-bg); }
.chain-index { font-family: var(--font-mono); font-size: 11px; color: var(--muted); }
.chain-stage { font-family: var(--font-display); font-weight: 800; font-size: 16px; }
.chain-node-active .chain-stage { color: var(--orange); }
.chain-arrow { color: var(--muted); margin-left: auto; }
@media (max-width: 900px) { .chain { flex-direction: column; } .chain-node { width: 100%; border-bottom: 1px solid var(--border); } .chain-arrow { display: none; } }
.chain-note { font-family: var(--font-mono); font-size: 12.5px; color: var(--secondary); margin-top: 16px; min-height: 18px; }
.trust-row { margin-top: 64px; padding-top: 36px; border-top: 1px solid var(--border); display: flex; flex-direction: column; gap: 18px; }
.trust-names { display: flex; flex-wrap: wrap; gap: 28px; }
.trust-names span { font-family: var(--font-mono); font-size: 13px; color: var(--muted); letter-spacing: 0.02em; }

.pillar-list { display: flex; flex-direction: column; gap: 84px; margin-top: 48px; }
.pillar-block { display: grid; grid-template-columns: 1fr 1fr; gap: 56px; align-items: center; }
.pillar-block.reversed { direction: rtl; }
.pillar-block.reversed > * { direction: ltr; }
@media (max-width: 900px) { .pillar-block, .pillar-block.reversed { grid-template-columns: 1fr; direction: ltr; gap: 26px; } }
.pillar-media { position: relative; }
.pillar-media img { width: 100%; height: 320px; object-fit: cover; display: block; }
.pillar-outline-num { position: absolute; top: -34px; left: -8px; font-family: var(--font-display); font-size: 96px; font-weight: 800; line-height: 1; color: transparent; -webkit-text-stroke: 1.5px var(--border); }
@media (max-width: 900px) { .pillar-outline-num { display: none; } }
.pillar-headline { font-size: 29px; line-height: 1.22; margin-top: 14px; }
.pillar-body { font-family: var(--font-body); font-size: 15px; color: var(--secondary); line-height: 1.65; margin-top: 14px; max-width: 460px; }
.pillar-services { font-family: var(--font-mono); font-size: 12.5px; color: var(--muted); margin-top: 18px; line-height: 1.7; max-width: 440px; }
.pillar-content .text-link { margin-top: 22px; }

.directory { margin-top: 40px; border-top: 1px solid var(--border); }
.directory-row { display: flex; align-items: baseline; gap: 16px; padding: 20px 0; border-bottom: 1px solid var(--border); transition: padding-left .2s ease; }
.directory-row:hover { padding-left: 10px; }
.directory-cat { font-family: var(--font-display); font-weight: 800; font-size: 16px; min-width: 96px; }
.directory-row:hover .directory-cat { color: var(--orange); }
.directory-leader { flex: 1; border-bottom: 1px dotted var(--border); transform: translateY(-4px); }
.directory-items { font-family: var(--font-body); font-size: 13.5px; color: var(--secondary); text-align: right; max-width: 60%; }
@media (max-width: 700px) { .directory-row { flex-wrap: wrap; } .directory-leader { display: none; } .directory-items { text-align: left; max-width: 100%; } }

.outcome-layout { display: grid; grid-template-columns: 0.9fr 1.1fr; gap: 40px; margin-top: 44px; align-items: start; }
@media (max-width: 900px) { .outcome-layout { grid-template-columns: 1fr; } }
.outcome-list { border-top: 1px solid var(--border); }
.outcome-item { width: 100%; display: flex; align-items: center; gap: 14px; padding: 18px 4px; border-bottom: 1px solid var(--border); font-family: var(--font-display); font-weight: 700; font-size: 15.5px; color: var(--secondary); text-align: left; }
.outcome-item:hover { color: var(--ink); }
.outcome-item-active { color: var(--orange); }
.outcome-num { font-family: var(--font-mono); font-weight: 500; font-size: 12px; color: var(--muted); }
.outcome-arrow { margin-left: auto; opacity: 0; transition: opacity .2s ease, transform .2s ease; }
.outcome-item-active .outcome-arrow, .outcome-item:hover .outcome-arrow { opacity: 1; transform: translateX(2px); }
.outcome-detail { border-left: 2px solid var(--orange); padding-left: 28px; }
@media (max-width: 900px) { .outcome-detail { border-left: none; border-top: 2px solid var(--orange); padding-left: 0; padding-top: 24px; } }
.outcome-detail h3 { font-size: 26px; margin-top: 10px; }
.outcome-detail p { font-family: var(--font-body); font-size: 15px; color: var(--secondary); margin-top: 14px; line-height: 1.65; }
.outcome-detail .btn { margin-top: 26px; }

.spectrum-bar { display: flex; height: 6px; margin-top: 40px; border-radius: 2px; overflow: hidden; }
.spectrum-bar span:nth-child(1) { background: var(--ink); }
.spectrum-bar span:nth-child(2) { background: var(--orange); }
.spectrum-bar span:nth-child(3) { background: var(--grey); }
.channel-grid { display: grid; grid-template-columns: repeat(3, 1fr); margin-top: 0; }
@media (max-width: 800px) { .channel-grid { grid-template-columns: 1fr; } }
.channel-col { padding: 26px 24px 26px 0; border-right: 1px solid var(--border); }
.channel-col:last-child { border-right: none; }
@media (max-width: 800px) { .channel-col { border-right: none; border-bottom: 1px solid var(--border); padding: 22px 0; } }
.channel-key { font-family: var(--font-display); font-size: 30px; font-weight: 800; }
.channel-title { font-family: var(--font-body); font-size: 15.5px; font-weight: 600; margin-top: 10px; }
.channel-items { font-family: var(--font-mono); font-size: 12px; color: var(--muted); margin-top: 12px; line-height: 1.7; }
.channel-statement { margin-top: 40px; font-family: var(--font-display); font-size: 19px; font-weight: 700; padding: 24px 0; border-top: 1px solid var(--border); }

.work-layout { display: grid; grid-template-columns: 0.65fr 0.35fr; gap: 40px; margin-top: 44px; align-items: start; }
@media (max-width: 900px) { .work-layout { grid-template-columns: 1fr; } }
.work-list { border-top: 1px solid var(--border); }
.work-row { display: flex; gap: 16px; padding: 22px 0; border-bottom: 1px solid var(--border); cursor: pointer; transition: padding-left .2s ease; }
.work-row:hover { padding-left: 8px; }
.work-index { font-family: var(--font-mono); font-size: 12px; color: var(--muted); padding-top: 2px; }
.work-row-text { flex: 1; }
.work-row-text h4 { font-size: 18px; margin-top: 6px; }
.work-row-detail { display: none; margin-top: 10px; }
.work-row-active .work-row-detail { display: block; }
.work-row-detail p { font-size: 13.5px; color: var(--secondary); line-height: 1.6; margin-top: 6px; }
.work-row-detail p span { font-family: var(--font-mono); font-size: 10.5px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); margin-right: 8px; }
.work-row-icon { color: var(--muted); flex-shrink: 0; transition: color .2s ease; }
.work-row-active .work-row-icon { color: var(--orange); }
.work-preview { position: sticky; top: 100px; }
.work-preview img { width: 100%; border-radius: 6px; display: block; }

.why-statement { font-family: var(--font-display); font-size: 20px; font-weight: 700; line-height: 1.55; margin-top: 24px; color: var(--secondary); }
.why-statement strong { color: var(--ink); }

.process-track { display: flex; gap: 0; margin-top: 44px; position: relative; border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
.process-step { flex: 1; padding: 28px 20px; min-width: 140px; }
.process-num { font-family: var(--font-mono); font-size: 12px; color: var(--muted); }
.process-step h5 { font-family: var(--font-display); font-size: 17px; font-weight: 800; margin-top: 8px; }
.process-step p { font-family: var(--font-mono); font-size: 11.5px; color: var(--muted); margin-top: 8px; line-height: 1.7; }
.process-line { display: none; }
/* Five 140px steps cannot share a 320px screen. On a phone the track stacks
   into a vertical list, each step dividing with its own rule instead of the
   track's top/bottom pair. */
@media (max-width: 760px) {
  .process-track { flex-direction: column; border-top: none; }
  .process-step { min-width: 0; padding: 20px 2px; border-bottom: 1px solid var(--border); }
  .process-step:last-child { border-bottom: none; }
}

.planner-panel { background: var(--warm-bg); border: 1px solid var(--border); border-radius: 6px; padding: 32px; margin-top: 36px; display: flex; flex-direction: column; gap: 28px; }
.planner-fields { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-end; }
.planner-field { display: flex; flex-direction: column; gap: 6px; min-width: 160px; flex: 1; }
.planner-field label { font-family: var(--font-mono); font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: var(--secondary); display: flex; align-items: center; gap: 4px; }
.planner-field select { padding: 10px 12px; border: 1px solid var(--border); border-radius: 4px; font-family: var(--font-body); font-size: 13.5px; background: #fff; }
.planner-cta { margin-top: 0; }
.planner-popular { display: flex; flex-direction: column; gap: 10px; }
.planner-popular > div { display: flex; flex-wrap: wrap; gap: 8px; }
.chip { padding: 6px 14px; border: 1px solid var(--border); border-radius: 999px; font-size: 12px; font-weight: 600; color: var(--secondary); transition: all .15s ease; }
.chip:hover, .chip-active { background: var(--orange); border-color: var(--orange); color: #fff; }

.industry-inline { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin-top: 24px; font-family: var(--font-display); font-size: 22px; font-weight: 800; }
.industry-sep { color: var(--border); font-weight: 400; }

.growth-dark { background: var(--dark-bg); color: #fff; padding: 100px var(--pad-desktop); max-width: var(--max-w); margin: 0 auto; }
@media (max-width: 1024px) { .growth-dark { padding: 76px var(--pad-tablet); } }
@media (max-width: 640px) { .growth-dark { padding: 58px var(--pad-mobile); } }
.growth-inner { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: center; }
@media (max-width: 900px) { .growth-inner { grid-template-columns: 1fr; } }
.growth-text h2 { color: #fff; font-size: 32px; margin-top: 8px; }
.growth-statement { color: rgba(255,255,255,.7); font-size: 15.5px; line-height: 1.6; margin-top: 14px; }
.growth-list { margin-top: 24px; display: flex; flex-direction: column; gap: 14px; }
.growth-list li { display: flex; align-items: center; gap: 12px; font-size: 15px; color: rgba(255,255,255,.85); }
.growth-list li span { font-family: var(--font-mono); font-size: 11px; color: var(--orange); }
.growth-media img { width: 100%; border-radius: 6px; display: block; }

.research { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: center; }
@media (max-width: 900px) { .research { grid-template-columns: 1fr; } }
.research-media img { width: 100%; border-radius: 6px; display: block; }
.research-text .section-title { font-size: 30px; }
.research-text .section-sub { margin-top: 14px; }
.inline-list { font-family: var(--font-mono); font-size: 12.5px; color: var(--muted); margin-top: 16px; line-height: 1.8; }
.inline-list-light { color: rgba(255,255,255,.6); }

.csr { position: relative; min-height: 520px; display: flex; align-items: flex-end; overflow: hidden; }
.csr-media { position: absolute; inset: 0; }
.csr-media img { width: 100%; height: 100%; object-fit: cover; }
.csr-overlay { position: relative; z-index: 2; padding: 40px; background: linear-gradient(180deg, transparent 0%, rgba(0,0,0,.8) 100%); width: 100%; color: #fff; }
.csr-overlay h2 { color: #fff; font-size: 28px; margin-top: 8px; }
.csr-overlay p { font-size: 15px; line-height: 1.6; margin-top: 12px; color: rgba(255,255,255,.8); }

.testimonials { text-align: center; }
.testimonial-block { max-width: 680px; margin: 32px auto 0; text-align: left; border-left: 3px solid var(--orange); padding-left: 28px; }
.testimonial-quote { font-family: var(--font-display); font-size: 20px; font-weight: 700; line-height: 1.5; color: var(--secondary); margin-top: 16px; }
.testimonial-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 20px; }
.testimonial-name { font-weight: 700; font-size: 14px; }
.testimonial-role { font-size: 12.5px; color: var(--muted); margin-top: 2px; }
.testimonial-nav { display: flex; gap: 8px; }
.testimonial-nav button { width: 32px; height: 32px; border: 1px solid var(--border); border-radius: 50%; display: flex; align-items: center; justify-content: center; transition: all .15s ease; }
.testimonial-nav button:hover { border-color: var(--orange); color: var(--orange); }

.insight-list { margin-top: 32px; border-top: 1px solid var(--border); }
.insight-row { display: flex; align-items: center; gap: 14px; padding: 20px 0; border-bottom: 1px solid var(--border); cursor: pointer; transition: padding-left .2s ease; }
.insight-row:hover { padding-left: 8px; }
.insight-row h4 { font-size: 17px; flex: 1; }
.insight-arrow { color: var(--muted); flex-shrink: 0; transition: all .2s ease; }
.insight-row:hover .insight-arrow { color: var(--orange); transform: translateX(3px); }

.final-cta { background: var(--orange); color: #fff; }
.final-cta-inner { display: flex; justify-content: space-between; align-items: center; gap: 48px; }
@media (max-width: 900px) { .final-cta-inner { flex-direction: column; text-align: center; } }
.final-cta-left { max-width: 520px; }
.final-cta-left h2 { color: #fff; font-size: 34px; margin-top: 8px; }
.final-cta-left p { font-size: 15.5px; color: rgba(255,255,255,.85); margin-top: 14px; line-height: 1.6; }
.final-cta-row { display: flex; gap: 20px; margin-top: 28px; flex-wrap: wrap; }
.final-cta-link { display: inline-flex; align-items: center; gap: 6px; font-weight: 600; font-size: 14px; color: #fff; border-bottom: 1px solid rgba(255,255,255,.5); padding-bottom: 2px; }
.final-cta-chain { display: flex; flex-direction: column; gap: 6px; }
.final-stage { display: inline-block; padding: 10px 20px; border: 1px solid rgba(255,255,255,.3); border-radius: 4px; font-family: var(--font-display); font-weight: 800; font-size: 15px; color: #fff; text-align: center; }
.final-stage-last { background: #fff; color: var(--orange); border-color: #fff; }

/* ---------------- Campaign popup — glassmorphism (uploaded image bg, left info, right graph) ---------------- */
.carousel-card.is-clickable { cursor: pointer; }
.campaign-card-open-hint { position: absolute; top: 8px; right: 8px; z-index: 3; background: rgba(17,17,17,.55); color: #fff; backdrop-filter: blur(4px); font-size: 10px; font-weight: 600; letter-spacing: .04em; padding: 4px 9px; border-radius: 999px; opacity: 0; transform: translateY(-4px); transition: opacity .25s ease, transform .25s ease; pointer-events: none; }
.carousel-card.is-clickable:hover .campaign-card-open-hint, .carousel-card.is-clickable:focus-visible .campaign-card-open-hint { opacity: 1; transform: translateY(0); }
.carousel-card.is-clickable:focus-visible { outline: 3px solid #FF7A00; outline-offset: 2px; }

.cmod-backdrop { position: fixed; inset: 0; z-index: 9999; background: rgba(9,12,20,.6); backdrop-filter: blur(7px); -webkit-backdrop-filter: blur(7px); display: flex; align-items: center; justify-content: center; padding: 24px; animation: cmodFade .22s ease; }
@keyframes cmodFade { from { opacity: 0; } to { opacity: 1; } }
/* Dialog: the UPLOADED campaign image is the background (single image source) */
.cmod-dialog { position: relative; width: min(1120px, 96vw); height: min(680px, 92vh); border-radius: 24px; overflow: hidden; background-size: cover; background-position: center; background-color: #101623; border: 1px solid rgba(255,255,255,.18); box-shadow: 0 34px 90px rgba(2,6,18,.5); animation: cmodRise .28s cubic-bezier(.2,.8,.3,1); display: flex; flex-direction: column; }
.cmod-dialog.cmod-nobg { background: linear-gradient(135deg, #1B2637 0%, #0D1420 100%); }
@keyframes cmodRise { from { opacity: 0; transform: translateY(18px) scale(.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
@media (prefers-reduced-motion: reduce) { .cmod-backdrop, .cmod-dialog, .cmod-ins, .cmod-ins-backdrop { animation: none !important; } }
/* Translucent overlay: dark under the info column, light wash under the graph panel */
.cmod-bg-overlay { position: absolute; inset: 0; z-index: 1; pointer-events: none; background: linear-gradient(90deg, rgba(10,14,24,.8) 0%, rgba(10,14,24,.62) 34%, rgba(240,243,248,.42) 62%, rgba(240,243,248,.52) 100%); }
.cmod-backdrop .cmod-close { position: absolute; top: 16px; right: 16px; z-index: 30; width: 40px; height: 40px; border-radius: 50%; border: 1px solid rgba(255,255,255,.4); background: rgba(15,20,32,.5); color: #fff; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; cursor: pointer; transition: background .18s ease, transform .25s ease; }
.cmod-close:hover { background: rgba(15,20,32,.82); transform: rotate(90deg); }
.cmod-close:focus-visible { outline: 3px solid #FF7A00; outline-offset: 2px; }

/* Layout: LEFT info column over the image | RIGHT translucent graph panel */
.cmod-main { position: relative; z-index: 2; flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(300px, 4fr) 6fr; }
.cmod-left { min-width: 0; padding: 24px 20px 20px 26px; display: flex; flex-direction: column; gap: 9px; overflow-y: auto; }
.cmod-title-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.cmod-backdrop .cmod-title { margin: 0; font-size: 25px; font-weight: 800; letter-spacing: -0.02em; color: #fff; line-height: 1.12; text-shadow: 0 2px 14px rgba(0,0,0,.5); }
/* Every heading/paragraph inside the popup is white — beats the global ink rules */
.cmod-backdrop h1, .cmod-backdrop h2, .cmod-backdrop h3, .cmod-backdrop h4, .cmod-backdrop h5, .cmod-backdrop h6 { color: #fff; }
.cmod-backdrop p { color: rgba(255,255,255,.92); }
.cmod-backdrop .cmod-desc { margin: 0; font-size: 12.5px; color: rgba(255,255,255,.92); line-height: 1.5; text-shadow: 0 1px 8px rgba(0,0,0,.45); white-space: pre-line; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.cmod-badge { padding: 5px 14px; border-radius: 999px; font-size: 11.5px; font-weight: 800; letter-spacing: .06em; color: #fff; box-shadow: 0 4px 14px rgba(2,6,18,.25); }
.cmod-badge-btl { background: linear-gradient(135deg, #F97316, #EA6A0A); }
.cmod-badge-ttl { background: linear-gradient(135deg, #3B82F6, #2563EB); }
.cmod-badge-atl { background: linear-gradient(135deg, #10B981, #0B915F); }
.cmod-badge-gamified { background: linear-gradient(135deg, #8B5CF6, #7C3AED); }
.cmod-sec-label { display: flex; align-items: center; gap: 7px; margin-top: 5px; font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: .07em; color: #fff; text-shadow: 0 1px 8px rgba(0,0,0,.5); }
.cmod-sec-label svg { color: #FFB067; flex-shrink: 0; }

/* Glass metric cards — 4 compact cards in a row */
.cmod-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.cmod-metric { background: rgba(255,255,255,.13); border: 1px solid rgba(255,255,255,.24); border-radius: 13px; padding: 9px 10px; backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); box-shadow: 0 6px 18px rgba(2,6,18,.18); min-width: 0; }
.cmod-metric-label { font-size: 8.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: rgba(255,255,255,.78); line-height: 1.4; }
.cmod-metric-value { font-size: 14px; font-weight: 800; letter-spacing: -0.01em; color: #fff; line-height: 1.3; margin-top: 3px; white-space: nowrap; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
.cmod-metric-blue { background: rgba(37,99,235,.32); border-color: rgba(130,170,250,.5); }
.cmod-metric-blue .cmod-metric-value { color: #C4D7FF; }
.cmod-metric-orange { background: rgba(249,115,22,.34); border-color: rgba(250,175,110,.55); }
.cmod-metric-orange .cmod-metric-value { color: #FFDDBF; }

/* HR utilisation */
.cmod-hr-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.cmod-pill { background: rgba(255,255,255,.13); border: 1px solid rgba(255,255,255,.24); border-radius: 999px; padding: 7px 16px; backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); min-width: 0; text-align: center; }
.cmod-pill-label { font-size: 8px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: rgba(255,255,255,.78); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.cmod-pill-value { font-size: 14.5px; font-weight: 800; color: #fff; margin-top: 1px; }
.cmod-pill-accent { background: rgba(249,115,22,.88); border-color: rgba(255,195,135,.65); }
.cmod-pill-accent .cmod-pill-label { color: rgba(255,255,255,.92); }
.cmod-pill-accent .cmod-pill-value { color: #fff; }

/* RIGHT — large translucent graph panel */
.cmod-right { min-width: 0; margin: 18px 18px 18px 4px; border-radius: 18px; background: rgba(255,255,255,.66); border: 1px solid rgba(255,255,255,.75); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); box-shadow: 0 12px 36px rgba(2,6,18,.18); padding: 13px 16px 15px; display: flex; flex-direction: column; min-height: 0; }
/* Start Date | End Date chips — straight from the campaign's own dates */
.cmod-range { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; margin-bottom: 6px; padding-right: 42px; }
.cmod-range-chip { display: inline-flex; flex-direction: column; gap: 1px; background: #fff; border: 1px solid #E5E9F2; border-radius: 10px; padding: 4px 12px; box-shadow: 0 2px 8px rgba(15,23,42,.07); }
.cmod-range-chip-label { font-size: 8.5px; font-weight: 800; text-transform: uppercase; letter-spacing: .08em; color: #475569; }
.cmod-range-chip-value { font-size: 12.5px; font-weight: 800; color: #172033; white-space: nowrap; }
.cmod-range-arrow { color: #F97316; font-weight: 800; font-size: 16px; }
.cmod-range-spacer { flex: 1; }
.cmod-legend { display: flex; gap: 12px; font-size: 11px; font-weight: 700; color: #475569; }
.cmod-legend-item { display: inline-flex; align-items: center; gap: 5px; }
.cmod-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; display: inline-block; }

/* Chart */
.cmod-chart { position: relative; flex: 1; min-height: 0; }
.cmod-chart svg { display: block; }
.cmod-chart-empty { border: 1.5px dashed #D7DEE9; border-radius: 12px; height: 100%; min-height: 150px; display: flex; align-items: center; justify-content: center; text-align: center; color: #475569; font-size: 12.5px; padding: 16px; box-sizing: border-box; }
.cmod-tooltip { position: absolute; top: 6px; left: 50%; transform: translateX(-50%); background: rgba(15,23,42,.94); color: #fff; border-radius: 9px; padding: 7px 12px; font-size: 11.5px; line-height: 1.55; box-shadow: 0 8px 22px rgba(15,23,42,.25); z-index: 4; white-space: nowrap; pointer-events: none; }
.cmod-tooltip-date { font-weight: 700; margin-bottom: 2px; }
.cmod-tooltip-row { display: flex; align-items: center; gap: 6px; }

/* Orange "Campaign Insights" pill — bottom-right under the graph */
.cmod-backdrop .cmod-btn-insights { align-self: flex-end; display: inline-flex; align-items: center; gap: 8px; margin-top: 10px; background: linear-gradient(135deg, #F97316, #EA6A0A); color: #fff; border: none; border-radius: 999px; padding: 12px 26px; font-size: 14px; font-weight: 800; letter-spacing: .02em; cursor: pointer; box-shadow: 0 8px 22px rgba(249,115,22,.42); transition: transform .18s ease, box-shadow .18s ease, filter .18s ease; }
.cmod-btn-insights:hover { transform: translateY(-2px); box-shadow: 0 12px 28px rgba(249,115,22,.55); filter: brightness(1.06); }
.cmod-btn-insights:active { transform: translateY(0); }
.cmod-btn-insights:focus-visible { outline: 3px solid rgba(249,115,22,.45); outline-offset: 2px; }

/* ===== Insights popup — SECOND modal opened on top of the first ===== */
.cmod-ins-backdrop { position: absolute; inset: 0; z-index: 40; background: rgba(9,12,20,.52); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; padding: 22px; animation: cmodFade .2s ease; }
.cmod-ins { position: relative; width: min(560px, 100%); max-height: 100%; border-radius: 20px; overflow: hidden; background-size: cover; background-position: center; background-color: #101623; border: 1px solid rgba(255,255,255,.22); box-shadow: 0 30px 70px rgba(2,6,18,.55); animation: cmodRise .25s cubic-bezier(.2,.8,.3,1); display: flex; }
.cmod-ins.cmod-nobg { background: linear-gradient(135deg, #1B2637 0%, #0D1420 100%); }
.cmod-ins-overlay { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(10,14,24,.8), rgba(10,14,24,.88)); }
.cmod-ins-body { position: relative; z-index: 2; flex: 1; overflow-y: auto; padding: 22px 24px; display: flex; flex-direction: column; gap: 12px; }
.cmod-backdrop .cmod-ins-title { margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.02em; color: #fff; }
.cmod-ins-period { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; font-size: 12px; font-weight: 600; color: rgba(255,255,255,.85); }
.cmod-ins-period svg { color: #FFB067; }
.cmod-ins-chips { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; }
.cmod-ins-chip { background: rgba(255,255,255,.13); border: 1px solid rgba(255,255,255,.24); border-radius: 14px; padding: 11px 8px; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); text-align: center; }
.cmod-ins-chip-value { font-size: 19px; font-weight: 800; color: #fff; }
.cmod-ins-chip-label { font-size: 8.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: rgba(255,255,255,.72); margin-top: 2px; }
.cmod-ins-sec { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: .09em; color: #FFB067; margin-top: 2px; }
.cmod-ins-cmp { display: flex; flex-direction: column; gap: 10px; }
.cmod-ins-row { background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.2); border-radius: 13px; padding: 11px 14px; backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
.cmod-ins-row-head { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; font-size: 12.5px; font-weight: 700; color: rgba(255,255,255,.9); }
.cmod-ins-row-head b { font-size: 15px; color: #fff; }
.cmod-ins-bar { height: 7px; border-radius: 999px; background: rgba(255,255,255,.18); overflow: hidden; margin-top: 7px; }
.cmod-ins-bar-fill { height: 100%; border-radius: 999px; transition: width .5s ease; }
.cmod-ins-vals { display: flex; gap: 16px; flex-wrap: wrap; margin-top: 6px; font-size: 11.5px; color: rgba(255,255,255,.75); }
.cmod-ins-vals b { color: #fff; font-weight: 700; }
.cmod-ins-backdrop .cmod-ins-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; margin-top: 4px; background: linear-gradient(135deg, #F97316, #EA6A0A); color: #fff; border: none; border-radius: 999px; padding: 11px 22px; font-size: 13.5px; font-weight: 800; cursor: pointer; box-shadow: 0 8px 22px rgba(249,115,22,.4); transition: transform .18s ease, box-shadow .18s ease; }
.cmod-ins-btn:hover { transform: translateY(-2px); box-shadow: 0 12px 26px rgba(249,115,22,.52); }
.cmod-ins-btn:focus-visible { outline: 3px solid rgba(249,115,22,.45); outline-offset: 2px; }

/* Responsive
   Desktop (>= 1024px) keeps the side-by-side layout above untouched.
   <= 768px reflows to a single vertical column. */
@media (max-width: 768px) {
  /* No backdrop padding here — the dialog supplies its own 8px gutter via
     margin, otherwise 8px + (100vw - 16px) + 8px would overflow by 16px. */
  .cmod-backdrop { padding: 0; }
  .cmod-dialog {
    width: calc(100vw - 16px);
    max-width: 100%;
    height: auto;
    max-height: calc(100vh - 16px);
    margin: 8px;
    border-radius: 18px;
    overflow-x: hidden;
    box-sizing: border-box;
  }
  .cmod-dialog * { min-width: 0; }

  /* Horizontal two-column grid → vertical flow */
  .cmod-main {
    display: flex;
    flex-direction: column;
    width: 100%;
    max-width: 100%;
    overflow-y: auto;
    overflow-x: hidden;
    -webkit-overflow-scrolling: touch;
  }
  .cmod-left, .cmod-right {
    width: 100%;
    min-width: 0;
    max-width: 100%;
    box-sizing: border-box;
  }
  .cmod-left { overflow: visible; padding: 20px 16px 6px; }
  /* Keep the X clear of the campaign title */
  .cmod-title-row { padding-right: 46px; }

  .cmod-bg-overlay { background: linear-gradient(180deg, rgba(10,14,24,.82), rgba(10,14,24,.9)); }
  .cmod-title { font-size: 21px; }

  /* Close button pinned to the dialog's top-right, above the content */
  .cmod-backdrop .cmod-close { top: 12px; right: 12px; z-index: 50; }

  /* Analytics panel: static block in the flow, never overlaid */
  .cmod-right {
    position: relative;
    transform: none;
    left: auto;
    right: auto;
    margin: 6px 12px 14px;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    flex: none;
    padding: 12px 12px 14px;
  }
  /* flex:1 would collapse to 0 in an auto-height column — give it a real height */
  .cmod-chart { flex: none; height: 240px; width: 100%; }

  /* 2 x 2 performance cards, HR pills stacked full width */
  .cmod-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .cmod-hr-grid { grid-template-columns: 1fr; gap: 8px; }
  .cmod-pill { border-radius: 13px; }

  /* Date chips span the full width; no reserved gap for the close button */
  .cmod-range { padding-right: 0; }
  .cmod-range-spacer { flex-basis: 100%; height: 0; }

  /* Button returns to normal flow after the graph */
  .cmod-backdrop .cmod-btn-insights {
    position: static;
    width: 100%;
    align-self: stretch;
    justify-content: center;
    margin-top: 16px;
  }

  .cmod-tooltip { position: static; transform: none; margin-top: 8px; white-space: normal; }

  /* Insights popup rides along with the parent */
  .cmod-ins-backdrop { padding: 12px; }
  .cmod-ins-body { padding: 18px 16px; }
  .cmod-ins-chips { gap: 7px; }
  .cmod-ins-chip-value { font-size: 16px; }
}

/* Very small phones (320–390px): shrink graph + labels, still no overflow */
@media (max-width: 390px) {
  .cmod-chart { height: 210px; }
  .cmod-left { padding: 18px 12px 4px; }
  .cmod-right { margin: 6px 10px 12px; padding: 10px 10px 12px; }
  .cmod-metric-label { font-size: 8px; }
  .cmod-metric-value { font-size: 13px; }
  .cmod-pill-label { font-size: 7.5px; }
  .cmod-pill-value { font-size: 13.5px; }
  .cmod-range-chip-value { font-size: 11.5px; }
  .cmod-sec-label { font-size: 11px; }
  .cmod-backdrop .cmod-btn-insights { font-size: 13px; padding: 12px 16px; }
  .cmod-legend { font-size: 10px; gap: 9px; }
}
`,Fe=l.lazy(()=>$(()=>import("./AdminPanel-Dh9kTNLo.js"),__vite__mapDeps([5,1,6,7,8,9,2,3,4]))),lr=l.lazy(()=>$(()=>import("./CustomerForm-Zs5n9Ncy.js"),__vite__mapDeps([10,1,3]))),cr=l.lazy(()=>$(()=>import("./QuickCheckout-DYkpiJ6a.js"),__vite__mapDeps([11,1,3]))),dr=l.lazy(()=>$(()=>import("./ProductsPage-DyBhp5nv.js"),__vite__mapDeps([12,1,3]))),pr=l.lazy(()=>$(()=>import("./ShopCheckout-BRLQb7Sm.js"),__vite__mapDeps([13,1,3]))),_e=l.lazy(()=>$(()=>import("./Dashboard--8T7Ag8t.js"),__vite__mapDeps([14,1,3]))),mr=l.lazy(()=>$(()=>import("./LoginPage-CXzzbEgh.js"),__vite__mapDeps([15,1,3]))),Ae=l.lazy(()=>$(()=>import("./ReceeScreen-BZVHaPHQ.js"),__vite__mapDeps([16,1,9,3]))),hr=l.lazy(()=>$(()=>import("./PaymentDetailsPage-CSk4JCCc.js"),__vite__mapDeps([17,1,6,7,8,3]))),xr=l.lazy(()=>$(()=>import("./ClientProjectTracking-e79zTBYD.js"),__vite__mapDeps([18,1,2,3,4])));function ur(){const[t,a]=l.useState({path:window.location.pathname,search:window.location.search});return l.useEffect(()=>{const n=()=>a({path:window.location.pathname,search:window.location.search});return window.addEventListener("popstate",n),()=>window.removeEventListener("popstate",n)},[]),t}function gr(t){window.location.pathname+window.location.search!==t&&(window.history.pushState(null,"",t),window.dispatchEvent(new Event("popstate")))}function fr(){const{path:t,search:a}=ur(),n=new URLSearchParams(a).get("tab"),[r,i]=l.useState(n||"marketing"),{count:o,openCart:c}=ta();l.useEffect(()=>{n&&i(n)},[n]);const s=l.useCallback(m=>{gr(m)},[]);if(t.startsWith("/track/")){const m=t.slice(7).split("/")[0];let p="";try{p=decodeURIComponent(m)}catch{p=m}return e.jsx(xr,{token:p})}if(t==="/login")return e.jsx(mr,{onNavigate:s});if(t==="/recee")return e.jsx(Ae,{onNavigate:s});if(t==="/projects"){const m=U();return m&&m.is_team?e.jsx(Fe,{}):e.jsx(_e,{onNavigate:s})}if(t==="/payment-details")return e.jsx(hr,{});if(t==="/dashboard"||t==="/admin"){const m=U();return m&&m.is_team?m.role==="recee"?e.jsx(Ae,{onNavigate:s}):e.jsx(Fe,{}):e.jsx(_e,{onNavigate:s})}const d=t==="/customize"||t==="/checkout"||t==="/shop/checkout",x=t==="/products"?"products":"landing";return e.jsxs(e.Fragment,{children:[!d&&e.jsx(Xt,{activeTab:r,onTabChange:i,page:x,cartCount:o,onCartClick:c,onNavigate:s}),t==="/customize"&&e.jsx(lr,{}),t==="/checkout"&&e.jsx(cr,{}),t==="/products"&&e.jsx(dr,{}),t==="/shop/checkout"&&e.jsx(pr,{}),(!t||t==="/")&&e.jsx(or,{activeTab:r,setActiveTab:i})]})}ue.createRoot(document.getElementById("root")).render(e.jsx(be.StrictMode,{children:e.jsx(ea,{children:e.jsx(l.Suspense,{fallback:e.jsx("div",{style:{minHeight:"100vh",background:"#F7F6F3"},"aria-busy":"true"}),children:e.jsx(fr,{})})})}));export{wr as C,$ as _,q as a,jr as b,X as c,Q as d,U as e,va as f,We as g,Ut as h,Yt as i,e as j,Ht as k,Ge as l,Ve as m,Ye as n,Ue as o,ie as p,yr as q,He as r,ve as s,Gt as t,ta as u,Vt as v};
//# sourceMappingURL=index-DBOL2nc4.js.map
