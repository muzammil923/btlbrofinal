import{j as t}from"./index-DBOL2nc4.js";import{r as s,B as Ye,h as Ze,bs as Qe,j as Xe,n as ce,G as et,k as tt,bt as ot,q as nt,m as it,bu as rt,a9 as Ve,bo as Je,x as ae,bq as vt,bv as kt,at as jt,C as St,X as Ft}from"./vendor-icons-gI_Bd12s.js";import{L as A}from"./vendor-leaflet-Dk2-LrQS.js";/* empty css                */import"./vendor-react-Db81ijDJ.js";function N(p,l){try{const x=sessionStorage.getItem(p);return x?JSON.parse(x):l}catch{return l}}const K=[{id:"residential",label:"Residential Communities",icon:Ye,overpass:["apartments","residential","dormitory","house","apartment"]},{id:"corporates",label:"Corporate & Workspaces",icon:Ze,overpass:["office","company","corporate","coworking"]},{id:"food_hospitality",label:"Food & Hospitality",icon:Qe,overpass:["cafe","restaurant","hotel"]},{id:"retail",label:"Retail & Shopping",icon:Xe,overpass:["mall","department_store","retail","supermarket"]},{id:"healthcare",label:"Healthcare & Wellness",icon:ce,overpass:["hospital","clinic","pharmacy","gym"]},{id:"education",label:"Education & Institutions",icon:et,overpass:["school","college","university","library"]},{id:"parks",label:"Parks & Public Spaces",icon:tt,overpass:["park","garden","playground","recreation_ground"]},{id:"transport",label:"Transport & Mobility",icon:ot,overpass:["station","subway","metro","bus_station","parking"]},{id:"lifestyle",label:"Lifestyle & Fitness",icon:nt,overpass:["gym","sports_centre","spa"]},{id:"entertainment",label:"Entertainment & Recreation",icon:it,overpass:["cinema","movie_theatre","theatre"]},{id:"religious",label:"Religious & Cultural Spaces",icon:ce,overpass:["place_of_worship","temple","church","mosque"]},{id:"events",label:"Events & Exhibition Venues",icon:rt,overpass:["exhibition_centre","convention_centre","events_venue","banquet"]}],st=[{match:/apartment|residential|society|housing/,label:"Residential Communities",icon:Ye,iconKey:"building"},{match:/corporate|office|company|workspace|cowork/,label:"Corporate & Workspaces",icon:Ze,iconKey:"briefcase"},{match:/cafe|coffee|restaurant|food|hospitality|hotel/,label:"Food & Hospitality",icon:Qe,iconKey:"coffee"},{match:/mall|retail|shopping|supermarket|grocery|store/,label:"Retail & Shopping",icon:Xe,iconKey:"bag"},{match:/hospital|clinic|health|wellness|pharma/,label:"Healthcare & Wellness",icon:ce,iconKey:"health"},{match:/school|college|university|education|institute|library/,label:"Education & Institutions",icon:et,iconKey:"edu"},{match:/park|garden|public space|playground/,label:"Parks & Public Spaces",icon:tt,iconKey:"trees"},{match:/metro|station|bus|transport|parking|transit/,label:"Transport & Mobility",icon:ot,iconKey:"transit"},{match:/gym|fitness|lifestyle|sports|spa|salon/,label:"Lifestyle & Fitness",icon:nt,iconKey:"fitness"},{match:/cinema|theatre|movie|entertainment|recreation/,label:"Entertainment & Recreation",icon:it,iconKey:"film"},{match:/temple|church|mosque|religious|cultural|worship/,label:"Religious & Cultural Spaces",icon:ce,iconKey:"culture"},{match:/convention|banquet|event|exhibition|function|venue/,label:"Events & Exhibition Venues",icon:rt,iconKey:"event"}];function Ce(p){const l=(p||"").toLowerCase(),x=st.find(b=>b.match.test(l));return x||{label:l?l.replace(/\b\w/g,b=>b.toUpperCase()):"Locations",icon:ae,iconKey:"pin"}}const Et={"Residential Communities":{shape:"circle",color:"#F2701D",iconKey:"building"},"Corporate & Workspaces":{shape:"circle",color:"#334155",iconKey:"briefcase"},"Food & Hospitality":{shape:"circle",color:"#C2410C",iconKey:"coffee"},"Retail & Shopping":{shape:"circle",color:"#DB2777",iconKey:"bag"},"Healthcare & Wellness":{shape:"circle",color:"#E11D48",iconKey:"health"},"Education & Institutions":{shape:"circle",color:"#2563EB",iconKey:"edu"},"Parks & Public Spaces":{shape:"circle",color:"#16A34A",iconKey:"trees"},"Transport & Mobility":{shape:"circle",color:"#9333EA",iconKey:"transit"},"Lifestyle & Fitness":{shape:"circle",color:"#0D9488",iconKey:"fitness"},"Entertainment & Recreation":{shape:"circle",color:"#DC2626",iconKey:"film"},"Religious & Cultural Spaces":{shape:"circle",color:"#B45309",iconKey:"culture"},"Events & Exhibition Venues":{shape:"circle",color:"#D97706",iconKey:"event"},Apartments:{shape:"circle",color:"#F2701D",iconKey:"building"},Cafes:{shape:"circle",color:"#C2410C",iconKey:"coffee"},Corporates:{shape:"circle",color:"#334155",iconKey:"briefcase"},Malls:{shape:"circle",color:"#DB2777",iconKey:"bag"},Schools:{shape:"circle",color:"#2563EB",iconKey:"edu"},Colleges:{shape:"circle",color:"#4F46E5",iconKey:"edu"},Parks:{shape:"circle",color:"#16A34A",iconKey:"trees"},"Metro Stations":{shape:"circle",color:"#9333EA",iconKey:"transit"},"Cinema Screens":{shape:"circle",color:"#DC2626",iconKey:"film"},Hospitals:{shape:"circle",color:"#E11D48",iconKey:"health"},"Convention Centers":{shape:"circle",color:"#D97706",iconKey:"event"}};function We(p){const l=Et[p]||{color:"#6B7280",iconKey:"pin"},x=l.color||"#F2701D",b=l.iconKey||"pin",u={building:'<path d="M8 8h2v2H8zM14 8h2v2h-2zM8 12h2v2H8zM14 12h2v2h-2zM11 16h2v5h-2z"/><path d="M6 4h12v17H6z"/>',briefcase:'<rect x="6" y="9" width="12" height="10" rx="1.5"/><path d="M9 9V7h6v2M10 13h4"/>',coffee:'<path d="M7 8h8v6a4 4 0 0 1-8 0z"/><path d="M15 9h1.5a2 2 0 0 1 0 4H15M9 5c0 1-1 1-1 2m3-2c0 1-1 1-1 2m3-2c0 1-1 1-1 2"/>',bag:'<path d="M7 9l1-4h8l1 4"/><path d="M6 9h12l-1 10H7z"/><path d="M10 12a2 2 0 0 0 4 0"/>',health:'<path d="M12 6v12M6 12h12"/>',edu:'<path d="M4 9l8-4 8 4-8 4z"/><path d="M8 11v4c0 0 1.5 2 4 2s4-2 4-2v-4"/>',trees:'<path d="M12 5l4 5h-2l3 4h-3v4h-4v-4H7l3-4H8z"/>',transit:'<rect x="7" y="5" width="10" height="12" rx="2"/><path d="M9 17l-1 2m7-2 1 2M9 13h.01M15 13h.01M7 10h10"/>',fitness:'<path d="M7 8v8M17 8v8M5 10v4M19 10v4M7 12h10"/>',film:'<rect x="5" y="6" width="14" height="12" rx="1.5"/><path d="M8 6v12M16 6v12M5 10h3m8 0h3M5 14h3m8 0h3"/>',culture:'<path d="M7 20V10l5-5 5 5v10"/><path d="M10 20v-4h4v4M9 12h.01M15 12h.01"/>',event:'<rect x="6" y="7" width="12" height="12" rx="1.5"/><path d="M9 5v3M15 5v3M6 11h12"/>',pin:'<path d="M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/><path d="M12 5a5 5 0 0 0-5 5c0 3.5 5 8 5 8s5-4.5 5-8a5 5 0 0 0-5-5z"/>'},C=u[b]||u.pin;return`<svg viewBox="0 0 24 24" width="30" height="30" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="${x}" stroke="#fff" stroke-width="2"/><g fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" transform="scale(0.58) translate(8.7 8.7)">${C}</g></svg>`}function Nt(p){const l={};return p.forEach(x=>{const b=Ce(x.type).label;l[b]||(l[b]={label:b})}),Object.values(l)}const Ct=["apartments","corporates","cafes","supermarkets","malls","schools","colleges","cinema","parks","convention_centers"];function Dt(p){const l=(p||[]).join(" ").toLowerCase();return l.includes("apartment")?"apartments":l.includes("cafe")||l.includes("coffee")||l.includes("restaurant")?"cafes":l.includes("supermarket")||l.includes("grocery")||l.includes("convenience")?"supermarkets":l.includes("shopping_mall")||l.includes("department_store")?"malls":l.includes("school")?"schools":l.includes("university")?"colleges":l.includes("movie_theater")||l.includes("cinema")?"cinema":l.includes("park")?"parks":l.includes("office")||l.includes("corporate")?"corporates":l.includes("hospital")||l.includes("clinic")?"hospitals":l.includes("convention")||l.includes("banquet")||l.includes("event_venue")?"convention_centers":"others"}function Ne(p){return`₹${Number(p||0).toLocaleString("en-IN")}`}function O(p){return String(p||"").replace(/\b\w/g,l=>l.toUpperCase())}function I(p){return String(p??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Ge(p){return String(p||"").replace(/\s*\(\d+\)\s*$/,"").trim()}function j(p){const l=parseFloat(String(p??"").replace(/[₹,\s]/g,""));return Number.isNaN(l)?0:l}function zt(p){const l={};if(p.services&&typeof p.services=="object")return Object.entries(p.services).forEach(([b,u])=>{const C=String(b).toLowerCase().trim();C&&(l[C]=j(u))}),l;const x={"digital promotion":j(p.digital_promotion),"lift promotion":j(p.lift_promotion),"stall space":j(p.stall_space),"digital screen":j(p.digital_screen),"notice board":j(p.notice_board)};return Object.entries(x).forEach(([b,u])=>{l[b]=u}),l}function Z(p,l){if(!l)return!1;const x=(p||"").toLowerCase();if(l.rawTypes&&l.rawTypes.length>0&&l.rawTypes.some(u=>u.toLowerCase()===x||x.includes(u.toLowerCase())||u.toLowerCase().includes(x)))return!0;const b=st.find(u=>u.label===l.label);return b&&b.match.test(x)?!0:(l.overpass||[]).some(u=>x===u||x.includes(u))||x.includes((l.id||"").toLowerCase())||x.includes(l.label.toLowerCase())}const B=5;function It(){const[p,l]=s.useState(()=>N("mt_query","")),[x,b]=s.useState(()=>N("mt_searched",!1)),[u,C]=s.useState(()=>N("mt_location",null)),[f,le]=s.useState(()=>N("mt_coords",null)),[v,de]=s.useState(()=>N("mt_radius",10)),[q,at]=s.useState("both"),[w,pe]=s.useState([]),[De,me]=s.useState(!1),[he,Q]=s.useState([]),[ze,D]=s.useState(!1),[g,X]=s.useState(()=>N("mt_selectedCategories",[])),[ct,H]=s.useState(!1),[ue,lt]=s.useState(!1),[Me,dt]=s.useState(()=>N("mt_poiPromotions",{})),[T,U]=s.useState(()=>N("mt_selectedIds",[])),[z,fe]=s.useState(()=>N("mt_serviceSelections",{})),[S,_e]=s.useState([]),[pt,ee]=s.useState(!1),[te,xe]=s.useState([]),mt=s.useRef(null),ge=s.useRef(null),ht=s.useRef(null),be=s.useRef(null),F=s.useRef(!1),we=s.useRef(null),R=s.useRef(null),$=s.useRef([]),oe=s.useRef(new Map),ye=s.useRef({selectedIds:[],serviceSelections:{}}),ne=s.useRef(null),Le=s.useRef([]),ve=s.useRef(new Map),ke=s.useRef(null);s.useEffect(()=>{sessionStorage.setItem("mt_query",JSON.stringify(p))},[p]),s.useEffect(()=>{sessionStorage.setItem("mt_searched",JSON.stringify(x))},[x]),s.useEffect(()=>{sessionStorage.setItem("mt_location",JSON.stringify(u))},[u]),s.useEffect(()=>{sessionStorage.setItem("mt_coords",JSON.stringify(f))},[f]),s.useEffect(()=>{sessionStorage.setItem("mt_radius",JSON.stringify(v))},[v]),s.useEffect(()=>{sessionStorage.setItem("mt_selectedCategories",JSON.stringify(g))},[g]),s.useEffect(()=>{sessionStorage.setItem("mt_poiPromotions",JSON.stringify(Me))},[Me]),s.useEffect(()=>{sessionStorage.setItem("mt_selectedIds",JSON.stringify(T))},[T]),s.useEffect(()=>{sessionStorage.setItem("mt_serviceSelections",JSON.stringify(z))},[z]),s.useEffect(()=>{if(p.length<2){Q([]),D(!1);return}if(/^[1-9][0-9]{5}$/.test(p.trim())){Q([]),D(!1);return}const n=new AbortController,o=setTimeout(async()=>{try{const r=await fetch(`/api/places/autocomplete?input=${encodeURIComponent(p)}`,{signal:n.signal});if(!r.ok)throw new Error(`HTTP ${r.status}`);const a=await r.json();ee(!1);const c=(a.suggestions||[]).map(i=>i.label);Q(c),F.current&&D(c.length>0)}catch(r){r.name!=="AbortError"&&(ee(!0),Q([]))}},350);return()=>{clearTimeout(o),n.abort()}},[p]),s.useEffect(()=>{function e(n){ge.current&&ge.current.contains(n.target)||be.current&&be.current.contains(n.target)||D(!1)}return document.addEventListener("mousedown",e),()=>document.removeEventListener("mousedown",e)},[]);async function ut(e){try{const o=await(await fetch(`/api/places/geocode?input=${encodeURIComponent(e)}`)).json();if(o&&o.lat&&o.lng)return{lat:o.lat,lng:o.lng}}catch{}return null}function Ae(){U(e=>e.includes("searched_center")?e.filter(n=>n!=="searched_center"):e),fe(e=>{if(!e.searched_center)return e;const{searched_center:n,...o}=e;return o})}async function P(e){const n=e||p;if(!n.trim())return;l(n.trim()),C(n.trim()),b(!0),D(!1),F.current=!1,dt({}),Ae(),sessionStorage.removeItem("btl_checkout_data");const o=await ut(n.trim());if(o){le(o),Re(o.lat,o.lng);try{await fetch("/api/places/track",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:n.trim(),lat:o.lat,lng:o.lng,type:"your_location",source:"from google"})})}catch{}}}async function Re(e,n){try{const o=await fetch(`/api/places/nearby?lat=${e}&lng=${n}&radius=${v*1e3}&types=${Ct.join(",")}`);if(!o.ok)throw new Error(`HTTP ${o.status}`);const r=await o.json();ee(!1);const a=(r.places||[]).map((c,i)=>({id:`nearby_${i}`,name:c.name,lat:c.lat,lng:c.lng,type:Dt(c.types),source:"from google",onRequest:!0,distance:Ee(e,n,c.lat,c.lng),services:{}}));xe(a)}catch{ee(!0),xe([])}}function ft(e){e.key==="Enter"&&P()}const[Pe,Ie]=s.useState(()=>new Set),[V,je]=s.useState(B);s.useEffect(()=>{je(B)},[u,g]);function xt(){je(e=>e+B)}function gt(e){Ie(n=>{const o=new Set(n);return o.has(e)?o.delete(e):o.add(e),o})}const[J,Te]=s.useState(()=>typeof window<"u"&&window.matchMedia("(max-width: 768px)").matches),[Se,W]=s.useState(null);s.useEffect(()=>{const e=window.matchMedia("(max-width: 768px)"),n=o=>Te(o.matches);return Te(e.matches),e.addEventListener("change",n),()=>e.removeEventListener("change",n)},[]);function M(e){if(T.includes(e))return!0;const n=z[e];return n?Object.values(n).some(o=>o===!0):!1}function $e(e){U(n=>n.includes(e)?n.filter(o=>o!==e):[...n,e])}function Fe(e,n){const o=z[e];return o?o[n]===!0:!1}function ie(e,n){fe(o=>{const r={...o[e]||{}};return r[n]=r[n]!==!0,{...o,[e]:r}})}ye.current={selectedIds:T,serviceSelections:z,toggleSelect:$e,toggleService:ie};function re(e){const n=e.sheetDistance>0?`${e.sheetDistance} km`:f&&Number.isFinite(e.distance)?`${e.distance.toFixed(2)} km`:"",o=wt(e),r=o.map(c=>{const i=Fe(e.id,c),d=e.services&&e.services[c]||0,h=d>0?Ne(d):"On request";return'<label class="mt-popup-svc'+(i?" is-picked":"")+'"><input type="checkbox" data-mt-popup-svc="'+I(c)+'"'+(i?" checked":"")+' /><span class="mt-popup-svc-name">'+I(O(c))+'</span><span class="mt-popup-svc-price">'+I(h)+"</span></label>"}).join(""),a=M(e.id);return'<div class="mt-poi-popup" data-mt-popup-id="'+I(e.id)+'"><div class="mt-popup-head"><strong>'+I(e.name||e.fullName)+'</strong><span class="mt-popup-meta">'+I(se(e.type))+(n?" · "+I(n):"")+(e.onRequest?" · on request":"")+"</span></div>"+(o.length?'<div class="mt-popup-svcs"><div class="mt-popup-svcs-title">Services here</div>'+r+"</div>":'<div class="mt-popup-empty">No services published for this catchment yet.</div>')+'<div class="mt-popup-foot"><button type="button" class="mt-popup-pick'+(a?" is-hidden":"")+'" data-mt-popup-pick="1"'+(a?' tabindex="-1" aria-hidden="true"':"")+'>Select this place</button><div class="mt-popup-hint'+(a?"":" is-hidden")+'">Selected — uncheck a service, or remove it from the list.</div></div></div>'}const _=s.useMemo(()=>!f||!u?null:{id:"searched_center",name:u,fullName:u,type:"your_location",lat:f.lat,lng:f.lng,distance:0,hasRealCoords:!0,sheetDistance:0,services:{},onRequest:!0,isCenter:!0},[f,u]),Ke=s.useMemo(()=>Nt(w.filter(e=>!e.isCenter)),[w]),E=s.useMemo(()=>{const e=[...new Set([...S.map(o=>o.type).filter(Boolean),...te.map(o=>o.type).filter(Boolean)])];if(e.length===0)return K;const n={};return e.forEach(o=>{const r=Ce(o),a=r.label;n[a]||(n[a]={meta:r,rawTypes:[]}),n[a].rawTypes.push(o)}),Object.entries(n).map(([o,{meta:r,rawTypes:a}])=>({id:a[0],label:r.label,icon:r.icon,rawTypes:a}))},[S,te]);s.useEffect(()=>{if(E.length===0||g.length===0)return;const e=new Set(E.map(o=>o.id)),n=g.filter(o=>e.has(o));n.length!==g.length&&X(n)},[E]);const Oe=s.useRef(null);s.useEffect(()=>{var e;g.length>0&&x&&((e=Oe.current)==null||e.scrollIntoView({behavior:"smooth",block:"start"}))},[g,x]);const G=s.useMemo(()=>{const e=[],n=new Set,o=a=>g.some(c=>{const i=E.find(d=>d.id===c)||K.find(d=>d.id===c);return Z(a,i)});if(g.length===0)return S.forEach(a=>{Object.keys(a.services||{}).forEach(c=>{const i=String(c).toLowerCase().trim();i&&!n.has(i)&&(n.add(i),e.push(i))})}),e;const r=new Set([...w.filter(a=>o(a.type)).map(a=>a.type),...S.filter(a=>o(a.type)).map(a=>a.type)]);return S.forEach(a=>{r.has(a.type)&&Object.keys(a.services||{}).forEach(c=>{const i=String(c).toLowerCase().trim();i&&!n.has(i)&&(n.add(i),e.push(i))})}),e},[S,g,w,E]),bt=s.useMemo(()=>{const e=new Map;S.forEach(o=>{const r=String(o.type||"").toLowerCase().trim();r&&(e.has(r)||e.set(r,new Set),Object.keys(o.services||{}).forEach(a=>{const c=String(a).toLowerCase().trim();c&&e.get(r).add(c)}))});const n=new Map;return e.forEach((o,r)=>n.set(r,[...o])),n},[S]);function wt(e){const n=Object.keys(e.services||{}).filter(a=>(e.services[a]||0)>0);if(n.length)return n;const o=bt.get(String(e.type||"").toLowerCase().trim());if(o&&o.length)return o;if(G.length)return G;const r=[];return S.forEach(a=>{Object.keys(a.services||{}).forEach(c=>{const i=String(c).toLowerCase().trim();i&&!r.includes(i)&&r.push(i)})}),r}function se(e){if(e==="your_location")return"Your location";const n=K.find(o=>Z(e,o));return n?n.label:e}function Be(e){if(!e.length)return;const n=["Name","Type","Distance (km)","Latitude","Longitude"],o=e.map(d=>{const h=d.sheetDistance>0?d.sheetDistance:f?Ee(f.lat,f.lng,d.lat,d.lng).toFixed(2):"-";return[d.name||d.fullName,d.type,h,d.lat.toFixed(6),d.lng.toFixed(6)]}),r=[n.join(","),...o.map(d=>d.join(","))].join(`
`),a=new Blob([r],{type:"text/csv;charset=utf-8;"}),c=URL.createObjectURL(a),i=document.createElement("a");i.href=c,i.download=`locations_${u||"export"}.csv`,i.click(),URL.revokeObjectURL(c)}function qe(){navigator.geolocation&&navigator.geolocation.getCurrentPosition(e=>{le({lat:e.coords.latitude,lng:e.coords.longitude}),C(`${e.coords.latitude.toFixed(4)}, ${e.coords.longitude.toFixed(4)}`),b(!0),Ae(),Re(e.coords.latitude,e.coords.longitude)},()=>{P("Bengaluru")})}function He(){["mt_query","mt_searched","mt_location","mt_coords","mt_radius","mt_selectedCategories","mt_poiPromotions","mt_selectedIds","mt_serviceSelections"].forEach(e=>sessionStorage.removeItem(e)),b(!1),C(null),le(null),l(""),de(10),pe([]),xe([]),X([]),U([]),fe({}),D(!1),F.current=!1,R.current&&(R.current.remove(),R.current=null,$.current=[])}function Ee(e,n,o,r){const c=(o-e)*Math.PI/180,i=(r-n)*Math.PI/180,d=Math.sin(c/2)*Math.sin(c/2)+Math.cos(e*Math.PI/180)*Math.cos(o*Math.PI/180)*Math.sin(i/2)*Math.sin(i/2);return 6371*(2*Math.atan2(Math.sqrt(d),Math.sqrt(1-d)))}s.useEffect(()=>{let e=!1;me(!0);async function n(){try{const r=await(await fetch("/api/locations/files")).json(),a=[];for(const c of r.files||[])if(c.records_count>0)try{const d=await(await fetch(`/api/locations/data/${c.id}?limit=1000`)).json();for(const h of d.records||[]){const m=h.data||h;if(!String(m.name??"").trim()||m.is_active===!1)continue;const y=(m.source||"").toLowerCase()==="google";a.push({id:h.id,name:y?Ge(m.name):m.name||`Record ${h.id}`,fullName:y?Ge(m.name):m.name||`Record ${h.id}`,pinCode:String(m.pin_code??m.pincode??m.pin??"").replace(/\s+/g,""),sheetDistance:j(m.distance_km),type:(m.type||c.file_type||"other").toLowerCase(),slNo:String(m.sl_no??"").trim(),lat:parseFloat(m.lat)||0,lng:parseFloat(m.lng)||0,services:zt(m),digital_promotion:j(m.digital_promotion),lift_promotion:j(m.lift_promotion),stall_space:j(m.stall_space),digital_screen:j(m.digital_screen),notice_board:j(m.notice_board),source:y?"from google":"inhouse",onRequest:y})}}catch{}e||_e(a)}catch{e||_e([])}}return n(),()=>{e=!0}},[]),s.useEffect(()=>{if(!u&&!f){pe([]),me(!1);return}const e=new Map;S.forEach(d=>{const h=d.lat,m=d.lng;if(!(h!==0||m!==0))return;let k=0;if(f&&(k=Ee(f.lat,f.lng,h,m),k>v))return;const L=`${d.type}|${d.fullName.toLowerCase().trim()}`;e.set(L,{...d,lat:h,lng:m,distance:k,hasRealCoords:!0})});const n=[...e.values()],o=new Set(n.map(d=>d.fullName.toLowerCase().trim())),r=[...n];te.forEach(d=>{d.distance>v||o.has(d.name.toLowerCase().trim())||r.push(d)}),r.sort((d,h)=>d.distance!==h.distance?d.distance-h.distance:String(d.name).localeCompare(String(h.name)));const a=String(u||"").toLowerCase().trim(),c=r.some(d=>String(d.name||"").toLowerCase().trim()===a),i=_&&!c?[_,...r]:r;pe(i),me(!1)},[S,f,v,u,te,_]),s.useEffect(()=>{if(!f||!we.current)return;R.current||(R.current=A.map(we.current,{center:[f.lat,f.lng],zoom:v<=5?13:v<=15?11:9,scrollWheelZoom:!1,attributionControl:!1}),A.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(R.current));const e=R.current;e.setView([f.lat,f.lng],v<=5?13:v<=15?11:9,{animate:!0}),$.current.forEach(c=>e.removeLayer(c)),$.current=[],oe.current.clear();const n=A.divIcon({className:"mt-marker",html:'<div class="mt-marker-dot"></div>',iconSize:[20,20],iconAnchor:[10,10]}),o=A.marker([f.lat,f.lng],{icon:n}).addTo(e);_?(J?o.on("click",()=>W(_.id)):o.bindPopup(re(_)),oe.current.set(_.id,o)):o.bindPopup(`<div class="mt-poi-popup"><strong>${u||"Location"}</strong><span>center</span></div>`),$.current.push(o);const r=A.circle([f.lat,f.lng],{radius:v*1e3,color:"#F2701D",fillColor:"#F2701D",fillOpacity:.1,weight:2}).addTo(e);$.current.push(r);const a=g.length===0?w:w.filter(c=>c.isCenter?!0:g.some(i=>{const d=E.find(h=>h.id===i)||K.find(h=>h.id===i);return Z(c.type,d)}));if(a.forEach(c=>{if(c.isCenter)return;const i=We(Ce(c.type).label),d=A.divIcon({className:"mt-poi-marker",html:'<div class="mt-poi-shape" title="'+(c.name||"")+'">'+i+"</div>",iconSize:[30,30],iconAnchor:[15,15]}),h=A.marker([c.lat,c.lng],{icon:d}).addTo(e);J?h.on("click",()=>W(c.id)):h.bindPopup(re(c)),oe.current.set(c.id,h),$.current.push(h)}),a.length>0){const c=A.latLngBounds([[f.lat,f.lng]]);a.forEach(i=>c.extend([i.lat,i.lng])),e.fitBounds(c,{padding:[40,40],maxZoom:14})}},[f,v,w,u,g,E,J,_]),s.useEffect(()=>{function e(n){const o=n.target.closest("[data-mt-popup-svc]"),r=n.target.closest("[data-mt-popup-pick]"),a=n.target.closest("[data-mt-popup-id]");if(!a)return;const c=a.getAttribute("data-mt-popup-id");if(o){n.stopPropagation(),ne.current=c,ye.current.toggleService(c,o.getAttribute("data-mt-popup-svc"));return}r&&(n.stopPropagation(),ne.current=c,ye.current.toggleSelect(c))}return document.addEventListener("click",e),()=>document.removeEventListener("click",e)},[]),s.useEffect(()=>{oe.current.forEach((e,n)=>{if(!e.isPopupOpen||!e.isPopupOpen())return;const o=w.find(r=>String(r.id)===String(n));o&&e.setPopupContent(re(o))})},[T,z,w]),s.useEffect(()=>{const e=ne.current;if(!e||!J)return;const n=Le.current,o=n.findIndex(a=>String(a.id)===String(e));if(o===-1)return;ne.current=null;const r=n[o].id;je(a=>o<a?a:Math.ceil((o+1)/B)*B),Ie(a=>a.has(r)?a:new Set(a).add(r)),ke.current=String(r)},[T,z,J]),s.useEffect(()=>{const e=ke.current;if(!e)return;const n=ve.current.get(e);n&&(ke.current=null,typeof n.scrollIntoView=="function"&&n.scrollIntoView({behavior:"smooth",block:"center"}))},[V,Pe]);const Y=Se!=null?w.find(e=>String(e.id)===String(Se)):null;s.useEffect(()=>{if(!Y)return;const e=n=>{n.key==="Escape"&&W(null)};return document.addEventListener("keydown",e),()=>document.removeEventListener("keydown",e)},[Y]);const Ue=w.some(e=>M(e.id));return t.jsxs(t.Fragment,{children:[t.jsx("style",{children:Mt}),t.jsx("section",{className:"mt-section",id:"marketing-tool",children:t.jsxs("div",{className:"mt-container",children:[pt&&t.jsx("div",{className:"mt-api-error",children:"⚠ Can't reach the BTLbro API (localhost:8081). Autocomplete and live map data are off — start the server (`cd server && npm run dev`) and refresh."}),t.jsxs("div",{className:"mt-header",children:[t.jsx("span",{className:"mt-badge",children:"Marketing Tool"}),t.jsxs("h1",{className:"mt-title",children:["Discover Marketing Opportunities ",t.jsx("span",{className:"mt-accent",children:"Around Your Business"})]}),t.jsx("p",{className:"mt-subtitle",children:"Search your business location (address, area or PIN) and explore nearby catchments within a 1–10 km radius."})]}),t.jsx("div",{className:"mt-card",children:x?t.jsxs("div",{className:"mt-results",children:[t.jsx("div",{className:"mt-results-top",children:t.jsxs("div",{className:"mt-input-wrap",ref:be,style:{width:"100%",display:"block"},children:[t.jsxs("div",{className:"mt-input-row",children:[t.jsxs("div",{className:"mt-input-bar",children:[t.jsx(Ve,{size:18,className:"mt-input-icon",color:"#949494"}),t.jsx("input",{ref:ht,type:"text",className:"mt-input","aria-label":"Search pin code, city, or location",placeholder:"Search pin code, city, or location...",value:ct?p:u||"",onChange:e=>{F.current=!0,H(!0),l(e.target.value)},onKeyDown:e=>{if(e.key==="Enter"){F.current=!1;const n=p.trim();n&&(H(!1),P(n))}},onFocus:()=>{H(!0),F.current&&p.length>=2&&D(!0)}}),(p||u)&&t.jsx("button",{className:"mt-input-clear",onClick:He,title:"Clear search",children:"✕"}),t.jsx("button",{"aria-label":"Use my current location",className:"mt-input-detect-btn",onClick:qe,children:t.jsx(Je,{size:14})})]}),t.jsx("button",{className:"mt-input-search-btn",onClick:()=>{F.current=!1;const e=p.trim();e&&(H(!1),P(e))},children:"Search Location"})]}),ze&&t.jsx("div",{className:"mt-suggestions",children:he.map(e=>t.jsxs("button",{className:"mt-suggestion",onClick:()=>{F.current=!1,H(!1),l(e),P(e)},children:[t.jsx(ae,{size:14,color:"#F2701D"}),e]},e))})]})}),t.jsxs("div",{className:"mt-radius-section",children:[t.jsxs("div",{className:"mt-radius-header",children:[t.jsx("label",{className:"mt-radius-label",children:"Coverage Radius"}),t.jsxs("span",{className:"mt-radius-value",children:[v," km"]})]}),t.jsxs("div",{className:"mt-slider-wrap",children:[t.jsx("span",{className:"mt-slider-min",children:"1 km"}),t.jsx("input",{type:"range",className:"mt-slider",min:1,max:10,step:1,value:v,onChange:e=>de(Number(e.target.value)),style:{"--val":v}}),t.jsx("span",{className:"mt-slider-max",children:"10 km"}),t.jsx("div",{className:"mt-radius-presets",children:[2,5,10].map(e=>t.jsxs("button",{className:`mt-preset ${v===e?"mt-preset-active":""}`,onClick:()=>de(e),children:[e," km"]},e))})]})]}),f&&t.jsxs("div",{style:{display:"flex",gap:8,margin:"10px 0 6px",alignItems:"center",flexWrap:"wrap"},children:[t.jsx("span",{style:{fontSize:12,color:"#5A5A5A",fontWeight:600},children:"View:"}),["both","map","list"].map(e=>t.jsx("button",{type:"button",onClick:()=>at(e),style:{padding:"7px 12px",borderRadius:8,border:q===e?"1.5px solid #F2701D":"1px solid #E7E2D8",background:q===e?"#FFF4EC":"#fff",color:q===e?"#D85F10":"#4A4A4A",fontSize:12,fontWeight:700,cursor:"pointer",textTransform:"capitalize"},children:e==="both"?"Map + List":e},e)),t.jsxs("span",{style:{marginLeft:"auto",fontSize:12,color:"#858585"},children:[w.filter(e=>!e.isCenter).length," locations found"]})]}),f&&q!=="list"&&t.jsxs("div",{className:"mt-map-wrap",children:[De&&t.jsxs("div",{className:"mt-map-loading",children:[t.jsx("div",{className:"mt-map-spinner"})," Loading landmarks..."]}),t.jsx("div",{ref:we,className:"mt-map"}),Ke.length>0&&t.jsxs("div",{className:"mt-legend-wrap",children:[t.jsx("button",{type:"button",className:"mt-legend-info",onClick:()=>lt(e=>!e),"aria-expanded":ue,"aria-label":ue?"Hide map legend":"Show map legend",title:"Legend",children:t.jsx(vt,{size:17})}),t.jsx("div",{className:`mt-legend${ue?" mt-legend-open":""}`,children:Ke.map(e=>t.jsxs("div",{className:"mt-legend-item",children:[t.jsx("span",{className:"mt-legend-swatch",dangerouslySetInnerHTML:{__html:We(e.label)}}),t.jsx("span",{className:"mt-legend-label",children:e.label})]},e.label))})]})]}),t.jsxs("div",{className:"mt-categories",children:[t.jsxs("div",{className:"mt-categories-head",children:[t.jsx("span",{className:"mt-popular-label",children:"Target"}),t.jsx("span",{className:"mt-categories-hint",children:g.length===0?"— pick a catchment to see locations on the map":"— tap again to clear"})]}),t.jsx("div",{className:"mt-cats-list",children:E.map(e=>{const n=e.icon||ae,o=w.reduce((r,a)=>{if(!M(a.id))return r;const c=E.find(i=>i.id===e.id)||K.find(i=>i.id===e.id);return Z(a.type,c)?r+1:r},0);return t.jsxs("button",{className:`mt-cat-chip ${g.includes(e.id)?"mt-cat-active":""}${o>0?" mt-cat-has-selected":""}`,"aria-label":o>0?`${e.label}, ${o} selected`:void 0,onClick:()=>{if(g.includes(e.id)&&g.length===1){X([]),U([]);return}X([e.id]),U([])},children:[t.jsx("span",{className:"mt-cat-icon","aria-hidden":"true",children:t.jsx(n,{})}),t.jsx("span",{className:"mt-cat-label",children:e.label}),o>0&&t.jsx("span",{className:"mt-cat-badge","aria-hidden":"true",children:o})]},e.id)})})]}),t.jsx("div",{ref:Oe,children:g.length===0&&t.jsxs("div",{className:"mt-step-note",children:[t.jsx(kt,{size:16,"aria-hidden":"true"}),"Select a catchment above to see matching locations on the map and in the list."]})}),x&&!De&&w.length===0&&t.jsx("div",{className:"mt-empty-note",children:"No catchment locations found yet. Add places to the Google Sheet (one tab per catchment) and sync from the Admin Panel."}),q!=="map"&&w.length>0&&(g.length>0||Ue)&&(()=>{const e=g.length===0?w:w.filter(i=>i.isCenter?!0:g.some(d=>{const h=E.find(m=>m.id===d)||K.find(m=>m.id===d);return Z(i.type,h)}));if(e.length===0)return null;const n=Ue?[...e].sort((i,d)=>(M(i.id)?0:1)-(M(d.id)?0:1)):e;Le.current=n;const o=w.filter(i=>M(i.id)),r=o.length,a=`/checkout?count=${r}&categories=${[...new Set(o.map(i=>se(i.type)))].join(",")}`,c=()=>{const i=o.map(d=>({...d,promotions:{},serviceSelections:z[d.id]||null,source:d.source==="from google"?"from google":"inhouse",selected:!0}));sessionStorage.setItem("btl_checkout_data",JSON.stringify(i)),sessionStorage.setItem("btl_checkout_pincode",p||u||"")};return t.jsxs("div",{className:"mt-poi-table",children:[t.jsxs("div",{className:"desktop-locations",children:[t.jsxs("div",{className:"mt-poi-table-header",children:[t.jsxs("span",{className:"mt-poi-table-title",children:["Locations Found (",e.length,")",r>0?` • ${r} selected`:""]}),t.jsx("div",{className:"mt-poi-table-actions",children:t.jsx("button",{className:"mt-excel-btn",onClick:()=>Be(r>0?o:n),children:"📥 Download Excel"})})]}),t.jsx("div",{className:"mt-poi-table-scroll",children:t.jsxs("table",{className:"mt-poi-table-el",children:[t.jsx("thead",{children:t.jsxs("tr",{children:[t.jsx("th",{className:"mt-th-sl",children:"#"}),t.jsx("th",{className:"mt-th-name",children:"Name"}),t.jsx("th",{className:"mt-th-type",children:"Catchment"}),t.jsx("th",{className:"mt-th-dist",children:"Distance"}),G.map(i=>t.jsx("th",{className:"mt-th-promo",title:O(i),children:O(i)},i))]})}),t.jsx("tbody",{children:n.map((i,d)=>{const h=M(i.id),m=i.onRequest===!0;return t.jsxs("tr",{className:h?"mt-tr-active mt-tr-clickable":"mt-tr-clickable",onClick:y=>{y.target.type!=="checkbox"&&$e(i.id)},children:[t.jsx("td",{className:"mt-td-sl",children:t.jsx("span",{className:"mt-row-check",children:d+1})}),t.jsx("td",{className:"mt-td-name",title:i.name,children:i.name}),t.jsx("td",{children:t.jsx("span",{className:"mt-td-type",children:se(i.type)})}),t.jsx("td",{className:"mt-td-dist",children:i.sheetDistance>0?`${i.sheetDistance} km`:f?`${i.distance.toFixed(2)} km`:"-"}),G.map(y=>{const k=i.services&&i.services[y]||0,L=Fe(i.id,y);return t.jsx("td",{className:"mt-td-promo",children:m?t.jsx("label",{className:"mt-svc-pick",title:"Select service",children:t.jsx("input",{type:"checkbox",className:"mt-svc-checkbox",checked:L,onChange:()=>ie(i.id,y)})}):k>0?t.jsx("label",{className:"mt-svc-pick",title:`${O(y)}: ${Ne(k)} / month`,children:t.jsx("input",{type:"checkbox",className:"mt-svc-checkbox",checked:L,onChange:()=>{ie(i.id,y)}})}):t.jsx("span",{className:"mt-svc-none",title:`${O(y)}: price not set`,children:"-"})},y)})]},i.id)})})]})}),r>0&&t.jsxs("div",{className:"mt-table-cta-row",children:[t.jsx("a",{href:"/customize",className:"mt-customize-btn",children:"Customize Campaign"}),t.jsxs("a",{href:a,className:"mt-continue-btn",onClick:c,children:["Continue with ",r," location",r>1?"s":""]})]})]}),t.jsxs("div",{className:"mobile-locations",children:[t.jsxs("div",{className:"locations-header",children:[t.jsxs("div",{className:"locations-header-text",children:[t.jsxs("span",{className:"locations-header-title",children:["Locations Found (",e.length,")"]}),r>0&&t.jsxs("span",{className:"locations-header-sub",children:[r," selected"]})]}),t.jsxs("button",{className:"mt-excel-btn locations-excel-btn",onClick:()=>Be(r>0?o:n),children:[t.jsx(jt,{size:15}),t.jsx("span",{children:"Download Excel"})]})]}),t.jsx("div",{className:"locations-list",children:n.slice(0,V).map((i,d)=>{const h=M(i.id),m=Pe.has(i.id),y=i.sheetDistance>0?`${i.sheetDistance} km`:f?`${i.distance.toFixed(2)} km`:"-";return t.jsxs("div",{ref:k=>{k?ve.current.set(String(i.id),k):ve.current.delete(String(i.id))},className:`location-card${h?" location-card-selected":""}`,children:[t.jsxs("button",{type:"button",className:"location-card-header","aria-expanded":m,onClick:()=>gt(i.id),children:[t.jsx("span",{className:"location-card-index",children:d+1}),t.jsxs("span",{className:"location-card-head",children:[t.jsx("span",{className:"location-card-name",children:i.name}),t.jsxs("span",{className:"location-card-meta",children:[t.jsx("span",{className:"location-card-catchment",children:se(i.type)}),t.jsx("span",{className:"location-card-dist",children:y})]})]}),t.jsx(St,{size:16,className:`location-card-chevron${m?" is-open":""}`})]}),t.jsx("div",{className:`location-card-body${m?" is-open":""}`,children:t.jsx("div",{className:"location-card-options",children:G.map(k=>{const L=i.services&&i.services[k]||0,yt=Fe(i.id,k);return t.jsxs("label",{className:"location-option",children:[t.jsxs("span",{className:"location-option-text",children:[O(k),L>0&&t.jsxs("span",{className:"location-option-price",children:[Ne(L)," / month"]})]}),L>0||i.onRequest===!0?t.jsx("input",{type:"checkbox",className:"mt-svc-checkbox",checked:yt,onChange:()=>ie(i.id,k)}):t.jsx("span",{className:"mt-svc-none",children:"-"})]},k)})})})]},i.id)})}),V<e.length&&t.jsx("div",{className:"locations-more-wrap",children:t.jsxs("button",{type:"button",className:"locations-more-btn",onClick:xt,children:[t.jsxs("span",{className:"locations-more-label",children:["Show ",Math.min(B,e.length-V)," more"]}),t.jsxs("span",{className:"locations-more-sub",children:[e.length-V," of ",e.length," remaining"]})]})}),r>0&&t.jsxs("div",{className:"locations-actions",children:[t.jsx("a",{href:"/customize",className:"mt-customize-btn locations-action-btn",children:"Customize Campaign"}),t.jsxs("a",{href:a,className:"mt-continue-btn locations-action-btn",onClick:c,children:["Continue with ",r," location",r>1?"s":""]})]})]})]})})()]}):t.jsx("div",{className:"mt-search",children:t.jsxs("div",{className:"mt-input-wrap",ref:ge,style:{width:"100%",display:"block"},children:[t.jsxs("div",{className:"mt-input-row",children:[t.jsxs("div",{className:"mt-input-bar",children:[t.jsx(Ve,{size:18,className:"mt-input-icon",color:"#949494"}),t.jsx("input",{ref:mt,type:"text",className:"mt-input","aria-label":"Search pin code, city, or location",placeholder:"Search pin code, city, or location...",value:p,autoFocus:!0,onChange:e=>{F.current=!0,l(e.target.value)},onKeyDown:ft,onFocus:()=>F.current&&p.length>0&&he.length>0&&D(!0)}),p&&t.jsx("button",{className:"mt-input-clear",onClick:He,title:"Clear search",children:"✕"}),t.jsx("button",{"aria-label":"Use my current location",className:"mt-input-detect-btn",onClick:qe,children:t.jsx(Je,{size:14})})]}),t.jsx("button",{className:"mt-input-search-btn",onClick:()=>P(),children:"Search Location"})]}),ze&&t.jsx("div",{className:"mt-suggestions",children:he.map(e=>t.jsxs("button",{className:"mt-suggestion",onClick:()=>{l(e),P(e)},children:[t.jsx(ae,{size:14,color:"#F2701D"}),e]},e))})]})})})]})}),Se!=null&&Y&&t.jsx("div",{className:"mt-dialog-backdrop",onClick:e=>{e.target===e.currentTarget&&W(null)},children:t.jsxs("div",{className:"mt-dialog",role:"dialog","aria-modal":"true","aria-label":`${Y.name} — services`,children:[t.jsx("button",{type:"button",className:"mt-dialog-close","aria-label":"Close services",onClick:()=>W(null),children:t.jsx(Ft,{size:16})}),t.jsx("div",{dangerouslySetInnerHTML:{__html:re(Y)}})]})})]})}const Mt=`
.mt-section {
  width: 100%;
  background: #FFFFFF;
  padding: 48px 40px 64px;
}
.mt-step-note {
  margin-top: 18px;
  padding: 14px 18px;
  border: 1px dashed #E7E2D8;
  border-radius: 10px;
  background: #FAF9F7;
  font-size: 13.5px;
  color: #656565;
  font-family: 'Inter', sans-serif;
  display: flex; align-items: center; gap: 8px;
}
.mt-step-note svg { flex-shrink: 0; color: #F2701D; }
.mt-api-error {
  max-width: 1024px;
  margin: 0 auto 18px;
  padding: 10px 16px;
  border: 1px solid #F2C94C;
  background: #FFF8E6;
  color: #8A6D1A;
  border-radius: 10px;
  font-size: 13.5px;
  font-family: 'Inter', sans-serif;
  line-height: 1.5;
}
@media (max-width: 640px) { .mt-section { padding: 36px 18px 48px; } }
/* width:100% plus padding on a content-box section makes the section wider
   than the viewport, so the whole page scrolls sideways on phones. Mobile only —
   desktop keeps its original content-box sizing and layout. */
@media (max-width: 768px) { .mt-section { box-sizing: border-box; } }

.mt-container {
  max-width: 1024px;
  margin: 0 auto;
  width: 100%;
}

/* ---- Header ---- */
.mt-header { text-align: center; margin-bottom: 24px; }
.mt-badge {
  display: inline-block;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #F2701D;
  background: rgba(242,112,29,0.08);
  padding: 6px 14px;
  border-radius: 20px;
  margin-bottom: 10px;
}
.mt-title {
  font-family: 'Manrope', sans-serif;
  font-size: 40px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #161616;
  line-height: 1.15;
  margin: 0;
}
@media (max-width: 640px) { .mt-title { font-size: 28px; } }
.mt-accent { color: #F2701D; }
.mt-header .mt-subtitle {
  font-size: 16px;
  color: #656565;
  margin-top: 8px;
  line-height: 1.6;
  max-width: 560px;
  margin-left: auto;
  margin-right: auto;
  text-align: center;
}
/* Desktop: one unbroken line. The 560px cap was forcing this ~92-character
   sentence onto two lines even with room to spare. The cap comes off and the
   text is kept on one line; the nowrap guard is what stops a mid-size window
   from wrapping rather than overflowing. */
@media (min-width: 641px) {
  .mt-header .mt-subtitle {
    max-width: none;
    white-space: nowrap;
  }
}
/* Mobile: the sentence is ~92 characters, so it needs room to wrap onto two
   lines without the 560px desktop cap forcing a third. */
@media (max-width: 640px) {
  .mt-header .mt-subtitle {
    font-size: 14.5px;
    line-height: 1.55;
    max-width: 38ch;
  }
}

/* ---- Card ---- */
.mt-card {
  background: transparent;
  border: none;
  border-radius: 0;
  padding: 0;
  box-shadow: none;
  width: 100%;
  display: block;
  text-align: left;
}
@media (max-width: 640px) { .mt-card { padding: 0; } }

/* ---- Search ---- */
.mt-search { display: flex; flex-direction: column; gap: 20px; width: 100%; text-align: left; }

.mt-input-wrap { position: relative; width: 100%; z-index: 200; }
/* The row is only a layout container. The visible pill lives on .mt-input-bar
   so the search button can sit OUTSIDE it on narrow screens without the border
   and background stretching across the whole group. */
.mt-input-row {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  box-sizing: border-box;
}
.mt-input-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
  border: 1.5px solid #E7E2D8;
  border-radius: 999px;
  padding: 6px 6px 6px 22px;
  background: #FAF9F7;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.mt-input-bar:focus-within {
  border-color: #F2701D;
  box-shadow: 0 0 0 3px rgba(242,112,29,0.1);
  background: #fff;
}
.mt-input-icon { flex-shrink: 0; }
.mt-input {
  flex: 1;
  /* Flex items default to min-width:auto, so the input refuses to shrink below
     its intrinsic size and pushes the buttons out of the row instead. */
  min-width: 0;
  border: none;
  background: none;
  font-family: 'Inter', sans-serif;
  font-size: 15px;
  color: #161616;
  outline: none;
}
.mt-input::placeholder { color: #B8AFA6; }
.mt-card .mt-input-clear {
  width: 24px; height: 24px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 12px; color: #949494;
  background: #E7E2D8;
  flex-shrink: 0;
  transition: background 0.15s ease;
}
.mt-card .mt-input-clear:hover { background: #D0C8BC; }

/* ---- Search button inside input row ---- */
.mt-input-row .mt-input-search-btn {
  flex-shrink: 0;
  padding: 12px 26px;
  background: #F2701D !important;
  color: #fff !important;
  font-family: 'Inter', sans-serif;
  font-weight: 600;
  font-size: 14px;
  border: none !important;
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.15s ease;
  white-space: nowrap;
  position: relative;
  z-index: 1;
}
.mt-input-row .mt-input-search-btn:hover { background: #D8620F !important; }

/* ---- Show Map button ---- */


/* ---- Detect button inside input row ---- */
.mt-input-row .mt-input-detect-btn {
  flex-shrink: 0;
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #E7E2D8;
  color: #656565;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.15s ease;
}
.mt-input-row .mt-input-detect-btn:hover { background: #D0C8BC; color: #161616; }

/* ---- Narrow phones ----
 * icon + input + clear + locate + a 162px "Search Location" button is ~500px of
 * fixed content, which cannot fit one phone row. The button drops OUT of the
 * pill and onto its own full-width line beneath it. */
@media (max-width: 560px) {
  .mt-input-row {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  .mt-input-bar {
    border-radius: 14px;
    padding: 8px 10px 8px 16px;
  }
  .mt-input-row .mt-input-search-btn {
    width: 100%;
    padding: 12px 18px;
  }
}

/* ---- Suggestions ---- */
.mt-suggestions {
  position: absolute;
  top: calc(100% + 4px);
  left: 0; right: 0;
  background: #fff;
  border: 1px solid #E7E2D8;
  border-radius: 14px;
  padding: 4px;
  box-shadow: 0 12px 30px rgba(0,0,0,0.08);
  z-index: 10;
}
.mt-suggestion {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  font-size: 14px;
  color: #161616;
  border-radius: 6px;
  text-align: left;
  transition: background 0.12s ease;
}
.mt-suggestion:hover { background: #FBF3EA; }

/* ---- Actions ---- */
.mt-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.mt-card .mt-btn-primary,
.mt-search .mt-btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 13px 24px;
  background: #F2701D;
  color: #fff;
  font-family: 'Inter', sans-serif;
  font-weight: 600;
  font-size: 14.5px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s ease;
}
.mt-card .mt-btn-primary:hover,
.mt-search .mt-btn-primary:hover { background: #D8620F; }
.mt-card .mt-btn-ghost,
.mt-search .mt-btn-ghost {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 13px 20px;
  background: none;
  border: 1.5px solid #D8D2C6;
  border-radius: 8px;
  font-family: 'Inter', sans-serif;
  font-weight: 600;
  font-size: 14px;
  color: #161616;
  cursor: pointer;
  transition: border-color 0.15s ease;
}
.mt-card .mt-btn-ghost:hover,
.mt-search .mt-btn-ghost:hover { border-color: #161616; }

/* ---- Popular chips ---- */
.mt-popular {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.mt-popular-label {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 11.5px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #949494;
}
.mt-card .mt-chip,
.mt-search .mt-chip {
  padding: 6px 14px;
  border: 1px solid #E7E2D8;
  border-radius: 20px;
  font-size: 12.5px;
  font-weight: 500;
  color: #656565;
  background: none;
  transition: all 0.15s ease;
}
.mt-card .mt-chip:hover,
.mt-search .mt-chip:hover { border-color: #F2701D; color: #F2701D; }

/* ---- Categories ----
   NOTE: every rule that styles the chip BUTTON is prefixed with .mt-card on
   purpose. Landing.jsx ships a blunt reset --
   .btlbro-root button { background: none; border: none; ... }
   -- which is specificity (0,1,1) and therefore BEATS a bare .mt-cat-active
   (0,1,0). Unprefixed, a selected chip lost its orange background and border
   while keeping color:#fff -- a white icon and label on a white chip.
   Prefixing gives (0,2,0) and matches how .mt-preset / .mt-btn-primary are
   already written in this file. Do not drop the prefix.
   (No backticks in this comment: this block lives inside a JS template
   literal, so a stray backtick would terminate the CSS string.) */
.mt-categories {
  display: flex;
  flex-direction: column;
  gap: 12px;
  font-family: 'Inter', sans-serif;
}
.mt-categories-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
}
.mt-categories-hint {
  font-size: 12.5px;
  color: #949494;
}
/* Per-catchment count, pinned to the top-right corner of its own button so the
   number sits on the card it describes. The chip is position:relative for this. */
.mt-card .mt-cat-chip { position: relative; }
.mt-card .mt-cat-chip.mt-cat-has-selected {
  border-color: #F2701D;
}
.mt-cat-badge {
  position: absolute;
  top: -7px;
  right: -7px;
  min-width: 22px;
  height: 22px;
  padding: 0 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #F2701D;
  color: #fff;
  border: 2px solid #fff;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  box-shadow: 0 2px 6px rgba(242,112,29,0.35);
}
.mt-cats-list {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}
.mt-cat-label {
  font-size: 13px;
  font-weight: 600;
  /* No colour here on purpose — it must inherit from .mt-cat-chip so the label
     tracks the same hover/active colour as the icon. Setting it explicitly
     left the label dark grey on the orange active chip. */
  text-align: center;
  line-height: 1.2;
}
.mt-card .mt-cat-chip {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 20px 12px;
  border: 1.5px solid #E7E2D8;
  border-radius: 16px;
  font-size: 13px;
  font-weight: 600;
  color: #4A4A4A;
  background: #FFFFFF;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  width: 132px;
  min-height: 132px;
}
.mt-card .mt-cat-chip:hover {
  border-color: #F2701D;
  color: #F2701D;
  box-shadow: 0 4px 14px rgba(242,112,29,0.15);
  transform: translateY(-2px);
}
/* Lucide renders an <svg>, so the box (not font-size) drives the size.
   currentColor makes the stroke follow the chip's hover/active colour. */
.mt-cat-icon {
  display: flex; align-items: center; justify-content: center;
  width: 40px; height: 40px;
  color: currentColor;
}
.mt-cat-icon svg { width: 100%; height: 100%; stroke-width: 1.75; }
@media (max-width: 640px) {
  .mt-cats-list { gap: 8px; }
  .mt-card .mt-cat-chip {
    width: calc(33.333% - 8px);
    min-height: 78px;
    padding: 10px 8px;
    gap: 6px;
    border-radius: 12px;
  }
  .mt-cat-label { font-size: 11px; }
  .mt-cat-icon { width: 26px; height: 26px; }
  .mt-cat-badge { top: -6px; right: -6px; min-width: 20px; height: 20px; font-size: 11px; }
}

/* Very narrow phones (320–374) — keep exactly 3 per row, tighter. */
@media (max-width: 374px) {
  .mt-card .mt-cat-chip {
    width: calc(33.333% - 8px);
    min-height: 72px;
    padding: 8px 6px;
  }
  .mt-cat-icon { width: 24px; height: 24px; }
  .mt-cat-label { font-size: 10px; }
}
.mt-card .mt-cat-active {
  background: #F2701D;
  color: #fff;
  border-color: #F2701D;
  box-shadow: 0 4px 16px rgba(242,112,29,0.35);
  transform: translateY(-2px);
}
.mt-card .mt-cat-active:hover {
  background: #D8620F;
  border-color: #D8620F;
  color: #fff;
}
/* A 1.75px white stroke on orange washes out, and worse at the 26px mobile
   size — thicken it so the glyph stays readable when a chip is selected. */
.mt-card .mt-cat-active .mt-cat-icon svg { stroke-width: 2.25; }
.mt-empty-note {
  padding: 14px 18px;
  border: 1px dashed #E7E2D8;
  border-radius: 12px;
  font-size: 13px;
  color: #949494;
  background: #FAF8F4;
  text-align: center;
}
.mt-empty-note strong { color: #4A4A4A; }

/* ---- Results ---- */
.mt-results { display: flex; flex-direction: column; gap: 32px; }

.mt-results-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
/* ---- Mobile: map first, then radius, then the catchment filter ----
   Flexbox order on .mt-results reorders these without duplicating the
   slider input or the Leaflet map (both hold state / a ref). The base
   order:4 parks every later sibling (results table, empty state) below
   the filter; the four rules after it win on source order at equal
   specificity. Desktop keeps the DOM order: slider, map, filter. */
@media (max-width: 768px) {
  .mt-results > * { order: 4; }
  .mt-results-top { order: 0; }
  .mt-map-wrap { order: 1; }
  .mt-radius-section { order: 2; }
  .mt-categories { order: 3; }

  /* Centre the catchment filter under the map. */
  .mt-categories { align-items: center; text-align: center; }
  .mt-categories-head { justify-content: center; flex-wrap: wrap; }
  .mt-cats-list { justify-content: center; }

  /* Drop the 2/5/10 km presets onto their own full-width row and centre
     them. They sit inline with the track on desktop (see the desktop rule
     above), which leaves them shoved to the right on a phone. */
  .mt-slider-wrap { flex-wrap: wrap; justify-content: center; }
  .mt-slider-wrap .mt-radius-presets {
    flex: 0 0 100%;
    justify-content: center;
    margin-left: 0;
  }
}
.mt-location-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: 'Manrope', sans-serif;
  font-weight: 700;
  font-size: 18px;
  color: #161616;
}
.mt-location-editable {
  cursor: pointer;
  padding: 8px 14px;
  border-radius: 10px;
  border: 1.5px solid transparent;
  transition: all 0.15s ease;
  gap: 10px;
}
.mt-location-editable:hover {
  border-color: #F2701D;
  background: #FFF4EC;
}
.mt-edit-hint {
  font-size: 14px;
  color: #F2701D;
  opacity: 0;
  transition: opacity 0.15s ease;
}
.mt-location-editable:hover .mt-edit-hint {
  opacity: 1;
}
.mt-edit-row {
  display: flex;
  align-items: center;
  gap: 8px;
  border: 2px solid #F2701D;
  border-radius: 10px;
  padding: 6px 6px 6px 14px;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(242,112,29,0.1);
}
.mt-edit-input {
  flex: 1;
  border: none;
  background: none;
  font-family: 'Manrope', sans-serif;
  font-weight: 700;
  font-size: 18px;
  color: #161616;
  outline: none;
  min-width: 120px;
}
.mt-edit-clear {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  color: #949494;
  background: #E7E2D8;
  border: none;
  cursor: pointer;
  transition: background 0.15s ease;
}
.mt-edit-clear:hover { background: #D0C8BC; }
.mt-edit-go {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #F2701D;
  color: #fff;
  border: none;
  cursor: pointer;
  transition: background 0.15s ease;
}
.mt-edit-go:hover { background: #D8620F; }

/* ---- Radius slider ---- */
.mt-radius-section { display: flex; flex-direction: column; gap: 14px; }
.mt-radius-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.mt-radius-label {
  font-weight: 700;
  font-size: 15px;
  color: #161616;
}
.mt-radius-value {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 22px;
  font-weight: 600;
  color: #F2701D;
}

.mt-slider-wrap {
  display: flex;
  align-items: center;
  gap: 14px;
}
/* Keep the slider and its presets on one row, but allow the group to drop to
   its own line rather than crushing the track on a narrow card. */
.mt-slider-wrap .mt-radius-presets {
  flex: 0 0 auto;
  flex-wrap: nowrap;
  margin-left: 2px;
}
@media (max-width: 420px) {
  .mt-slider-wrap {
    flex-wrap: wrap;
  }
  .mt-slider-wrap .mt-radius-presets {
    margin-left: 0;
  }
}
.mt-slider-min, .mt-slider-max {
  font-size: 12px;
  color: #949494;
  white-space: nowrap;
}
.mt-slider {
  flex: 1;
  -webkit-appearance: none;
  appearance: none;
  height: 6px;
  border-radius: 3px;
  background: linear-gradient(to right, #F2701D 0%, #F2701D calc(((var(--val, 5) - 1) / 9) * 100%), #E7E2D8 calc(((var(--val, 5) - 1) / 9) * 100%), #E7E2D8 100%);
  outline: none;
}
.mt-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #F2701D;
  border: 3px solid #fff;
  box-shadow: 0 2px 8px rgba(242,112,29,0.35);
  cursor: pointer;
}
.mt-slider::-moz-range-thumb {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: #F2701D;
  border: 3px solid #fff;
  box-shadow: 0 2px 8px rgba(242,112,29,0.35);
  cursor: pointer;
}

.mt-radius-presets {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.mt-card .mt-preset {
  padding: 7px 16px;
  border: 1px solid #E7E2D8;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 600;
  color: #656565;
  background: none;
  cursor: pointer;
  transition: all 0.15s ease;
}
.mt-card .mt-preset:hover { border-color: #F2701D; color: #F2701D; }
.mt-card .mt-preset-active {
  background: #F2701D;
  border-color: #F2701D;
  color: #fff;
}

/* ---- POI Table ---- */
.mt-poi-table {
  border: 1px solid #E7E2D8;
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
}
.mt-poi-table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  background: #FAF9F7;
  border-bottom: 1px solid #E7E2D8;
}
.mt-poi-table-title {
  font-weight: 700;
  font-size: 14px;
  color: #161616;
}
.mt-poi-table-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}
/* Scoped under .mt-card on purpose: the landing page reset
   .btlbro-root button { background:none; border:none } outranks a bare class,
   which left this button white text on a transparent background. */
.mt-card .mt-excel-btn {
  padding: 7px 14px;
  background: #F2701D;
  color: #fff;
  border: none;
  border-radius: 6px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease;
}
.mt-card .mt-excel-btn:hover { background: #D8620F; }

/* ---- Locations list: desktop table vs mobile accordion ----
   Both renderers read the same filtered rows and write the same
   selectedIds / serviceSelections, so the breakpoint only swaps which one is
   visible. Nothing here is allowed to restyle the desktop table. */
.desktop-locations { display: block; }
.mobile-locations { display: none; }

@media (max-width: 768px) {
  /* The shell only exists to frame the desktop table, so drop its chrome and
     let each accordion card supply its own border. */
  .mt-poi-table {
    border: none;
    background: none;
    border-radius: 0;
    overflow: visible;
  }
  .desktop-locations { display: none; }
  .mobile-locations {
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
  }
  /* Nothing in here ships a global border-box reset, so state it locally —
     without it the full-width buttons overflow by their own padding. */
  .mobile-locations, .mobile-locations * { box-sizing: border-box; }

  .locations-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }
  .locations-header-text { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
  .locations-header-title { font-weight: 700; font-size: 14px; color: #161616; }
  .locations-header-sub { font-size: 12px; color: #949494; }
  /* Scoped so the landing page button reset cannot strip the orange fill. */
  .mobile-locations .locations-excel-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 9px 14px;
    min-height: 44px;
    background: #F2701D;
    color: #fff;
  }

  .locations-list { display: flex; flex-direction: column; gap: 10px; }

  /* "Show more" paging. Two classes so it outranks the landing page's
     .btlbro-root button reset, which strips background/border off buttons. */
  .mobile-locations .locations-more-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    width: 100%;
    min-height: 52px;
    margin-top: 10px;
    background: #FAF9F7;
    border: 1.5px dashed #D8D2C6;
    border-radius: 12px;
    font-family: 'Inter', system-ui, sans-serif;
    cursor: pointer;
    transition: background 0.15s ease, border-color 0.15s ease;
  }
  .mobile-locations .locations-more-btn:active { background: #F3EEE8; }
  .mobile-locations .locations-more-btn:hover { border-color: #F2701D; }
  .locations-more-label { font-size: 14px; font-weight: 700; color: #161616; }
  .locations-more-sub { font-size: 12px; font-weight: 500; color: #949494; }
  .locations-more-label, .locations-more-sub { pointer-events: none; }
  /* Nudge the new page into view so the user does not have to scroll manually. */
  .locations-more-wrap { scroll-margin-top: 12px; }
  .location-card {
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    border: 1px solid #E8E1D8;
    border-radius: 14px;
    background: #fff;
    overflow: hidden;
  }
  .location-card-selected { border-color: #F2701D; }

  /* The header is the only toggle target. Option checkboxes live outside it, so
     ticking a service can never collapse the card it belongs to. */
  .location-card-header {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    padding: 14px 16px;
    text-align: left;
    background: #fff;
    border: none;
    cursor: pointer;
  }
  .location-card-header:focus-visible { outline: 2px solid #F2701D; outline-offset: -2px; }
  .location-card-index {
    flex-shrink: 0;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid #DDD3C8;
    color: #4A4A4A;
    font-size: 13px;
    font-weight: 700;
  }
  .location-card-selected .location-card-index { border-color: #F2701D; color: #F2701D; }
  .location-card-head { display: flex; flex-direction: column; gap: 6px; flex: 1; min-width: 0; }
  .location-card-name { font-size: 14px; font-weight: 600; color: #161616; line-height: 1.25; overflow-wrap: anywhere; }
  .location-card-meta { display: flex; align-items: center; justify-content: space-between; gap: 10px; min-width: 0; }
  .location-card-catchment {
    font-size: 12px;
    color: #4A4A4A;
    background: #F3EEE8;
    border-radius: 8px;
    padding: 4px 10px;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .location-card-dist { font-size: 13px; color: #444; white-space: nowrap; flex-shrink: 0; }
  .location-card-chevron { flex-shrink: 0; color: #949494; transition: transform 0.2s ease; }
  .location-card-chevron.is-open { transform: rotate(180deg); }

  /* Collapsing animates to the content's natural height (no max-height
     guesswork). visibility flips after the collapse so hidden checkboxes drop
     out of the tab order. */
  .location-card-body {
    display: grid;
    grid-template-rows: 0fr;
    opacity: 0;
    visibility: hidden;
    transition: grid-template-rows 0.25s ease, opacity 0.25s ease, visibility 0s linear 0.25s;
  }
  .location-card-body.is-open {
    grid-template-rows: 1fr;
    opacity: 1;
    visibility: visible;
    transition: grid-template-rows 0.25s ease, opacity 0.25s ease, visibility 0s;
  }
  .location-card-options { overflow: hidden; min-height: 0; padding: 0 16px; }
  /* Divider only while expanded, otherwise a 1px line shows on a collapsed card. */
  .location-card-body.is-open .location-card-options {
    border-top: 1px solid #EEE7DF;
    padding: 4px 16px 10px;
  }

  .location-option {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 48px;
    padding: 4px 0;
    border-bottom: 1px solid #F0ECE7;
    cursor: pointer;
  }
  .location-option:last-child { border-bottom: none; }
  .location-option-text { display: flex; flex-direction: column; gap: 2px; font-size: 14px; color: #161616; min-width: 0; }
  .location-option-price { font-size: 12px; color: #949494; }
  .mobile-locations .location-option .mt-svc-checkbox {
    width: 22px;
    height: 22px;
    flex-shrink: 0;
  }

  /* Stack full width on phones instead of the desktop side-by-side row. */
  .locations-actions { display: flex; flex-direction: column; gap: 10px; }
  .mobile-locations .locations-action-btn { width: 100%; min-height: 52px; flex: none; }
}

/* ---- Continue button ---- */
.mt-table-cta-row {
  display: flex;
  gap: 12px;
  padding: 16px 18px;
  border-top: 1px solid #E7E2D8;
  background: #FAF9F7;
  border-radius: 0 0 12px 12px;
  flex-wrap: wrap;
}
/* Two classes on purpose: Landing.jsx ships ".btlbro-root a { color: inherit }",
   which is (0,2,0) and beats a bare .mt-continue-btn (0,1,0) — so the orange pill
   was rendering the inherited dark text. Same reason the chip rules above carry
   the .mt-card prefix. */
.mt-card .mt-continue-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex: 1;
  padding: 14px 24px;
  background: #F2701D;
  color: #fff;
  font-family: 'Inter', sans-serif;
  font-weight: 600;
  font-size: 14.5px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  text-decoration: none;
  text-align: center;
  transition: background 0.15s ease;
}
.mt-card .mt-continue-btn:hover { background: #D8620F; }
/* Prefixed for the same reason as .mt-continue-btn — Landing's
   ".btlbro-root a { color: inherit }" (0,2,0) beats a bare class (0,1,0). */
.mt-card .mt-customize-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex: 1;
  padding: 14px 24px;
  background: #fff;
  color: #161616;
  font-family: 'Inter', sans-serif;
  font-weight: 600;
  font-size: 14.5px;
  border: 1.5px solid #D8D2C6;
  border-radius: 8px;
  cursor: pointer;
  text-decoration: none;
  text-align: center;
  transition: border-color 0.15s ease;
}
.mt-card .mt-customize-btn:hover { border-color: #161616; }
.mt-poi-table-scroll {
  max-height: 280px;
  overflow-y: auto;
}
.mt-poi-table-el {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.mt-poi-table-el thead {
  position: sticky;
  top: 0;
  background: #fff;
  z-index: 1;
}
.mt-poi-table-el th {
  text-align: left;
  padding: 10px 14px;
  font-weight: 600;
  font-size: 11.5px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: #949494;
  border-bottom: 1px solid #E7E2D8;
}
.mt-poi-table-el td {
  padding: 10px 14px;
  border-bottom: 1px solid #F0EDE8;
  color: #4A4A4A;
}
.mt-poi-table-el tr:last-child td { border-bottom: none; }
.mt-poi-table-el tr:hover { background: #FBF8F4; }
.mt-poi-table-el .mt-tr-active { background: #FFF4EC; }

.mt-td-name { font-weight: 500; color: #161616; }
.mt-td-type {
  display: inline-block;
  padding: 3px 10px;
  background: #F5F0EA;
  border-radius: 6px;
  font-size: 11.5px;
  font-weight: 500;
  color: #656565;
  text-transform: capitalize;
}
.mt-th-dist {
  text-align: right !important;
}
.mt-td-dist {
  text-align: right;
  font-weight: 500;
  color: #161616;
  font-family: 'IBM Plex Mono', monospace;
  font-size: 12.5px;
}
.mt-th-promo {
  text-align: center !important;
  font-size: 10px !important;
  min-width: 80px;
  white-space: nowrap;
}
.mt-td-promo {
  text-align: center;
}
.mt-td-promo input[type="checkbox"] {
  appearance: none;
  -webkit-appearance: none;
  width: 22px;
  height: 22px;
  border: 2px solid #D8D2C6;
  border-radius: 6px;
  background: #fff;
  position: relative;
  cursor: pointer;
  transition: all 0.15s ease;
  flex-shrink: 0;
}
.mt-td-promo input[type="checkbox"]:checked {
  background: #F2701D;
  border-color: #F2701D;
}
.mt-td-promo input[type="checkbox"]:checked::after {
  content: '';
  position: absolute;
  display: block;
  top: 3px;
  left: 6px;
  width: 5px;
  height: 10px;
  border: solid #fff;
  border-width: 0 2.5px 2.5px 0;
  transform: rotate(45deg);
}
.mt-td-promo input[type="checkbox"]:hover {
  border-color: #F2701D;
}

.mt-tr-clickable {
  cursor: pointer;
}
.mt-tr-clickable:hover { background: #FBF8F4; }
.mt-tr-active.mt-tr-clickable:hover { background: #FFE8D6; }

/* Google Places row we don't have in our network — renders like any other row */
.mt-tr-onrequest { background: #F7F7F5; opacity: 0.85; cursor: default; }
.mt-tr-onrequest:hover { background: #F0EFEC; }

/* Row number / checkmark indicator */
.mt-row-check {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1.5px solid #D8D2C6;
  font-size: 11px;
  font-weight: 700;
  color: #949494;
  background: #fff;
  font-family: 'IBM Plex Mono', monospace;
  transition: all 0.15s ease;
}
.mt-row-check-on {
  background: #F2701D;
  border-color: #F2701D;
  color: #fff;
  font-size: 13px;
}

/* ---- Select column + service tick marks ---- */
.mt-th-select { text-align: center !important; width: 52px; }
.mt-td-select { text-align: center; }
.mt-th-sl { width: 36px; }
.mt-td-sl {
  font-family: 'IBM Plex Mono', monospace;
  font-size: 11.5px;
  color: #949494;
}
.mt-select-checkbox {
  appearance: none;
  -webkit-appearance: none;
  width: 22px;
  height: 22px;
  border: 2px solid #D8D2C6;
  border-radius: 6px;
  background: #fff;
  position: relative;
  cursor: pointer;
  transition: all 0.15s ease;
  vertical-align: middle;
}
.mt-select-checkbox:checked {
  background: #F2701D;
  border-color: #F2701D;
}
.mt-select-checkbox:checked::after {
  content: '';
  position: absolute;
  display: block;
  top: 3px;
  left: 6px;
  width: 5px;
  height: 10px;
  border: solid #fff;
  border-width: 0 2.5px 2.5px 0;
  transform: rotate(45deg);
}
.mt-select-checkbox:hover { border-color: #F2701D; }
/* Selectable service cell: checkbox (pre-selected) + price */
.mt-svc-pick {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  user-select: none;
}
.mt-svc-checkbox {
  appearance: none;
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  border: 2px solid #D8D2C6;
  border-radius: 6px;
  background: #fff;
  position: relative;
  cursor: pointer;
  transition: all 0.15s ease;
  margin: 0;
  flex-shrink: 0;
}
.mt-svc-checkbox:checked {
  background: #F2701D;
  border-color: #F2701D;
}
.mt-svc-checkbox:checked::after {
  content: '';
  position: absolute;
  display: block;
  top: 2px;
  left: 5px;
  width: 5px;
  height: 10px;
  border: solid #fff;
  border-width: 0 2.5px 2.5px 0;
  transform: rotate(45deg);
}
.mt-svc-checkbox:hover { border-color: #F2701D; }
.mt-svc-price {
  font-size: 10.5px;
  font-weight: 600;
  color: #161616;
  white-space: nowrap;
  font-family: 'IBM Plex Mono', monospace;
}
.mt-svc-none {
  color: #949494;
  font-size: 13px;
  font-weight: 600;
}

/* ---- Coverage summary ---- */
.mt-coverage {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0;
  background: #FAF9F7;
  border: 1px solid #E7E2D8;
  border-radius: 12px;
  padding: 24px 20px;
}
@media (max-width: 560px) { .mt-coverage { flex-direction: column; gap: 20px; } }
.mt-coverage-item { flex: 1; text-align: center; }
.mt-coverage-num {
  font-family: 'Manrope', sans-serif;
  font-weight: 800;
  font-size: 20px;
  color: #161616;
}
.mt-coverage-label {
  font-size: 12px;
  color: #949494;
  margin-top: 4px;
}
.mt-coverage-divider {
  width: 1px;
  height: 40px;
  background: #E7E2D8;
  flex-shrink: 0;
}
@media (max-width: 560px) { .mt-coverage-divider { width: 40px; height: 1px; } }

/* ---- CTA ---- */
.mt-cta-row {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  justify-content: center;
}
.mt-card .mt-cta-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 26px;
  background: #F2701D;
  color: #fff;
  font-weight: 600;
  font-size: 14.5px;
  border-radius: 8px;
  transition: background 0.15s ease;
}
.mt-card .mt-cta-btn:hover { background: #D8620F; }
.mt-card .mt-cta-secondary {
  padding: 14px 20px;
  background: none;
  border: 1.5px solid #D8D2C6;
  border-radius: 8px;
  font-weight: 600;
  font-size: 14px;
  color: #161616;
  cursor: pointer;
  transition: border-color 0.15s ease;
}
.mt-card .mt-cta-secondary:hover { border-color: #161616; }

/* ---- Map ---- */
.mt-map-wrap {
  border: 1px solid #E7E2D8;
  border-radius: 12px;
  overflow: hidden;
  height: 360px;
  position: relative;
}
.mt-map-loading {
  position: absolute; top: 10px; left: 10px; z-index: 1000;
  display: flex; align-items: center; gap: 8px;
  background: rgba(255,255,255,0.92);
  padding: 8px 14px;
  border-radius: 8px;
  font-size: 12px; font-weight: 600; color: #656565;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}
.mt-map-spinner {
  width: 14px; height: 14px;
  border: 2px solid #E7E2D8;
  border-top-color: #F2701D;
  border-radius: 50%;
  animation: mtSpin 0.6s linear infinite;
}
@keyframes mtSpin { to { transform: rotate(360deg); } }
@media (max-width: 640px) { .mt-map-wrap { height: 260px; } }
.mt-map { width: 100%; height: 100%; }
.mt-marker-dot {
  width: 16px; height: 16px;
  background: #F2701D;
  border: 3px solid #fff;
  border-radius: 50%;
  box-shadow: 0 2px 8px rgba(242,112,29,0.4);
}

/* ---- POI markers ---- */
.mt-poi-marker { background: transparent; border: none; }
.mt-poi-shape {
  display: flex; align-items: center; justify-content: center;
  width: 22px; height: 22px;
  background: rgba(255,255,255,0.9);
  border-radius: 50%;
  box-shadow: 0 2px 6px rgba(0,0,0,0.18);
}
.mt-poi-shape svg { display: block; }

/* ---- Map legend ----
   Wrapper is the anchor (bottom-right). The round "i" toggle is mobile-only;
   the panel itself is unchanged and always visible on desktop. */
.mt-legend-wrap {
  position: absolute; right: 10px; bottom: 10px; z-index: 1000;
  display: flex; flex-direction: column; align-items: flex-end; gap: 8px;
  font-family: 'Inter', sans-serif;
  max-width: calc(100% - 20px);
}
.mt-legend {
  display: flex; flex-direction: column; gap: 4px;
  background: rgba(255,255,255,0.94);
  border: 1px solid #E7E2D8;
  border-radius: 8px;
  padding: 8px 10px;
  max-height: 180px; overflow-y: auto;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}
/* Desktop: no toggle button, legend always on. */
.mt-legend-info { display: none; }

@media (max-width: 768px) {
  .mt-legend { display: none; }
  .mt-legend.mt-legend-open { display: flex; }
  .mt-legend-info {
    display: flex; align-items: center; justify-content: center;
    width: 38px; height: 38px; flex-shrink: 0;
    border-radius: 50%;
    background: #F2701D; color: #fff;
    border: none; padding: 0; cursor: pointer;
    font-family: inherit;
    box-shadow: 0 3px 12px rgba(242,112,29,.42);
    transition: background .15s ease, transform .15s ease;
  }
  .mt-legend-info:hover { background: #D8620F; transform: scale(1.06); }
  .mt-legend-info:active { transform: scale(.96); }
  .mt-legend-info:focus-visible { outline: 3px solid #F2701D; outline-offset: 3px; }
  /* Labels are nowrap, so cap the panel and ellipsize rather than let a long
     catchment name push past the map edge. */
  .mt-legend { max-width: 100%; }
  .mt-legend-item { min-width: 0; }
  .mt-legend-label { overflow: hidden; text-overflow: ellipsis; }
}

.mt-legend-item { display: flex; align-items: center; gap: 8px; }
.mt-legend-swatch { display: flex; align-items: center; justify-content: center; width: 20px; height: 20px; }
.mt-legend-swatch svg { display: block; }
.mt-legend-label { font-size: 11px; font-weight: 600; color: #3A3A3A; white-space: nowrap; }

/* The popup is content-sized by Leaflet, so anything that changes the text —
 * ticking a service bolds its name, and the footer swaps a button for a hint —
 * resizes the card and the map jumps. Fixed width + a fixed-height footer slot
 * keeps the card the same size through every selection state. */
.mt-poi-popup {
  display: flex; flex-direction: column; gap: 2px;
  font-family: 'Inter', sans-serif;
  font-size: 12px;
  width: 232px;
}
.mt-poi-popup strong { font-size: 13px; }
.mt-poi-popup span { color: #949494; text-transform: capitalize; }

/* Popup: place + services + select button */
.mt-popup-head { display: flex; flex-direction: column; gap: 2px; margin-bottom: 6px; }
.mt-popup-meta { font-size: 11px; color: #949494; text-transform: capitalize; }
.mt-popup-svcs {
  display: flex; flex-direction: column; gap: 4px;
  border-top: 1px solid #E7E2D8; border-bottom: 1px solid #E7E2D8;
  padding: 6px 0; margin-bottom: 8px;
}
.mt-popup-svcs-title { font-size: 10px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: #949494; }
.mt-popup-svc {
  display: flex; align-items: center; gap: 6px;
  font-size: 12px; color: #4A4A4A; cursor: pointer;
  padding: 3px 5px; margin: 0 -5px; border-radius: 6px;
}
.mt-popup-svc:hover { background: #FAF9F7; }
.mt-popup-svc input { accent-color: #F2701D; margin: 0; cursor: pointer; }
/* tabular numerals so the price column keeps its width as values change */
.mt-popup-svc-price { font-variant-numeric: tabular-nums; }
.mt-popup-svc-name {
  flex: 1; text-transform: none; color: #4A4A4A;
  min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.mt-popup-svc-price { font-size: 11px; color: #949494; text-transform: none; }
/* Ticked state is carried by colour only. Bolding here would change the text
   width and reflow the row, which is what resized the card. */
.mt-popup-svc.is-picked .mt-popup-svc-name { color: #161616; font-weight: 400; }
.mt-popup-empty { font-size: 11px; color: #949494; padding: 4px 0 8px; }

/* Fixed-height footer: the select button and the selected hint occupy the same
   slot and swap via opacity, so the card never changes height. */
.mt-popup-foot {
  position: relative;
  min-height: 31px;
  margin-top: 8px;
}
.mt-popup-pick, .mt-popup-hint {
  position: absolute;
  inset: 0;
  width: 100%;
  transition: opacity 0.15s ease;
}
.mt-popup-hint {
  display: flex; align-items: center; justify-content: center;
  font-size: 10px; color: #10B981; text-align: center; line-height: 1.3;
  pointer-events: none;
}
.mt-popup-foot .mt-popup-pick {
  border: 1px solid #F2701D; background: #F2701D; color: #fff;
  font-family: 'Inter', sans-serif; font-size: 12px; font-weight: 600;
  padding: 7px 10px; border-radius: 8px; cursor: pointer;
}
.mt-popup-pick:hover { filter: brightness(.96); }
.mt-popup-pick.is-hidden, .mt-popup-hint.is-hidden { opacity: 0; pointer-events: none; }
/* Hidden state must not eat clicks meant for the control underneath. */
.mt-popup-pick.is-hidden { pointer-events: none; }





/* ---- Mobile services dialog ----
   On phones the services list is a centred dialog over the map instead of a
   marker-anchored popup. The popup was taller than the space above a marker in
   a 260px-tall map, so Leaflet pushed it past the top edge where the wrapper's
   overflow:hidden cut it off. */
.mt-dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(22, 22, 22, 0.45);
  display: none;
  /* Dead centre of the viewport, not pinned to the bottom edge. */
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.mt-dialog {
  position: relative;
  width: 100%;
  max-width: 420px;
  max-height: 80vh;
  overflow-y: auto;
  overscroll-behavior: contain;
  box-sizing: border-box;
  background: #fff;
  border-radius: 16px;
  padding: 18px 16px 16px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.28);
  animation: mt-dialog-in 0.2s ease;
}
@keyframes mt-dialog-in {
  from { transform: scale(0.96); opacity: 0; }
  to { transform: none; opacity: 1; }
}
/* Reserve room for the close button so a long place name cannot run under it. */
.mt-dialog .mt-popup-head { padding-right: 34px; }
.mt-dialog .mt-poi-popup { width: 100%; }
/* Two classes so it outranks the landing page's .btlbro-root button reset,
   which would otherwise strip the background off this button. */
.mt-dialog .mt-dialog-close {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #FAF9F7;
  border: 1px solid #E7E2D8;
  color: #4A4A4A;
  cursor: pointer;
}
.mt-dialog .mt-dialog-close:hover { background: #F3EEE8; }

@media (max-width: 768px) {
  .mt-dialog-backdrop { display: flex; }
}

/* Leaflet popup override */
.leaflet-popup-content-wrapper {
  border-radius: 8px !important;
  font-family: 'Inter', sans-serif !important;
}
.leaflet-popup-content { margin: 8px 12px !important; }
`;export{It as default};
//# sourceMappingURL=MarketingTool-CUTZAXeQ.js.map
