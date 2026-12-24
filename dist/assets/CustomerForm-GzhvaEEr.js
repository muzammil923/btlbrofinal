import{j as e,h as J}from"./index-MvTwfbn4.js";import{r as x,N as O,U as W,C as F,x as V,ae as R,F as $,aN as K,o as Q,n as Z,m as X,D as ee,l as ae,k as se,G as ne,bl as ie,S as te,bm as ce,bn as re,B as oe}from"./vendor-icons-Ccj39ehM.js";import{C,c as B,f as le}from"./catchmentCatalog-CQEqclQx.js";import"./vendor-react-DIdXL3l8.js";const T=["businessName","contactName","email","phone","pincode","locations","category"],pe={Building2:oe,BriefcaseBusiness:re,Utensils:ce,ShoppingCart:te,Cross:ie,GraduationCap:ne,Trees:se,Bus:ae,Dumbbell:ee,Clapperboard:X,Landmark:Z,CalendarDays:Q},me=Object.fromEntries(C.map(i=>[i.label,{icon:pe[i.icon],color:i.color,id:i.id}])),L=Object.fromEntries(C.map(i=>[i.label,i.id])),de=["Brand Activations","Branding & Displays","Product Sampling","Employee Engagement"],ge=["Brand Awareness","Lead Generation","Product Sampling","Customer Acquisition","Store Visits/Footfall","Product Launch","Employee Engagement"],ue=["On-ground Activations","Posters & Branding","Kiosks & Stalls","Product Sampling","Digital/WhatsApp Outreach","Events & Sponsorships"],he=["Under Rs 25,000","Rs 25,000 - Rs 50,000","Rs 50,000 - Rs 1,00,000","Rs 1,00,000 - Rs 2,50,000","Rs 2,50,000+","Custom / Not sure"];function xe(i){const t=B(i);if(!t)return"";const m=le(t);return m?m.label:""}function q(i){const t=xe(i);if(t)return t;const m=String(i||"").trim();if(!m)return"";const r=m.toLowerCase();return r==="your_location"||r==="searched_center"?"Your location":m.replace(/\b\w/g,u=>u.toUpperCase())}function M(i){const t=[],m=r=>{const u=q(r);u&&!t.includes(u)&&t.push(u)};i.forEach(r=>m(r.type));try{const r=JSON.parse(sessionStorage.getItem("mt_selectedCategories")||"[]");Array.isArray(r)&&r.forEach(u=>{const y=q(u);y&&!t.includes(y)&&t.push(y)})}catch{}return t}function fe(){try{const i=JSON.parse(sessionStorage.getItem("btl_checkout_data")||"[]");return Array.isArray(i)?i.filter(t=>t&&t.id!=null&&t.id!=="searched_center"&&!t.isCenter&&B(t.type)).map(t=>({...t,fullName:t.fullName||t.name||""})).filter(t=>t.fullName.trim()):[]}catch{return[]}}function _(i){const t=i[0]||null,m=M(i);let r={};try{r=JSON.parse(sessionStorage.getItem("btl_checkout_context")||"{}")||{}}catch{}return{businessName:"",contactName:"",email:"",phone:"",pincode:/^\d{6}$/.test(r.location||"")?r.location:"",zone:"",category:m.length>0?m:[C[0].label],locations:i.length>0?String(i.length):"",selectedLocation:t?t.fullName:"",radius:String(r.radius||5),budget:"",startDate:"",duration:"1 month",possibility:"",objective:"",format:"",message:""}}const ve=()=>{const[i]=x.useState(fe),[t,m]=x.useState(!1),[r,u]=x.useState(!1),[y,I]=x.useState(""),[d,N]=x.useState(()=>i.length>0?"details":"business"),[s,S]=x.useState(()=>_(i)),[o,v]=x.useState({}),[h,P]=x.useState({});M(i);const U=C.map(a=>a.label);function b(a,c){if(a==="category"){const f=Array.isArray(c)?c:[],p=f.filter(g=>L[g]!==void 0);return p.length!==f.length?"Please select valid categories":p.length>0?"":"Please select at least one category"}const n=String(c||"").trim();return a==="businessName"?n?"":"Please enter your business name":a==="contactName"?n?"":"Please enter the contact person's name":a==="email"?n?/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(n)?"":"Please enter a valid email address":"Please enter your email":a==="phone"?n?n.replace(/\D/g,"").length>=10?"":"Please enter a valid phone number":"Please enter your phone number":a==="pincode"?n?/^\d{6}$/.test(n)?"":"Please enter a valid 6-digit pincode":"Please enter your pincode":a==="locations"?n?Number(n)>=1?"":"Please enter at least 1 location":"Please enter the number of locations":""}function A(a){N(c=>c===a?null:a)}function l(a){const{name:c,value:n}=a.target;S({...s,[c]:n}),h[c]&&v({...o,[c]:b(c,n)})}function j(a){const{name:c,value:n}=a.target;P({...h,[c]:!0}),v({...o,[c]:b(c,n)})}function Y(a){const c=Array.isArray(s.category)?[...s.category]:[],n=c.includes(a)?c.filter(g=>g!==a):[...c,a],f=new Set,p=n.filter(g=>{const w=L[g];return f.has(w)?!1:(f.add(w),!0)});S({...s,category:p}),h.category&&v({...o,category:b("category",p)})}const G=T.every(a=>!b(a,s[a])),E=["businessName","contactName","email","phone"].every(a=>!b(a,s[a])),z=["pincode","locations","category"].every(a=>!b(a,s[a])),D=x.useRef({business:!1,details:!1});x.useEffect(()=>{d==="business"&&E&&!D.current.business?N("details"):d==="details"&&z&&!D.current.details&&N("notes"),D.current={business:E,details:z}},[s,d,E,z]);async function H(a){if(a.preventDefault(),r)return;I("");const c={},n={};for(const p of T)c[p]=!0,n[p]=b(p,s[p]);if(P(c),v(n),Object.values(n).some(Boolean)){n.businessName||n.contactName||n.email||n.phone?N("business"):(n.pincode||n.locations||n.category)&&N("details");return}const f={...s,category:Array.isArray(s.category)?s.category.join(", "):s.category,status:"pending",read:!1,submittedAt:new Date().toISOString()};u(!0);try{const p=await fetch("/api/leads",{method:"POST",headers:J(),body:JSON.stringify({...f,source:"customize",selections:i.map(g=>({locationId:String(g.id),categoryId:B(g.type),services:Object.keys(g.serviceSelections||{}).filter(w=>g.serviceSelections[w]===!0)}))})});if(!p.ok){const g=await p.json().catch(()=>({}));throw new Error(g.error||"Your request could not be saved. Please try again.")}m(!0)}catch(p){I(p.message)}finally{u(!1)}}return e.jsxs("div",{className:"campaign-page",style:k.page,children:[e.jsx("header",{className:"btl-page-header",style:k.header,children:e.jsx("div",{className:"btl-header-inner",style:k.headerInner,children:e.jsx("a",{href:"/",style:k.logo,children:e.jsx("img",{src:"/btlbro-logo.png",alt:"BTLbro",style:{height:40,width:"auto",objectFit:"contain"}})})})}),t?e.jsxs("div",{className:"success-content",children:[e.jsx("div",{className:"success-icon",children:e.jsx(K,{size:32})}),e.jsx("h1",{className:"success-title",children:"Request Submitted"}),e.jsx("p",{className:"success-description",children:"Your campaign request has been submitted successfully. Our team will review your requirements and contact you shortly."}),e.jsx("div",{className:"section-label",children:"Request Summary"}),e.jsxs("div",{className:"request-summary",children:[e.jsxs("div",{className:"summary-row",children:[e.jsx("span",{className:"summary-label",children:"Business"}),e.jsx("span",{className:"summary-value",children:s.businessName})]}),e.jsxs("div",{className:"summary-row",children:[e.jsx("span",{className:"summary-label",children:"Category"}),e.jsx("span",{className:"summary-value",children:Array.isArray(s.category)?s.category.join(", "):s.category})]}),e.jsxs("div",{className:"summary-row",children:[e.jsx("span",{className:"summary-label",children:"Locations"}),e.jsx("span",{className:"summary-value",children:s.locations})]}),e.jsxs("div",{className:"summary-row",children:[e.jsx("span",{className:"summary-label",children:"Pincode"}),e.jsx("span",{className:"summary-value",children:s.pincode})]})]}),e.jsx("div",{className:"section-label",children:"What Happens Next?"}),e.jsxs("div",{className:"next-steps",children:[e.jsxs("div",{className:"next-step",children:[e.jsx("span",{className:"next-step-number",children:"1"}),e.jsx("span",{children:"Our team reviews your request"})]}),e.jsxs("div",{className:"next-step",children:[e.jsx("span",{className:"next-step-number",children:"2"}),e.jsx("span",{children:"We contact you with campaign options"})]}),e.jsxs("div",{className:"next-step",children:[e.jsx("span",{className:"next-step-number",children:"3"}),e.jsx("span",{children:"You confirm and proceed"})]})]}),e.jsxs("div",{className:"success-actions",children:[e.jsx("button",{className:"back-home-btn",onClick:()=>window.location.href="/",children:"Back to Home"}),e.jsx("button",{className:"submit-another-btn",onClick:()=>{m(!1),S(_(i))},children:"Submit Another Request"})]}),e.jsxs("div",{className:"support-link",children:["Need help? ",e.jsx("span",{className:"support-highlight",children:"Contact support"})]})]}):e.jsxs("form",{onSubmit:H,noValidate:!0,className:"campaign-content",children:[e.jsxs("button",{type:"button",onClick:()=>window.history.back(),className:"campaign-back",children:[e.jsx(O,{size:16})," Back"]}),e.jsxs("div",{className:"campaign-header",children:[e.jsx("h1",{className:"campaign-title",children:"Customize Your Campaign"}),e.jsx("p",{className:"campaign-subtitle",children:"Tell us about your promotion needs"})]}),e.jsxs("button",{type:"button",className:"campaign-section-toggle",onClick:()=>A("business"),"aria-expanded":d==="business",children:[e.jsx(W,{size:14,color:"#F2701D"}),e.jsx("span",{children:"Business Information"}),e.jsx("span",{className:"campaign-chev-spacer"}),e.jsx(F,{size:16,className:"campaign-chev"+(d==="business"?" open":"")})]}),e.jsx("div",{className:"campaign-collapse"+(d==="business"?" open":""),children:e.jsx("div",{className:"campaign-collapse-inner",children:e.jsxs("div",{className:"btl-form-grid campaign-grid",children:[e.jsxs("div",{className:"campaign-field",children:[e.jsx("label",{className:"campaign-label",children:"Business Name *"}),e.jsx("input",{name:"businessName",value:s.businessName,onChange:l,onBlur:j,className:"campaign-input",placeholder:"e.g., Green Valley Residences",required:!0}),h.businessName&&o.businessName&&e.jsx("p",{className:"campaign-error",children:o.businessName})]}),e.jsxs("div",{className:"campaign-field",children:[e.jsx("label",{className:"campaign-label",children:"Contact Person *"}),e.jsx("input",{name:"contactName",value:s.contactName,onChange:l,onBlur:j,className:"campaign-input",placeholder:"Full name",required:!0}),h.contactName&&o.contactName&&e.jsx("p",{className:"campaign-error",children:o.contactName})]}),e.jsxs("div",{className:"campaign-field",children:[e.jsx("label",{className:"campaign-label",children:"Email *"}),e.jsx("input",{name:"email",type:"email",value:s.email,onChange:l,onBlur:j,className:"campaign-input",placeholder:"you@company.com",required:!0}),h.email&&o.email&&e.jsx("p",{className:"campaign-error",children:o.email})]}),e.jsxs("div",{className:"campaign-field",children:[e.jsx("label",{className:"campaign-label",children:"Phone *"}),e.jsx("input",{name:"phone",type:"tel",value:s.phone,onChange:l,onBlur:j,className:"campaign-input",placeholder:"+91 98765 43210",required:!0}),h.phone&&o.phone&&e.jsx("p",{className:"campaign-error",children:o.phone})]})]})})}),e.jsxs("button",{type:"button",className:"campaign-section-toggle",onClick:()=>A("details"),"aria-expanded":d==="details",children:[e.jsx(V,{size:14,color:"#F2701D"}),e.jsx("span",{children:"Campaign Details"}),e.jsx("span",{className:"campaign-chev-spacer"}),e.jsx(F,{size:16,className:"campaign-chev"+(d==="details"?" open":"")})]}),e.jsx("div",{className:"campaign-collapse"+(d==="details"?" open":""),children:e.jsx("div",{className:"campaign-collapse-inner",children:e.jsxs("div",{className:"btl-form-grid campaign-grid",children:[e.jsxs("div",{className:"campaign-field",children:[e.jsx("label",{className:"campaign-label",children:"Pincode / Area *"}),e.jsx("input",{name:"pincode",value:s.pincode,onChange:l,onBlur:j,className:"campaign-input",placeholder:"e.g., 560034",required:!0}),h.pincode&&o.pincode&&e.jsx("p",{className:"campaign-error",children:o.pincode})]}),e.jsxs("div",{className:"campaign-field",children:[e.jsx("label",{className:"campaign-label",children:"Zone Name"}),e.jsx("input",{name:"zone",value:s.zone,onChange:l,className:"campaign-input",placeholder:"e.g., Koramangala"})]}),e.jsxs("div",{className:"campaign-field",children:[e.jsx("label",{className:"campaign-label",children:"Category *"}),e.jsx("p",{className:"campaign-hint",children:"Select as many as apply — anything you picked in the Marketing Tool comes pre-selected."}),e.jsx("div",{className:"campaign-chips",role:"group","aria-label":"Campaign categories",children:U.map(a=>{const c=me[a],n=Array.isArray(s.category)&&s.category.includes(a),f=c?c.icon:R;return e.jsxs("button",{type:"button",className:"campaign-chip"+(n?" active":""),"aria-pressed":n,"data-catchment-id":c?c.id:null,onClick:()=>Y(a),children:[e.jsx(f,{size:14,color:n?c.color:"#4A4A4A"}),n?e.jsx(R,{size:12,color:c.color,className:"campaign-chip-check"}):null,e.jsx("span",{className:"campaign-chip-label",children:a})]},a)})}),h.category&&o.category&&e.jsx("p",{className:"campaign-error",children:o.category})]}),e.jsxs("div",{className:"campaign-field",children:[e.jsx("label",{className:"campaign-label",children:"Number of Locations *"}),e.jsx("input",{name:"locations",type:"number",min:"1",value:s.locations,onChange:l,onBlur:j,className:"campaign-input",placeholder:"e.g., 10",required:!0}),h.locations&&o.locations&&e.jsx("p",{className:"campaign-error",children:o.locations})]}),e.jsxs("div",{className:"campaign-field",children:[e.jsx("label",{className:"campaign-label",children:"Radius (km)"}),e.jsxs("select",{name:"radius",value:s.radius,onChange:l,className:"campaign-input campaign-select",children:[e.jsx("option",{value:"1",children:"1 km"}),e.jsx("option",{value:"2",children:"2 km"}),e.jsx("option",{value:"5",children:"5 km"}),e.jsx("option",{value:"10",children:"10 km"})]})]}),e.jsxs("div",{className:"campaign-field",children:[e.jsx("label",{className:"campaign-label",children:"Duration"}),e.jsxs("select",{name:"duration",value:s.duration,onChange:l,className:"campaign-input campaign-select",children:[e.jsx("option",{value:"1 week",children:"1 Week"}),e.jsx("option",{value:"2 weeks",children:"2 Weeks"}),e.jsx("option",{value:"1 month",children:"1 Month"}),e.jsx("option",{value:"2 months",children:"2 Months"}),e.jsx("option",{value:"3 months",children:"3 Months"}),e.jsx("option",{value:"6 months",children:"6 Months"}),e.jsx("option",{value:"12 months",children:"12 Months"})]})]}),e.jsxs("div",{className:"campaign-field",children:[e.jsx("label",{className:"campaign-label",children:"Preferred Start Date"}),e.jsx("input",{name:"startDate",type:"date",value:s.startDate,onChange:l,className:"campaign-input"})]}),e.jsxs("div",{className:"campaign-field",children:[e.jsx("label",{className:"campaign-label",children:"Campaign Possibility"}),e.jsxs("select",{name:"possibility",value:s.possibility,onChange:l,className:"campaign-input campaign-select",children:[e.jsx("option",{value:"",children:"Select possibility"}),de.map(a=>e.jsx("option",{value:a,children:a},a))]})]}),e.jsxs("div",{className:"campaign-field",children:[e.jsx("label",{className:"campaign-label",children:"Objective"}),e.jsxs("select",{name:"objective",value:s.objective,onChange:l,className:"campaign-input campaign-select",children:[e.jsx("option",{value:"",children:"Select objective"}),ge.map(a=>e.jsx("option",{value:a,children:a},a))]})]}),e.jsxs("div",{className:"campaign-field",children:[e.jsx("label",{className:"campaign-label",children:"Format"}),e.jsxs("select",{name:"format",value:s.format,onChange:l,className:"campaign-input campaign-select",children:[e.jsx("option",{value:"",children:"Select format"}),ue.map(a=>e.jsx("option",{value:a,children:a},a))]})]}),e.jsxs("div",{className:"campaign-field",children:[e.jsx("label",{className:"campaign-label",children:"Budget Range"}),e.jsxs("select",{name:"budget",value:s.budget,onChange:l,className:"campaign-input campaign-select",children:[e.jsx("option",{value:"",children:"Select budget"}),he.map(a=>e.jsx("option",{value:a,children:a},a))]})]})]})})}),e.jsxs("button",{type:"button",className:"campaign-section-toggle",onClick:()=>A("notes"),"aria-expanded":d==="notes",children:[e.jsx($,{size:14,color:"#F2701D"}),e.jsx("span",{children:"Additional Notes"}),e.jsx("span",{className:"campaign-chev-spacer"}),e.jsx(F,{size:16,className:"campaign-chev"+(d==="notes"?" open":"")})]}),e.jsx("div",{className:"campaign-collapse"+(d==="notes"?" open":""),children:e.jsx("div",{className:"campaign-collapse-inner",children:e.jsxs("div",{className:"campaign-field",children:[e.jsx("label",{className:"campaign-label",children:"Notes"}),e.jsx("textarea",{name:"message",value:s.message,onChange:l,className:"campaign-input campaign-textarea",placeholder:"Any special requirements or notes for your campaign...",rows:4})]})})}),y&&e.jsx("p",{role:"alert",children:y}),e.jsxs("button",{type:"submit",className:"campaign-cta",disabled:!G||r,"aria-busy":r,children:["Submit ",e.jsx(O,{size:16,style:{transform:"rotate(180deg)"}})]})]}),e.jsx("style",{children:`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Inter', sans-serif; background: #f8f7f4; }

        /* No enclosing card — the warm page background IS the surface, so the
           form reads as a clean continuation of the checkout flow. */
        .campaign-page { background: #f8f7f4; min-height: 100vh; }
        .campaign-content {
          width: 100%;
          max-width: 480px;
          margin: 0 auto;
          padding: 24px 16px 40px;
        }

        /* Lightweight text back action — no button box. */
        .campaign-back {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 14px;
          font-weight: 500;
          color: #8A8377;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0;
          margin-bottom: 18px;
          font-family: inherit;
        }

        .campaign-title { font-size: 26px; line-height: 1.15; font-weight: 700; color: #161616; }
        .campaign-subtitle { margin-top: 5px; font-size: 14px; color: #8A8377; }

        .campaign-section-toggle {
          display: flex;
          align-items: center;
          gap: 8px;
          width: 100%;
          margin: 28px 0 14px;
          padding: 0;
          border: none;
          background: none;
          cursor: pointer;
          font-family: inherit;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.08em;
          color: #4A4A4A;
          text-transform: uppercase;
          text-align: left;
        }
        .campaign-chev-spacer { flex: 1; }
        .campaign-chev { transition: transform 0.2s ease; color: #8A8377; }
        .campaign-chev.open { transform: rotate(180deg); }

        /* Smooth open/close: rows animate from 0fr to 1fr so the section
           height eases instead of popping in/out. The inner is un-focusable +
           removed from the a11y tree while collapsed (visibility flips after
           the height animation finishes). */
        .campaign-collapse {
          display: grid;
          grid-template-rows: 0fr;
          transition: grid-template-rows 0.3s ease;
        }
        .campaign-collapse.open {
          grid-template-rows: 1fr;
        }
        .campaign-collapse-inner {
          overflow: hidden;
          min-height: 0;
        }
        .campaign-collapse:not(.open) .campaign-collapse-inner {
          visibility: hidden;
          transition: visibility 0s linear 0.3s;
        }
        .campaign-collapse.open .campaign-collapse-inner {
          visibility: visible;
          transition: visibility 0s linear 0s;
        }

        .campaign-field { display: flex; flex-direction: column; gap: 7px; }
        .campaign-field input,
        .campaign-field select { min-width: 0; }
        .campaign-label { font-size: 14px; font-weight: 500; color: #161616; }

        /* Inputs stay white so they stand off the warm background. Same 54px
           touch targets, radius and focus ring as the checkout fields. */
        .campaign-input {
          width: 100%;
          min-height: 54px;
          padding: 0 14px;
          background: #fff;
          border: 1px solid #E7E2D8;
          border-radius: 12px;
          font-size: 16px;
          color: #161616;
          font-family: inherit;
          box-sizing: border-box;
          outline: none;
        }
        .campaign-input:focus {
          border-color: #F2701D;
          box-shadow: 0 0 0 3px rgba(242, 112, 29, 0.12);
        }
        .campaign-input::placeholder { color: #B9B3A6; }
        .campaign-input.campaign-textarea {
          min-height: 108px;
          padding: 12px 14px;
          resize: vertical;
          line-height: 1.5;
        }

        /* Category is a multi-select — chips toggle independently so one
           campaign can target several catchments at once. Warm-neutral rest
           state, orange when ticked, matching the admin pill language. */
        .campaign-hint {
          font-size: 12px;
          line-height: 1.45;
          color: #8A8377;
        }
        .campaign-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .campaign-chip {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          min-height: 40px;
          padding: 8px 13px;
          box-sizing: border-box;
          border: 1.5px solid #E7E2D8;
          border-radius: 999px;
          background: #fff;
          color: #4A4A4A;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease;
        }
        .campaign-chip:hover { border-color: #D8CFC0; }
        .campaign-chip.active {
          border-color: #F2701D;
          background: #FFF4EC;
          color: #C2410C;
        }
        .campaign-chip.active .campaign-chip-check { display: block; }
        .campaign-chip:not(.active) .campaign-chip-check { display: none; }
        .campaign-chip:focus-visible {
          outline: none;
          border-color: #F2701D;
          box-shadow: 0 0 0 3px rgba(242, 112, 29, 0.12);
        }
        .campaign-chip-mark,
        .campaign-chip-check {
          font-size: 12px;
          line-height: 1;
          opacity: 0.9;
        }
        .campaign-chip-label { flex: 1; min-width: 0; }

        /* Inline field errors — shown right under the offending input. */
        .campaign-error {
          font-size: 12px;
          color: #C0392B;
          margin-top: 5px;
        }

        /* Full-width primary action, consistent with checkout. */
        .campaign-cta {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          min-height: 56px;
          border: none;
          border-radius: 12px;
          background: #F2701D;
          color: #fff;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          font-family: inherit;
          margin-top: 24px;
        }
        .campaign-cta:disabled { background: #DED8CF !important; color: #fff !important; cursor: not-allowed; }
        .campaign-cta:active:not(:disabled) { transform: translateY(1px); }

        /* Field rhythm matches the checkout form (16px) on phones. */
        @media (max-width: 768px) {
          .campaign-grid { gap: 16px !important; }
        }
        /* Desktop: same no-card principle, wider column and more air above. */
        @media (min-width: 769px) {
          .campaign-content { max-width: 720px; padding-top: 40px; }
        }

        /* ---- Success confirmation ------------------------------------------
           Premium, minimal booking-style confirmation. No big card wrapping the
           whole screen — the warm page background carries the layout. */
        .success-content {
          width: 100%;
          max-width: 440px;
          margin: 0 auto;
          padding: 40px 18px 36px;
          box-sizing: border-box;
        }

        .success-icon {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto;
          background: #E8F8EE;
          color: #16a34a;
          animation: successPop 0.25s ease-out;
        }
        .success-icon svg { width: 32px; height: 32px; }
        @keyframes successPop {
          from { opacity: 0; transform: scale(0.88); }
          to { opacity: 1; transform: scale(1); }
        }

        .success-title {
          margin-top: 22px;
          margin-bottom: 0;
          font-size: 26px;
          line-height: 1.2;
          font-weight: 700;
          color: #161616;
          text-align: center;
        }

        .success-description {
          max-width: 340px;
          margin: 10px auto 0;
          font-size: 15px;
          line-height: 1.6;
          color: #8A8377;
          text-align: center;
        }

        .section-label {
          margin-top: 28px;
          margin-bottom: 10px;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.08em;
          color: #4A4A4A;
          text-transform: uppercase;
        }

        .request-summary {
          background: #fff;
          border: 1px solid #E7E2D8;
          border-radius: 16px;
          padding: 8px 18px;
        }
        .summary-row {
          min-height: 46px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          min-width: 0;
          border-bottom: 1px solid #F1EAE2;
        }
        .summary-row:last-child { border-bottom: none; }
        .summary-label {
          font-size: 13px;
          color: #8A8377;
          flex-shrink: 0;
        }
        .summary-value {
          font-size: 14px;
          font-weight: 600;
          color: #161616;
          text-align: right;
          word-break: break-word;
        }

        .next-steps {
          margin-top: 18px;
          padding: 16px;
          background: #FFF8F2;
          border: 1px solid #F1E5DA;
          border-radius: 14px;
        }
        .next-step {
          display: flex;
          align-items: center;
          gap: 12px;
          min-height: 42px;
          font-size: 14px;
          color: #4A4A4A;
        }
        .next-step-number {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: #FFEFE0;
          color: #F2701D;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          font-size: 13px;
          font-weight: 600;
        }

        .success-actions {
          display: flex;
          align-items: stretch;
          gap: 10px;
          width: 100%;
          margin-top: 22px;
        }
        .back-home-btn,
        .submit-another-btn {
          flex: 1;
          min-height: 54px;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 0 12px;
          box-sizing: border-box;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          font-family: inherit;
        }
        .back-home-btn {
          border: none;
          background: #F2701D;
          color: #fff;
        }
        .back-home-btn:active { transform: translateY(1px); }
        .submit-another-btn {
          border: 1px solid #E7E2D8;
          background: #fff;
          color: #4A4A4A;
          font-size: 13px;
        }

        .support-link {
          margin-top: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-size: 13px;
          color: #8A8377;
        }
        .support-highlight { color: #F2701D; font-weight: 600; cursor: pointer; }

        @media (max-width: 350px) {
          .success-actions { gap: 8px; }
          .back-home-btn,
          .submit-another-btn {
            font-size: 12px;
            padding-left: 8px;
            padding-right: 8px;
          }
        }
        @media (min-width: 769px) {
          .success-content { max-width: 520px; padding-top: 56px; }
        }
      `})]})},k={page:{minHeight:"100vh",background:"#f8f7f4",fontFamily:"'Inter', sans-serif"},header:{background:"#fff",borderBottom:"1px solid #E7E2D8",position:"sticky",top:0,zIndex:50},headerInner:{display:"flex",alignItems:"center",justifyContent:"space-between"},logo:{display:"flex",alignItems:"center",gap:10,textDecoration:"none"}};export{ve as default};
//# sourceMappingURL=CustomerForm-GzhvaEEr.js.map
