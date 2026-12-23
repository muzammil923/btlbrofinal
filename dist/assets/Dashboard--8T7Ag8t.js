import{e as H,m as J,k as W,j as e,l as X,r as Z,s as G,n as K}from"./index-DBOL2nc4.js";import{r,U as Q,X as V,E as A,a as D,bj as ee,d as ae,aC as se,P,aU as L,aL as b,t as I}from"./vendor-icons-gI_Bd12s.js";import"./vendor-react-Db81ijDJ.js";const _={placed:{bg:"#FFF8E6",color:"#8A6D1A",icon:I,label:"Placed"},paid:{bg:"#E8F5E9",color:"#2E7D32",icon:b,label:"Paid"},pending:{bg:"#FFF8E6",color:"#8A6D1A",icon:I,label:"Pending"},on_confirmation:{bg:"#FFF3E0",color:"#E65100",icon:L,label:"Awaiting Confirmation"},confirmed:{bg:"#E8F5E9",color:"#2E7D32",icon:b,label:"Confirmed"},delivered:{bg:"#E8F5E9",color:"#2E7D32",icon:b,label:"Delivered"},cancelled:{bg:"#FFEBEE",color:"#C62828",icon:L,label:"Cancelled"}};function ne({onNavigate:o}){var C;const[d,c]=r.useState(()=>H()),[q,y]=r.useState([]),[B,j]=r.useState([]),[U,m]=r.useState(!0),[T,u]=r.useState(!1),[n,x]=r.useState("signin"),[i,h]=r.useState({name:"",email:"",password:"",confirmPassword:""}),[w,l]=r.useState(""),[v,g]=r.useState(!1),[k,N]=r.useState(!1),[F,E]=r.useState(!1);r.useEffect(()=>{J().then(a=>c(a.user)).catch(()=>c(null))},[]),r.useEffect(()=>{const a=t=>{var s;c(((s=t.detail)==null?void 0:s.user)??null)};return window.addEventListener("btl-auth-change",a),()=>window.removeEventListener("btl-auth-change",a)},[]),r.useEffect(()=>{if(!d){m(!1);return}m(!0),Promise.all([W().then(a=>y(a.orders||[])).catch(()=>y([])),fetch("/api/orders").then(a=>a.json()).then(a=>{const t=a.orders||[];j(t.filter(s=>s.email===d.email||s.contactEmail===d.email))}).catch(()=>j([]))]).finally(()=>m(!1))},[d]);const Y=async a=>{var t;a.preventDefault(),l(""),g(!0);try{if(n==="register"&&i.password!==i.confirmPassword){l("Passwords don't match"),g(!1);return}if(n==="signin"){const s=await X(i.email,i.password);if(c(s.user),window.dispatchEvent(new CustomEvent("btl-auth-change",{detail:{user:s.user}})),(t=s.user)!=null&&t.is_team){o==null||o(s.user.role==="recee"?"/recee":"/dashboard");return}}else{const s=await Z(i.name,i.email,i.password);G(s.user,s.token),c(s.user),window.dispatchEvent(new CustomEvent("btl-auth-change",{detail:{user:s.user}}))}u(!1),h({name:"",email:"",password:"",confirmPassword:""}),N(!1),E(!1)}catch(s){l(s.message||"Something went wrong")}finally{g(!1)}},M=async()=>{await K(),c(null),window.dispatchEvent(new CustomEvent("btl-auth-change",{detail:{user:null}}))};if(!d)return e.jsxs(e.Fragment,{children:[e.jsx("style",{children:O}),e.jsxs("div",{className:"dash-root",children:[e.jsxs("div",{className:"dash-auth-required",children:[e.jsx("div",{className:"dash-auth-icon",children:e.jsx(Q,{size:48})}),e.jsx("h2",{children:"Sign in to view your orders"}),e.jsx("p",{children:"You need an account to track your bookings and order history."}),e.jsx("button",{className:"dash-auth-btn",onClick:()=>u(!0),children:"Sign In / Register"})]}),T&&e.jsx("div",{className:"auth-overlay",onClick:()=>u(!1),children:e.jsxs("div",{className:"auth-modal",onClick:a=>a.stopPropagation(),children:[e.jsx("button",{className:"auth-close",onClick:()=>u(!1),children:e.jsx(V,{size:18})}),e.jsx("div",{className:"auth-brand",children:e.jsx("div",{className:"auth-brand-text",children:e.jsxs("span",{className:"auth-brand-name",children:["BTL",e.jsx("span",{style:{color:"#F2701D"},children:"bro"})]})})}),e.jsx("h2",{className:"auth-title",children:n==="signin"?"Welcome back":"Create your account"}),e.jsx("p",{className:"auth-subtitle",children:n==="signin"?"Sign in to track orders and manage your bookings.":"Join BTLbro to start your marketing journey."}),e.jsxs("div",{className:"auth-tabs",children:[e.jsx("button",{className:`auth-tab ${n==="signin"?"auth-tab-active":""}`,onClick:()=>{x("signin"),l("")},children:"Sign In"}),e.jsx("button",{className:`auth-tab ${n==="register"?"auth-tab-active":""}`,onClick:()=>{x("register"),l("")},children:"Register"})]}),e.jsxs("form",{className:"auth-form",onSubmit:Y,children:[e.jsx("div",{className:`auth-field-group ${n==="register"?"auth-field-group-open":""}`,children:e.jsxs("div",{className:"auth-field",children:[e.jsx("label",{className:"auth-label",children:"Full Name"}),e.jsx("input",{className:"auth-input",type:"text",placeholder:"Priya Sharma",value:i.name,onChange:a=>h(t=>({...t,name:a.target.value})),required:!0})]})}),e.jsxs("div",{className:"auth-field",children:[e.jsx("label",{className:"auth-label",children:"Email"}),e.jsx("input",{className:"auth-input",type:"email",placeholder:"you@example.com",value:i.email,onChange:a=>h(t=>({...t,email:a.target.value})),required:!0})]}),e.jsxs("div",{className:"auth-field",children:[e.jsx("label",{className:"auth-label",children:"Password"}),e.jsxs("div",{className:"auth-input-wrap",children:[e.jsx("input",{className:"auth-input auth-input-pass",type:k?"text":"password",placeholder:"Min 6 characters",value:i.password,onChange:a=>h(t=>({...t,password:a.target.value})),required:!0,minLength:6}),e.jsx("button",{type:"button",className:"auth-eye",onClick:()=>N(a=>!a),tabIndex:-1,children:k?e.jsx(A,{size:18}):e.jsx(D,{size:18})})]})]}),e.jsx("div",{className:`auth-field-group ${n==="register"?"auth-field-group-open":""}`,children:e.jsxs("div",{className:"auth-field",children:[e.jsx("label",{className:"auth-label",children:"Confirm Password"}),e.jsxs("div",{className:"auth-input-wrap",children:[e.jsx("input",{className:"auth-input auth-input-pass",type:F?"text":"password",placeholder:"Re-enter password",value:i.confirmPassword,onChange:a=>h(t=>({...t,confirmPassword:a.target.value})),required:!0,minLength:6}),e.jsx("button",{type:"button",className:"auth-eye",onClick:()=>E(a=>!a),tabIndex:-1,children:F?e.jsx(A,{size:18}):e.jsx(D,{size:18})})]})]})}),w&&e.jsx("div",{className:"auth-error",children:w}),e.jsx("button",{className:"auth-submit",type:"submit",disabled:v,children:v?"Please wait...":n==="signin"?"Sign In":"Create Account"})]}),e.jsx("p",{className:"auth-footer",children:n==="signin"?e.jsxs(e.Fragment,{children:["Don't have an account? ",e.jsx("button",{className:"auth-link",onClick:()=>{x("register"),l("")},children:"Create one"})]}):e.jsxs(e.Fragment,{children:["Already have an account? ",e.jsx("button",{className:"auth-link",onClick:()=>{x("signin"),l("")},children:"Sign in"})]})})]})})]})]});const z=[...q.map(a=>({...a,_type:"shop"})),...B.map(a=>({...a,_type:"campaign"}))].sort((a,t)=>new Date(t.created_at)-new Date(a.created_at));return e.jsxs(e.Fragment,{children:[e.jsx("style",{children:O}),e.jsx("div",{className:"dash-root",children:e.jsxs("div",{className:"dash-container",children:[e.jsxs("div",{className:"dash-header",children:[e.jsxs("button",{className:"dash-back",onClick:()=>o==null?void 0:o("/"),children:[e.jsx(ee,{size:18})," Back"]}),e.jsx("h1",{children:"My Account"})]}),e.jsxs("div",{className:"dash-grid",children:[e.jsxs("div",{className:"dash-sidebar",children:[e.jsxs("div",{className:"dash-profile",children:[e.jsx("div",{className:"dash-avatar",children:(C=d.name)==null?void 0:C.split(" ").map(a=>a[0]).join("").toUpperCase().slice(0,2)}),e.jsx("div",{className:"dash-name",children:d.name}),e.jsxs("div",{className:"dash-email",children:[e.jsx(ae,{size:14})," ",d.email]}),e.jsxs("div",{className:"dash-since",children:[e.jsx(se,{size:14})," Member since ",new Date(d.created_at||Date.now()).toLocaleDateString("en-IN",{month:"short",year:"numeric"})]})]}),e.jsx("button",{className:"dash-logout-btn",onClick:M,children:"Sign Out"})]}),e.jsxs("div",{className:"dash-main",children:[e.jsxs("h2",{children:[e.jsx(P,{size:20})," Order History"]}),U?e.jsx("div",{className:"dash-empty",children:"Loading orders..."}):z.length===0?e.jsxs("div",{className:"dash-empty",children:[e.jsx(P,{size:40}),e.jsx("p",{children:"No orders yet"}),e.jsx("button",{className:"dash-shop-btn",onClick:()=>o==null?void 0:o("/products"),children:"Browse Products"})]}):e.jsx("div",{className:"dash-orders",children:z.map((a,t)=>{const s=_[a.status||a.payment_status]||_.placed,$=s.icon,S=a.total||a.totalAmount||0,f=a.items||a.selectedLocations||[];return e.jsxs("div",{className:"dash-order-card",children:[e.jsxs("div",{className:"dash-order-top",children:[e.jsxs("div",{children:[e.jsxs("span",{className:"dash-order-id",children:["#",a._type==="shop"?"SH-":"CM-",a.id]}),e.jsx("span",{className:"dash-order-type",children:a._type==="shop"?"Product Order":"Campaign Order"})]}),e.jsxs("span",{className:"dash-order-status",style:{background:s.bg,color:s.color},children:[e.jsx($,{size:14})," ",s.label]})]}),e.jsxs("div",{className:"dash-order-items",children:[f.slice(0,3).map((p,R)=>e.jsxs("span",{className:"dash-order-item",children:[p.name||p.product_id||p.fullName||"Item",p.qty>1?` ×${p.qty}`:""]},R)),f.length>3&&e.jsxs("span",{className:"dash-order-item",children:["+",f.length-3," more"]})]}),e.jsxs("div",{className:"dash-order-bottom",children:[e.jsx("span",{className:"dash-order-date",children:new Date(a.created_at).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}),S>0&&e.jsxs("span",{className:"dash-order-total",children:["₹",S.toLocaleString("en-IN")]})]})]},a.id||t)})})]})]})]})})]})}const O=`
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

.dash-root {
  --orange: #F2701D;
  --ink: #161616;
  --sec: #656565;
  --muted: #949494;
  --border: #E7E2D8;
  font-family: 'Inter', sans-serif;
  color: var(--ink);
  background: #FAF9F7;
  min-height: calc(100vh - 73px);
  padding: 32px 24px;
}
.dash-root * { box-sizing: border-box; }
.dash-root button { font-family: inherit; cursor: pointer; background: none; border: none; }

.dash-container { max-width: 1000px; margin: 0 auto; }

.dash-header { display: flex; align-items: center; gap: 16px; margin-bottom: 28px; }
.dash-header h1 { font-size: 24px; font-weight: 700; }
.dash-back {
  display: flex; align-items: center; gap: 6px;
  padding: 8px 16px; border-radius: 999px;
  background: #fff; border: 1.5px solid var(--border);
  font-size: 13px; font-weight: 600; color: var(--sec);
  transition: all 0.15s ease;
}
.dash-back:hover { border-color: var(--ink); color: var(--ink); }

.dash-grid { display: grid; grid-template-columns: 260px 1fr; gap: 24px; }
@media (max-width: 768px) { .dash-grid { grid-template-columns: 1fr; } }

.dash-sidebar { display: flex; flex-direction: column; gap: 16px; }
.dash-profile {
  background: #fff; border-radius: 16px; padding: 28px;
  text-align: center; border: 1px solid var(--border);
}
.dash-avatar {
  width: 64px; height: 64px; border-radius: 999px;
  background: var(--orange); color: #fff;
  font-size: 22px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 12px;
}
.dash-name { font-size: 18px; font-weight: 700; margin-bottom: 4px; }
.dash-email, .dash-since {
  display: flex; align-items: center; justify-content: center; gap: 6px;
  font-size: 13px; color: var(--muted); margin-top: 4px;
}
.dash-logout-btn {
  width: 100%; padding: 12px; border-radius: 10px;
  background: #fff; border: 1.5px solid var(--border);
  font-size: 14px; font-weight: 600; color: var(--sec);
  transition: all 0.15s ease;
}
.dash-logout-btn:hover { border-color: #E53E3E; color: #E53E3E; }

.dash-main h2 {
  display: flex; align-items: center; gap: 8px;
  font-size: 18px; font-weight: 700; margin-bottom: 16px;
}
.dash-empty {
  background: #fff; border-radius: 16px; padding: 48px 24px;
  text-align: center; color: var(--muted);
  border: 1px solid var(--border);
}
.dash-empty p { margin: 12px 0 20px; font-size: 15px; }
.dash-shop-btn {
  padding: 10px 24px; border-radius: 999px;
  background: var(--orange); color: #fff;
  font-size: 14px; font-weight: 600;
  transition: background 0.15s ease;
}
.dash-shop-btn:hover { background: #d8620f; }

.dash-orders { display: flex; flex-direction: column; gap: 12px; }
.dash-order-card {
  background: #fff; border-radius: 14px; padding: 18px 20px;
  border: 1px solid var(--border);
  transition: box-shadow 0.15s ease;
}
.dash-order-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.06); }
.dash-order-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
.dash-order-id { font-weight: 700; font-size: 14px; margin-right: 8px; }
.dash-order-type { font-size: 12px; color: var(--muted); }
.dash-order-status {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 4px 12px; border-radius: 999px;
  font-size: 12px; font-weight: 600;
}
.dash-order-items { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
.dash-order-item {
  padding: 4px 10px; border-radius: 6px;
  background: #F5F5F5; font-size: 12.5px; color: var(--sec);
}
.dash-order-bottom { display: flex; justify-content: space-between; align-items: center; }
.dash-order-date { font-size: 12.5px; color: var(--muted); }
.dash-order-total { font-size: 15px; font-weight: 700; color: var(--ink); }

.auth-overlay {
  position: fixed; inset: 0; z-index: 9998;
  background: rgba(0,0,0,0.5); backdrop-filter: blur(8px);
  display: flex; align-items: center; justify-content: center;
  /* The overlay scrolls so a tall modal (register tab on a short phone) is
     never clipped with its close button out of reach. */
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
  transition: grid-template-rows 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease;
  opacity: 0;
}
.auth-field-group > * { overflow: hidden; }
.auth-field-group-open {
  grid-template-rows: 1fr;
  opacity: 1;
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
.dash-auth-required {
  max-width: 400px; margin: 80px auto; text-align: center;
  background: #fff; border-radius: 18px; padding: 40px 32px;
  border: 1px solid var(--border);
}
.dash-auth-icon { color: var(--muted); margin-bottom: 16px; }
.dash-auth-required h2 { font-size: 20px; font-weight: 700; margin-bottom: 8px; }
.dash-auth-required p { font-size: 14px; color: var(--sec); margin-bottom: 24px; }
.dash-auth-btn {
  padding: 12px 28px; border-radius: 999px;
  background: var(--orange); color: #fff;
  font-size: 15px; font-weight: 600;
  transition: background 0.15s ease;
  /* 12px padding + 15px line-height lands at 43px, a hair under the 44px
     touch-target floor. min-height decouples the tap area from the type. */
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.dash-auth-btn:hover { background: #d8620f; }
.dash-auth-btn:focus-visible { outline: 2px solid var(--orange); outline-offset: 2px; }
`;export{ne as default};
//# sourceMappingURL=Dashboard--8T7Ag8t.js.map
