import{j as e,i as He,_ as qe,h as me}from"./index-D8ZOvORS.js";import{r as c,N as De,w as Je,J as Be,U as Ye,B as Ge,d as Ve,b as Ke,u as Pe,ah as Qe,V as ue,aN as he,x as Xe,X as Ze}from"./vendor-icons-Ccj39ehM.js";import{c as fe,a as et}from"./catchmentCatalog-CQEqclQx.js";import"./vendor-react-DIdXL3l8.js";const Z=1;function Ie(l){return String(l||"").replace(/\b\w/g,m=>m.toUpperCase())}function P(l){const m=parseFloat(String(l??"").replace(/[₹,\s]/g,""));return Number.isNaN(m)?0:m}function tt(l){const[m,y]=c.useState("");return c.useEffect(()=>{let b=!1;if(!l){y("");return}return qe(()=>import("./browser-BJzWpxwN.js").then(u=>u.b),[]).then(u=>(u.default||u).toDataURL(l,{width:320,margin:2})).then(u=>{b||y(u)}).catch(()=>{b||y("")}),()=>{b=!0}},[l]),m}function I(l){const m=[];if(l&&l.services&&typeof l.services=="object")return Object.entries(l.services).forEach(([b,u])=>{const S=String(b).toLowerCase().trim();S&&m.push({key:S,label:Ie(S),price:P(u)})}),m;const y={"digital promotion":P(l==null?void 0:l.digital_promotion),"lift promotion":P(l==null?void 0:l.lift_promotion),"stall space":P(l==null?void 0:l.stall_space),"digital screen":P(l==null?void 0:l.digital_screen),"notice board":P(l==null?void 0:l.notice_board)};return Object.entries(y).forEach(([b,u])=>m.push({key:b,label:Ie(b),price:u})),m}const ct=()=>{var ze,Ee;const l=new URLSearchParams(window.location.search),m=((ze=l.get("locations"))==null?void 0:ze.split(","))||[],y=((Ee=l.get("categories"))==null?void 0:Ee.split(","))||[],[b]=c.useState(()=>{try{const t=JSON.parse(sessionStorage.getItem("btl_checkout_data")||"[]");return Array.isArray(t)?t:[]}catch{return[]}}),[u]=c.useState(()=>sessionStorage.getItem("btl_checkout_pincode")||""),[S]=c.useState(()=>{try{return JSON.parse(sessionStorage.getItem("btl_checkout_context")||"{}")||{}}catch{return{}}}),U=`btl_campaign_draft:${b.map(t=>t==null?void 0:t.id).join(",")}`,[A]=c.useState(()=>{try{return JSON.parse(sessionStorage.getItem(U)||"{}")||{}}catch{return{}}}),[M,Ae]=c.useState({per_location_price:0,agency_fee:10,min_booking:999}),[T,Te]=c.useState({enabled:!1,key_id:""});c.useEffect(()=>{fetch("/api/settings").then(t=>t.json()).then(t=>{var o;t.settings&&Ae({per_location_price:typeof t.settings.per_location_price=="number"?t.settings.per_location_price:0,agency_fee:typeof t.settings.agency_fee=="number"?t.settings.agency_fee:10,min_booking:typeof((o=t.settings.payment)==null?void 0:o.min_booking)=="number"?t.settings.payment.min_booking:999})}).catch(()=>{}),fetch("/api/payments/config").then(t=>t.json()).then(t=>{t&&Te(t)}).catch(()=>{})},[]);const[_,ot]=c.useState(()=>{if(A.services)return A.services;try{const t=JSON.parse(sessionStorage.getItem("btl_checkout_data")||"[]"),o={};return t.forEach(s=>{const a=s.id!=null?s.id:s.name;a!=null&&s.serviceSelections&&typeof s.serviceSelections=="object"&&(o[a]={...s.serviceSelections})}),o}catch{return{}}}),H=b.filter(t=>t&&!t.isCenter&&t.id!=null&&t.id!=="searched_center"&&fe(t.type)&&String(t.fullName||t.name||"").trim()),ee=[...new Set(H.map(t=>fe(t.type)))],C=ee.map(et).join(", "),x=(!m.length||m.length===H.length&&new Set(m).size===m.length&&m.every(t=>H.some(o=>String(o.id)===t)))&&(!y.length||y.length===ee.length&&new Set(y).size===y.length&&y.every(t=>ee.includes(t)))?H:[],p=x.length,[g,L]=c.useState(A.step===2?2:1),[h,_e]=c.useState(A.form||{name:"",email:"",phone:"",business:""}),[k,Le]=c.useState(A.paymentMethod||"upi"),[q,z]=c.useState(!1),[E,ge]=c.useState({}),[te,xe]=c.useState({}),[oe,We]=c.useState(!1),[F,ne]=c.useState(!1),[D,J]=c.useState(null),[r,se]=c.useState(null),[ye,W]=c.useState(""),R=c.useRef(null),j=c.useRef(null),O=c.useRef(!1),[be,je]=c.useState(!1),ke=tt((r==null?void 0:r.intentUri)||"");c.useEffect(()=>{p&&(g===3?sessionStorage.removeItem(U):sessionStorage.setItem(U,JSON.stringify({step:g,form:h,services:_,paymentMethod:k})))},[U,p,g,h,_,k]),c.useEffect(()=>{if(T.enabled&&p&&!document.getElementById("razorpay-script")){const t=document.createElement("script");t.id="razorpay-script",t.src="https://checkout.razorpay.com/v1/checkout.js",t.async=!0,document.body.appendChild(t)}},[T.enabled,p]);const Re=M.per_location_price,Y=x.some(t=>I(t).some(o=>o.price>0))?0:Re,w=Y*p*Z;let v=0;const N={},ae=[],ve=[],Se=new Set;x.forEach(t=>{I(t).forEach(o=>{Se.has(o.key)||(Se.add(o.key),ve.push({key:o.key,label:o.label}))})}),x.forEach(t=>{const o=t.id||t.name,s=_[o]||{},a=[],i={};I(t).forEach(d=>{i[d.key]=d.price}),ve.forEach(({key:d,label:de})=>{const X=i[d]??0;if(X<=0){a.push({key:d,label:de,price:0,totalPrice:0,selected:!1,unavailable:!0});return}const pe=X*Z,Fe=s[d]===!0;a.push({key:d,label:de,price:X,totalPrice:pe,selected:Fe}),Fe&&(v+=pe,N[d]||(N[d]={count:0,price:X,total:0,label:de}),N[d].count+=1,N[d].total+=pe)}),ae.push({name:t.name||t.fullName,promos:a,hasSheetPrices:a.length>0})});const G=M.agency_fee,V=Math.round((w+v)*G/100),we=w+v+V,K=Math.round(we*.18),B=we+K,f=M.min_booking>0?M.min_booking:999;function Q(t){_e({...h,[t.target.name]:t.target.value})}function ie(t,o){const s=String(o||"").trim();return t==="name"?s?"":"Please enter your full name":t==="email"?s?/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)?"":"Please enter a valid email address":"Please enter your email address":t==="phone"?s?String(s).replace(/\D/g,"").length>=10?"":"Please enter a valid phone number":"Please enter your phone number":""}const Oe=["name","email","phone"].every(t=>!ie(t,h[t]));function re(t){const{name:o,value:s}=t.target;xe(a=>({...a,[o]:!0})),ge(a=>({...a,[o]:ie(o,s)}))}function $e(t){t.preventDefault();const o={name:"",email:"",phone:""};for(const s in o)o[s]=ie(s,h[s]);ge(o),We(!0),xe({name:!0,email:!0,phone:!0}),!Object.values(o).some(Boolean)&&L(2)}function Ue(){if(!p||q)return;z(!0);const t=f;if(T.enabled&&T.key_id){fetch("/api/payments/create-order",{method:"POST",headers:me(),body:JSON.stringify({amount:t,currency:"INR",selections:ce().selections})}).then(async o=>(o.status===401&&window.dispatchEvent(new Event("btl-session-recheck")),o.json())).then(o=>{if(o.error)throw new Error(o.error);new window.Razorpay({key:T.key_id,amount:o.amount,currency:o.currency,name:"BTLbro",description:`Campaign Booking — ₹${t}`,order_id:o.order_id,handler:function(a){fetch("/api/payments/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(a)}).then(async i=>{const d=await i.json();if(!i.ok||!d.verified)throw new Error(d.error||"Payment verification is pending.");await Me(a.razorpay_payment_id)}).catch(i=>W(i.message))},prefill:{name:h.name,email:h.email,contact:h.phone},theme:{color:"#F2701D"}}).open(),z(!1)}).catch(o=>{z(!1),W(o.message||"We couldn't start the payment. Please try again.")});return}W(""),fetch("/api/checkout/pay",{method:"POST",headers:me(),body:JSON.stringify(ce())}).then(o=>(o.status===401&&window.dispatchEvent(new Event("btl-session-recheck")),o.json().then(s=>({ok:o.ok,d:s})))).then(({ok:o,d:s})=>{if(!o)throw new Error((s==null?void 0:s.error)||"Payment could not be started");se({leadId:s.lead_id,amount:s.amount,reference:s.reference,intentUri:s.intent_uri,payu:s.payu,status:"awaiting"}),s.payment_error&&W(s.payment_error),z(!1),s.intent_uri?Ce(s.reference):L(3)}).catch(o=>{z(!1),W(o.message||"Payment could not be started. Please try again.")})}function $(){if(R.current&&(clearInterval(R.current),R.current=null),j.current){try{j.current.close()}catch{}j.current=null}}function Ne(t){!t||!t.status||(se(o=>{if(!o)return o;const s=typeof t.amount=="number"&&t.amount>0?t.amount:o.amount,a=t.intent_uri||o.intentUri;return o.status===t.status&&o.amount===s&&o.intentUri===a?o:{...o,status:t.status,amount:s,intentUri:a}}),t.status==="paid"?(O.current=!0,$(),L(3)):(t.status==="failed"||t.status==="cancelled")&&(O.current=!0,$()))}function le(t){if(R.current)return;let o=0;const s=()=>{o+=1,fetch(`/api/checkout/status/${encodeURIComponent(t)}`).then(a=>a.json()).then(a=>Ne(a)).catch(()=>{}),o>=360&&($(),je(!0))};s(),R.current=setInterval(s,5e3)}function Ce(t){if($(),O.current=!1,je(!1),typeof window<"u"&&"EventSource"in window){let o=null;try{o=new EventSource(`/api/checkout/status/stream/${encodeURIComponent(t)}`)}catch{o=null}if(o){j.current=o;let s=!1;const a=setTimeout(()=>{if(!s&&!O.current){if(j.current){try{j.current.close()}catch{}j.current=null}le(t)}},8e3);o.onmessage=i=>{s=!0,clearTimeout(a);try{Ne(JSON.parse(i.data))}catch{}},o.onerror=()=>{if(clearTimeout(a),!O.current){if(j.current){try{j.current.close()}catch{}j.current=null}le(t)}};return}}le(t)}c.useEffect(()=>()=>{$()},[]);function ce(){return{businessName:h.business,contactName:h.name,email:h.email,phone:h.phone,category:C,locations:p.toString(),radius:String(S.radius||5),pincode:u||"N/A",zone:"",duration:`${Z} month`,startDate:"",message:"",budget:"",selectedLocations:x.map(t=>{const o=t.id||t.name,s=_[o]||{},a={};I(t).forEach(d=>{d.price>0&&s[d.key]!==!1&&(a[d.label]=d.price)});const i={};return I(t).forEach(d=>{i[d.label]=d.price}),{name:t.fullName||t.name,type:t.type,lat:t.lat,lng:t.lng,promotions:a,prices:i,source:t.source==="from google"?"from google":"inhouse"}}),invoice:{locationCost:w,promoCost:v,agencyFee:V,agencyFeePercent:G,gst:K,total:B,perLocation:Y,promoBreakdown:N},selections:x.map(t=>{const o=t.id||t.name,s=_[o]||{};return{locationId:String(t.id),categoryId:fe(t.type),services:I(t).filter(a=>s[a.key]===!0).map(a=>a.key)}}),duration_months:Z,paymentMethod:k}}async function Me(t){const o={...ce(),amountPaid:f,razorpay_payment_id:t},s=await fetch("/api/leads",{method:"POST",headers:me(),body:JSON.stringify(o)}),a=await s.json();if(!s.ok)throw new Error(a.error||"Your booking could not be saved.");se({status:"paid",amount:f,reference:t}),z(!1),L(3)}return p?e.jsxs("div",{className:"checkout-page",style:n.page,children:[e.jsx("header",{className:"btl-page-header",style:n.header,children:e.jsx("div",{className:"btl-header-inner",style:n.headerInner,children:e.jsxs("a",{href:"/",style:n.logo,children:[e.jsx("div",{style:n.logoIcon,children:"B"}),e.jsx("span",{style:n.logoText,children:"BTL Bro"})]})})}),e.jsxs("main",{className:"checkout-page-container",children:[e.jsx("div",{className:"checkout-progress-wrapper",children:e.jsx("div",{className:"checkout-progress",role:"progressbar","aria-valuemin":1,"aria-valuemax":3,"aria-valuenow":g,"aria-label":`Step ${g} of 3`,children:e.jsxs("div",{className:"progress-steps",children:[e.jsx("span",{className:`step-connector connector-1${g>=2?" completed":""}`,"aria-hidden":"true"}),e.jsx("span",{className:`step-connector connector-2${g>=3?" completed":""}`,"aria-hidden":"true"}),["Details","Payment","Done"].map((t,o)=>{const s=o+1,a=s<g?"completed":s===g?"active":"inactive";return e.jsxs("div",{className:`progress-step ${a}`,children:[e.jsx("div",{className:`step-circle ${a}`,children:s}),e.jsx("span",{className:"step-label",children:t})]},t)})]})})}),e.jsxs("div",{className:"checkout-layout btl-two-col",style:n.twoCol,children:[e.jsxs("div",{style:n.leftCol,children:[g===1&&e.jsxs("div",{className:"checkout-card",style:n.card,children:[e.jsxs("button",{onClick:()=>{window.location.href="/"},style:n.backLink,className:"co-back",children:[e.jsx(De,{size:16})," Back to Search"]}),e.jsxs("div",{style:n.cardHeader,className:"co-intro",children:[e.jsx(Je,{size:28,color:"#F2701D",className:"co-intro-icon"}),e.jsxs("div",{style:{minWidth:0},children:[e.jsx("h1",{style:n.title,className:"co-title",children:"Quick Checkout"}),e.jsxs("p",{style:n.subtitle,className:"co-sub",children:[p," ",C," location",p===1?"":"s"," selected",u?` · Search origin: ${u}`:"",S.radius?` · ${S.radius} km radius`:""]})]})]}),x.length>0&&e.jsxs("div",{className:"co-locs-section",style:{marginBottom:20},children:[e.jsx("div",{style:n.sectionTitle,className:"co-section-title",children:"Selected Locations"}),e.jsx("div",{className:"co-loc-list",style:{border:"1px solid #E7E2D8",borderRadius:10,overflow:"hidden"},children:x.map((t,o)=>{const a=(ae[o]||{promos:[]}).promos.filter(i=>i.selected);return e.jsxs("div",{className:"co-loc-row",role:"button",tabIndex:0,onClick:()=>J(o),onKeyDown:i=>{(i.key==="Enter"||i.key===" ")&&(i.preventDefault(),J(o))},style:{padding:"12px 16px",borderBottom:o<x.length-1?"1px solid #F0EDE8":"none"},children:[e.jsxs("div",{className:"co-loc-main",style:{display:"flex",alignItems:"center",gap:12,marginBottom:a.length>0?8:0},children:[e.jsx("div",{style:{width:26,height:26,borderRadius:8,background:"#FFF4EC",color:"#F2701D",fontSize:12,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0},children:o+1}),e.jsxs("div",{style:{flex:1,minWidth:0},children:[e.jsx("div",{className:"co-loc-name",style:{fontSize:13,fontWeight:600,color:"#161616"},children:t.name||t.fullName}),e.jsxs("div",{className:"co-loc-meta",style:{fontSize:11,color:"#949494",textTransform:"capitalize"},children:[t.type,t.sheetDistance>0?` • ${t.sheetDistance} km`:t.distance>0?` • ${t.distance.toFixed(1)} km`:""]})]}),e.jsx(Be,{size:18,color:"#C9C2B4",className:"co-loc-chevron mobile-only"})]}),a.length>0&&e.jsx("div",{className:"co-loc-promos",style:{display:"flex",gap:6,flexWrap:"wrap",paddingLeft:38},children:a.map(i=>e.jsxs("span",{style:{padding:"4px 10px",borderRadius:6,background:i.price>0?"#FFF4EC":"#F5F3EE",border:`1px solid ${i.price>0?"#F2701D":"#E2DDD2"}`,color:i.price>0?"#F2701D":"#8A8377",fontSize:11,fontWeight:600,fontFamily:"'Inter', sans-serif"},children:[i.label,i.price>0?`: ₹${i.price.toLocaleString()}`:""]},i.key))})]},t.id||o)})})]}),e.jsxs("form",{onSubmit:$e,noValidate:!0,children:[e.jsx("div",{style:n.sectionTitle,className:"co-section-title",children:"Your Details"}),e.jsxs("div",{className:"btl-form-grid checkout-form-grid",style:n.formGrid,children:[e.jsxs("div",{className:"co-field",style:n.field,children:[e.jsx("label",{style:n.label,className:"co-label",children:"Full Name *"}),e.jsxs("div",{style:n.inputWrap,className:"co-input-wrap",children:[e.jsx(Ye,{size:16,color:"#949494"}),e.jsx("input",{name:"name",value:h.name,onChange:Q,onBlur:re,autoComplete:"name",style:n.input,className:"co-input",placeholder:"John Doe",required:!0})]}),(te.name||oe)&&E.name&&e.jsx("p",{className:"co-error",children:E.name})]}),e.jsxs("div",{className:"co-field",style:n.field,children:[e.jsx("label",{style:n.label,className:"co-label",children:"Business Name"}),e.jsxs("div",{style:n.inputWrap,className:"co-input-wrap",children:[e.jsx(Ge,{size:16,color:"#949494"}),e.jsx("input",{name:"business",value:h.business,onChange:Q,autoComplete:"organization",style:n.input,className:"co-input",placeholder:"Your business name"})]})]}),e.jsxs("div",{className:"co-field",style:n.field,children:[e.jsx("label",{style:n.label,className:"co-label",children:"Email *"}),e.jsxs("div",{style:n.inputWrap,className:"co-input-wrap",children:[e.jsx(Ve,{size:16,color:"#949494"}),e.jsx("input",{name:"email",type:"email",value:h.email,onChange:Q,onBlur:re,autoComplete:"email",style:n.input,className:"co-input",placeholder:"you@email.com",required:!0})]}),(te.email||oe)&&E.email&&e.jsx("p",{className:"co-error",children:E.email})]}),e.jsxs("div",{className:"co-field",style:n.field,children:[e.jsx("label",{style:n.label,className:"co-label",children:"Phone *"}),e.jsxs("div",{style:n.inputWrap,className:"co-input-wrap",children:[e.jsx(Ke,{size:16,color:"#949494"}),e.jsx("input",{name:"phone",type:"tel",value:h.phone,onChange:Q,onBlur:re,autoComplete:"tel",style:n.input,className:"co-input",placeholder:"+91 98765 43210",required:!0})]}),(te.phone||oe)&&E.phone&&e.jsx("p",{className:"co-error",children:E.phone})]})]}),e.jsxs("button",{type:"button",className:"co-fee-card co-fee-btn mobile-only",onClick:()=>ne(!0),children:[e.jsxs("div",{style:{minWidth:0,textAlign:"left"},children:[e.jsx("div",{className:"co-fee-label",children:"Booking Fee"}),e.jsxs("div",{className:"co-fee-sub",children:["For ",p," location",p===1?"":"s"]})]}),e.jsxs("div",{style:{display:"flex",alignItems:"center",gap:6},children:[e.jsxs("span",{className:"co-fee-amount",children:["₹",f.toLocaleString()]}),e.jsx(Be,{size:16,color:"#C9C2B4"})]})]}),e.jsxs("button",{type:"submit",className:"co-cta",style:n.primaryBtn,disabled:!Oe,children:["Proceed to Payment",e.jsxs("span",{className:"co-cta-amount mobile-only",children:["· ₹",f.toLocaleString()]}),e.jsx(Pe,{size:16})]}),e.jsxs("div",{className:"co-trust mobile-only",children:[e.jsx(Qe,{size:12}),e.jsx("span",{children:"Secure checkout · Instant confirmation"})]})]})]}),g===2&&e.jsxs("div",{className:"checkout-card",style:n.card,children:[e.jsxs("div",{style:n.cardHeader,children:[e.jsx(ue,{size:28,color:"#F2701D"}),e.jsxs("div",{children:[e.jsx("h1",{style:n.title,children:"Payment"}),e.jsxs("p",{style:n.subtitle,children:["Pay ₹",f.toLocaleString()," booking fee to confirm your campaign"]})]})]}),e.jsxs("div",{style:{marginBottom:20},children:[e.jsx("div",{style:n.sectionTitle,children:"Payment Due Now"}),e.jsxs("div",{style:{display:"flex",alignItems:"center",gap:14,padding:"16px 18px",border:"2px solid #F2701D",background:"#FFF4EC",borderRadius:12},children:[e.jsxs("div",{style:{flex:1},children:[e.jsxs("div",{style:{fontWeight:700,fontSize:15,color:"#161616"},children:["Booking Fee — ₹",f.toLocaleString()]}),e.jsxs("div",{style:{fontSize:12,color:"#949494",marginTop:2},children:["Confirms your slot now. The balance of ₹",Math.max(0,B-f).toLocaleString()," is requested later, as the campaign progresses."]})]}),e.jsxs("span",{style:{fontWeight:800,fontSize:20,color:"#F2701D"},children:["₹",f.toLocaleString()]})]})]}),e.jsx("div",{style:n.sectionTitle,children:"Select Payment Method"}),e.jsx("div",{style:{display:"grid",gap:10,marginBottom:20},children:[{id:"upi",label:"UPI (Google Pay / PhonePe / Paytm)",icon:"💳"},{id:"card",label:"Credit / Debit Card",icon:"💳"},{id:"netbanking",label:"Net Banking",icon:"🏦"}].map(t=>e.jsxs("label",{style:{...n.paymentOption,borderColor:k===t.id?"#F2701D":"#E7E2D8",background:k===t.id?"#FFF4EC":"#fff"},children:[e.jsx("input",{type:"radio",name:"payment",value:t.id,checked:k===t.id,onChange:o=>Le(o.target.value),style:{accentColor:"#F2701D"}}),e.jsx("span",{style:{fontSize:18},children:t.icon}),e.jsx("span",{style:{fontSize:14,fontWeight:500,color:"#161616"},children:t.label})]},t.id))}),k==="upi"&&e.jsxs("div",{className:"co-field",style:n.field,children:[e.jsx("label",{className:"co-label",style:n.label,children:"UPI ID"}),e.jsx("div",{style:n.inputWrap,className:"co-input-wrap",children:e.jsx("input",{style:n.input,className:"co-input",placeholder:"yourname@upi",inputMode:"email",autoComplete:"off"})})]}),k==="card"&&e.jsxs("div",{style:{display:"grid",gap:12},children:[e.jsxs("div",{className:"co-field",style:n.field,children:[e.jsx("label",{className:"co-label",style:n.label,children:"Card Number"}),e.jsx("div",{style:n.inputWrap,className:"co-input-wrap",children:e.jsx("input",{style:n.input,className:"co-input",placeholder:"1234 5678 9012 3456",inputMode:"numeric",autoComplete:"cc-number"})})]}),e.jsxs("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12},children:[e.jsxs("div",{className:"co-field",style:n.field,children:[e.jsx("label",{className:"co-label",style:n.label,children:"Expiry"}),e.jsx("div",{style:n.inputWrap,className:"co-input-wrap",children:e.jsx("input",{style:n.input,className:"co-input",placeholder:"MM/YY",inputMode:"numeric",autoComplete:"cc-exp"})})]}),e.jsxs("div",{className:"co-field",style:n.field,children:[e.jsx("label",{className:"co-label",style:n.label,children:"CVV"}),e.jsx("div",{style:n.inputWrap,className:"co-input-wrap",children:e.jsx("input",{style:n.input,className:"co-input",type:"password",placeholder:"***",inputMode:"numeric",autoComplete:"cc-csc"})})]})]})]}),k==="netbanking"&&e.jsxs("div",{className:"co-field",style:n.field,children:[e.jsx("label",{className:"co-label",style:n.label,children:"Select Bank"}),e.jsx("div",{style:n.inputWrap,className:"co-input-wrap",children:e.jsxs("select",{style:n.input,className:"co-input",children:[e.jsx("option",{children:"HDFC Bank"}),e.jsx("option",{children:"ICICI Bank"}),e.jsx("option",{children:"SBI"}),e.jsx("option",{children:"Axis Bank"})]})})]}),e.jsxs("div",{style:{display:"flex",alignItems:"center",gap:8,padding:"10px 14px",background:"#f0fdf4",borderRadius:8,marginTop:16,marginBottom:20},children:[e.jsx(he,{size:16,color:"#16a34a"}),e.jsx("span",{style:{fontSize:12,color:"#16a34a"},children:"256-bit SSL secured payment"})]}),e.jsxs("div",{className:"payment-actions",style:{display:"flex",gap:12},children:[e.jsxs("button",{onClick:()=>L(1),className:"back-button",style:n.secondaryBtn,children:[e.jsx(De,{size:16})," Back"]}),e.jsx("button",{onClick:Ue,disabled:q,className:"pay-button",style:{...n.primaryBtn,opacity:q?.7:1,marginTop:0},children:q?"Processing...":e.jsxs(e.Fragment,{children:["Pay ₹",f.toLocaleString()," Now ",e.jsx(Pe,{size:16})]})})]}),ye&&e.jsx("div",{style:{marginTop:16,padding:"12px 14px",background:"#FEF2F2",border:"1px solid #FECACA",borderRadius:10,fontSize:13,color:"#B91C1C"},children:ye}),r&&e.jsxs("div",{style:{marginTop:20,padding:18,border:"1px solid #E7E2D8",borderRadius:14,background:"#FAF9F7",textAlign:"center"},children:[e.jsxs("p",{style:{fontSize:13,fontWeight:600,color:"#161616",marginBottom:4},children:["Scan & pay ₹",(r.amount||0).toLocaleString()]}),e.jsx("p",{style:{fontSize:11,color:"#949494",marginBottom:14},children:r.status==="paid"?"Payment received":r.status==="awaiting"?be?"Haven't been able to check for a moment — tap below if you have already paid.":"Waiting for payment — this page updates automatically":`Payment ${r.status}`}),ke?e.jsx("img",{className:"btl-qr",src:ke,alt:`UPI QR for ₹${r.amount}`,style:{background:"#fff",borderRadius:10,border:"1px solid #E7E2D8"}}):e.jsx("div",{className:"btl-qr",style:{margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,color:"#949494"},children:"Preparing QR…"}),r.status==="awaiting"&&e.jsxs("div",{style:{display:"flex",gap:10,justifyContent:"center",marginTop:14,flexWrap:"wrap"},children:[e.jsx("a",{href:r.intentUri,style:{...n.secondaryBtn,textDecoration:"none"},children:"Open UPI app"}),e.jsx("button",{onClick:()=>{var t;(t=navigator.clipboard)==null||t.writeText(r.intentUri)},style:n.secondaryBtn,children:"Copy link"}),be&&e.jsx("button",{onClick:()=>Ce(r.reference),style:{...n.primaryBtn,width:"auto",marginTop:0,textDecoration:"none"},children:"Check payment status"})]}),e.jsxs("p",{style:{fontSize:10,color:"#B0AAA0",marginTop:12,wordBreak:"break-all"},children:["Ref ",r.reference]})]})]}),g===3&&e.jsxs("div",{className:"checkout-card",style:{...n.card,textAlign:"center"},children:[e.jsx("div",{style:{width:80,height:80,borderRadius:"50%",background:"#dcfce7",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 20px"},children:e.jsx(he,{size:40,color:"#16a34a"})}),e.jsx("h1",{style:{fontSize:24,fontWeight:700,color:"#161616",marginBottom:8},children:(r==null?void 0:r.status)==="paid"?"Booking Confirmed":"Enquiry Submitted!"}),e.jsx("p",{style:{fontSize:15,color:"#656565",marginBottom:16},children:(r==null?void 0:r.status)==="paid"?e.jsxs(e.Fragment,{children:["We've received Rs ",(r.amount||0).toLocaleString()," booking fee for your ",C," campaign across ",p," location",p>1?"s":"","."]}):e.jsxs(e.Fragment,{children:["Your ",C," campaign enquiry with ",p," locations has been received. Our team will reach out shortly."]})}),e.jsxs("div",{style:{display:"inline-block",padding:"10px 14px",background:"#FFF4EC",border:"1px solid #FCD9BD",borderRadius:10,marginBottom:16,textAlign:"left"},children:[((r==null?void 0:r.reference)||(r==null?void 0:r.leadId))&&e.jsxs("div",{style:{fontSize:12,color:"#5A5A5A"},children:[e.jsx("strong",{style:{color:"#161616"},children:"Reference:"})," ",r.reference||`Enquiry #${r.leadId}`]}),e.jsxs("div",{style:{fontSize:12,color:"#5A5A5A",marginTop:4},children:[e.jsx("strong",{style:{color:"#161616"},children:"Status:"})," ",(r==null?void 0:r.status)==="paid"?"Confirmation Call Pending":"New Enquiry"]}),e.jsxs("div",{style:{fontSize:12,color:"#5A5A5A",marginTop:4},children:[e.jsx("strong",{style:{color:"#161616"},children:"Indicative estimate:"})," Rs 35,000 - Rs 55,000 (final after confirmation call)"]})]}),e.jsxs("div",{style:{textAlign:"left",maxWidth:440,margin:"0 auto 20px",background:"#FAF9F7",border:"1px solid #E7E2D8",borderRadius:10,padding:14},children:[e.jsx("div",{style:{fontSize:12,fontWeight:700,color:"#161616",marginBottom:8},children:"What happens next"}),["Booking received and assigned to a BTLbro project manager.","Confirmation call to verify locations, scope and schedule.","RECCE / execution planning begins after confirmation.","Proof of work and final report shared before balance closure."].map((t,o)=>e.jsxs("div",{style:{display:"flex",gap:8,fontSize:12,color:"#5A5A5A",marginTop:o?6:0},children:[e.jsxs("span",{style:{color:"#F2701D",fontWeight:700},children:[o+1,"."]}),e.jsx("span",{children:t})]},o))]}),e.jsx("div",{style:{display:"flex",gap:12,justifyContent:"center"},children:e.jsx("a",{href:"/",style:{...n.primaryBtn,textDecoration:"none",width:"auto",marginTop:0},children:"Back to Home"})})]})]}),g<3&&e.jsx("div",{className:"btl-side-col",style:n.rightCol,children:e.jsxs("div",{style:n.rightCard,children:[e.jsxs("div",{style:n.rightHeader,children:[e.jsx(ue,{size:18,color:"#F2701D"}),e.jsx("span",{style:n.rightTitle,children:"Payment Summary"})]}),e.jsxs("div",{style:{padding:18},children:[e.jsxs("div",{style:{textAlign:"center",padding:"20px 0",borderBottom:"1px solid #E7E2D8",marginBottom:16},children:[e.jsx("p",{style:{fontSize:12,color:"#949494",marginBottom:4},children:"Booking Fee"}),e.jsxs("p",{style:{fontSize:36,fontWeight:700,color:"#F2701D"},children:["₹",f.toLocaleString()]}),e.jsxs("p",{style:{fontSize:11,color:"#949494",marginTop:4},children:["Total campaign value: ₹",B.toLocaleString()," · balance requested later"]})]}),e.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:8,marginBottom:16},children:[e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",fontSize:13},children:[e.jsx("span",{style:{color:"#656565"},children:"Category"}),e.jsx("span",{style:{fontWeight:600,color:"#161616"},children:C})]}),e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",fontSize:13},children:[e.jsx("span",{style:{color:"#656565"},children:"Locations"}),e.jsx("span",{style:{fontWeight:600,color:"#161616"},children:p})]}),e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",fontSize:13},children:[e.jsx("span",{style:{color:"#656565"},children:"Pincode"}),e.jsx("span",{style:{fontWeight:600,color:"#161616"},children:u||"N/A"})]})]}),e.jsxs("div",{style:{borderTop:"1px solid #E7E2D8",paddingTop:12,display:"flex",flexDirection:"column",gap:8,marginBottom:16},children:[w>0&&e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",fontSize:13},children:[e.jsxs("span",{style:{color:"#656565"},children:["Location Cost (",p," × ₹",Y,")"]}),e.jsxs("span",{style:{fontWeight:500,color:"#161616"},children:["₹",w.toLocaleString()]})]}),v>0&&e.jsxs(e.Fragment,{children:[Object.entries(N).map(([t,o])=>{const s=typeof o=="object"?o.count||0:o,a=(typeof o=="object"?o.label:null)||t,i=o.total||0;return e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",fontSize:13,paddingLeft:8},children:[e.jsxs("span",{style:{color:"#656565"},children:[a," (",s,")"]}),e.jsxs("span",{style:{fontWeight:500,color:"#161616"},children:["₹",i.toLocaleString()]})]},t)}),e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",fontSize:13},children:[e.jsx("span",{style:{color:"#656565",fontWeight:600},children:"Promotions Total"}),e.jsxs("span",{style:{fontWeight:600,color:"#161616"},children:["₹",v.toLocaleString()]})]})]}),e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",fontSize:13},children:[e.jsxs("span",{style:{color:"#656565"},children:["Agency Fee (",G,"%)"]}),e.jsxs("span",{style:{fontWeight:500,color:"#161616"},children:["₹",V.toLocaleString()]})]}),e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",fontSize:13},children:[e.jsx("span",{style:{color:"#656565"},children:"GST (18%)"}),e.jsxs("span",{style:{fontWeight:500,color:"#161616"},children:["₹",K.toLocaleString()]})]})]}),e.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:6,padding:"12px 0",borderTop:"2px solid #E7E2D8"},children:[e.jsxs("div",{style:{display:"flex",justifyContent:"space-between"},children:[e.jsx("span",{style:{fontWeight:700,fontSize:15,color:"#161616"},children:"Pay Now (Booking)"}),e.jsxs("span",{style:{fontWeight:700,fontSize:20,color:"#F2701D"},children:["₹",f.toLocaleString()]})]}),e.jsxs("div",{style:{display:"flex",justifyContent:"space-between"},children:[e.jsx("span",{style:{fontSize:12,color:"#949494"},children:"Balance (requested later)"}),e.jsxs("span",{style:{fontSize:12,color:"#949494"},children:["₹",Math.max(0,B-f).toLocaleString()]})]})]}),e.jsxs("div",{style:{marginTop:16,padding:"10px 14px",background:"#f0fdf4",borderRadius:8,display:"flex",alignItems:"center",gap:8},children:[e.jsx(he,{size:14,color:"#16a34a"}),e.jsx("span",{style:{fontSize:11,color:"#16a34a",fontWeight:500},children:"Secure checkout • Instant confirmation"})]})]})]})})]})]}),(F||D!==null)&&e.jsx("div",{className:"co-modal-overlay",onClick:()=>{ne(!1),J(null)},children:e.jsxs("div",{className:"co-modal",role:"dialog","aria-modal":"true","aria-label":F?"Payment Summary":"Selected Services",onClick:t=>t.stopPropagation(),children:[e.jsxs("div",{className:"co-modal-head",children:[F?e.jsx(ue,{size:20,color:"#F2701D"}):e.jsx(Xe,{size:20,color:"#F2701D"}),e.jsxs("div",{style:{flex:1,minWidth:0},children:[e.jsx("h3",{children:F?"Payment Summary":"Selected Services"}),e.jsx("p",{children:F?"Your booking at a glance":(()=>{const t=x[D];return t?t.name||t.fullName||"Location":""})()})]}),e.jsx("button",{type:"button",className:"co-modal-close","aria-label":"Close",onClick:()=>{ne(!1),J(null)},children:e.jsx(Ze,{size:20})})]}),F?e.jsxs("div",{className:"co-summary-body",children:[e.jsxs("div",{className:"co-summary-hero",children:[e.jsx("p",{children:"Booking Fee"}),e.jsxs("p",{className:"co-summary-big",children:["₹",f.toLocaleString()]}),e.jsxs("p",{children:["Total campaign value: ₹",B.toLocaleString()," · balance requested later"]})]}),e.jsxs("div",{className:"co-summary-rows",children:[e.jsxs("div",{className:"co-summary-row",children:[e.jsx("span",{className:"k",children:"Category"}),e.jsx("span",{className:"v",children:C})]}),e.jsxs("div",{className:"co-summary-row",children:[e.jsx("span",{className:"k",children:"Locations"}),e.jsx("span",{className:"v",children:p})]}),e.jsxs("div",{className:"co-summary-row",children:[e.jsx("span",{className:"k",children:"Pincode"}),e.jsx("span",{className:"v",children:u||"N/A"})]})]}),e.jsxs("div",{className:"co-summary-rows",children:[w>0&&e.jsxs("div",{className:"co-summary-row",children:[e.jsxs("span",{className:"k",children:["Location Cost (",p," × ₹",Y,")"]}),e.jsxs("span",{className:"v",children:["₹",w.toLocaleString()]})]}),Object.entries(N||{}).map(([t,o])=>{const s=typeof o=="object"?o.count||0:o,a=(typeof o=="object"?o.label:null)||t,i=o.total||0;return e.jsxs("div",{className:"co-summary-row",children:[e.jsxs("span",{className:"k",children:[a," (",s,")"]}),e.jsxs("span",{className:"v",children:["₹",i.toLocaleString()]})]},t)}),v>0&&e.jsxs("div",{className:"co-summary-row strong",children:[e.jsx("span",{className:"k",children:"Promotions Total"}),e.jsxs("span",{className:"v",children:["₹",v.toLocaleString()]})]}),e.jsxs("div",{className:"co-summary-row",children:[e.jsxs("span",{className:"k",children:["Agency Fee (",G,"%)"]}),e.jsxs("span",{className:"v",children:["₹",V.toLocaleString()]})]}),e.jsxs("div",{className:"co-summary-row",children:[e.jsx("span",{className:"k",children:"GST (18%)"}),e.jsxs("span",{className:"v",children:["₹",K.toLocaleString()]})]})]}),e.jsxs("div",{className:"co-summary-totals",children:[e.jsxs("div",{className:"co-summary-row big",children:[e.jsx("span",{className:"k",children:"Pay Now (Booking)"}),e.jsxs("span",{className:"v",children:["₹",f.toLocaleString()]})]}),e.jsxs("div",{className:"co-summary-row small",children:[e.jsx("span",{className:"k",children:"Balance (requested later)"}),e.jsxs("span",{className:"v",children:["₹",Math.max(0,B-f).toLocaleString()]})]})]})]}):D!==null&&x[D]?(()=>{const t=x[D],s=(ae[D]||{promos:[]}).promos.filter(i=>i.selected),a=`${t.type||""}${t.sheetDistance>0?` · ${t.sheetDistance} km`:t.distance>0?` · ${t.distance.toFixed(1)} km`:""}`;return e.jsxs("div",{className:"co-summary-body",children:[e.jsxs("div",{className:"co-detail-meta",children:[e.jsx("div",{className:"co-detail-name",children:t.name||t.fullName}),a&&e.jsx("div",{className:"co-detail-sub",children:a})]}),s.length>0?e.jsx("div",{className:"co-summary-rows",children:s.map(i=>e.jsxs("div",{className:"co-summary-row",children:[e.jsx("span",{className:"k",children:i.label}),e.jsxs("span",{className:"v",children:["₹",i.price.toLocaleString()]})]},i.key))}):e.jsx("p",{style:{fontSize:13,color:"#8A8377",lineHeight:1.5},children:"No services selected for this location yet. You can choose services in the checkout grid or add them from the campaign builder."})]})})():null]})}),e.jsx("style",{children:`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Inter', sans-serif; background: #f5f5f5; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
        /* Layout is handled by the shared hooks in styles/responsive.css.
           This block only covers what is unique to this page. */

        /* Pieces that exist for the mobile layout only. Hidden on desktop so
           the right-hand payment rail keeps owning the summary there. */
        .mobile-only { display: none; }

        /* ---- Popups (Payment Summary / Service Details) --------------------
           Bottom sheet on phones, centred card on desktop. Location rows are
           tappable at every size, so the sheet must exist on large screens too. */
        .co-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 90;
          background: rgba(22, 22, 22, 0.45);
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }
        .co-modal {
          width: 100%;
          max-width: 480px;
          background: #fff;
          border-radius: 20px 20px 0 0;
          max-height: 85vh;
          overflow-y: auto;
          padding: 20px 20px 26px;
        }
        .co-modal-head { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 18px; }
        .co-modal-head h3 { font-size: 18px; font-weight: 700; color: #161616; }
        .co-modal-head p { font-size: 13px; color: #8A8377; margin-top: 2px; }
        .co-modal-close {
          border: 0;
          background: #F5F3EE;
          color: #161616;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
        }
        .co-summary-hero { text-align: center; padding: 14px 0 18px; border-bottom: 1px solid #E7E2D8; margin-bottom: 16px; }
        .co-summary-hero > p { font-size: 12px; color: #949494; margin-bottom: 4px; }
        .co-summary-hero .co-summary-big { font-size: 36px; font-weight: 700; color: #F2701D; line-height: 1.1; margin: 2px 0 4px; }
        .co-summary-body { display: flex; flex-direction: column; }
        .co-summary-rows { display: flex; flex-direction: column; gap: 9px; margin-bottom: 16px; }
        .co-summary-row { display: flex; justify-content: space-between; gap: 12px; font-size: 13px; }
        .co-summary-row .k { color: #656565; }
        .co-summary-row .v { font-weight: 600; color: #161616; text-align: right; }
        .co-summary-row.strong .k, .co-summary-row.strong .v { font-weight: 700; }
        .co-summary-row.big .k { font-size: 15px; font-weight: 700; color: #161616; }
        .co-summary-row.big .v { font-size: 20px; font-weight: 800; color: #F2701D; }
        .co-summary-row.small .k, .co-summary-row.small .v { font-size: 12px; color: #949494; }
        .co-summary-totals { border-top: 2px solid #E7E2D8; padding-top: 14px; display: flex; flex-direction: column; gap: 6px; }
        .co-detail-meta { border-bottom: 1px solid #E7E2D8; padding-bottom: 14px; margin-bottom: 16px; }
        .co-detail-name { font-size: 16px; font-weight: 600; color: #161616; }
        .co-detail-sub { font-size: 13px; color: #8A8377; margin-top: 3px; text-transform: capitalize; }

        /* Location rows are tappable at every size (open the service popup). */
        .co-loc-row { cursor: pointer; }
        .co-loc-row:focus-visible { outline: 2px solid #F2701D; outline-offset: 2px; }

        @media (min-width: 769px) {
          .co-modal-overlay { align-items: center; padding: 24px; }
          .co-modal { border-radius: 16px; max-width: 440px; max-height: 80vh; }
        }

        @media (max-width: 768px) {
          body { background: #f8f7f4 !important; }
          .checkout-page { background: #f8f7f4 !important; }

          /* Header — slimmer row with the logo sitting on a warm definition line. */
          .checkout-page .btl-header-inner {
            max-width: 480px;
            padding: 14px 16px;
          }

          /* Everything below lives inside a comfortable 480px column. */
          .checkout-page .checkout-page-container {
            max-width: 480px;
            padding: 20px 16px 32px;
          }

          /* Open the big white card so the page breathes. The location and fee
             cards below carry their own surfaces now. */
          .checkout-page .checkout-card {
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
          }

          /* The rail's full payment summary is exactly what the fee card +
             trust line now supply in-flow on a phone, so it is hidden instead
             of repeating. */
          .checkout-page .btl-side-col { display: none !important; }

          /* Step progress stays visible on phones — it is the only marker of the
             3-step journey, so hiding it left the flow with no orientation.
             Kept compact with a tighter bottom margin instead. */
          .checkout-page .checkout-progress-wrapper { display: block !important; margin-bottom: 18px !important; }

          /* Back link — quiet helper text. */
          .checkout-page .co-back { font-size: 13px !important; gap: 5px !important; margin-bottom: 14px !important; }

          /* Intro — 26px title straight from the mockup. */
          .checkout-page .co-intro { gap: 10px !important; margin-bottom: 22px !important; }
          .checkout-page .co-intro-icon { display: none !important; }
          .checkout-page .co-title { font-size: 26px !important; line-height: 1.15 !important; }
          .checkout-page .co-sub { font-size: 14px !important; color: #8A8377 !important; margin-top: 4px !important; }

          /* Section labels — tiny capitals, muted. */
          .checkout-page .co-section-title { font-size: 12px !important; font-weight: 600 !important; letter-spacing: 0.08em !important; color: #8A8377 !important; margin: 0 0 14px !important; }

          /* Selected locations — each row becomes its own soft card. */
          .checkout-page .co-loc-list { border: none !important; border-radius: 0 !important; overflow: visible !important; background: transparent !important; }
          .checkout-page .co-loc-row {
            padding: 14px 16px !important;
            border: 1px solid #E7E2D8 !important;
            border-bottom: 1px solid #E7E2D8 !important;
            border-radius: 14px !important;
            background: #fff !important;
            margin-bottom: 10px !important;
          }
          .checkout-page .co-loc-name { font-size: 15px !important; font-weight: 600 !important; color: #161616 !important; overflow-wrap: anywhere; }
          .checkout-page .co-loc-meta { font-size: 13px !important; color: #8A8377 !important; margin-top: 2px !important; }
          .checkout-page .co-loc-chevron { flex-shrink: 0; }
          .checkout-page .co-loc-promos { padding-left: 0 !important; margin-top: 8px !important; }

          /* Form — one comfortable column of 54px touch targets. */
          .checkout-page .checkout-form-grid { grid-template-columns: minmax(0, 1fr) !important; gap: 16px !important; }
          .checkout-page .co-field { gap: 5px !important; }
          .checkout-page .co-label { font-size: 14px !important; font-weight: 500 !important; color: #161616 !important; margin-bottom: 2px !important; }
          .checkout-page .co-input-wrap {
            min-height: 54px !important;
            padding: 0 14px !important;
            border: 1px solid #E7E2D8 !important;
            border-radius: 12px !important;
            background: #fff !important;
          }
          .checkout-page .co-input-wrap:focus-within {
            border-color: #F2701D !important;
            box-shadow: 0 0 0 3px rgba(242, 112, 29, 0.12) !important;
          }
          /* 16px on the inputs stops iOS Safari from zooming into the field. */
          .checkout-page .co-input { font-size: 16px !important; color: #161616 !important; }
          .checkout-page .co-input::placeholder { color: #B9B3A6 !important; }
          .checkout-page .co-error { font-size: 12px !important; color: #C0392B; margin-top: 5px !important; }

          .checkout-page .mobile-only { display: flex; }

          /* Booking fee summary card, pinned right above the CTA. */
          .checkout-page .co-fee-card {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            background: #FFF8F2;
            border: 1px solid #F1E5DA;
            border-radius: 14px;
            padding: 14px 16px;
            margin-top: 18px;
          }
          .checkout-page .co-fee-card.co-fee-btn {
            width: 100%;
            border: 1px solid #F1E5DA;
            font: inherit;
            cursor: pointer;
            color: inherit;
          }
          .checkout-page .co-fee-label { font-size: 14px; font-weight: 500; color: #161616; }
          .checkout-page .co-fee-sub { font-size: 12px; color: #8A8377; margin-top: 2px; }
          .checkout-page .co-fee-amount { font-size: 24px; font-weight: 700; color: #F2701D; line-height: 1; }

          /* Primary CTA — a full-width, 56px bar. */
          .checkout-page .co-cta {
            min-height: 56px !important;
            padding: 0 20px !important;
            border-radius: 14px !important;
            font-size: 16px !important;
            font-weight: 600 !important;
            margin-top: 14px !important;
          }
          .checkout-page .co-cta:disabled { background: #DED8CF !important; color: #fff !important; cursor: not-allowed; }
          .checkout-page .co-cta:active { transform: translateY(1px); }
          .checkout-page .co-cta-amount { font-weight: 600 !important; opacity: 0.95; }

          /* Trust line under the CTA. */
          .checkout-page .co-trust {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            font-size: 12px;
            color: #8A8377;
            margin-top: 10px;
          }

          /* Payment actions — Back + Pay Now as one aligned action group. */
          .checkout-page .payment-actions {
            display: flex !important;
            align-items: stretch;
            gap: 12px;
            width: 100% !important;
            margin-top: 16px;
          }
          .checkout-page .back-button {
            flex: 0 0 84px !important;
            min-height: 54px;
            border: 1px solid #E7E2D8 !important;
            background: #fff !important;
            color: #4A4A4A !important;
            border-radius: 12px !important;
            display: flex !important;
            align-items: center;
            justify-content: center;
            gap: 8px;
            font-size: 16px !important;
            font-weight: 500 !important;
            padding: 0 16px !important;
            box-sizing: border-box;
          }
          .checkout-page .pay-button {
            flex: 1 !important;
            min-height: 54px;
            border: none !important;
            background: #F2701D !important;
            color: #fff !important;
            border-radius: 12px !important;
            display: flex !important;
            align-items: center;
            justify-content: center;
            gap: 8px;
            font-size: 16px !important;
            font-weight: 600 !important;
            padding: 0 18px !important;
            box-sizing: border-box;
            white-space: nowrap;
          }
          .checkout-page .back-button:active,
          .checkout-page .pay-button:active { transform: translateY(1px); }
        }
        /* .checkout-progress / .progress-step / .step-circle / .step-connector
           styling lives in styles/responsive.css alongside the other page
           layout hooks. */
        @media (prefers-reduced-motion: reduce) {
          .animate-spin { animation: none !important; }
        }
      `})]}):e.jsx(He,{status:"empty"})},n={page:{minHeight:"100vh",background:"#f5f5f5",fontFamily:"'Inter', sans-serif"},header:{background:"#fff",borderBottom:"1px solid #E7E2D8",position:"sticky",top:0,zIndex:50},headerInner:{maxWidth:1100,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between",gap:12},logo:{display:"flex",alignItems:"center",gap:10,textDecoration:"none"},logoIcon:{width:32,height:32,borderRadius:8,background:"#F2701D",color:"#fff",fontSize:14,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center"},logoText:{fontSize:16,fontWeight:700,color:"#161616"},twoCol:{display:"flex",gap:24,alignItems:"flex-start"},leftCol:{flex:1,minWidth:0},rightCol:{width:320,flexShrink:0},card:{background:"#fff",borderRadius:16,padding:32,boxShadow:"0 2px 12px rgba(0,0,0,0.06)",border:"1px solid #E7E2D8",maxWidth:"100%",boxSizing:"border-box"},rightCard:{background:"#fff",borderRadius:16,boxShadow:"0 2px 12px rgba(0,0,0,0.06)",border:"1px solid #E7E2D8",overflow:"hidden"},rightHeader:{display:"flex",alignItems:"center",gap:8,padding:"16px 18px",background:"#FAF9F7",borderBottom:"1px solid #E7E2D8"},rightTitle:{fontWeight:700,fontSize:14,color:"#161616",flex:1},backLink:{display:"inline-flex",alignItems:"center",gap:6,fontSize:13,fontWeight:500,color:"#949494",textDecoration:"none",marginBottom:16,transition:"color 0.15s",background:"none",border:"none",cursor:"pointer",padding:0,fontFamily:"'Inter', sans-serif"},cardHeader:{display:"flex",alignItems:"center",gap:14,marginBottom:24},title:{fontSize:22,fontWeight:700,color:"#161616"},subtitle:{fontSize:14,color:"#949494",marginTop:2},sectionTitle:{fontSize:13,fontWeight:600,color:"#4A4A4A",textTransform:"uppercase",letterSpacing:"0.04em",marginBottom:12,marginTop:8},formGrid:{display:"grid",gap:14,marginBottom:20},field:{display:"grid",gap:4},label:{fontSize:13,fontWeight:600,color:"#4A4A4A"},inputWrap:{display:"flex",alignItems:"center",gap:8,padding:"0 14px",border:"1.5px solid #E7E2D8",borderRadius:8,background:"#FAF9F7"},input:{padding:"11px 0",border:"none",background:"none",fontSize:14,outline:"none",fontFamily:"'Inter', sans-serif",color:"#161616",width:"100%"},paymentOption:{display:"flex",alignItems:"center",gap:12,padding:"14px 16px",border:"2px solid #E7E2D8",borderRadius:10,cursor:"pointer",transition:"all 0.15s"},primaryBtn:{display:"inline-flex",alignItems:"center",justifyContent:"center",gap:8,padding:"14px 28px",background:"#F2701D",color:"#fff",border:"none",borderRadius:10,fontSize:15,fontWeight:600,cursor:"pointer",fontFamily:"'Inter', sans-serif",width:"100%",marginTop:8},secondaryBtn:{display:"inline-flex",alignItems:"center",justifyContent:"center",gap:8,padding:"14px 20px",background:"#fff",color:"#4A4A4A",border:"1.5px solid #E7E2D8",borderRadius:10,fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"'Inter', sans-serif",flex:1}};export{ct as default};
//# sourceMappingURL=QuickCheckout-C01_0wQ9.js.map
