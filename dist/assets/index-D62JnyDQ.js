const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/MarketingTool-DRa7wf_9.js","assets/vendor-icons-Ccj39ehM.js","assets/vendor-leaflet-CJ7qpuyu.js","assets/catchmentCatalog-CQEqclQx.js","assets/vendor-react-DIdXL3l8.js","assets/MarketingTool-DMQ0AO00.css","assets/leaflet-CIGW-MKW.css","assets/AdminPanel-Butgs9U6.js","assets/AccountingLedger-DQCbR1HL.js","assets/browser-BJzWpxwN.js","assets/theme-h_RsLJqN.js","assets/AccountingLedger-BR8xDCUH.css","assets/index-C040XL7Y.js","assets/CustomerForm-oGuiVyER.js","assets/QuickCheckout-CPJ7Bhp0.js","assets/ProductsPage-DV6RIaw-.js","assets/ShopCheckout-DpMMF4wV.js","assets/Dashboard-D2Iny3jT.js","assets/LoginPage-BwxJs9t6.js","assets/ReceeScreen-n_gf2amE.js","assets/PaymentDetailsPage-CHoCGbwf.js","assets/ClientProjectTracking-DrKlSJJJ.js","assets/ClientReport-BNmdFm55.js"])))=>i.map(i=>d[i]);
import{r as l,S as ne,C as at,P as rt,L as it,U as nt,X as te,M as ot,E as je,a as ke,T as st,F as lt,b as ct,d as dt,e as De,I as Be,f as Ie,Y as Me,B as pt,h as mt,i as ht,j as xt,H as ut,G as gt,k as ft,l as bt,D as vt,m as yt,n as wt,o as Pe,p as Oe,q as ye,s as $e,t as jt,A as be,u as I,R as we,v as kt,w as qe,x as Ue,y as Nt,W as zt,Q as St,z as Et,J as Ct,K as Ft,N as _t}from"./vendor-icons-Ccj39ehM.js";import{r as At}from"./vendor-react-DIdXL3l8.js";(function(){const a=document.createElement("link").relList;if(a&&a.supports&&a.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))r(i);new MutationObserver(i=>{for(const n of i)if(n.type==="childList")for(const c of n.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&r(c)}).observe(document,{childList:!0,subtree:!0});function o(i){const n={};return i.integrity&&(n.integrity=i.integrity),i.referrerPolicy&&(n.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?n.credentials="include":i.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function r(i){if(i.ep)return;i.ep=!0;const n=o(i);fetch(i.href,n)}})();const Tt="modulepreload",Lt=function(t){return"/"+t},Ne={},$=function(a,o,r){let i=Promise.resolve();if(o&&o.length>0){document.getElementsByTagName("link");const c=document.querySelector("meta[property=csp-nonce]"),d=(c==null?void 0:c.nonce)||(c==null?void 0:c.getAttribute("nonce"));i=Promise.allSettled(o.map(s=>{if(s=Lt(s),s in Ne)return;Ne[s]=!0;const h=s.endsWith(".css"),m=h?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${s}"]${m}`))return;const u=document.createElement("link");if(u.rel=h?"stylesheet":Tt,h||(u.as="script"),u.crossOrigin="",u.href=s,d&&u.setAttribute("nonce",d),document.head.appendChild(u),h)return new Promise((g,v)=>{u.addEventListener("load",g),u.addEventListener("error",()=>v(new Error(`Unable to preload CSS for ${s}`)))})}))}function n(c){const d=new Event("vite:preloadError",{cancelable:!0});if(d.payload=c,window.dispatchEvent(d),!d.defaultPrevented)throw c}return i.then(c=>{for(const d of c||[])d.status==="rejected"&&n(d.reason);return a().catch(n)})};var We={exports:{}},le={};/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Rt=l,Dt=Symbol.for("react.element"),Bt=Symbol.for("react.fragment"),It=Object.prototype.hasOwnProperty,Mt=Rt.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,Pt={key:!0,ref:!0,__self:!0,__source:!0};function He(t,a,o){var r,i={},n=null,c=null;o!==void 0&&(n=""+o),a.key!==void 0&&(n=""+a.key),a.ref!==void 0&&(c=a.ref);for(r in a)It.call(a,r)&&!Pt.hasOwnProperty(r)&&(i[r]=a[r]);if(t&&t.defaultProps)for(r in a=t.defaultProps,a)i[r]===void 0&&(i[r]=a[r]);return{$$typeof:Dt,type:t,key:n,ref:c,props:i,_owner:Mt.current}}le.Fragment=Bt;le.jsx=He;le.jsxs=He;We.exports=le;var e=We.exports,ve={},ze=At;ve.createRoot=ze.createRoot,ve.hydrateRoot=ze.hydrateRoot;function ce(){return localStorage.getItem("btl_shop_token")||""}function vr(){const t=ce();return{"Content-Type":"application/json",...t?{Authorization:`Bearer ${t}`}:{}}}function H(){try{return JSON.parse(localStorage.getItem("btl_shop_user")||"null")}catch{return null}}function Ye(t,a){localStorage.setItem("btl_shop_user",JSON.stringify(t)),localStorage.setItem("btl_shop_token",a)}function Ot(){localStorage.removeItem("btl_shop_user"),localStorage.removeItem("btl_shop_token")}async function M(t,a={}){const o={"Content-Type":"application/json",...a.headers||{}},r=ce();r&&(o.Authorization=`Bearer ${r}`);const i=await fetch(t,{...a,headers:o}),n=await i.json().catch(()=>({}));if(!i.ok)throw Object.assign(new Error(n.error||`Request failed (${i.status})`),{status:i.status});return n}const $t=(t,a,o)=>M("/api/auth/register",{method:"POST",body:JSON.stringify({name:t,email:a,password:o})}),qt=async(t,a,{customerOnly:o=!1}={})=>{var i,n;const r=await M("/api/auth/login",{method:"POST",body:JSON.stringify({email:t,password:a})});if(o&&((i=r.user)!=null&&i.is_team||((n=r.user)==null?void 0:n.is_active)===!1))throw new Error("Use an active customer account to continue with your campaign.");return Ye(r.user,r.token),r},Ut=()=>M("/api/auth/logout",{method:"POST"}).finally(Ot),Ge=t=>M("/api/auth/me",t),Se=()=>M("/api/shop/cart");async function Wt(t){if(!Array.isArray(t)||t.length===0)return{cart:[]};const a=await M("/api/shop/cart",{method:"POST",body:JSON.stringify({items:t})});return localStorage.removeItem("btl_cart"),a}const Ht=t=>M("/api/shop/cart/item",{method:"POST",body:JSON.stringify(t)}),Yt=t=>M(`/api/shop/cart/item/${encodeURIComponent(t)}`,{method:"DELETE"}),yr=()=>M("/api/shop/wishlist"),wr=()=>M("/api/shop/orders"),jr=t=>M("/api/shop/wishlist",{method:"POST",body:JSON.stringify(t)}),kr=t=>M("/api/shop/checkout",{method:"POST",body:JSON.stringify(t)}),Nr=t=>M("/api/shop/checkout/verify",{method:"POST",body:JSON.stringify(t)}),Ee=[{id:"marketing",label:"Marketing Tool"},{id:"website",label:"Website"},{id:"products",label:"Products"}],Gt="/btlbro-logo.png";function Vt({activeTab:t,onTabChange:a,page:o,cartCount:r=0,onCartClick:i,onNavigate:n,campaignAuthAction:c,campaignAuthStatus:d}){var q;const[s,h]=l.useState(!1),m=!o||o==="landing",g=o==="products"?"products":t||"marketing",v=l.useRef(null),[x,k]=l.useState({left:0,width:0,ready:!1}),N=l.useRef(null),[E,y]=l.useState(()=>H()),[C,f]=l.useState(!1),[j,R]=l.useState("signin"),[z,A]=l.useState({name:"",email:"",password:"",confirmPassword:""}),[P,T]=l.useState(""),[Y,Q]=l.useState(!1),[G,re]=l.useState(!1),[ee,D]=l.useState(!1),[de,V]=l.useState(!1),J=l.useRef(null);l.useEffect(()=>{Ge().then(b=>y(b.user)).catch(()=>{})},[]),l.useEffect(()=>{const b=F=>{var L;y(((L=F.detail)==null?void 0:L.user)??null)};return window.addEventListener("btl-auth-change",b),()=>window.removeEventListener("btl-auth-change",b)},[]),l.useEffect(()=>{const b=()=>{R("signin"),T(""),f(!0)};return window.addEventListener("btl-request-auth",b),()=>window.removeEventListener("btl-request-auth",b)},[]),l.useEffect(()=>{!c||d==="staff"||(R("signin"),T(""),f(!0))},[c,d]),l.useEffect(()=>{const b=F=>{J.current&&!J.current.contains(F.target)&&V(!1)};return document.addEventListener("mousedown",b),()=>document.removeEventListener("mousedown",b)},[]);const p=()=>{const b=v.current;if(!b)return;const F=b.querySelector(".navbar-tab-active");if(!F){k(L=>({...L,width:0}));return}k({left:F.offsetLeft,width:F.offsetWidth,ready:!0})};l.useLayoutEffect(()=>{p()},[g,s]),l.useEffect(()=>{var F;window.addEventListener("resize",p),(F=document.fonts)!=null&&F.ready&&document.fonts.ready.then(p);const b=setTimeout(p,300);return()=>{window.removeEventListener("resize",p),clearTimeout(b)}},[]),l.useEffect(()=>(N.current&&(window.__btlNavbarCartRef=N.current),()=>{window.__btlNavbarCartRef=null}));const w=b=>{b.id==="products"?n==null||n("/products"):m?a==null||a(b.id):n==null||n("/?tab="+b.id)},S=async b=>{var F;b.preventDefault(),T(""),Q(!0);try{if(j==="register"&&z.password!==z.confirmPassword){T("Passwords don't match"),Q(!1);return}let L;j==="signin"?L=await qt(z.email,z.password,{customerOnly:!!c}):(L=await $t(z.name,z.email,z.password),Ye(L.user,L.token)),y(L.user),f(!1),A({name:"",email:"",password:"",confirmPassword:""}),re(!1),D(!1),window.dispatchEvent(new CustomEvent("btl-auth-change",{detail:{user:L.user}})),(F=L.user)!=null&&F.is_team&&j==="signin"&&(n==null||n(L.user.role==="recee"?"/recee":"/dashboard"))}catch(L){T(L.message||"Something went wrong")}finally{Q(!1)}},B=async()=>{await Ut(),y(null),V(!1),window.dispatchEvent(new CustomEvent("btl-auth-change",{detail:{user:null}}))},X=E!=null&&E.name?E.name.split(" ").map(b=>b[0]).join("").toUpperCase().slice(0,2):"";return e.jsxs(e.Fragment,{children:[e.jsx("style",{children:Jt}),e.jsxs("header",{className:"navbar",id:"btl-navbar",children:[e.jsxs("div",{className:"btl-page-container navbar-inner",children:[e.jsx("a",{href:"/",className:"logo","aria-label":"BTLbro home",children:e.jsx("img",{src:Gt,alt:"BTLbro",className:"logo-img"})}),e.jsxs("div",{className:"navbar-tabs",ref:v,children:[e.jsx("span",{className:"navbar-pill",style:{transform:`translateX(${x.left}px)`,width:x.width,opacity:x.ready&&x.width>0?1:0},"aria-hidden":"true"}),Ee.map(b=>{const F=g===b.id;return e.jsx("button",{className:`navbar-tab ${F?"navbar-tab-active":""}`,onClick:()=>w(b),children:b.label},b.id)})]}),e.jsxs("div",{className:"navbar-right",children:[e.jsxs("button",{className:"navbar-cart-btn",ref:N,onClick:()=>{h(!1),i==null||i()},"aria-label":"Open cart",children:[e.jsx(ne,{size:20}),r>0&&e.jsx("span",{className:"navbar-cart-badge",children:r})]}),E&&d!=="expired"?e.jsxs("div",{className:"navbar-user-wrap",ref:J,children:[e.jsxs("button",{className:"navbar-user-btn",onClick:()=>V(b=>!b),children:[e.jsx("span",{className:"navbar-avatar",children:X}),e.jsx("span",{className:"navbar-user-name",children:(q=E.name)==null?void 0:q.split(" ")[0]}),e.jsx(at,{size:14})]}),de&&e.jsxs("div",{className:"navbar-dropdown",children:[e.jsxs("div",{className:"navbar-dropdown-header",children:[e.jsx("span",{className:"navbar-avatar navbar-avatar-lg",children:X}),e.jsxs("div",{children:[e.jsx("div",{className:"navbar-dd-name",children:E.name}),e.jsx("div",{className:"navbar-dd-email",children:E.email})]})]}),e.jsx("div",{className:"navbar-dropdown-divider"}),e.jsxs("button",{className:"navbar-dropdown-item",onClick:()=>{V(!1),n==null||n("/dashboard")},children:[e.jsx(rt,{size:16})," My Orders"]}),e.jsxs("button",{className:"navbar-dropdown-item",onClick:B,children:[e.jsx(it,{size:16})," Sign Out"]})]})]}):e.jsxs("button",{className:"navbar-login-btn",onClick:()=>f(!0),"aria-label":"Sign in",children:[e.jsx(nt,{size:16})," ",e.jsx("span",{className:"navbar-login-label",children:"Sign In"})]}),e.jsx("button",{className:"navbar-burger",onClick:()=>h(b=>!b),"aria-label":"Toggle menu",children:s?e.jsx(te,{size:22}):e.jsx(ot,{size:22})})]})]}),s&&e.jsxs("div",{className:"navbar-mobile",children:[Ee.map(b=>{const F=g===b.id;return e.jsx("button",{className:`navbar-tab ${F?"navbar-tab-active":""}`,onClick:()=>{h(!1),w(b)},children:b.label},b.id)}),e.jsx("div",{className:"navbar-mobile-divider"}),E?e.jsxs(e.Fragment,{children:[e.jsx("button",{className:"navbar-tab",onClick:()=>{h(!1),n==null||n("/dashboard")},children:"My Orders"}),e.jsx("button",{className:"navbar-tab",onClick:()=>{B(),h(!1)},children:"Sign Out"})]}):e.jsx("button",{className:"navbar-tab",onClick:()=>{h(!1),f(!0)},children:"Sign In / Register"})]})]}),C&&e.jsx("div",{className:"auth-overlay",onClick:()=>f(!1),children:e.jsxs("div",{className:"auth-modal",role:"dialog","aria-modal":"true","aria-labelledby":"navbar-auth-title",onClick:b=>b.stopPropagation(),children:[e.jsx("button",{className:"auth-close",onClick:()=>f(!1),"aria-label":"Close dialog",children:e.jsx(te,{size:18})}),e.jsx("div",{className:"auth-brand",children:e.jsx("div",{className:"auth-brand-text",children:e.jsx("img",{src:"/btlbro-logo.png",alt:"BTLbro",style:{height:32,width:"auto",objectFit:"contain"}})})}),e.jsx("h2",{id:"navbar-auth-title",className:"auth-title",children:j==="signin"?"Welcome back":"Create your account"}),e.jsx("p",{className:"auth-subtitle",children:d==="staff"?"Use a customer account for your campaign. Your staff account cannot book.":d==="expired"?"Your session expired. Sign in to resume your saved campaign.":c?`Sign in or create a customer account to ${c}.`:j==="signin"?"Sign in to track orders and manage your bookings.":"Join BTLbro to start your marketing journey."}),e.jsxs("div",{className:"auth-tabs",children:[e.jsx("button",{className:`auth-tab ${j==="signin"?"auth-tab-active":""}`,onClick:()=>{R("signin"),T("")},children:"Sign In"}),e.jsx("button",{className:`auth-tab ${j==="register"?"auth-tab-active":""}`,onClick:()=>{R("register"),T("")},children:"Register"})]}),e.jsxs("form",{className:"auth-form",onSubmit:S,children:[e.jsx("div",{className:`auth-field-group ${j==="register"?"auth-field-group-open":""}`,children:e.jsxs("div",{className:"auth-field",children:[e.jsx("label",{className:"auth-label",htmlFor:"auth-name",children:"Full Name"}),e.jsx("input",{id:"auth-name",className:"auth-input",type:"text",placeholder:"Priya Sharma",autoComplete:"name",value:z.name,onChange:b=>A(F=>({...F,name:b.target.value})),required:j==="register"})]})}),e.jsxs("div",{className:"auth-field",children:[e.jsx("label",{className:"auth-label",htmlFor:"auth-email",children:"Email"}),e.jsx("input",{id:"auth-email",className:"auth-input",type:"email",placeholder:"you@example.com",autoComplete:"email",value:z.email,onChange:b=>A(F=>({...F,email:b.target.value})),required:!0})]}),e.jsxs("div",{className:"auth-field",children:[e.jsx("label",{className:"auth-label",htmlFor:"auth-password",children:"Password"}),e.jsxs("div",{className:"auth-input-wrap",children:[e.jsx("input",{id:"auth-password",className:"auth-input auth-input-pass",type:G?"text":"password",placeholder:"Min 6 characters",autoComplete:j==="signin"?"current-password":"new-password",value:z.password,onChange:b=>A(F=>({...F,password:b.target.value})),required:!0,minLength:6}),e.jsx("button",{type:"button",className:"auth-eye",onClick:()=>re(b=>!b),"aria-label":G?"Hide password":"Show password",children:G?e.jsx(je,{size:18}):e.jsx(ke,{size:18})})]})]}),e.jsx("div",{className:`auth-field-group ${j==="register"?"auth-field-group-open":""}`,children:e.jsxs("div",{className:"auth-field",children:[e.jsx("label",{className:"auth-label",htmlFor:"auth-confirm-password",children:"Confirm Password"}),e.jsxs("div",{className:"auth-input-wrap",children:[e.jsx("input",{id:"auth-confirm-password",className:"auth-input auth-input-pass",type:ee?"text":"password",placeholder:"Re-enter password",autoComplete:"new-password",value:z.confirmPassword,onChange:b=>A(F=>({...F,confirmPassword:b.target.value})),required:j==="register",minLength:6}),e.jsx("button",{type:"button",className:"auth-eye",onClick:()=>D(b=>!b),"aria-label":ee?"Hide confirm password":"Show confirm password",children:ee?e.jsx(je,{size:18}):e.jsx(ke,{size:18})})]})]})}),P&&e.jsx("div",{className:"auth-error",children:P}),e.jsx("button",{className:"auth-submit",type:"submit",disabled:Y,children:Y?"Please wait...":j==="signin"?"Sign In":"Create Account"})]}),e.jsx("p",{className:"auth-footer",children:j==="signin"?e.jsxs(e.Fragment,{children:["Don't have an account? ",e.jsx("button",{className:"auth-link",onClick:()=>{R("register"),T("")},children:"Create one"})]}):e.jsxs(e.Fragment,{children:["Already have an account? ",e.jsx("button",{className:"auth-link",onClick:()=>{R("signin"),T("")},children:"Sign in"})]})})]})})]})}const Jt=`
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

.navbar-inner { display: flex; align-items: center; justify-content: space-between; padding-block: 16px 14px; gap: 20px; }
@media (max-width: 640px) { .navbar-inner { padding-block: 14px; } }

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
`,Ce=t=>`₹${Math.round(t||0).toLocaleString("en-IN")}`;function Xt({items:t,onClose:a,onRemove:o,onCheckout:r}){const i=t.reduce((n,c)=>n+(c.unit_price||0)*(c.qty||1),0);return e.jsxs(e.Fragment,{children:[e.jsx("style",{children:Kt}),e.jsx("div",{className:"cart-overlay",onClick:a,children:e.jsxs("div",{className:"cart-drawer",onClick:n=>n.stopPropagation(),children:[e.jsxs("div",{className:"cart-head",children:[e.jsxs("h3",{children:[e.jsx(ne,{size:17})," Your Cart (",t.length,")"]}),e.jsx("button",{onClick:a,"aria-label":"Close cart",children:e.jsx(te,{size:18})})]}),t.length===0?e.jsxs("div",{className:"cart-empty",children:[e.jsx("div",{className:"cart-empty-icon",children:e.jsx(ne,{size:26})}),"Cart is empty. Customize a product to get started."]}):e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"cart-items",children:t.map(n=>e.jsxs("div",{className:"cart-item",children:[e.jsx("span",{className:"cart-item-icon",children:n.icon||"📦"}),e.jsxs("div",{className:"cart-item-info",children:[e.jsx("div",{className:"cart-item-name",children:n.name}),e.jsxs("div",{className:"cart-item-meta",children:[n.size_label," × ",n.qty]})]}),e.jsxs("div",{className:"cart-item-right",children:[e.jsx("div",{className:"cart-item-price",children:Ce((n.unit_price||0)*(n.qty||1))}),e.jsx("button",{className:"cart-item-remove",onClick:()=>o(n.key),"aria-label":`Remove ${n.name}`,children:e.jsx(st,{size:13})})]})]},n.key))}),e.jsxs("div",{className:"cart-foot",children:[e.jsxs("div",{className:"cart-subtotal",children:[e.jsx("span",{children:"Subtotal"}),e.jsx("strong",{children:Ce(i)})]}),e.jsxs("button",{className:"cart-quote-btn",onClick:r,children:[e.jsx(ne,{size:15})," Checkout — Pay Securely"]}),e.jsxs("button",{type:"button",className:"cart-ghost-btn",onClick:()=>{a(),window.location.href="/customize"},children:[e.jsx(lt,{size:14})," Request a Quote Instead"]})]})]})]})})]})}const Kt=`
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
`,Ve=l.createContext(null);function Fe(){try{const t=JSON.parse(localStorage.getItem("btl_cart")||"[]");return Array.isArray(t)?t:[]}catch{return[]}}function Zt({children:t}){const[a,o]=l.useState(Fe),[r,i]=l.useState(!1),[n,c]=l.useState(()=>H()),d=ce();l.useEffect(()=>{const g=v=>{var x;return c(((x=v.detail)==null?void 0:x.user)??null)};return window.addEventListener("btl-auth-change",g),()=>window.removeEventListener("btl-auth-change",g)},[]),l.useEffect(()=>{if(!n)return;let g=!0;const v=Fe();return v.length===0||n.is_team?Se().then(x=>{g&&o(x.cart||[])}).catch(()=>{}):Wt(v).then(x=>{g&&x.cart&&o(x.cart)}).catch(()=>{g&&Se().then(x=>{g&&o([...v,...x.cart||[]])}).catch(()=>{})}),()=>{g=!1}},[n==null?void 0:n.id,n==null?void 0:n.is_team,d]),l.useEffect(()=>{n||localStorage.setItem("btl_cart",JSON.stringify(a)),window.dispatchEvent(new CustomEvent("btl-cart-change",{detail:{count:a.length}}))},[a,n]),l.useEffect(()=>{const g=()=>i(!0);return window.addEventListener("btl-open-cart",g),()=>window.removeEventListener("btl-open-cart",g)},[]),l.useEffect(()=>{if(!r)return;const g=v=>{v.key==="Escape"&&i(!1)};return document.addEventListener("keydown",g),document.body.style.overflow="hidden",()=>{document.removeEventListener("keydown",g),document.body.style.overflow=""}},[r]);const s=l.useCallback(async g=>{if(o(v=>{const x=[...v.filter(k=>k.key!==g.key),g];return H()||localStorage.setItem("btl_cart",JSON.stringify(x)),x}),n)try{await Ht(g)}catch{}},[n]),h=l.useCallback(async g=>{if(o(v=>{const x=v.filter(k=>k.key!==g);return H()||localStorage.setItem("btl_cart",JSON.stringify(x)),x}),n)try{await Yt(g)}catch{}},[n]),m=l.useCallback(()=>{o([]),H()||localStorage.removeItem("btl_cart")},[]),u={items:a,count:a.length,open:r,setOpen:i,openCart:()=>i(!0),addItem:s,removeItem:h,clearCart:m,user:n,checkout:()=>{if(!H()){i(!1),window.dispatchEvent(new CustomEvent("btl-request-auth"));return}i(!1),sessionStorage.setItem("btl_shop_checkout",JSON.stringify({items:a})),window.location.href="/shop/checkout"}};return e.jsxs(Ve.Provider,{value:u,children:[t,r&&e.jsx(Xt,{items:a,onClose:()=>i(!1),onRemove:h,onCheckout:u.checkout})]})}function Qt(){const t=l.useContext(Ve);if(!t)throw new Error("useCart must be used inside <CartProvider>");return t}const ea=[{heading:"Solutions",links:["Creative & Brand","Business Growth","Media & Activations","Research & Impact"]},{heading:"Services",links:["Brand Marketing","Business Development","Lead Generation","BTL / ATL / TTL","Digital Marketing","Field Research"]},{heading:"Company",links:["About","Our Work","Insights","Careers","Contact"]}];function ta({dark:t=!1}){return e.jsxs("div",{className:"logo",children:[e.jsxs("svg",{width:"20",height:"20",viewBox:"0 0 22 22",fill:"none","aria-hidden":"true",children:[e.jsx("circle",{cx:"11",cy:"4",r:"1.8",fill:"#FF7900"}),e.jsx("circle",{cx:"4",cy:"11",r:"1.8",fill:"#FF7900"}),e.jsx("circle",{cx:"18",cy:"11",r:"1.8",fill:"#FF7900"}),e.jsx("circle",{cx:"11",cy:"18",r:"1.8",fill:"#FF7900"}),e.jsx("circle",{cx:"11",cy:"11",r:"2.3",fill:t?"#ffffff":"#161616"})]}),e.jsxs("span",{className:"logo-text",children:[e.jsx("img",{src:"/btlbro-logo.png",alt:"BTLbro",style:{height:20,width:"auto",objectFit:"contain"}}),e.jsx("span",{className:"logo-tag",style:{color:t?"rgba(255,255,255,.55)":"#949494"},children:"Hyperlocal marketing, simplified."})]})]})}function aa(){return e.jsxs(e.Fragment,{children:[e.jsx("style",{children:ra}),e.jsxs("footer",{className:"footer",children:[e.jsxs("div",{className:"footer-top",children:[e.jsxs("div",{className:"footer-brand",children:[e.jsx(ta,{dark:!0}),e.jsx("p",{children:"Integrated marketing, activation and business growth solutions for ambitious brands."})]}),ea.map(t=>e.jsxs("div",{className:"footer-col",children:[e.jsx("h6",{children:t.heading}),t.links.map(a=>e.jsx("a",{href:"#solutions",children:a},a))]},t.heading)),e.jsxs("div",{className:"footer-col",children:[e.jsx("h6",{children:"Connect"}),e.jsxs("a",{href:"tel:+918012345678",children:[e.jsx(ct,{size:14})," +91 80 1234 5678"]}),e.jsxs("a",{href:"mailto:hello@btlbro.com",children:[e.jsx(dt,{size:14})," hello@btlbro.com"]}),e.jsxs("div",{className:"footer-social",children:[e.jsx(De,{size:16}),e.jsx(Be,{size:16}),e.jsx(Ie,{size:16}),e.jsx(Me,{size:16})]})]})]}),e.jsxs("div",{className:"footer-bottom",children:[e.jsxs("span",{children:["© ",new Date().getFullYear()," BTLbro. All rights reserved."]}),e.jsxs("div",{className:"footer-legal",children:[e.jsx("a",{href:"#privacy",children:"Privacy Policy"}),e.jsx("a",{href:"#terms",children:"Terms"}),e.jsx("a",{href:"#cookies",children:"Cookies"})]})]})]})]})}const ra=`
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
`,Je=[{label:"Residential Communities",icon:pt},{label:"Corporate & Workspaces",icon:mt},{label:"Food & Hospitality",icon:ht},{label:"Retail & Shopping",icon:xt},{label:"Healthcare & Wellness",icon:ut},{label:"Education & Institutions",icon:gt},{label:"Parks & Public Spaces",icon:ft},{label:"Transport & Mobility",icon:bt},{label:"Lifestyle & Fitness",icon:vt},{label:"Entertainment & Recreation",icon:yt},{label:"Religious & Cultural Spaces",icon:wt},{label:"Events & Exhibition Venues",icon:Pe}],ia=290,Xe=Je.length,na=360/Xe,oa=[0,10,-10,8,-10,10,0,-8,10,-10,8,-10],sa=[0,.8,-.8,1,-.8,.8,0,-1,.8,-.8,1,-.8],la=[130,126,130,124,130,126,130,124,130,126,130,124],ca=[{size:250,base:"rgba(24,24,24,0.07)",arc:"rgba(242,112,29,0.6)",deg:46,dur:7,rev:!1},{size:340,base:"rgba(242,112,29,0.14)",arc:"rgba(242,112,29,0.55)",deg:60,dur:9,rev:!0},{size:420,base:"rgba(24,24,24,0.06)",arc:"rgba(242,112,29,0.5)",deg:38,dur:12,rev:!1},{size:500,base:"rgba(242,112,29,0.11)",arc:"rgba(242,112,29,0.45)",deg:54,dur:14,rev:!0},{size:580,base:"rgba(24,24,24,0.05)",arc:"rgba(242,112,29,0.4)",deg:34,dur:17,rev:!1},{size:660,base:"rgba(242,112,29,0.09)",arc:"rgba(242,112,29,0.35)",deg:48,dur:20,rev:!0}];function da(t,a){const o=t*Math.PI/180;return{x:Math.sin(o)*a,y:-Math.cos(o)*a}}let pe=null;function Ke(){try{return pe||(pe=new(window.AudioContext||window.webkitAudioContext)),pe}catch{return null}}function Ze(){var t;return((t=window.matchMedia)==null?void 0:t.call(window,"(prefers-reduced-motion: reduce)").matches)??!1}function pa(){if(Ze())return;const t=Ke();if(!t)return;const a=.45,o=t.currentTime,r=t.sampleRate*a,i=t.createBuffer(1,r,t.sampleRate),n=i.getChannelData(0);for(let h=0;h<r;h++)n[h]=Math.random()*2-1;const c=t.createBufferSource();c.buffer=i;const d=t.createBiquadFilter();d.type="bandpass",d.frequency.setValueAtTime(300,o),d.frequency.exponentialRampToValueAtTime(1800,o+a*.6),d.frequency.exponentialRampToValueAtTime(400,o+a),d.Q.value=.8;const s=t.createGain();s.gain.setValueAtTime(0,o),s.gain.linearRampToValueAtTime(.12,o+.08),s.gain.linearRampToValueAtTime(0,o+a),c.connect(d).connect(s).connect(t.destination),c.start(o),c.stop(o+a)}function ma(){if(Ze())return;const t=Ke();if(!t)return;const a=t.currentTime;[523,659,784].forEach((r,i)=>{const n=t.createOscillator();n.type="sine",n.frequency.value=r;const c=t.createGain(),d=a+i*.12;c.gain.setValueAtTime(0,d),c.gain.linearRampToValueAtTime(.09,d+.03),c.gain.exponentialRampToValueAtTime(.001,d+.9),n.connect(c).connect(t.destination),n.start(d),n.stop(d+.9)})}function ha({onComplete:t}){const a=l.useRef(null),o=l.useRef(null),r=l.useRef([]),[i,n]=l.useState(""),[c,d]=l.useState(1),[s,h]=l.useState(null);return l.useEffect(()=>{function m(){const g=Math.min(window.innerWidth-40,window.innerHeight-40);d(Math.max(.38,Math.min(1,g/920)))}return m(),window.addEventListener("resize",m),()=>window.removeEventListener("resize",m)},[]),l.useEffect(()=>{var g;const m=[{cls:"stage-logo",delay:150},{cls:"stage-cards-out",delay:500},{cls:"stage-rings",delay:500},{cls:"stage-spin",delay:1200},{cls:"stage-collapse",delay:6200},{cls:"stage-fly",delay:6800},{cls:"stage-fade",delay:7500}],u=[{cls:"stage-cards-out",delay:6200},{cls:"stage-collapse",delay:7200}];return r.current.forEach(clearTimeout),r.current=[],n(""),(g=a.current)==null||g.offsetWidth,r.current.push(setTimeout(()=>pa(),150)),r.current.push(setTimeout(()=>ma(),6800)),m.forEach(({cls:v,delay:x})=>{r.current.push(setTimeout(()=>n(k=>k?`${k} ${v}`:v),x))}),u.forEach(({cls:v,delay:x})=>{r.current.push(setTimeout(()=>{n(k=>k&&k.split(" ").filter(N=>N!==v).join(" "))},x))}),r.current.push(setTimeout(()=>{var x;const v=document.querySelector(".logo");if(v){const k=v.getBoundingClientRect(),N=(x=a.current)==null?void 0:x.querySelector(".intro-hub");if(N){const E=N.getBoundingClientRect(),y=E.left+E.width/2,C=E.top+E.height/2,f=k.left+k.width/2,j=k.top+k.height/2,R=f-y,z=j-C;h({dx:R,dy:z,scale:.45})}}},6800)),r.current.push(setTimeout(()=>{t==null||t()},8200)),()=>r.current.forEach(clearTimeout)},[t]),e.jsxs(e.Fragment,{children:[e.jsx("style",{children:xa}),e.jsxs("div",{ref:a,className:`intro-screen ${i}`,children:[e.jsx("div",{className:"intro-vignette"}),e.jsxs("div",{className:"intro-canvas",ref:o,style:{transform:`scale(${c})`},children:[e.jsx("div",{className:"intro-rings",children:ca.map((m,u)=>e.jsx("div",{className:"intro-ring",style:{width:m.size,height:m.size,"--rb":m.base,"--ra":m.arc,"--deg":`${m.deg}deg`,"--dur":`${m.dur}s`,"--dir":m.rev?"reverse":"normal"}},u))}),e.jsx("div",{className:"intro-items",children:Je.map((m,u)=>{const g=u*na+sa[u],v=ia+oa[u],{x,y:k}=da(g,v),N=la[u],E=m.icon;return e.jsx("div",{className:"intro-item",style:{"--tx":`${x.toFixed(1)}px`,"--ty":`${k.toFixed(1)}px`,"--delay":`${u*.07}s`,"--delay-back":`${(Xe-1-u)*.06}s`},children:e.jsx("div",{className:"intro-item-inner",children:e.jsxs("div",{className:"intro-bubble",style:{width:N,height:N},children:[e.jsx(E,{size:22,strokeWidth:1.7,color:"#F2701D"}),e.jsx("span",{className:"intro-bubble-label",children:m.label})]})})},u)})}),e.jsxs("div",{className:"intro-hub",style:s?{transform:`translate(calc(-50% + ${s.dx}px), calc(-50% + ${s.dy}px)) scale(${s.scale})`,transition:"transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.9s ease",opacity:.95}:void 0,children:[e.jsx("div",{className:"intro-wordmark",children:e.jsx("img",{src:"/btlbro-logo.png",alt:"BTLbro",style:{height:48,width:"auto",objectFit:"contain"}})}),e.jsx("div",{className:"intro-tagline",children:"Your growth ecosystem"})]})]}),e.jsxs("button",{className:"intro-skip",onClick:()=>t==null?void 0:t(),children:["Skip Intro",e.jsxs("svg",{width:"14",height:"14",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",strokeLinecap:"round",strokeLinejoin:"round",children:[e.jsx("polyline",{points:"13 17 18 12 13 7"}),e.jsx("polyline",{points:"6 17 11 12 6 7"})]})]})]})]})}const xa=`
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
`,zr=["BTL","TTL","ATL","Gamified"];function ua(t={}){return!!(String(t.title||"").trim()&&t.category&&t.start_date&&t.end_date&&!(String(t.end_date)<String(t.start_date)))}function oe(t,a){const o=Number(t),r=Number(a);if(!isFinite(o)||!isFinite(r)||r<=0||o<0)return"N/A";const i=o/r*100;return isFinite(i)?Math.round(i*10)/10:"N/A"}function ga(t,a){if(!t||!a)return 0;const o=new Date(t),r=new Date(a);if(isNaN(o.getTime())||isNaN(r.getTime()))return 0;const i=r.setHours(0,0,0,0)-new Date(o).setHours(0,0,0,0);return Math.max(0,Math.round(i/864e5))}function fa(t,a){const o=ga(t,a);return o<=0?"N/A":`${o} ${o===1?"Day":"Days"}`}function U(t){const a=Number(t);return!isFinite(a)||a<0?"N/A":a.toLocaleString("en-IN")}function ae(t){const a=Number(t);return!isFinite(a)||a<0?"N/A":`₹${a.toLocaleString("en-IN")}`}function Z(t){if(!t)return"";const a=new Date(t);return isNaN(a.getTime())?"":a.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}function me(t,a={}){const o=Number(t);if(!isFinite(o)||o<=0)return[];const r=6,i=a.start_date?new Date(a.start_date):null,n=a.end_date?new Date(a.end_date):null,c=i&&n&&!isNaN(i.getTime())&&!isNaN(n.getTime())&&n>i,d=h=>h*h*(3-2*h),s=[];for(let h=0;h<=r;h++){const m=h/r,u={value:Math.round(o*d(m))};c?u.date=new Date(i.getTime()+(n.getTime()-i.getTime())*m).toISOString().slice(0,10):u.label=`P${h+1}`,s.push(u)}return s}function Sr(t={}){const a=m=>{const u=Number(m);return isFinite(u)&&u>0?u:0},o=a(t.actual_reach)||a(t.estimated_reach),r=a(t.actual_return)||a(t.estimated_return);if(!o&&!r)return[];const i=6,n=t.start_date?new Date(t.start_date):null,c=t.end_date?new Date(t.end_date):null,d=n&&c&&!isNaN(n.getTime())&&!isNaN(c.getTime())&&c>n,s=m=>m*m*(3-2*m),h=[];for(let m=0;m<=i;m++){const u=m/i,g={reach:Math.round(o*s(u)),returns:Math.round(r*s(u))};d?g.date=new Date(n.getTime()+(c.getTime()-n.getTime())*u).toISOString().slice(0,10):g.label=`P${m+1}`,h.push(g)}return h}function ba(t){const a=Number(t);return!isFinite(a)||a<=0?"0":a>=1e7?`${he(a/1e7)} Cr`:a>=1e5?`${he(a/1e5)} L`:a>=1e3?`${he(a/1e3)} K`:String(Math.round(a))}function he(t){return(t>=100?String(Math.round(t)):t.toFixed(1)).replace(/\.0$/,"")}const se="#2563EB",K="#F97316";function va({points:t,autoSource:a}){const o=l.useRef(null),[r,i]=l.useState({w:560,h:300}),[n,c]=l.useState(null),d=a||{},s=l.useMemo(()=>{const p=[...t||[]].map(S=>({date:S.date,label:S.label,reach:Number(S.reach)||0,returns:Number(S.returns)||0})).filter(S=>S.date||S.label).sort((S,B)=>new Date(S.date)-new Date(B.date));if(p.length>0)return p;const w=Number(d.actual_reach)>0?Number(d.actual_reach):Number(d.estimated_reach)||0;return me(w,d).map(S=>({...S,reach:S.value}))},[t,d]),h=l.useMemo(()=>me(Number(d.estimated_reach)>0?Number(d.estimated_reach):0,d),[d]),m=l.useMemo(()=>{const p=Number(d.actual_return)>0?Number(d.actual_return):Number(d.estimated_return)||0;return me(p,d)},[d]);l.useEffect(()=>{const p=o.current;if(!p||typeof ResizeObserver>"u")return;const w=new ResizeObserver(()=>i({w:p.offsetWidth,h:p.offsetHeight}));return w.observe(p),i({w:p.offsetWidth,h:p.offsetHeight}),()=>w.disconnect()},[]);const u=Math.max(210,Math.min(420,r.h||300)),g=Math.max(240,r.w||560),v=g<400,x=v?{top:20,right:12,bottom:26,left:40}:{top:24,right:26,bottom:30,left:62},k=Math.max(60,g-x.left-x.right),N=Math.max(60,u-x.top-x.bottom),E=v?8:9.5,y=v?9:10;if(s.length===0&&h.length===0)return e.jsx("div",{className:"cmod-chart",ref:o,children:e.jsx("div",{className:"cmod-chart-empty",children:"No data to plot yet — enter estimated/actual reach in the admin."})});const C=d.start_date?new Date(d.start_date):null,f=d.end_date?new Date(d.end_date):null,j=C&&f&&!isNaN(C.getTime())&&!isNaN(f.getTime())&&f>C,R=(p,w,S)=>{if(j&&p.date){const B=(new Date(p.date).getTime()-C.getTime())/(f.getTime()-C.getTime());return Math.min(1,Math.max(0,B))}return S===1?.5:w/(S-1)},z=s.map((p,w)=>({fx:R(p,w,s.length),v:p.reach,it:p})),A=h.map((p,w)=>({fx:R(p,w,h.length),v:p.value,it:p})),P=Math.max(...z.map(p=>p.v),...A.map(p=>p.v),0);if(!(P>0))return e.jsx("div",{className:"cmod-chart",ref:o,children:e.jsx("div",{className:"cmod-chart-empty",children:"No data to plot yet — enter estimated/actual reach in the admin."})});const T=p=>p*k,Y=p=>N-p/P*N,Q=p=>{if(p.length===0)return"";if(p.length===1)return`M${p[0].x.toFixed(1)},${p[0].y.toFixed(1)}`;let w=`M${p[0].x.toFixed(1)},${p[0].y.toFixed(1)}`;for(let S=0;S<p.length-1;S++){const B=p[S-1]||p[S],X=p[S],q=p[S+1],b=p[S+2]||q,F=X.x+(q.x-B.x)/6,L=X.y+(q.y-B.y)/6,et=q.x-(b.x-X.x)/6,tt=q.y-(b.y-X.y)/6;w+=` C${F.toFixed(1)},${L.toFixed(1)} ${et.toFixed(1)},${tt.toFixed(1)} ${q.x.toFixed(1)},${q.y.toFixed(1)}`}return w},G=p=>Q(p.map(w=>({x:T(w.fx),y:Y(w.v)}))),re=p=>`${G(p)} L${T(p[p.length-1].fx).toFixed(1)},${N} L${T(p[0].fx).toFixed(1)},${N} Z`,ee=p=>{const w=Math.pow(10,Math.floor(Math.log10(p)))/2,S=[];for(let B=0;B<=p*1.0001;B+=w)S.push(B);return S},D=n!=null?z[n]:null,de=p=>A.length?A[Math.round(p*(A.length-1))].v:null,V=(p,w)=>w&&w.returns?w.returns:m.length?m[Math.round(p*(m.length-1))].value:null,J=z.length>0?z:A;return e.jsxs("div",{className:"cmod-chart",ref:o,children:[e.jsxs("svg",{width:"100%",height:u,viewBox:`0 0 ${g} ${u}`,preserveAspectRatio:"xMidYMid meet",role:"img","aria-label":"Campaign performance: Actual reach (blue) vs Estimated target (orange)",onMouseLeave:()=>c(null),children:[e.jsx("text",{x:x.left-4,y:11,fontSize:y,fontWeight:"600",fill:"#64748B",children:"Reach"}),z.map((p,w)=>e.jsx("line",{x1:x.left+T(p.fx),x2:x.left+T(p.fx),y1:x.top,y2:x.top+N,stroke:"#DDE4EE",strokeWidth:"1"},`v${w}`)),ee(P).map((p,w)=>e.jsx("text",{x:x.left-8,y:x.top+Y(p)+3,textAnchor:"end",fontSize:E,fill:"#64748B",children:ba(p)},`y${w}`)),J.map((p,w)=>{const S=v?4:8,B=Math.max(1,Math.ceil(J.length/S));return w%B!==0&&w!==J.length-1?null:e.jsx("text",{x:x.left+T(p.fx),y:u-10,textAnchor:"middle",fontSize:E,fill:"#64748B",children:p.it.date?Z(p.it.date).replace(/ \d{4}$/,""):p.it.label||""},`x${w}`)}),e.jsx("defs",{children:e.jsxs("linearGradient",{id:"cmodEstFill",x1:"0",y1:"0",x2:"0",y2:"1",children:[e.jsx("stop",{offset:"0%",stopColor:K,stopOpacity:"0.5"}),e.jsx("stop",{offset:"100%",stopColor:K,stopOpacity:"0.06"})]})}),e.jsxs("g",{transform:`translate(${x.left},${x.top})`,children:[e.jsx("line",{x1:0,x2:0,y1:0,y2:N,stroke:"#CBD5E1",strokeWidth:"1"}),e.jsx("line",{x1:0,x2:k,y1:N,y2:N,stroke:"#CBD5E1",strokeWidth:"1"}),A.length>0&&e.jsx("path",{d:re(A),fill:"url(#cmodEstFill)"}),A.length>0&&e.jsx("path",{d:G(A),fill:"none",stroke:K,strokeWidth:"2.6",strokeLinejoin:"round",strokeLinecap:"round"}),e.jsx("path",{d:G(z),fill:"none",stroke:se,strokeWidth:"2.6",strokeLinejoin:"round",strokeLinecap:"round"}),A.map((p,w)=>e.jsx("circle",{cx:T(p.fx),cy:Y(p.v),r:3.4,fill:"#fff",stroke:K,strokeWidth:"2.2"},`e${w}`)),z.map((p,w)=>e.jsxs("g",{children:[e.jsx("circle",{cx:T(p.fx),cy:Y(p.v),r:n===w?5:3.6,fill:"#fff",stroke:se,strokeWidth:"2.2"}),e.jsx("rect",{x:T(p.fx)-k/Math.max(1,z.length*2),y:-x.top,width:k/Math.max(1,z.length),height:N+x.bottom+x.top,fill:"transparent",onMouseEnter:()=>c(w)})]},`a${w}`)),D&&e.jsx("line",{x1:T(D.fx),x2:T(D.fx),y1:0,y2:N,stroke:"#94A3B8",strokeDasharray:"3 3"})]})]}),D&&e.jsxs("div",{className:"cmod-tooltip",children:[e.jsx("div",{className:"cmod-tooltip-date",children:D.it.date?Z(D.it.date):D.it.label||""}),e.jsxs("div",{className:"cmod-tooltip-row",children:[e.jsx("span",{className:"cmod-dot",style:{background:se}})," Actual: ",U(D.v)]}),A.length>0&&e.jsxs("div",{className:"cmod-tooltip-row",children:[e.jsx("span",{className:"cmod-dot",style:{background:K}})," Estimated: ",U(de(D.fx))]}),V(D.fx,D.it)!=null&&e.jsxs("div",{className:"cmod-tooltip-row",children:[e.jsx("span",{className:"cmod-dot",style:{background:"#0B915F"}})," Returns: ",ae(V(D.fx,D.it))]})]})]})}function ie({label:t,value:a,variant:o}){return e.jsxs("div",{className:`cmod-metric${o?` cmod-metric-${o}`:""}`,children:[e.jsx("div",{className:"cmod-metric-label",children:t}),e.jsx("div",{className:"cmod-metric-value",children:a})]})}function xe({label:t,value:a,accent:o}){return e.jsxs("div",{className:`cmod-pill${o?" cmod-pill-accent":""}`,children:[e.jsx("div",{className:"cmod-pill-label",children:t}),e.jsx("div",{className:"cmod-pill-value",children:a})]})}function ya({campaign:t,onClose:a}){const o=l.useRef(null);l.useEffect(()=>{var h;const s=m=>{m.key==="Escape"&&(m.stopImmediatePropagation(),a())};return document.addEventListener("keydown",s,!0),(h=o.current)==null||h.focus(),()=>document.removeEventListener("keydown",s,!0)},[a]);const r=t,i=oe(r.actual_reach,r.estimated_reach),n=oe(r.actual_return,r.estimated_return),c=oe(r.resources_utilized,r.total_resources),d=({label:s,est:h,act:m,achv:u,color:g})=>e.jsxs("div",{className:"cmod-ins-row",children:[e.jsxs("div",{className:"cmod-ins-row-head",children:[e.jsx("span",{children:s}),e.jsx("b",{children:typeof u=="number"?`${u}%`:u})]}),typeof u=="number"&&e.jsx("div",{className:"cmod-ins-bar",children:e.jsx("div",{className:"cmod-ins-bar-fill",style:{width:`${Math.min(100,Math.max(0,u))}%`,background:g}})}),e.jsxs("div",{className:"cmod-ins-vals",children:[e.jsxs("span",{children:["Estimated: ",e.jsx("b",{children:h})]}),e.jsxs("span",{children:["Actual: ",e.jsx("b",{children:m})]})]})]});return e.jsx("div",{className:"cmod-ins-backdrop",role:"presentation",onMouseDown:s=>s.stopPropagation(),children:e.jsxs("div",{className:`cmod-ins${r.image?"":" cmod-nobg"}`,style:r.image?{backgroundImage:`url(${r.image})`}:void 0,role:"dialog","aria-modal":"true","aria-label":`Campaign insights: ${r.title||"Campaign"}`,children:[e.jsx("div",{className:"cmod-ins-overlay","aria-hidden":"true"}),e.jsxs("div",{className:"cmod-ins-body",children:[e.jsxs("div",{className:"cmod-title-row",children:[e.jsx("h3",{className:"cmod-ins-title",children:r.title||"Untitled Campaign"}),r.category?e.jsx("span",{className:`cmod-badge cmod-badge-${r.category.toLowerCase()}`,children:r.category}):null]}),e.jsxs("div",{className:"cmod-ins-period",children:[e.jsx(Pe,{size:14}),e.jsxs("span",{children:[Z(r.start_date)||"—"," → ",Z(r.end_date)||"—"]}),e.jsx(jt,{size:13}),e.jsx("span",{children:fa(r.start_date,r.end_date)})]}),e.jsxs("div",{className:"cmod-ins-chips",children:[e.jsxs("div",{className:"cmod-ins-chip",children:[e.jsx("div",{className:"cmod-ins-chip-value",children:typeof i=="number"?`${i}%`:i}),e.jsx("div",{className:"cmod-ins-chip-label",children:"Reach Achievement"})]}),e.jsxs("div",{className:"cmod-ins-chip",children:[e.jsx("div",{className:"cmod-ins-chip-value",children:typeof n=="number"?`${n}%`:n}),e.jsx("div",{className:"cmod-ins-chip-label",children:"Return Achievement"})]}),e.jsxs("div",{className:"cmod-ins-chip",children:[e.jsx("div",{className:"cmod-ins-chip-value",children:typeof c=="number"?`${c}%`:c}),e.jsx("div",{className:"cmod-ins-chip-label",children:"Resource Utilization"})]})]}),e.jsx("div",{className:"cmod-ins-sec",children:"Estimated vs Actual"}),e.jsxs("div",{className:"cmod-ins-cmp",children:[e.jsx(d,{label:"Reach",est:U(r.estimated_reach),act:U(r.actual_reach),achv:i,color:"linear-gradient(90deg, #2563EB, #5B8DEF)"}),e.jsx(d,{label:"Return ₹",est:ae(r.estimated_return),act:ae(r.actual_return),achv:n,color:"linear-gradient(90deg, #F97316, #FB9A4B)"})]}),e.jsx("div",{className:"cmod-ins-sec",children:"Human Resources"}),e.jsxs("div",{className:"cmod-ins-row",children:[e.jsxs("div",{className:"cmod-ins-row-head",children:[e.jsx("span",{children:"HR Utilized"}),e.jsxs("b",{children:[U(r.resources_utilized)," / ",U(r.total_resources)]})]}),typeof c=="number"&&e.jsx("div",{className:"cmod-ins-bar",children:e.jsx("div",{className:"cmod-ins-bar-fill",style:{width:`${Math.min(100,Math.max(0,c))}%`,background:"linear-gradient(90deg, #0B915F, #10B981)"}})}),e.jsx("div",{className:"cmod-ins-vals",children:e.jsxs("span",{children:["Utilization: ",e.jsx("b",{children:typeof c=="number"?`${c}%`:c})]})})]}),e.jsxs("button",{ref:o,className:"cmod-ins-btn",onClick:a,children:[e.jsx(te,{size:15})," Close Insights"]})]})]})})}function wa({campaign:t,onClose:a}){const[o,r]=l.useState(!1),i=l.useRef(!1);l.useEffect(()=>{i.current=o},[o]),l.useEffect(()=>{if(!t)return;const m=g=>{g.key==="Escape"&&!i.current&&a()};document.addEventListener("keydown",m);const u=document.body.style.overflow;return document.body.style.overflow="hidden",()=>{document.removeEventListener("keydown",m),document.body.style.overflow=u}},[t,a]),l.useEffect(()=>{t||r(!1)},[t]);const n=l.useRef(null);l.useEffect(()=>{var m;t&&((m=n.current)==null||m.focus())},[t]);const c=l.useRef(null),d=l.useCallback(m=>{var u,g;i.current||(g=(u=m.target)==null?void 0:u.closest)!=null&&g.call(u,".cmod-ins-backdrop")||c.current&&!c.current.contains(m.target)&&a()},[a]);if(!t)return null;const s=t,h=oe(s.resources_utilized,s.total_resources);return e.jsxs("div",{className:"cmod-backdrop",onMouseDown:d,role:"presentation",children:[e.jsxs("div",{className:`cmod-dialog${s.image?"":" cmod-nobg"}`,style:s.image?{backgroundImage:`url(${s.image})`}:void 0,ref:c,role:"dialog","aria-modal":"true","aria-label":s.title?`Campaign performance: ${s.title}`:"Campaign performance",children:[e.jsx("div",{className:"cmod-bg-overlay","aria-hidden":"true"}),e.jsx("button",{ref:n,className:"cmod-close",onClick:a,"aria-label":"Close campaign details",children:e.jsx(te,{size:18})}),e.jsxs("div",{className:"cmod-main",children:[e.jsxs("div",{className:"cmod-left",children:[e.jsxs("div",{className:"cmod-title-row",children:[e.jsx("h3",{className:"cmod-title",children:s.title||"Untitled Campaign"}),s.category?e.jsx("span",{className:`cmod-badge cmod-badge-${s.category.toLowerCase()}`,children:s.category}):null]}),s.desc?e.jsx("p",{className:"cmod-desc",children:s.desc}):null,e.jsxs("div",{className:"cmod-sec-label",style:{marginTop:"auto",paddingTop:14},children:[e.jsx(Oe,{size:16})," Campaign Performance"]}),e.jsxs("div",{className:"cmod-grid",children:[e.jsx(ie,{label:"Estimated Reach",value:U(s.estimated_reach)}),e.jsx(ie,{label:"Actual Reach",value:U(s.actual_reach),variant:"blue"}),e.jsx(ie,{label:"Estimated Return ₹",value:ae(s.estimated_return)}),e.jsx(ie,{label:"Actual Return ₹",value:ae(s.actual_return),variant:"orange"})]}),e.jsxs("div",{className:"cmod-sec-label",children:[e.jsx(ye,{size:16})," Human Resource Utilisation"]}),e.jsxs("div",{className:"cmod-hr-grid",children:[e.jsx(xe,{label:"Total Human Resources",value:U(s.total_resources)}),e.jsx(xe,{label:"HR Utilized",value:U(s.resources_utilized)}),e.jsx(xe,{label:"Resource Utilization %",value:typeof h=="number"?`${h}%`:h,accent:!0})]})]}),e.jsxs("div",{className:"cmod-right",children:[e.jsxs("div",{className:"cmod-range",children:[e.jsxs("span",{className:"cmod-range-chip",children:[e.jsx("span",{className:"cmod-range-chip-label",children:"Start Date"}),e.jsx("span",{className:"cmod-range-chip-value",children:Z(s.start_date)||"—"})]}),e.jsx("span",{className:"cmod-range-arrow","aria-hidden":"true",children:"→"}),e.jsxs("span",{className:"cmod-range-chip",children:[e.jsx("span",{className:"cmod-range-chip-label",children:"End Date"}),e.jsx("span",{className:"cmod-range-chip-value",children:Z(s.end_date)||"—"})]}),e.jsx("span",{className:"cmod-range-spacer"}),e.jsxs("div",{className:"cmod-legend",children:[e.jsxs("span",{className:"cmod-legend-item",children:[e.jsx("span",{className:"cmod-dot",style:{background:se}})," Actual"]}),e.jsxs("span",{className:"cmod-legend-item",children:[e.jsx("span",{className:"cmod-dot",style:{background:K}})," Estimated"]})]})]}),e.jsx(va,{points:s.analytics||[],autoSource:{start_date:s.start_date,end_date:s.end_date,estimated_reach:s.estimated_reach,actual_reach:s.actual_reach,estimated_return:s.estimated_return,actual_return:s.actual_return}}),e.jsxs("button",{className:"cmod-btn-insights",onClick:()=>r(!0),children:[e.jsx($e,{size:17})," Campaign Insights"]})]})]})]}),o&&e.jsx(ya,{campaign:s,onClose:()=>r(!1)})]})}const ja=l.lazy(()=>$(()=>import("./MarketingTool-DRa7wf_9.js"),__vite__mapDeps([0,1,2,3,4,5,6]))),O={hero:"https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=1800&q=80",creative:"https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1000&q=75",growth:"https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1000&q=75",media:"https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=1000&q=75",research:"https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=75",case1:"https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1000&q=75",case2:"https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80",case3:"https://images.unsplash.com/photo-1560264280-88b68371db39?auto=format&fit=crop&w=1000&q=75",csr:"https://images.unsplash.com/photo-1593113646773-028c64a8f1b8?auto=format&fit=crop&w=1400&q=75",bizdev:"https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=1000&q=75"};function ka(){const[t,a]=l.useState({});return l.useEffect(()=>{fetch("/api/content").then(o=>o.json()).then(o=>{o.content&&a(o.content)}).catch(()=>{})},[]),t}const Qe=[{stage:"Attention",note:"Creative media & brand marketing get you noticed."},{stage:"Engagement",note:"Retail, social and digital create real interaction."},{stage:"Activation",note:"BTL / TTL / ATL put you in front of the right rooms."},{stage:"Leads",note:"Field campaigns convert interest into qualified pipeline."},{stage:"Partnerships",note:"B2B tie-ups turn pipeline into structured deals."},{stage:"Revenue",note:"Business development closes the loop on growth."}],ue=[{n:"01",tag:"Creative & Brand",headline:"Make your brand impossible to ignore.",body:"Build identity, visibility and communication that gets your brand noticed by the right audience.",services:"Creative Media, Brand Marketing, Retail Branding, Social Media Marketing, Digital Marketing",cta:"Explore Creative & Brand",img:O.creative},{n:"02",tag:"Business Growth",headline:"Turn opportunities into revenue.",body:"We connect marketing activity to the pipeline — qualified leads, B2B tie-ups and revenue opportunities.",services:"Business Development, Revenue Generation, Lead Generation, B2B Tie-ups",cta:"Explore Business Growth",img:O.growth},{n:"03",tag:"Media & Activations",headline:"Put your brand where people are.",body:"From corporate parks to retail aisles and residential communities, we plan and execute activations.",services:"Brand Activation, BTL, TTL, ATL, Corporate Activations, RWA Activations, Retail Activations",cta:"Explore Activations",img:O.media},{n:"04",tag:"Research & Impact",headline:"Understand markets. Create impact.",body:"Field research and CSR programs that help brands make better decisions.",services:"Field Research, Consumer Research, Market Insights, CSR Campaigns",cta:"Explore Research & Impact",img:O.research}],Na=[{title:"Build Brand Awareness",detail:"Reach new audiences and increase visibility through creative media, brand marketing and retail placement designed to get you noticed."},{title:"Generate Leads",detail:"Field and digital campaigns engineered to capture qualified prospects, not just impressions — with clear hand-off to your sales team."},{title:"Increase Revenue",detail:"Marketing activity mapped directly to business opportunities: pipeline, partnerships and measurable commercial outcomes."},{title:"Enter New Markets",detail:"Field research, activations and local partnerships that de-risk expansion into a new city, category or customer segment."},{title:"Build B2B Partnerships",detail:"Strategic tie-ups and business development that turn brand relationships into structured commercial agreements."},{title:"Engage Consumers",detail:"Real-world and digital interactions designed around genuine participation, not passive impressions."}],za=[{key:"ATL",title:"Build mass awareness.",items:"Outdoor · Mass Media · Large-scale campaigns",width:"30%"},{key:"BTL",title:"Create direct engagement.",items:"Activations · Retail · Corporate · Communities",width:"40%"},{key:"TTL",title:"Connect both worlds.",items:"Integrated campaigns · Digital amplification · Offline + online",width:"30%"}],ge=[{client:"Placeholder Client",type:"Corporate Activation",title:"Engaging a distributed tech workforce",challenge:"Low in-person engagement across five tech parks.",solution:"A five-city corporate activation series with live product sampling.",result:"8,000+ employees engaged in six weeks.",img:O.case1},{client:"Placeholder Client",type:"RWA Activation",title:"Reaching families where they live",challenge:"Category awareness was flat in residential catchments.",solution:"Weekend community activations across twenty-plus gated communities.",result:"Strong sampling and sign-up volume across communities.",img:O.case2},{client:"Placeholder Client",type:"Retail Promotion",title:"Driving trial at the shelf",challenge:"A new SKU needed visibility inside high-footfall retail.",solution:"In-mall promoters and branded sampling counters.",result:"Strong footfall-to-trial conversion across malls.",img:O.case3}],_e=[{n:"01",title:"Understand",items:"Business objective, Audience, Market, Challenge"},{n:"02",title:"Strategize",items:"Channel, Creative, Activation, Growth plan"},{n:"03",title:"Execute",items:"Digital, On-ground, Media, Partnerships"},{n:"04",title:"Amplify",items:"Content, Social, Media, B2B opportunities"},{n:"05",title:"Measure",items:"Reach, Leads, Engagement, Business outcomes"}],Sa=["FMCG","Consumer Tech","Healthcare","Fintech","Retail","Food & Beverage","Automotive","Real Estate","Education","D2C","Corporate","Lifestyle"],Ea=["Lead Generation","B2B Partnerships","Business Development","Revenue Opportunities","Market Expansion","Strategic Tie-ups"],Ca=["Third Wave Coffee","Anand Diagnostics","Ceyone","HDFC Bank","IDFC FIRST Bank","Equitas Small Finance Bank","LuLu Mall","Godrej","Life Skill","Decathlon"],Fa=[{title:"Creative Strategy",desc:"Insight-led ideas that build brands"},{title:"On-ground Execution",desc:"Flawless execution where it matters"},{title:"Business Growth",desc:"From engagement to measurable results"}],_a=[{value:"500+",label:"Activations Executed"},{value:"50+",label:"Cities Covered"},{value:"250+",label:"Brands Served"}],Aa=[{cat:"Brand",items:"Creative Media · Brand Marketing · Retail Branding & Placement"},{cat:"Growth",items:"Business Development · Revenue Generation · Lead Generation · B2B Tie-ups"},{cat:"Media",items:"BTL · TTL · ATL · Brand Activation"},{cat:"Digital",items:"Social Media Marketing · Digital Marketing"},{cat:"Insights",items:"Field Research · Market Research"},{cat:"Impact",items:"CSR Campaigns"}],Ta=[{title:"How BTL Marketing Drives Measurable Business Growth",tag:"Strategy"},{title:"ATL vs BTL vs TTL: Choosing the Right Strategy",tag:"Guide"},{title:"How Hyperlocal Marketing Helps Brands Enter New Markets",tag:"Growth"}],La=[{quote:"BTLbro helped us connect with our audience in the right places. The execution was seamless from planning through to on-ground delivery.",name:"Placeholder Name",role:"Marketing Lead, Placeholder Co."},{quote:"Their team thinks about business outcomes, not just campaign metrics. That distinction changed how we brief them.",name:"Placeholder Name",role:"Brand Manager, Placeholder Co."}];function Ra(){const t=l.useRef(null),[a,o]=l.useState(!1);return l.useEffect(()=>{const r=t.current;if(!r)return;const i=new IntersectionObserver(([n])=>{n.isIntersecting&&(o(!0),i.unobserve(r))},{threshold:.12});return i.observe(r),()=>i.disconnect()},[]),[t,a]}function _({children:t,className:a="",delay:o=0,as:r="div"}){const[i,n]=Ra(),c=r;return e.jsx(c,{ref:i,className:`reveal ${n?"reveal-in":""} ${a}`,style:{transitionDelay:`${o}ms`},children:t})}function W({index:t,label:a}){return e.jsxs("div",{className:"section-mark",children:[e.jsx("span",{className:"section-mark-index",children:t}),e.jsx("span",{className:"section-mark-line"}),e.jsx("span",{className:"section-mark-label",children:a})]})}const Da=Fa,Ba=_a,Ia=Ca,Ae=[qe,Ue,ye,Oe];function Ma({cms:t}){var c,d;const a=t.hero||{},o=((c=t.hero_features)==null?void 0:c.items)||(Array.isArray(t.hero_features)?t.hero_features:null)||Da,r=((d=t.hero_stats)==null?void 0:d.items)||(Array.isArray(t.hero_stats)?t.hero_stats:null)||Ba,i=a.hero_image||O.hero,n=a.collage_retail_image||O.case2;return e.jsxs("section",{className:"hero",id:"top",children:[e.jsx("div",{className:"hero-bg","aria-hidden":"true"}),e.jsxs("div",{className:"hero-grid",children:[e.jsxs("div",{className:"hero-left",children:[e.jsxs("span",{className:"hero-eyebrow",children:[e.jsx("span",{className:"hero-eyebrow-dot"}),a.eyebrow||"Your Neighbourhood Marketing Partner"]}),e.jsxs("h1",{className:"hero-heading",children:[e.jsx("span",{className:"hero-heading-line",children:a.headline?a.headline.split(".").slice(0,-1).join(".")+".":"Your Neighbourhood."}),e.jsx("span",{className:"hero-heading-line accent",children:a.headline_accent||"Your Marketing Partner."})]}),e.jsx("p",{className:"hero-copy",children:a.copy||"BTLbro helps brands discover nearby catchments, plan hyperlocal campaigns, and turn neighbourhood attention into measurable growth."}),e.jsxs("div",{className:"hero-ctas",children:[e.jsxs("a",{href:a.cta_primary_link||"#marketing-tool",className:"btn btn-primary btn-lg hero-cta-primary",children:[a.cta_primary||"Plan My Campaign"," ",e.jsx(be,{size:16})]}),e.jsxs("a",{href:a.cta_secondary_link||"#solutions",className:"hero-text-link",children:[a.cta_secondary||"Explore Our Solutions"," ",e.jsx(I,{size:15})]})]}),e.jsx("div",{className:"hero-features",children:o.map((s,h)=>e.jsxs(we.Fragment,{children:[e.jsxs("div",{className:"hero-feature",children:[e.jsx("span",{className:"hero-feature-icon",children:e.jsx($e,{size:18,color:"#F2701D",strokeWidth:1.9})}),e.jsxs("div",{children:[e.jsx("div",{className:"hero-feature-title",children:s.title}),e.jsx("div",{className:"hero-feature-desc",children:s.desc})]})]}),h<o.length-1&&e.jsx("span",{className:"hero-feature-divider"})]},s.title))}),e.jsx("p",{style:{marginTop:14,fontSize:12,color:"#858585",fontFamily:"'Inter', sans-serif"},children:"A Unispirit Ventures initiative"})]}),e.jsx("div",{className:"hero-right",children:e.jsxs("div",{className:"hero-media",children:[e.jsx("span",{className:"hero-media-glow","aria-hidden":"true"}),e.jsx("div",{className:"hero-media-main",children:e.jsx("img",{src:i,alt:"Brand activation"})}),e.jsxs("div",{className:"hero-note",children:[e.jsx("span",{className:"hero-note-label",children:"Digital"}),e.jsx("h4",{children:a.phone_overlay_title||"Digital Amplification"}),e.jsx("p",{children:a.phone_overlay_text||"Extend reach. Drive engagement. Multiply impact."}),e.jsxs("div",{className:"hero-note-socials",children:[e.jsx("span",{children:e.jsx(Be,{size:14})}),e.jsx("span",{children:e.jsx(Ie,{size:14})}),e.jsx("span",{children:e.jsx(Me,{size:14})}),e.jsx("span",{children:e.jsx(De,{size:14})})]})]}),e.jsxs("a",{href:"#work",className:"hero-story",children:[e.jsx("img",{src:n,alt:"Watch our story"}),e.jsx("span",{className:"hero-story-shade","aria-hidden":"true"}),e.jsxs("span",{className:"hero-story-body",children:[e.jsx("span",{className:"hero-story-play",children:e.jsx(kt,{size:14,fill:"currentColor",strokeWidth:0})}),e.jsx("span",{className:"hero-story-title",children:"Watch Our Story"}),e.jsx(be,{size:15,className:"hero-story-arrow"})]})]})]})})]}),e.jsx("div",{className:"hero-stats-band",children:r.map((s,h)=>{const m=Ae[h%Ae.length];return e.jsxs("div",{className:"hero-stat",children:[e.jsx("span",{className:"hero-stat-icon",children:e.jsx(m,{size:20,strokeWidth:1.8})}),e.jsxs("span",{className:"hero-stat-text",children:[e.jsx("span",{className:"hero-stat-value",children:s.value}),e.jsx("span",{className:"hero-stat-label",children:s.label})]})]},s.label)})})]})}function Pa({cms:t}){const a=t.trust||{},o=a.logos||Ia;return e.jsxs("section",{className:"trust",children:[e.jsx("span",{className:"trust-label",children:a.label||"Trusted by ambitious brands across industries"}),e.jsx("div",{className:"trust-marquee",children:e.jsx("div",{className:"trust-marquee-track",children:[...o,...o].map((r,i)=>e.jsx("span",{className:"trust-marquee-item",children:r},i))})})]})}const Oa=600;function $a({campaigns:t,speedSeconds:a=5,onOpenCard:o}){const r=Array.isArray(t)?t:[],i=r.length,n=Math.max(1,parseInt(a,10)||5)*1e3,[c,d]=l.useState(null),[s,h]=l.useState(!1),[m,u]=l.useState(0),[g,v]=l.useState(0),x=l.useRef(null),k=l.useRef([]);if(l.useLayoutEffect(()=>{const f=k.current[0],j=x.current;if(!f||!j)return;const R=()=>{const A=window.getComputedStyle(f);u(f.offsetWidth+parseFloat(A.marginLeft||0)+parseFloat(A.marginRight||0)),v(j.offsetWidth)};R();const z=new ResizeObserver(R);return z.observe(f),z.observe(j),()=>z.disconnect()},[i]),l.useEffect(()=>{d(f=>f===null||f>=i*2?i:f)},[i]),l.useEffect(()=>{if(i<=1)return;const f=setInterval(()=>{d(j=>j===null?j:j+1)},n);return()=>clearInterval(f)},[i,n]),l.useEffect(()=>{if(c===null||c<i*2)return;const f=setTimeout(()=>{h(!0),d(j=>j-i)},Oa+60);return()=>clearTimeout(f)},[c,i]),l.useEffect(()=>{if(!s)return;const f=requestAnimationFrame(()=>h(!1));return()=>cancelAnimationFrame(f)},[s]),i===0)return null;const N=Math.max(3,Math.ceil((g/Math.max(1,m)+4)/Math.max(1,i))),E=[];for(let f=0;f<N;f++)for(let j=0;j<i;j++)E.push(r[j]);const y=c===null?i:c,C=Math.max(0,y*m-Math.max(0,(g-m)/2));return e.jsx("section",{className:"campaign-marquee","aria-label":"Campaign highlights",children:e.jsx("div",{className:"carousel-viewport",ref:x,children:e.jsx("div",{className:"carousel-track",style:{transform:`translate3d(${-C}px, 0, 0)`,transition:s?"none":void 0},children:E.map((f,j)=>{var z,A;const R=j%i;return e.jsxs("article",{className:`carousel-card${j===y?" is-active":""}${o?" is-clickable":""}`,ref:P=>{k.current[j]=P},...o?{role:"button",tabIndex:0,"aria-label":`Open campaign details: ${f.title||"Untitled"}`,onClick:()=>o(f),onKeyDown:P=>{(P.key==="Enter"||P.key===" ")&&(P.preventDefault(),o(f))}}:{},children:[o&&e.jsx("span",{className:"campaign-card-open-hint","aria-hidden":"true",children:"View details →"}),f.image?e.jsx("img",{src:f.image,srcSet:(A=(z=f.image)==null?void 0:z.includes)!=null&&A.call(z,"images.unsplash.com")?`${f.image.replace(/w=\d+/,"w=600")} 600w, ${f.image.replace(/w=\d+/,"w=1000")} 1000w`:void 0,sizes:"(max-width: 768px) 80vw, 320px",alt:f.title||"Campaign",loading:"lazy",decoding:"async"}):e.jsx("div",{className:"campaign-card-fallback","aria-hidden":"true",children:String(R+1).padStart(2,"0")}),e.jsx("div",{className:"campaign-card-shade"}),e.jsxs("div",{className:"campaign-card-text",children:[e.jsx("h4",{children:f.title||""}),f.desc?e.jsx("p",{children:f.desc}):null]})]},j)})})})})}function qa({cms:t}){const[a,o]=l.useState(null),r=t.value_chain||{},i=r.stages||Qe,n=r.trust_names||[];return e.jsxs("section",{className:"growth-line",children:[e.jsx("p",{className:"growth-line-lede",children:r.lede||"BTLbro doesn't stop at advertising. Every engagement moves a brand along the same line —"}),e.jsx("div",{className:"chain",children:i.map((c,d)=>e.jsxs("div",{className:`chain-node ${a===d?"chain-node-active":""}`,onMouseEnter:()=>o(d),onMouseLeave:()=>o(null),children:[e.jsx("span",{className:"chain-index",children:String(d+1).padStart(2,"0")}),e.jsx("span",{className:"chain-stage",children:c.stage}),d<i.length-1&&e.jsx("span",{className:"chain-arrow",children:e.jsx(I,{size:14})})]},c.stage))}),e.jsx("div",{className:"chain-note",children:a!==null?i[a].note:"Hover a stage to see how BTLbro moves you through it."}),e.jsxs("div",{className:"trust-row",children:[e.jsx("span",{className:"mono-label",children:r.trust_label||"Built for brands that want more than impressions"}),e.jsx("div",{className:"trust-names",children:n.map((c,d)=>e.jsx("span",{children:c},d))})]})]})}function Ua({cms:t}){var r;const a=((r=t.pillars)==null?void 0:r.items)||(Array.isArray(t.pillars)?t.pillars:null),o=Array.isArray(a)&&a.length>0?a.map((i,n)=>{var c;return{...ue[n],...i,img:i.image||((c=ue[n])==null?void 0:c.img)}}):ue;return e.jsxs("section",{className:"pillars",id:"solutions",children:[e.jsx(W,{index:"01",label:"Core Solutions"}),e.jsx(_,{children:e.jsx("h2",{className:"section-title",children:"Everything your brand needs to move forward."})}),e.jsx(_,{delay:80,children:e.jsx("p",{className:"section-sub",children:"From creating attention to generating revenue, BTLbro connects marketing, activation and business growth under one roof."})}),e.jsx("div",{className:"pillar-list",children:o.map((i,n)=>{const c=n%2===1;return e.jsxs(_,{className:`pillar-block ${c?"reversed":""}`,children:[e.jsxs("div",{className:"pillar-media",children:[e.jsx("img",{src:i.img,alt:i.headline,loading:"lazy",decoding:"async",width:"1200",height:"800"}),e.jsx("span",{className:"pillar-outline-num",children:i.n||String(n+1).padStart(2,"0")})]}),e.jsxs("div",{className:"pillar-content",children:[e.jsx("span",{className:"mono-label",children:i.tag}),e.jsx("h3",{className:"pillar-headline",children:i.headline}),e.jsx("p",{className:"pillar-body",children:i.body}),e.jsx("p",{className:"pillar-services",children:i.services}),e.jsxs("a",{href:"#capabilities",className:"text-link",children:[i.cta," ",e.jsx(I,{size:15})]})]})]},i.n||n)})})]})}function Wa({cms:t}){var o;const a=((o=t.capability_directory)==null?void 0:o.items)||(Array.isArray(t.capability_directory)?t.capability_directory:null)||Aa;return e.jsxs("section",{className:"capabilities",id:"capabilities",children:[e.jsx(W,{index:"02",label:"Complete Capabilities"}),e.jsx(_,{children:e.jsx("h2",{className:"section-title",children:"One partner. Multiple capabilities."})}),e.jsx("div",{className:"directory",children:a.map((r,i)=>e.jsxs(_,{delay:i*40,className:"directory-row",children:[e.jsx("span",{className:"directory-cat",children:r.cat}),e.jsx("span",{className:"directory-leader"}),e.jsx("span",{className:"directory-items",children:r.items})]},r.cat))})]})}function Ha({cms:t}){var i;const[a,o]=l.useState(0),r=((i=t.outcomes)==null?void 0:i.items)||(Array.isArray(t.outcomes)?t.outcomes:null)||Na;return e.jsxs("section",{className:"outcomes",children:[e.jsx(W,{index:"03",label:"Business Outcomes"}),e.jsx(_,{children:e.jsx("h2",{className:"section-title",children:"What are you trying to achieve?"})}),e.jsxs("div",{className:"outcome-layout",children:[e.jsx("ul",{className:"outcome-list",children:r.map((n,c)=>e.jsx("li",{children:e.jsxs("button",{className:`outcome-item ${a===c?"outcome-item-active":""}`,onClick:()=>o(c),children:[e.jsx("span",{className:"outcome-num",children:String(c+1).padStart(2,"0")}),e.jsx("span",{children:n.title}),e.jsx(I,{size:16,className:"outcome-arrow"})]})},n.title))}),e.jsxs("div",{className:"outcome-detail",children:[e.jsxs("span",{className:"mono-label",children:[String(a+1).padStart(2,"0")," / ",String(r.length).padStart(2,"0")]}),e.jsx("h3",{children:r[a].title}),e.jsx("p",{children:r[a].detail}),e.jsxs("a",{href:"#contact",className:"btn btn-primary",children:["Tell Us Your Goal ",e.jsx(I,{size:15})]})]})]})]})}function Ya({cms:t}){const a=t.channels||{},o=a.items||(Array.isArray(t.channels)?t.channels:null)||za,r=a.statement||"BTLbro plans around the business objective — not around a single channel.",i=o.filter(n=>n.key);return e.jsxs("section",{className:"channels",children:[e.jsx(W,{index:"04",label:"No Channel Boundaries"}),e.jsx(_,{children:e.jsx("h2",{className:"section-title",children:"Marketing without channel boundaries."})}),e.jsx(_,{className:"spectrum-bar",children:i.map(n=>e.jsx("span",{style:{width:n.width||"33%"}},n.key))}),e.jsx("div",{className:"channel-grid",children:i.map((n,c)=>e.jsxs(_,{delay:c*70,className:"channel-col",children:[e.jsx("div",{className:"channel-key",children:n.key}),e.jsx("p",{className:"channel-title",children:n.title}),e.jsx("p",{className:"channel-items",children:n.items})]},n.key))}),e.jsx(_,{className:"channel-statement",children:r})]})}function Ga({cms:t}){var n,c,d;const[a,o]=l.useState(0),r=((n=t.case_studies)==null?void 0:n.items)||(Array.isArray(t.case_studies)?t.case_studies:null),i=Array.isArray(r)&&r.length>0?r.map((s,h)=>{var m;return{...ge[h],...s,img:s.image||((m=ge[h])==null?void 0:m.img)}}):ge;return e.jsxs("section",{className:"work",id:"work",children:[e.jsx(W,{index:"05",label:"Featured Work"}),e.jsx(_,{children:e.jsx("h2",{className:"section-title",children:"Work that creates movement."})}),e.jsx(_,{delay:70,children:e.jsx("p",{className:"section-sub",children:"Placeholder case studies shown for layout — replace with verified BTLbro results."})}),e.jsxs("div",{className:"work-layout",children:[e.jsx("ul",{className:"work-list",children:i.map((s,h)=>e.jsxs("li",{className:`work-row ${a===h?"work-row-active":""}`,onMouseEnter:()=>o(h),children:[e.jsx("span",{className:"work-index",children:String(h+1).padStart(2,"0")}),e.jsxs("div",{className:"work-row-text",children:[e.jsxs("span",{className:"mono-label",children:[s.client," · ",s.type]}),e.jsx("h4",{children:s.title}),e.jsxs("div",{className:"work-row-detail",children:[e.jsxs("p",{children:[e.jsx("span",{children:"Challenge"}),s.challenge]}),e.jsxs("p",{children:[e.jsx("span",{children:"Solution"}),s.solution]}),e.jsxs("p",{children:[e.jsx("span",{children:"Result"}),s.result]})]})]}),e.jsx(be,{size:18,className:"work-row-icon"})]},s.title))}),e.jsx("div",{className:"work-preview",children:e.jsx("img",{src:(c=i[a])==null?void 0:c.img,alt:((d=i[a])==null?void 0:d.title)||"Case study",loading:"lazy",decoding:"async",width:"1200",height:"800"})})]})]})}function Va({cms:t}){const a=t.why_btlbro||{};return e.jsxs("section",{className:"why",children:[e.jsx(W,{index:"06",label:"Why BTLbro"}),e.jsx(_,{children:e.jsx("h2",{className:"section-title",children:a.headline||"Why brands work with BTLbro."})}),e.jsx(_,{className:"why-statement",dangerouslySetInnerHTML:{__html:a.statement||"Brands choose BTLbro for <strong>integrated expertise</strong> — creative, marketing, activation and growth under one roof — backed by <strong>hyperlocal intelligence</strong> across audiences and markets, delivered through <strong>end-to-end execution</strong> from strategy to reporting, guided by <strong> business-first thinking</strong> rather than vanity metrics, supported by a genuine <strong> on-ground network</strong>, and proven with <strong>measurable impact</strong> at every stage."}})]})}function Ja({cms:t}){var r;const a=((r=t.process_steps)==null?void 0:r.items)||(Array.isArray(t.process_steps)?t.process_steps:null),o=Array.isArray(a)&&a.length>0?a.map((i,n)=>({..._e[n],...i})):_e;return e.jsxs("section",{className:"process",children:[e.jsx(W,{index:"07",label:"The BTLbro Method"}),e.jsx(_,{children:e.jsx("h2",{className:"section-title",children:"From brief to business impact."})}),e.jsxs("div",{className:"process-track",children:[o.map((i,n)=>e.jsxs(_,{delay:n*60,className:"process-step",children:[e.jsx("div",{className:"process-num",children:i.n||String(n+1).padStart(2,"0")}),e.jsx("h5",{children:i.title}),e.jsx("p",{children:i.items})]},i.n||n)),e.jsx("div",{className:"process-line"})]})]})}function Xa(){const[t,a]=l.useState("Bengaluru"),o=["Bengaluru","Mumbai","Delhi NCR","Hyderabad","Pune","Chennai"];return e.jsxs("section",{className:"planner",id:"planner",children:[e.jsx(W,{index:"08",label:"Activation & Market Discovery"}),e.jsx(_,{children:e.jsx("h2",{className:"section-title",children:"Where do you want your brand to show up?"})}),e.jsxs(_,{className:"planner-panel",children:[e.jsxs("div",{className:"planner-fields",children:[e.jsxs("div",{className:"planner-field",children:[e.jsxs("label",{htmlFor:"planner-city",children:[e.jsx(Ue,{size:13})," City"]}),e.jsx("select",{id:"planner-city",value:t,onChange:r=>a(r.target.value),children:o.map(r=>e.jsx("option",{children:r},r))})]}),e.jsxs("div",{className:"planner-field",children:[e.jsxs("label",{htmlFor:"planner-audience",children:[e.jsx(ye,{size:13})," Audience"]}),e.jsxs("select",{id:"planner-audience",defaultValue:"Working Professionals",children:[e.jsx("option",{children:"Working Professionals"}),e.jsx("option",{children:"Families & Residents"}),e.jsx("option",{children:"Students"}),e.jsx("option",{children:"Retail Shoppers"})]})]}),e.jsxs("div",{className:"planner-field",children:[e.jsxs("label",{htmlFor:"planner-objective",children:[e.jsx(qe,{size:13})," Objective"]}),e.jsxs("select",{id:"planner-objective",defaultValue:"Lead Generation",children:[e.jsx("option",{children:"Lead Generation"}),e.jsx("option",{children:"Brand Awareness"}),e.jsx("option",{children:"Product Trial"}),e.jsx("option",{children:"Market Entry"})]})]}),e.jsxs("div",{className:"planner-field",children:[e.jsxs("label",{htmlFor:"planner-channel",children:[e.jsx(Nt,{size:13})," Channel"]}),e.jsxs("select",{id:"planner-channel",defaultValue:"BTL Activation",children:[e.jsx("option",{children:"BTL Activation"}),e.jsx("option",{children:"Retail Promotion"}),e.jsx("option",{children:"Digital Amplification"}),e.jsx("option",{children:"Corporate Activation"})]})]}),e.jsxs("div",{className:"planner-field",children:[e.jsxs("label",{htmlFor:"planner-budget",children:[e.jsx(zt,{size:13})," Budget"]}),e.jsxs("select",{id:"planner-budget",defaultValue:"₹1L – ₹5L",children:[e.jsx("option",{children:"₹50K – ₹1L"}),e.jsx("option",{children:"₹1L – ₹5L"}),e.jsx("option",{children:"₹5L – ₹20L"}),e.jsx("option",{children:"₹20L+"})]})]}),e.jsxs("a",{href:"#contact",className:"btn btn-primary planner-cta",children:["Build My Campaign ",e.jsx(I,{size:15})]})]}),e.jsxs("div",{className:"planner-popular",children:[e.jsx("span",{className:"mono-label",children:"Popular Markets"}),e.jsx("div",{children:o.map(r=>e.jsx("button",{className:`chip ${r===t?"chip-active":""}`,onClick:()=>a(r),children:r},r))})]})]})]})}function Ka({cms:t}){var o;const a=((o=t.industries)==null?void 0:o.items)||(Array.isArray(t.industries)?t.industries:null)||Sa;return e.jsxs("section",{className:"industries",children:[e.jsx(W,{index:"09",label:"Industries"}),e.jsx(_,{children:e.jsx("h2",{className:"section-title",children:"Built for ambitious brands."})}),e.jsx(_,{className:"industry-inline",children:a.map((r,i)=>e.jsxs(we.Fragment,{children:[e.jsx("span",{children:r}),i<a.length-1&&e.jsx("span",{className:"industry-sep",children:"/"})]},r))})]})}function Za({cms:t}){const a=t.growth_section||{},o=a.points||Ea;return e.jsx("section",{className:"growth-dark",children:e.jsxs("div",{className:"growth-inner",children:[e.jsxs("div",{className:"growth-text",children:[e.jsx("span",{className:"mono-label mono-label-light",children:a.label||"Beyond Marketing"}),e.jsx("h2",{children:a.headline||"We don't stop at visibility."}),e.jsx("p",{className:"growth-statement",children:a.statement||"We help turn attention into opportunity — and opportunity into business."}),e.jsx("ol",{className:"growth-list",children:o.map((r,i)=>e.jsxs("li",{children:[e.jsx("span",{children:String(i+1).padStart(2,"0")}),r]},r))}),e.jsxs("a",{href:"#contact",className:"btn btn-primary",children:[a.cta||"Explore Growth Solutions"," ",e.jsx(I,{size:15})]})]}),e.jsx("div",{className:"growth-media",children:e.jsx("img",{src:a.image||O.bizdev,alt:"Business development meeting",loading:"lazy",decoding:"async",width:"1200",height:"800"})})]})})}function Qa({cms:t}){const a=t.research||{};return e.jsxs("section",{className:"research",children:[e.jsx("div",{className:"research-media",children:e.jsx("img",{src:a.image||O.research,alt:"Field research team at work",loading:"lazy",decoding:"async",width:"1200",height:"800"})}),e.jsxs("div",{className:"research-text",children:[e.jsx("span",{className:"mono-label",children:a.label||"Research & Insights"}),e.jsx("h2",{className:"section-title",children:a.headline||"Better decisions start with better insights."}),e.jsx("p",{className:"section-sub",children:a.sub||"BTLbro's field research capabilities help brands understand consumers, markets and opportunities before making critical decisions."}),e.jsx("p",{className:"inline-list",children:a.points||"Field Research · Consumer Surveys · Market Validation · Competitor Insights · Location Research · Campaign Feedback"}),e.jsxs("a",{href:"#contact",className:"text-link",children:[a.cta||"Explore Research"," ",e.jsx(I,{size:15})]})]})]})}function er({cms:t}){const a=t.csr||{};return e.jsxs("section",{className:"csr",children:[e.jsx("div",{className:"csr-media",children:e.jsx("img",{src:a.image||O.csr,alt:"CSR community activation",loading:"lazy",decoding:"async",width:"1600",height:"900"})}),e.jsxs("div",{className:"csr-overlay",children:[e.jsx("span",{className:"mono-label mono-label-light",children:"Purpose With Impact"}),e.jsx("h2",{children:a.headline||"Campaigns that create more than visibility."}),e.jsx("p",{children:a.text||"Plan and execute CSR initiatives that connect brands with communities through meaningful, measurable action."}),e.jsx("p",{className:"inline-list inline-list-light",children:a.points||"Community Engagement · Awareness Campaigns · On-ground Execution · Impact Documentation · CSR Communication"}),e.jsxs("a",{href:"#contact",className:"btn btn-outline-light",children:[a.cta||"Explore CSR Campaigns"," ",e.jsx(I,{size:15})]})]})]})}function tr({cms:t}){var i,n,c,d;const a=((i=t.testimonials)==null?void 0:i.items)||(Array.isArray(t.testimonials)?t.testimonials:null)||La,[o,r]=l.useState(0);return e.jsxs("section",{className:"testimonials",children:[e.jsx("span",{className:"mono-label",children:"Trusted Relationships"}),e.jsx(_,{children:e.jsx("h2",{className:"section-title",children:"Real outcomes, told plainly."})}),e.jsx(_,{delay:60,children:e.jsx("p",{className:"section-sub",style:{fontStyle:"italic"},children:"Placeholder quotes shown for layout — replace with verified testimonials."})}),e.jsxs(_,{className:"testimonial-block",children:[e.jsx(St,{size:26,color:"#FF7900"}),e.jsx("p",{className:"testimonial-quote",children:(n=a[o])==null?void 0:n.quote}),e.jsxs("div",{className:"testimonial-footer",children:[e.jsxs("div",{children:[e.jsx("div",{className:"testimonial-name",children:(c=a[o])==null?void 0:c.name}),e.jsx("div",{className:"testimonial-role",children:(d=a[o])==null?void 0:d.role})]}),e.jsxs("div",{className:"testimonial-nav",children:[e.jsx("button",{type:"button","aria-label":"Previous testimonial",onClick:()=>r((o-1+a.length)%a.length),children:e.jsx(Et,{size:16})}),e.jsx("button",{type:"button","aria-label":"Next testimonial",onClick:()=>r((o+1)%a.length),children:e.jsx(Ct,{size:16})})]})]})]})]})}function ar({cms:t}){var o;const a=((o=t.insights)==null?void 0:o.items)||(Array.isArray(t.insights)?t.insights:null)||Ta;return e.jsxs("section",{className:"insights",children:[e.jsx(W,{index:"10",label:"Insights"}),e.jsx(_,{children:e.jsx("h2",{className:"section-title",children:"Ideas for marketers who want results."})}),e.jsx("ul",{className:"insight-list",children:a.map((r,i)=>e.jsxs(_,{as:"li",delay:i*50,className:"insight-row",children:[e.jsx("span",{className:"mono-label",children:r.tag}),e.jsx("h4",{children:r.title}),e.jsx(I,{size:16,className:"insight-arrow"})]},r.title))})]})}function rr({cms:t}){var r;const a=t.final_cta||{},o=(((r=t.value_chain)==null?void 0:r.stages)||Qe).map(i=>i.stage);return e.jsx("section",{className:"final-cta",id:"contact",children:e.jsxs("div",{className:"final-cta-inner",children:[e.jsxs(_,{className:"final-cta-left",children:[e.jsx("span",{className:"mono-label mono-label-onorange",children:a.label||"Got a business challenge?"}),e.jsx("h2",{children:a.headline||"Let's turn it into an opportunity."}),e.jsx("p",{children:a.text||"Whether you need visibility, engagement, leads, partnerships or revenue growth — let's build the right strategy together."}),e.jsxs("div",{className:"final-cta-row",children:[e.jsxs("a",{href:a.cta_primary_link||"/customize",className:"btn btn-white",children:[a.cta_primary||"Customize Campaign"," ",e.jsx(I,{size:16})]}),e.jsxs("a",{href:"#contact",className:"final-cta-link",children:[a.cta_secondary||"Talk to Our Team"," ",e.jsx(I,{size:15})]})]})]}),e.jsx(_,{delay:100,className:"final-cta-chain",children:o.map((i,n)=>e.jsx("span",{className:n===o.length-1?"final-stage final-stage-last":"final-stage",children:i},i))})]})})}function ir({activeTab:t,setActiveTab:a,onNavigate:o}){var v;const[r,i]=l.useState(()=>!sessionStorage.getItem("btl_intro_v2_played")),[n,c]=l.useState("marketing"),d=t??n,s=ka(),[h,m]=l.useState(null),u=l.useCallback(x=>{m(x),fetch("/api/content").then(k=>k.json()).then(k=>{var y,C;const N=(C=(y=k.content)==null?void 0:y.marquee)==null?void 0:C.items;if(!Array.isArray(N))return;const E=N.findIndex(f=>f.title===x.title&&f.image===x.image);E>=0&&m(N[E])}).catch(()=>{})},[]),g=l.useCallback(()=>{sessionStorage.setItem("btl_intro_v2_played","1"),i(!1)},[]);return e.jsxs("div",{className:"btlbro-root",children:[e.jsx("style",{children:nr}),r&&e.jsx(ha,{onComplete:g}),e.jsx("div",{className:"tab-content-fade",children:d==="website"?e.jsxs(e.Fragment,{children:[e.jsxs("main",{id:"main-content",children:[e.jsxs("div",{className:"top",children:[e.jsx(Ma,{cms:s}),e.jsx(Pa,{cms:s})]}),e.jsx($a,{campaigns:((s.marquee&&Array.isArray(s.marquee.items)?s.marquee.items:null)||[]).filter(ua),speedSeconds:((v=s.marquee)==null?void 0:v.speed_seconds)||5,onOpenCard:u}),e.jsx(qa,{cms:s}),e.jsx(Ua,{cms:s}),e.jsx(Wa,{cms:s}),e.jsx(Ha,{cms:s}),e.jsx(Ya,{cms:s}),e.jsx(Ga,{cms:s}),e.jsx(Va,{cms:s}),e.jsx(Ja,{cms:s}),e.jsx(Xa,{}),e.jsx(Ka,{cms:s}),e.jsx(Za,{cms:s}),e.jsx(Qa,{cms:s}),e.jsx(er,{cms:s}),e.jsx(tr,{cms:s}),e.jsx(ar,{cms:s}),e.jsx(rr,{cms:s})]}),e.jsx(aa,{}),e.jsx(wa,{campaign:h,onClose:()=>m(null)})]}):e.jsx("main",{id:"main-content",children:e.jsx(l.Suspense,{fallback:e.jsx("div",{style:{minHeight:"60vh"},"aria-busy":"true"}),children:e.jsx(ja,{onNavigate:o})})})},d)]})}const nr=`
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
`;function fe({status:t,action:a="continue to checkout",onRetry:o}){const r=t==="checking",i=t==="staff",n=t==="empty",c=t==="unavailable",d=r?"Checking your account":i?"Switch to a customer account":n?"Choose a marketing location":c?"We couldn’t check your session":"Sign in to continue",s=r?"We’re getting your checkout ready.":i?"You’re signed in to a BTLbro staff account. Use a customer account to book or customize a campaign.":n?"Select at least one marketing location in the Marketing Tool to start your booking.":c?"Your selections are saved. Try checking your session again.":t==="expired"?"Your session expired. Sign in again to resume with your selections.":`Sign in or create a customer account to ${a}. Your selections will be here when you continue.`;return e.jsx("main",{className:"btl-checkout-gate","aria-busy":r||void 0,children:e.jsx("div",{className:"btl-page-container",children:e.jsxs("div",{className:"btl-checkout-gate-card",children:[e.jsx("span",{className:"btl-checkout-gate-icon",children:e.jsx(Ft,{"aria-hidden":"true",size:22})}),e.jsx("p",{className:"btl-checkout-gate-label",children:"BTLbro · Campaign booking"}),e.jsx("h1",{children:d}),e.jsx("p",{className:"btl-checkout-gate-copy",role:r?"status":void 0,children:s}),e.jsxs("div",{className:"btl-checkout-gate-actions",children:[!r&&!n&&e.jsxs("button",{type:"button",onClick:c?o:()=>window.dispatchEvent(new Event("btl-request-auth")),children:[i?"Use a customer account":c?"Try again":"Sign in or register"," ",e.jsx(I,{size:17,"aria-hidden":"true"})]}),e.jsxs("a",{href:"/",children:[e.jsx(_t,{size:17,"aria-hidden":"true"})," Back to the Marketing Tool"]})]})]})})})}const Te=l.lazy(()=>$(()=>import("./AdminPanel-Butgs9U6.js"),__vite__mapDeps([7,1,8,9,10,11,12,2,4,6]))),or=l.lazy(()=>$(()=>import("./CustomerForm-oGuiVyER.js"),__vite__mapDeps([13,1,3,4]))),sr=l.lazy(()=>$(()=>import("./QuickCheckout-CPJ7Bhp0.js"),__vite__mapDeps([14,1,3,4]))),lr=l.lazy(()=>$(()=>import("./ProductsPage-DV6RIaw-.js"),__vite__mapDeps([15,1,4]))),cr=l.lazy(()=>$(()=>import("./ShopCheckout-DpMMF4wV.js"),__vite__mapDeps([16,1,4]))),Le=l.lazy(()=>$(()=>import("./Dashboard-D2Iny3jT.js"),__vite__mapDeps([17,1,4]))),dr=l.lazy(()=>$(()=>import("./LoginPage-BwxJs9t6.js"),__vite__mapDeps([18,1,4]))),Re=l.lazy(()=>$(()=>import("./ReceeScreen-n_gf2amE.js"),__vite__mapDeps([19,1,12,4]))),pr=l.lazy(()=>$(()=>import("./PaymentDetailsPage-CHoCGbwf.js"),__vite__mapDeps([20,1,8,9,10,11,4]))),mr=l.lazy(()=>$(()=>import("./ClientProjectTracking-DrKlSJJJ.js"),__vite__mapDeps([21,1,2,4,6]))),hr=l.lazy(()=>$(()=>import("./ClientReport-BNmdFm55.js"),__vite__mapDeps([22,1,10,4])));function xr(){const[t,a]=l.useState({path:window.location.pathname,search:window.location.search});return l.useEffect(()=>{const o=()=>a({path:window.location.pathname,search:window.location.search});return window.addEventListener("popstate",o),()=>window.removeEventListener("popstate",o)},[]),t}function ur(t){window.location.pathname+window.location.search!==t&&(window.history.pushState(null,"",t),window.dispatchEvent(new Event("popstate")))}function gr(){const{path:t,search:a}=xr(),o=new URLSearchParams(a).get("tab"),[r,i]=l.useState(o||"marketing"),{count:n,openCart:c}=Qt(),d=t==="/checkout"||t==="/customize",[s,h]=l.useState(0),[m,u]=l.useState(null),g=ce(),v=g?(m==null?void 0:m.token)===g&&(m==null?void 0:m.revision)===s&&(m==null?void 0:m.path)===t?m.status:"checking":"required";l.useEffect(()=>{const y=()=>h(C=>C+1);return window.addEventListener("btl-auth-change",y),window.addEventListener("btl-session-recheck",y),window.addEventListener("storage",y),()=>{window.removeEventListener("btl-auth-change",y),window.removeEventListener("btl-session-recheck",y),window.removeEventListener("storage",y)}},[]),l.useEffect(()=>{if(!d||!g)return;const y=new AbortController,C=f=>{y.signal.aborted||u({token:g,revision:s,status:f,path:t})};return Ge({signal:y.signal}).then(({user:f})=>{C(f!=null&&f.is_team?"staff":f&&f.is_active!==!1?"allowed":"required")}).catch(f=>C(f.status===401?"expired":"unavailable")),()=>y.abort()},[t,d,g,s]),l.useEffect(()=>{o&&i(o)},[o]);const x=l.useCallback(y=>{ur(y)},[]);if(t.startsWith("/track/")){const y=t.slice(7).split("/")[0];let C="";try{C=decodeURIComponent(y)}catch{C=y}return e.jsx(mr,{token:C})}if(t.startsWith("/report/")){const y=t.slice(8).split("/")[0];let C="";try{C=decodeURIComponent(y)}catch{C=y}return e.jsx(hr,{token:C})}if(t==="/login")return e.jsx(dr,{onNavigate:x});if(t==="/recee")return e.jsx(Re,{onNavigate:x});if(t==="/projects"){const y=H();return y&&y.is_team?e.jsx(Te,{}):e.jsx(Le,{onNavigate:x})}if(t==="/payment-details")return e.jsx(pr,{});if(t==="/dashboard"||t==="/admin"){const y=H();return y&&y.is_team?y.role==="recee"?e.jsx(Re,{onNavigate:x}):e.jsx(Te,{}):e.jsx(Le,{onNavigate:x})}const k=d&&v==="allowed"||t==="/shop/checkout",N=t==="/checkout"?"continue to checkout":"customize your campaign",E=t==="/products"?"products":"landing";return e.jsxs(e.Fragment,{children:[!k&&e.jsx(Vt,{activeTab:r,onTabChange:i,page:E,cartCount:n,onCartClick:c,onNavigate:x,campaignAuthAction:d&&["staff","required","expired"].includes(v)?N:null,campaignAuthStatus:v}),d&&v!=="allowed"&&e.jsx(fe,{status:v,action:N,onRetry:()=>h(y=>y+1)}),t==="/customize"&&v==="allowed"&&e.jsx(l.Suspense,{fallback:e.jsx(fe,{status:"checking",action:N}),children:e.jsx(or,{})}),t==="/checkout"&&v==="allowed"&&e.jsx(l.Suspense,{fallback:e.jsx(fe,{status:"checking"}),children:e.jsx(sr,{})}),t==="/products"&&e.jsx(lr,{}),t==="/shop/checkout"&&e.jsx(cr,{}),(!t||t==="/")&&e.jsx(ir,{activeTab:r,setActiveTab:i,onNavigate:x})]})}ve.createRoot(document.getElementById("root")).render(e.jsx(we.StrictMode,{children:e.jsx(Zt,{children:e.jsx(l.Suspense,{fallback:e.jsx("div",{style:{minHeight:"100vh",background:"#F7F6F3"},"aria-busy":"true"}),children:e.jsx(gr,{})})})}));export{zr as C,$ as _,U as a,Sr as b,Z as c,ae as d,H as e,fa as f,ce as g,vr as h,fe as i,e as j,yr as k,qt as l,Ge as m,kr as n,wr as o,oe as p,Ut as q,$t as r,Ye as s,jr as t,Qt as u,Nr as v,Ot as w};
//# sourceMappingURL=index-D62JnyDQ.js.map
