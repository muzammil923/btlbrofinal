import{j as e,_ as Je}from"./index-DBOL2nc4.js";import{r as l,bj as De,w as Ge,J as Fe,U as Ve,B as Qe,d as Ke,b as Xe,u as Ee,af as Ze,N as ie,aL as re,x as et,X as tt}from"./vendor-icons-gI_Bd12s.js";import"./vendor-react-Db81ijDJ.js";const Be="/api/locations",G=1;function Pe(r){return String(r||"").replace(/\b\w/g,f=>f.toUpperCase())}function y(r){const f=parseFloat(String(r??"").replace(/[₹,\s]/g,""));return Number.isNaN(f)?0:f}function ot(r){const[f,D]=l.useState("");return l.useEffect(()=>{let v=!1;if(!r){D("");return}return Je(()=>import("./browser-BJzWpxwN.js").then(m=>m.b),[]).then(m=>(m.default||m).toDataURL(r,{width:320,margin:2})).then(m=>{v||D(m)}).catch(()=>{v||D("")}),()=>{v=!0}},[r]),f}function _(r){const f=[];if(r&&r.services&&typeof r.services=="object")return Object.entries(r.services).forEach(([v,m])=>{const S=String(v).toLowerCase().trim();S&&f.push({key:S,label:Pe(S),price:y(m)})}),f;const D={"digital promotion":y(r==null?void 0:r.digital_promotion),"lift promotion":y(r==null?void 0:r.lift_promotion),"stall space":y(r==null?void 0:r.stall_space),"digital screen":y(r==null?void 0:r.digital_screen),"notice board":y(r==null?void 0:r.notice_board)};return Object.entries(D).forEach(([v,m])=>f.push({key:v,label:Pe(v),price:m})),f}const lt=()=>{const r=new URLSearchParams(window.location.search),f=parseInt(r.get("count"))||0,m=(r.get("categories")||r.get("category")||"Apartments").split(",").join(", "),[S]=l.useState(()=>{try{return JSON.parse(sessionStorage.getItem("btl_checkout_data")||"[]")}catch{return[]}}),[T]=l.useState(()=>sessionStorage.getItem("btl_checkout_pincode")||""),[$,Ie]=l.useState({per_location_price:0,agency_fee:10,min_booking:999}),[V,_e]=l.useState({enabled:!1,key_id:""});l.useEffect(()=>{fetch("/api/settings").then(t=>t.json()).then(t=>{var o;t.settings&&Ie({per_location_price:typeof t.settings.per_location_price=="number"?t.settings.per_location_price:0,agency_fee:typeof t.settings.agency_fee=="number"?t.settings.agency_fee:10,min_booking:typeof((o=t.settings.payment)==null?void 0:o.min_booking)=="number"?t.settings.payment.min_booking:999})}).catch(()=>{}),fetch("/api/payments/config").then(t=>t.json()).then(t=>{t&&_e(t)}).catch(()=>{})},[]);const[Te,Ae]=l.useState([]),[nt,le]=l.useState(!1),[Le,We]=l.useState("local"),[Q,at]=l.useState(()=>{try{const t=JSON.parse(sessionStorage.getItem("btl_checkout_data")||"[]"),o={};return t.forEach(a=>{const s=a.id!=null?a.id:a.name;s!=null&&a.serviceSelections&&typeof a.serviceSelections=="object"&&(o[s]={...a.serviceSelections})}),o}catch{return{}}}),ce=S.filter(t=>String(t.fullName||t.name||"").trim()&&!/^Record \d+$/i.test(String(t.name||""))),de=ce.length>0,x=de?ce:Te,g=f||x.length,pe=l.useCallback(async()=>{le(!0);try{const o=await(await fetch(`${Be}/files`)).json(),a=[];for(const s of o.files||[])if(s.records_count>0)try{const p=await(await fetch(`${Be}/data/${s.id}?limit=1000`)).json();for(const C of p.records||[]){const d=C.data||C;String(d.name??"").trim()&&a.push({id:C.id,name:d.name||"",fullName:d.name||"",type:d.type||s.file_type||"Unknown",lat:parseFloat(d.lat)||0,lng:parseFloat(d.lng)||0,address:d.address||"",zone:d.zone||"",city:d.city||"",promotions:{},services:d.services&&typeof d.services=="object"?d.services:null,digital_promotion:y(d.digital_promotion),lift_promotion:y(d.lift_promotion),stall_space:y(d.stall_space),digital_screen:y(d.digital_screen),notice_board:y(d.notice_board)})}}catch{}Ae(a),S.length===0&&a.length>0&&We("drive")}catch{}le(!1)},[S.length]);l.useEffect(()=>{pe()},[pe]);const[b,A]=l.useState(1),[h,Re]=l.useState({name:"",email:"",phone:"",business:""}),[w,$e]=l.useState("upi"),[K,F]=l.useState(!1),[E,me]=l.useState({}),[X,ue]=l.useState({}),[Z,Oe]=l.useState(!1),[B,ee]=l.useState(!1),[P,O]=l.useState(null),[c,he]=l.useState(null),[fe,U]=l.useState(""),L=l.useRef(null),j=l.useRef(null),W=l.useRef(!1),[ge,xe]=l.useState(!1),ye=ot((c==null?void 0:c.intentUri)||"");l.useEffect(()=>{if(!document.getElementById("razorpay-script")){const t=document.createElement("script");t.id="razorpay-script",t.src="https://checkout.razorpay.com/v1/checkout.js",t.async=!0,document.body.appendChild(t)}},[]);const be=Le==="drive"&&!de,Ue=$.per_location_price,Me=x.some(t=>_(t).some(o=>o.price>0)),M=be||Me?0:Ue,N=M*g*G;let k=0;const z={},te=[],je=[],ve=new Set;x.forEach(t=>{_(t).forEach(o=>{ve.has(o.key)||(ve.add(o.key),je.push({key:o.key,label:o.label}))})}),x.forEach(t=>{const o=t.id||t.name,a=Q[o]||{},s=[],i={};_(t).forEach(p=>{i[p.key]=p.price}),je.forEach(({key:p,label:C})=>{const d=i[p]??0;if(d<=0){s.push({key:p,label:C,price:0,totalPrice:0,selected:!1,unavailable:!0});return}const se=d*G,Ce=a[p]===!0;s.push({key:p,label:C,price:d,totalPrice:se,selected:Ce}),Ce&&(k+=se,z[p]||(z[p]={count:0,price:d,total:0,label:C}),z[p].count+=1,z[p].total+=se)}),te.push({name:t.name||t.fullName,promos:s,hasSheetPrices:s.length>0})});const q=$.agency_fee,H=Math.round((N+k)*q/100),ke=N+k+H,Y=Math.round(ke*.18),I=ke+Y,u=$.min_booking>0?$.min_booking:999;function J(t){Re({...h,[t.target.name]:t.target.value})}function oe(t,o){const a=String(o||"").trim();return t==="name"?a?"":"Please enter your full name":t==="email"?a?/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(a)?"":"Please enter a valid email address":"Please enter your email address":t==="phone"?a?String(a).replace(/\D/g,"").length>=10?"":"Please enter a valid phone number":"Please enter your phone number":""}const qe=["name","email","phone"].every(t=>!oe(t,h[t]));function ne(t){const{name:o,value:a}=t.target;ue(s=>({...s,[o]:!0})),me(s=>({...s,[o]:oe(o,a)}))}function He(t){t.preventDefault();const o={name:"",email:"",phone:""};for(const a in o)o[a]=oe(a,h[a]);me(o),Oe(!0),ue({name:!0,email:!0,phone:!0}),!Object.values(o).some(Boolean)&&A(2)}function Ye(){F(!0);const t=u;if(V.enabled&&V.key_id){fetch("/api/payments/create-order",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({amount:t,currency:"INR"})}).then(o=>o.json()).then(o=>{if(o.error)throw new Error(o.error);new window.Razorpay({key:V.key_id,amount:o.amount,currency:o.currency,name:"BTLbro",description:`Campaign Booking — ₹${t}`,order_id:o.order_id,handler:function(s){fetch("/api/payments/verify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(s)}).then(i=>i.json()).then(()=>ze(s.razorpay_payment_id)).catch(()=>ze(s.razorpay_payment_id))},prefill:{name:h.name,email:h.email,contact:h.phone},theme:{color:"#F2701D"}}).open(),F(!1)}).catch(()=>{F(!1),U("We couldn't start the payment. Please try again.")});return}U(""),fetch("/api/checkout/pay",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Ne())}).then(o=>o.json().then(a=>({ok:o.ok,d:a}))).then(({ok:o,d:a})=>{if(!o)throw new Error((a==null?void 0:a.error)||"Payment could not be started");he({leadId:a.lead_id,amount:a.amount,reference:a.reference,intentUri:a.intent_uri,payu:a.payu,status:"awaiting"}),a.payment_error&&U(a.payment_error),F(!1),a.intent_uri?we(a.reference):A(3)}).catch(o=>{F(!1),U(o.message||"Payment could not be started. Please try again.")})}function R(){if(L.current&&(clearInterval(L.current),L.current=null),j.current){try{j.current.close()}catch{}j.current=null}}function Se(t){!t||!t.status||(he(o=>{if(!o)return o;const a=typeof t.amount=="number"&&t.amount>0?t.amount:o.amount,s=t.intent_uri||o.intentUri;return o.status===t.status&&o.amount===a&&o.intentUri===s?o:{...o,status:t.status,amount:a,intentUri:s}}),t.status==="paid"?(W.current=!0,R(),A(3)):(t.status==="failed"||t.status==="cancelled")&&(W.current=!0,R()))}function ae(t){if(L.current)return;let o=0;const a=()=>{o+=1,fetch(`/api/checkout/status/${encodeURIComponent(t)}`).then(s=>s.json()).then(s=>Se(s)).catch(()=>{}),o>=360&&(R(),xe(!0))};a(),L.current=setInterval(a,5e3)}function we(t){if(R(),W.current=!1,xe(!1),typeof window<"u"&&"EventSource"in window){let o=null;try{o=new EventSource(`/api/checkout/status/stream/${encodeURIComponent(t)}`)}catch{o=null}if(o){j.current=o;let a=!1;const s=setTimeout(()=>{if(!a&&!W.current){if(j.current){try{j.current.close()}catch{}j.current=null}ae(t)}},8e3);o.onmessage=i=>{a=!0,clearTimeout(s);try{Se(JSON.parse(i.data))}catch{}},o.onerror=()=>{if(clearTimeout(s),!W.current){if(j.current){try{j.current.close()}catch{}j.current=null}ae(t)}};return}}ae(t)}l.useEffect(()=>()=>{R()},[]);function Ne(){return{businessName:h.business,contactName:h.name,email:h.email,phone:h.phone,category:m,locations:g.toString(),radius:"5",pincode:T||"N/A",zone:"",duration:`${G} month`,startDate:"",message:"",budget:"",selectedLocations:x.map(t=>{const o=t.id||t.name,a=Q[o]||{},s={};_(t).forEach(p=>{p.price>0&&a[p.key]!==!1&&(s[p.label]=p.price)});const i={};return _(t).forEach(p=>{i[p.label]=p.price}),{name:t.fullName||t.name,type:t.type,lat:t.lat,lng:t.lng,promotions:s,prices:i,source:t.source==="from google"?"from google":"inhouse"}}),invoice:{locationCost:N,promoCost:k,agencyFee:H,agencyFeePercent:q,gst:Y,total:I,perLocation:M,promoBreakdown:z},selections:x.map(t=>{const o=t.id||t.name,a=Q[o]||{};return{name:t.fullName||t.name,type:t.type,services:_(t).filter(s=>a[s.key]===!0).map(s=>s.key)}}),duration_months:G,paymentMethod:w}}function ze(t){const o={...Ne(),amountPaid:u,razorpay_payment_id:t};fetch("/api/leads",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(o)}).catch(()=>{}),F(!1),A(3)}return e.jsxs("div",{className:"checkout-page",style:n.page,children:[e.jsx("header",{className:"btl-page-header",style:n.header,children:e.jsx("div",{className:"btl-header-inner",style:n.headerInner,children:e.jsxs("a",{href:"/",style:n.logo,children:[e.jsx("div",{style:n.logoIcon,children:"B"}),e.jsx("span",{style:n.logoText,children:"BTL Bro"})]})})}),e.jsxs("main",{className:"checkout-page-container",children:[e.jsx("div",{className:"checkout-progress-wrapper",children:e.jsx("div",{className:"checkout-progress",role:"progressbar","aria-valuemin":1,"aria-valuemax":3,"aria-valuenow":b,"aria-label":`Step ${b} of 3`,children:e.jsxs("div",{className:"progress-steps",children:[e.jsx("span",{className:`step-connector connector-1${b>=2?" completed":""}`,"aria-hidden":"true"}),e.jsx("span",{className:`step-connector connector-2${b>=3?" completed":""}`,"aria-hidden":"true"}),["Details","Payment","Done"].map((t,o)=>{const a=o+1,s=a<b?"completed":a===b?"active":"inactive";return e.jsxs("div",{className:`progress-step ${s}`,children:[e.jsx("div",{className:`step-circle ${s}`,children:a}),e.jsx("span",{className:"step-label",children:t})]},t)})]})})}),e.jsxs("div",{className:"checkout-layout btl-two-col",style:n.twoCol,children:[e.jsxs("div",{style:n.leftCol,children:[b===1&&e.jsxs("div",{className:"checkout-card",style:n.card,children:[e.jsxs("button",{onClick:()=>{window.location.href="/"},style:n.backLink,className:"co-back",children:[e.jsx(De,{size:16})," Back to Search"]}),e.jsxs("div",{style:n.cardHeader,className:"co-intro",children:[e.jsx(Ge,{size:28,color:"#F2701D",className:"co-intro-icon"}),e.jsxs("div",{style:{minWidth:0},children:[e.jsx("h1",{style:n.title,className:"co-title",children:"Quick Checkout"}),e.jsxs("p",{style:n.subtitle,className:"co-sub",children:[g," ",m," location",g===1?"":"s"," ",be?"available":"selected"," ",T?`· Pincode: ${T}`:""]})]})]}),x.length>0&&e.jsxs("div",{className:"co-locs-section",style:{marginBottom:20},children:[e.jsx("div",{style:n.sectionTitle,className:"co-section-title",children:"Selected Locations"}),e.jsx("div",{className:"co-loc-list",style:{border:"1px solid #E7E2D8",borderRadius:10,overflow:"hidden"},children:x.map((t,o)=>{const s=(te[o]||{promos:[]}).promos.filter(i=>i.selected);return e.jsxs("div",{className:"co-loc-row",role:"button",tabIndex:0,onClick:()=>O(o),onKeyDown:i=>{(i.key==="Enter"||i.key===" ")&&(i.preventDefault(),O(o))},style:{padding:"12px 16px",borderBottom:o<x.length-1?"1px solid #F0EDE8":"none"},children:[e.jsxs("div",{className:"co-loc-main",style:{display:"flex",alignItems:"center",gap:12,marginBottom:s.length>0?8:0},children:[e.jsx("div",{style:{width:26,height:26,borderRadius:8,background:"#FFF4EC",color:"#F2701D",fontSize:12,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0},children:o+1}),e.jsxs("div",{style:{flex:1,minWidth:0},children:[e.jsx("div",{className:"co-loc-name",style:{fontSize:13,fontWeight:600,color:"#161616"},children:t.name||t.fullName}),e.jsxs("div",{className:"co-loc-meta",style:{fontSize:11,color:"#949494",textTransform:"capitalize"},children:[t.type,t.sheetDistance>0?` • ${t.sheetDistance} km`:t.distance>0?` • ${t.distance.toFixed(1)} km`:""]})]}),e.jsx(Fe,{size:18,color:"#C9C2B4",className:"co-loc-chevron mobile-only"})]}),s.length>0&&e.jsx("div",{className:"co-loc-promos",style:{display:"flex",gap:6,flexWrap:"wrap",paddingLeft:38},children:s.map(i=>e.jsxs("span",{style:{padding:"4px 10px",borderRadius:6,background:i.price>0?"#FFF4EC":"#F5F3EE",border:`1px solid ${i.price>0?"#F2701D":"#E2DDD2"}`,color:i.price>0?"#F2701D":"#8A8377",fontSize:11,fontWeight:600,fontFamily:"'Inter', sans-serif"},children:[i.label,i.price>0?`: ₹${i.price.toLocaleString()}`:""]},i.key))})]},t.id||o)})})]}),e.jsxs("form",{onSubmit:He,noValidate:!0,children:[e.jsx("div",{style:n.sectionTitle,className:"co-section-title",children:"Your Details"}),e.jsxs("div",{className:"btl-form-grid checkout-form-grid",style:n.formGrid,children:[e.jsxs("div",{className:"co-field",style:n.field,children:[e.jsx("label",{style:n.label,className:"co-label",children:"Full Name *"}),e.jsxs("div",{style:n.inputWrap,className:"co-input-wrap",children:[e.jsx(Ve,{size:16,color:"#949494"}),e.jsx("input",{name:"name",value:h.name,onChange:J,onBlur:ne,autoComplete:"name",style:n.input,className:"co-input",placeholder:"John Doe",required:!0})]}),(X.name||Z)&&E.name&&e.jsx("p",{className:"co-error",children:E.name})]}),e.jsxs("div",{className:"co-field",style:n.field,children:[e.jsx("label",{style:n.label,className:"co-label",children:"Business Name"}),e.jsxs("div",{style:n.inputWrap,className:"co-input-wrap",children:[e.jsx(Qe,{size:16,color:"#949494"}),e.jsx("input",{name:"business",value:h.business,onChange:J,autoComplete:"organization",style:n.input,className:"co-input",placeholder:"Your business name"})]})]}),e.jsxs("div",{className:"co-field",style:n.field,children:[e.jsx("label",{style:n.label,className:"co-label",children:"Email *"}),e.jsxs("div",{style:n.inputWrap,className:"co-input-wrap",children:[e.jsx(Ke,{size:16,color:"#949494"}),e.jsx("input",{name:"email",type:"email",value:h.email,onChange:J,onBlur:ne,autoComplete:"email",style:n.input,className:"co-input",placeholder:"you@email.com",required:!0})]}),(X.email||Z)&&E.email&&e.jsx("p",{className:"co-error",children:E.email})]}),e.jsxs("div",{className:"co-field",style:n.field,children:[e.jsx("label",{style:n.label,className:"co-label",children:"Phone *"}),e.jsxs("div",{style:n.inputWrap,className:"co-input-wrap",children:[e.jsx(Xe,{size:16,color:"#949494"}),e.jsx("input",{name:"phone",type:"tel",value:h.phone,onChange:J,onBlur:ne,autoComplete:"tel",style:n.input,className:"co-input",placeholder:"+91 98765 43210",required:!0})]}),(X.phone||Z)&&E.phone&&e.jsx("p",{className:"co-error",children:E.phone})]})]}),e.jsxs("button",{type:"button",className:"co-fee-card co-fee-btn mobile-only",onClick:()=>ee(!0),children:[e.jsxs("div",{style:{minWidth:0,textAlign:"left"},children:[e.jsx("div",{className:"co-fee-label",children:"Booking Fee"}),e.jsxs("div",{className:"co-fee-sub",children:["For ",g," location",g===1?"":"s"]})]}),e.jsxs("div",{style:{display:"flex",alignItems:"center",gap:6},children:[e.jsxs("span",{className:"co-fee-amount",children:["₹",u.toLocaleString()]}),e.jsx(Fe,{size:16,color:"#C9C2B4"})]})]}),e.jsxs("button",{type:"submit",className:"co-cta",style:n.primaryBtn,disabled:!qe,children:["Proceed to Payment",e.jsxs("span",{className:"co-cta-amount mobile-only",children:["· ₹",u.toLocaleString()]}),e.jsx(Ee,{size:16})]}),e.jsxs("div",{className:"co-trust mobile-only",children:[e.jsx(Ze,{size:12}),e.jsx("span",{children:"Secure checkout · Instant confirmation"})]})]})]}),b===2&&e.jsxs("div",{className:"checkout-card",style:n.card,children:[e.jsxs("div",{style:n.cardHeader,children:[e.jsx(ie,{size:28,color:"#F2701D"}),e.jsxs("div",{children:[e.jsx("h1",{style:n.title,children:"Payment"}),e.jsxs("p",{style:n.subtitle,children:["Pay ₹",u.toLocaleString()," booking fee to confirm your campaign"]})]})]}),e.jsxs("div",{style:{marginBottom:20},children:[e.jsx("div",{style:n.sectionTitle,children:"Payment Due Now"}),e.jsxs("div",{style:{display:"flex",alignItems:"center",gap:14,padding:"16px 18px",border:"2px solid #F2701D",background:"#FFF4EC",borderRadius:12},children:[e.jsxs("div",{style:{flex:1},children:[e.jsxs("div",{style:{fontWeight:700,fontSize:15,color:"#161616"},children:["Booking Fee — ₹",u.toLocaleString()]}),e.jsxs("div",{style:{fontSize:12,color:"#949494",marginTop:2},children:["Confirms your slot now. The balance of ₹",Math.max(0,I-u).toLocaleString()," is requested later, as the campaign progresses."]})]}),e.jsxs("span",{style:{fontWeight:800,fontSize:20,color:"#F2701D"},children:["₹",u.toLocaleString()]})]})]}),e.jsx("div",{style:n.sectionTitle,children:"Select Payment Method"}),e.jsx("div",{style:{display:"grid",gap:10,marginBottom:20},children:[{id:"upi",label:"UPI (Google Pay / PhonePe / Paytm)",icon:"💳"},{id:"card",label:"Credit / Debit Card",icon:"💳"},{id:"netbanking",label:"Net Banking",icon:"🏦"}].map(t=>e.jsxs("label",{style:{...n.paymentOption,borderColor:w===t.id?"#F2701D":"#E7E2D8",background:w===t.id?"#FFF4EC":"#fff"},children:[e.jsx("input",{type:"radio",name:"payment",value:t.id,checked:w===t.id,onChange:o=>$e(o.target.value),style:{accentColor:"#F2701D"}}),e.jsx("span",{style:{fontSize:18},children:t.icon}),e.jsx("span",{style:{fontSize:14,fontWeight:500,color:"#161616"},children:t.label})]},t.id))}),w==="upi"&&e.jsxs("div",{className:"co-field",style:n.field,children:[e.jsx("label",{className:"co-label",style:n.label,children:"UPI ID"}),e.jsx("div",{style:n.inputWrap,className:"co-input-wrap",children:e.jsx("input",{style:n.input,className:"co-input",placeholder:"yourname@upi",inputMode:"email",autoComplete:"off"})})]}),w==="card"&&e.jsxs("div",{style:{display:"grid",gap:12},children:[e.jsxs("div",{className:"co-field",style:n.field,children:[e.jsx("label",{className:"co-label",style:n.label,children:"Card Number"}),e.jsx("div",{style:n.inputWrap,className:"co-input-wrap",children:e.jsx("input",{style:n.input,className:"co-input",placeholder:"1234 5678 9012 3456",inputMode:"numeric",autoComplete:"cc-number"})})]}),e.jsxs("div",{style:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12},children:[e.jsxs("div",{className:"co-field",style:n.field,children:[e.jsx("label",{className:"co-label",style:n.label,children:"Expiry"}),e.jsx("div",{style:n.inputWrap,className:"co-input-wrap",children:e.jsx("input",{style:n.input,className:"co-input",placeholder:"MM/YY",inputMode:"numeric",autoComplete:"cc-exp"})})]}),e.jsxs("div",{className:"co-field",style:n.field,children:[e.jsx("label",{className:"co-label",style:n.label,children:"CVV"}),e.jsx("div",{style:n.inputWrap,className:"co-input-wrap",children:e.jsx("input",{style:n.input,className:"co-input",type:"password",placeholder:"***",inputMode:"numeric",autoComplete:"cc-csc"})})]})]})]}),w==="netbanking"&&e.jsxs("div",{className:"co-field",style:n.field,children:[e.jsx("label",{className:"co-label",style:n.label,children:"Select Bank"}),e.jsx("div",{style:n.inputWrap,className:"co-input-wrap",children:e.jsxs("select",{style:n.input,className:"co-input",children:[e.jsx("option",{children:"HDFC Bank"}),e.jsx("option",{children:"ICICI Bank"}),e.jsx("option",{children:"SBI"}),e.jsx("option",{children:"Axis Bank"})]})})]}),e.jsxs("div",{style:{display:"flex",alignItems:"center",gap:8,padding:"10px 14px",background:"#f0fdf4",borderRadius:8,marginTop:16,marginBottom:20},children:[e.jsx(re,{size:16,color:"#16a34a"}),e.jsx("span",{style:{fontSize:12,color:"#16a34a"},children:"256-bit SSL secured payment"})]}),e.jsxs("div",{className:"payment-actions",style:{display:"flex",gap:12},children:[e.jsxs("button",{onClick:()=>A(1),className:"back-button",style:n.secondaryBtn,children:[e.jsx(De,{size:16})," Back"]}),e.jsx("button",{onClick:Ye,disabled:K,className:"pay-button",style:{...n.primaryBtn,opacity:K?.7:1,marginTop:0},children:K?"Processing...":e.jsxs(e.Fragment,{children:["Pay ₹",u.toLocaleString()," Now ",e.jsx(Ee,{size:16})]})})]}),fe&&e.jsx("div",{style:{marginTop:16,padding:"12px 14px",background:"#FEF2F2",border:"1px solid #FECACA",borderRadius:10,fontSize:13,color:"#B91C1C"},children:fe}),c&&e.jsxs("div",{style:{marginTop:20,padding:18,border:"1px solid #E7E2D8",borderRadius:14,background:"#FAF9F7",textAlign:"center"},children:[e.jsxs("p",{style:{fontSize:13,fontWeight:600,color:"#161616",marginBottom:4},children:["Scan & pay ₹",(c.amount||0).toLocaleString()]}),e.jsx("p",{style:{fontSize:11,color:"#949494",marginBottom:14},children:c.status==="paid"?"Payment received":c.status==="awaiting"?ge?"Haven't been able to check for a moment — tap below if you have already paid.":"Waiting for payment — this page updates automatically":`Payment ${c.status}`}),ye?e.jsx("img",{className:"btl-qr",src:ye,alt:`UPI QR for ₹${c.amount}`,style:{background:"#fff",borderRadius:10,border:"1px solid #E7E2D8"}}):e.jsx("div",{className:"btl-qr",style:{margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,color:"#949494"},children:"Preparing QR…"}),c.status==="awaiting"&&e.jsxs("div",{style:{display:"flex",gap:10,justifyContent:"center",marginTop:14,flexWrap:"wrap"},children:[e.jsx("a",{href:c.intentUri,style:{...n.secondaryBtn,textDecoration:"none"},children:"Open UPI app"}),e.jsx("button",{onClick:()=>{var t;(t=navigator.clipboard)==null||t.writeText(c.intentUri)},style:n.secondaryBtn,children:"Copy link"}),ge&&e.jsx("button",{onClick:()=>we(c.reference),style:{...n.primaryBtn,width:"auto",marginTop:0,textDecoration:"none"},children:"Check payment status"})]}),e.jsxs("p",{style:{fontSize:10,color:"#B0AAA0",marginTop:12,wordBreak:"break-all"},children:["Ref ",c.reference]})]})]}),b===3&&e.jsxs("div",{style:{...n.card,textAlign:"center"},children:[e.jsx("div",{style:{width:80,height:80,borderRadius:"50%",background:"#dcfce7",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 20px"},children:e.jsx(re,{size:40,color:"#16a34a"})}),e.jsx("h1",{style:{fontSize:24,fontWeight:700,color:"#161616",marginBottom:8},children:(c==null?void 0:c.status)==="paid"?"Booking Confirmed":"Enquiry Submitted!"}),e.jsx("p",{style:{fontSize:15,color:"#656565",marginBottom:16},children:(c==null?void 0:c.status)==="paid"?e.jsxs(e.Fragment,{children:["We've received Rs ",(c.amount||0).toLocaleString()," booking fee for your ",m," campaign across ",g," location",g>1?"s":"","."]}):e.jsxs(e.Fragment,{children:["Your ",m," campaign enquiry with ",g," locations has been received. Our team will reach out shortly."]})}),e.jsxs("div",{style:{display:"inline-block",padding:"10px 14px",background:"#FFF4EC",border:"1px solid #FCD9BD",borderRadius:10,marginBottom:16,textAlign:"left"},children:[e.jsxs("div",{style:{fontSize:12,color:"#5A5A5A"},children:[e.jsx("strong",{style:{color:"#161616"},children:"Reference:"})," ",(c==null?void 0:c.reference)||`BTLB-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`]}),e.jsxs("div",{style:{fontSize:12,color:"#5A5A5A",marginTop:4},children:[e.jsx("strong",{style:{color:"#161616"},children:"Status:"})," ",(c==null?void 0:c.status)==="paid"?"Confirmation Call Pending":"New Enquiry"]}),e.jsxs("div",{style:{fontSize:12,color:"#5A5A5A",marginTop:4},children:[e.jsx("strong",{style:{color:"#161616"},children:"Indicative estimate:"})," Rs 35,000 - Rs 55,000 (final after confirmation call)"]})]}),e.jsxs("div",{style:{textAlign:"left",maxWidth:440,margin:"0 auto 20px",background:"#FAF9F7",border:"1px solid #E7E2D8",borderRadius:10,padding:14},children:[e.jsx("div",{style:{fontSize:12,fontWeight:700,color:"#161616",marginBottom:8},children:"What happens next"}),["Booking received and assigned to a BTLbro project manager.","Confirmation call to verify locations, scope and schedule.","RECCE / execution planning begins after confirmation.","Proof of work and final report shared before balance closure."].map((t,o)=>e.jsxs("div",{style:{display:"flex",gap:8,fontSize:12,color:"#5A5A5A",marginTop:o?6:0},children:[e.jsxs("span",{style:{color:"#F2701D",fontWeight:700},children:[o+1,"."]}),e.jsx("span",{children:t})]},o))]}),e.jsx("div",{style:{display:"flex",gap:12,justifyContent:"center"},children:e.jsx("a",{href:"/",style:{...n.primaryBtn,textDecoration:"none",width:"auto",marginTop:0},children:"Back to Home"})})]})]}),b<3&&e.jsx("div",{className:"btl-side-col",style:n.rightCol,children:e.jsxs("div",{style:n.rightCard,children:[e.jsxs("div",{style:n.rightHeader,children:[e.jsx(ie,{size:18,color:"#F2701D"}),e.jsx("span",{style:n.rightTitle,children:"Payment Summary"})]}),e.jsxs("div",{style:{padding:18},children:[e.jsxs("div",{style:{textAlign:"center",padding:"20px 0",borderBottom:"1px solid #E7E2D8",marginBottom:16},children:[e.jsx("p",{style:{fontSize:12,color:"#949494",marginBottom:4},children:"Booking Fee"}),e.jsxs("p",{style:{fontSize:36,fontWeight:700,color:"#F2701D"},children:["₹",u.toLocaleString()]}),e.jsxs("p",{style:{fontSize:11,color:"#949494",marginTop:4},children:["Total campaign value: ₹",I.toLocaleString()," · balance requested later"]})]}),e.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:8,marginBottom:16},children:[e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",fontSize:13},children:[e.jsx("span",{style:{color:"#656565"},children:"Category"}),e.jsx("span",{style:{fontWeight:600,color:"#161616"},children:m})]}),e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",fontSize:13},children:[e.jsx("span",{style:{color:"#656565"},children:"Locations"}),e.jsx("span",{style:{fontWeight:600,color:"#161616"},children:g})]}),e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",fontSize:13},children:[e.jsx("span",{style:{color:"#656565"},children:"Pincode"}),e.jsx("span",{style:{fontWeight:600,color:"#161616"},children:T||"N/A"})]})]}),e.jsxs("div",{style:{borderTop:"1px solid #E7E2D8",paddingTop:12,display:"flex",flexDirection:"column",gap:8,marginBottom:16},children:[N>0&&e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",fontSize:13},children:[e.jsxs("span",{style:{color:"#656565"},children:["Location Cost (",g," × ₹",M,")"]}),e.jsxs("span",{style:{fontWeight:500,color:"#161616"},children:["₹",N.toLocaleString()]})]}),k>0&&e.jsxs(e.Fragment,{children:[Object.entries(z).map(([t,o])=>{const a=typeof o=="object"?o.count||0:o,s=(typeof o=="object"?o.label:null)||t,i=o.total||0;return e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",fontSize:13,paddingLeft:8},children:[e.jsxs("span",{style:{color:"#656565"},children:[s," (",a,")"]}),e.jsxs("span",{style:{fontWeight:500,color:"#161616"},children:["₹",i.toLocaleString()]})]},t)}),e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",fontSize:13},children:[e.jsx("span",{style:{color:"#656565",fontWeight:600},children:"Promotions Total"}),e.jsxs("span",{style:{fontWeight:600,color:"#161616"},children:["₹",k.toLocaleString()]})]})]}),e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",fontSize:13},children:[e.jsxs("span",{style:{color:"#656565"},children:["Agency Fee (",q,"%)"]}),e.jsxs("span",{style:{fontWeight:500,color:"#161616"},children:["₹",H.toLocaleString()]})]}),e.jsxs("div",{style:{display:"flex",justifyContent:"space-between",fontSize:13},children:[e.jsx("span",{style:{color:"#656565"},children:"GST (18%)"}),e.jsxs("span",{style:{fontWeight:500,color:"#161616"},children:["₹",Y.toLocaleString()]})]})]}),e.jsxs("div",{style:{display:"flex",flexDirection:"column",gap:6,padding:"12px 0",borderTop:"2px solid #E7E2D8"},children:[e.jsxs("div",{style:{display:"flex",justifyContent:"space-between"},children:[e.jsx("span",{style:{fontWeight:700,fontSize:15,color:"#161616"},children:"Pay Now (Booking)"}),e.jsxs("span",{style:{fontWeight:700,fontSize:20,color:"#F2701D"},children:["₹",u.toLocaleString()]})]}),e.jsxs("div",{style:{display:"flex",justifyContent:"space-between"},children:[e.jsx("span",{style:{fontSize:12,color:"#949494"},children:"Balance (requested later)"}),e.jsxs("span",{style:{fontSize:12,color:"#949494"},children:["₹",Math.max(0,I-u).toLocaleString()]})]})]}),e.jsxs("div",{style:{marginTop:16,padding:"10px 14px",background:"#f0fdf4",borderRadius:8,display:"flex",alignItems:"center",gap:8},children:[e.jsx(re,{size:14,color:"#16a34a"}),e.jsx("span",{style:{fontSize:11,color:"#16a34a",fontWeight:500},children:"Secure checkout • Instant confirmation"})]})]})]})})]})]}),(B||P!==null)&&e.jsx("div",{className:"co-modal-overlay",onClick:()=>{ee(!1),O(null)},children:e.jsxs("div",{className:"co-modal",role:"dialog","aria-modal":"true","aria-label":B?"Payment Summary":"Selected Services",onClick:t=>t.stopPropagation(),children:[e.jsxs("div",{className:"co-modal-head",children:[B?e.jsx(ie,{size:20,color:"#F2701D"}):e.jsx(et,{size:20,color:"#F2701D"}),e.jsxs("div",{style:{flex:1,minWidth:0},children:[e.jsx("h3",{children:B?"Payment Summary":"Selected Services"}),e.jsx("p",{children:B?"Your booking at a glance":(()=>{const t=x[P];return t?t.name||t.fullName||"Location":""})()})]}),e.jsx("button",{type:"button",className:"co-modal-close","aria-label":"Close",onClick:()=>{ee(!1),O(null)},children:e.jsx(tt,{size:20})})]}),B?e.jsxs("div",{className:"co-summary-body",children:[e.jsxs("div",{className:"co-summary-hero",children:[e.jsx("p",{children:"Booking Fee"}),e.jsxs("p",{className:"co-summary-big",children:["₹",u.toLocaleString()]}),e.jsxs("p",{children:["Total campaign value: ₹",I.toLocaleString()," · balance requested later"]})]}),e.jsxs("div",{className:"co-summary-rows",children:[e.jsxs("div",{className:"co-summary-row",children:[e.jsx("span",{className:"k",children:"Category"}),e.jsx("span",{className:"v",children:m})]}),e.jsxs("div",{className:"co-summary-row",children:[e.jsx("span",{className:"k",children:"Locations"}),e.jsx("span",{className:"v",children:g})]}),e.jsxs("div",{className:"co-summary-row",children:[e.jsx("span",{className:"k",children:"Pincode"}),e.jsx("span",{className:"v",children:T||"N/A"})]})]}),e.jsxs("div",{className:"co-summary-rows",children:[N>0&&e.jsxs("div",{className:"co-summary-row",children:[e.jsxs("span",{className:"k",children:["Location Cost (",g," × ₹",M,")"]}),e.jsxs("span",{className:"v",children:["₹",N.toLocaleString()]})]}),Object.entries(z||{}).map(([t,o])=>{const a=typeof o=="object"?o.count||0:o,s=(typeof o=="object"?o.label:null)||t,i=o.total||0;return e.jsxs("div",{className:"co-summary-row",children:[e.jsxs("span",{className:"k",children:[s," (",a,")"]}),e.jsxs("span",{className:"v",children:["₹",i.toLocaleString()]})]},t)}),k>0&&e.jsxs("div",{className:"co-summary-row strong",children:[e.jsx("span",{className:"k",children:"Promotions Total"}),e.jsxs("span",{className:"v",children:["₹",k.toLocaleString()]})]}),e.jsxs("div",{className:"co-summary-row",children:[e.jsxs("span",{className:"k",children:["Agency Fee (",q,"%)"]}),e.jsxs("span",{className:"v",children:["₹",H.toLocaleString()]})]}),e.jsxs("div",{className:"co-summary-row",children:[e.jsx("span",{className:"k",children:"GST (18%)"}),e.jsxs("span",{className:"v",children:["₹",Y.toLocaleString()]})]})]}),e.jsxs("div",{className:"co-summary-totals",children:[e.jsxs("div",{className:"co-summary-row big",children:[e.jsx("span",{className:"k",children:"Pay Now (Booking)"}),e.jsxs("span",{className:"v",children:["₹",u.toLocaleString()]})]}),e.jsxs("div",{className:"co-summary-row small",children:[e.jsx("span",{className:"k",children:"Balance (requested later)"}),e.jsxs("span",{className:"v",children:["₹",Math.max(0,I-u).toLocaleString()]})]})]})]}):P!==null&&x[P]?(()=>{const t=x[P],a=(te[P]||{promos:[]}).promos.filter(i=>i.selected),s=`${t.type||""}${t.sheetDistance>0?` · ${t.sheetDistance} km`:t.distance>0?` · ${t.distance.toFixed(1)} km`:""}`;return e.jsxs("div",{className:"co-summary-body",children:[e.jsxs("div",{className:"co-detail-meta",children:[e.jsx("div",{className:"co-detail-name",children:t.name||t.fullName}),s&&e.jsx("div",{className:"co-detail-sub",children:s})]}),a.length>0?e.jsx("div",{className:"co-summary-rows",children:a.map(i=>e.jsxs("div",{className:"co-summary-row",children:[e.jsx("span",{className:"k",children:i.label}),e.jsxs("span",{className:"v",children:["₹",i.price.toLocaleString()]})]},i.key))}):e.jsx("p",{style:{fontSize:13,color:"#8A8377",lineHeight:1.5},children:"No services selected for this location yet. You can choose services in the checkout grid or add them from the campaign builder."})]})})():null]})}),e.jsx("style",{children:`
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
      `})]})},n={page:{minHeight:"100vh",background:"#f5f5f5",fontFamily:"'Inter', sans-serif"},header:{background:"#fff",borderBottom:"1px solid #E7E2D8",position:"sticky",top:0,zIndex:50},headerInner:{maxWidth:1100,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between",gap:12},logo:{display:"flex",alignItems:"center",gap:10,textDecoration:"none"},logoIcon:{width:32,height:32,borderRadius:8,background:"#F2701D",color:"#fff",fontSize:14,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center"},logoText:{fontSize:16,fontWeight:700,color:"#161616"},twoCol:{display:"flex",gap:24,alignItems:"flex-start"},leftCol:{flex:1,minWidth:0},rightCol:{width:320,flexShrink:0},card:{background:"#fff",borderRadius:16,padding:32,boxShadow:"0 2px 12px rgba(0,0,0,0.06)",border:"1px solid #E7E2D8",maxWidth:"100%",boxSizing:"border-box"},rightCard:{background:"#fff",borderRadius:16,boxShadow:"0 2px 12px rgba(0,0,0,0.06)",border:"1px solid #E7E2D8",overflow:"hidden"},rightHeader:{display:"flex",alignItems:"center",gap:8,padding:"16px 18px",background:"#FAF9F7",borderBottom:"1px solid #E7E2D8"},rightTitle:{fontWeight:700,fontSize:14,color:"#161616",flex:1},backLink:{display:"inline-flex",alignItems:"center",gap:6,fontSize:13,fontWeight:500,color:"#949494",textDecoration:"none",marginBottom:16,transition:"color 0.15s",background:"none",border:"none",cursor:"pointer",padding:0,fontFamily:"'Inter', sans-serif"},cardHeader:{display:"flex",alignItems:"center",gap:14,marginBottom:24},title:{fontSize:22,fontWeight:700,color:"#161616"},subtitle:{fontSize:14,color:"#949494",marginTop:2},sectionTitle:{fontSize:13,fontWeight:600,color:"#4A4A4A",textTransform:"uppercase",letterSpacing:"0.04em",marginBottom:12,marginTop:8},formGrid:{display:"grid",gap:14,marginBottom:20},field:{display:"grid",gap:4},label:{fontSize:13,fontWeight:600,color:"#4A4A4A"},inputWrap:{display:"flex",alignItems:"center",gap:8,padding:"0 14px",border:"1.5px solid #E7E2D8",borderRadius:8,background:"#FAF9F7"},input:{padding:"11px 0",border:"none",background:"none",fontSize:14,outline:"none",fontFamily:"'Inter', sans-serif",color:"#161616",width:"100%"},paymentOption:{display:"flex",alignItems:"center",gap:12,padding:"14px 16px",border:"2px solid #E7E2D8",borderRadius:10,cursor:"pointer",transition:"all 0.15s"},primaryBtn:{display:"inline-flex",alignItems:"center",justifyContent:"center",gap:8,padding:"14px 28px",background:"#F2701D",color:"#fff",border:"none",borderRadius:10,fontSize:15,fontWeight:600,cursor:"pointer",fontFamily:"'Inter', sans-serif",width:"100%",marginTop:8},secondaryBtn:{display:"inline-flex",alignItems:"center",justifyContent:"center",gap:8,padding:"14px 20px",background:"#fff",color:"#4A4A4A",border:"1.5px solid #E7E2D8",borderRadius:10,fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"'Inter', sans-serif",flex:1}};export{lt as default};
//# sourceMappingURL=QuickCheckout-DYkpiJ6a.js.map
