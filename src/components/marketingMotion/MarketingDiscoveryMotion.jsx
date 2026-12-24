import React,{useEffect,useRef} from 'react'
import {gsap} from 'gsap'
import {makeCity} from './city'
import '@fontsource/manrope/latin-700.css'
import '@fontsource/manrope/latin-600.css'
import './motion.css'

/** @type {Array<[number, number, ...string[]]>} */
const cards=[
 [0,1.92,'Where are your','next customers?'],
 [8.64,11.47,'Your next customers','could be closer','than you think.'],
 [11.4,12.57,'Why wait?'],
 [12.48,15.05,'Enter your','business location','Get started.']
]
const captions=['Your business','Residential communities','Retail & shopping','Parks & public spaces']
export default function MarketingDiscoveryMotion({className='',previewTime}){
 const root=useRef(null)
 useEffect(()=>{
  const el=root.current, one=q=>el.querySelector(q)
  const canvas=one('canvas'),paper=one('.bm-paper'),km=one('.bm-km'),pin=one('.bm-pin'),arrow=one('.bm-arrow'),wipe=one('.bm-wipe')
  const labels=[...el.querySelectorAll('.bm-label')]
  const copy=[...el.querySelectorAll('.bm-title')].map(a=>[...a.querySelectorAll('span')])
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  let city,visible=true,previous=-1
  try{city=makeCity(canvas)}catch{el.classList.add('bm-still')}
  const clock={t:0}
  function paint(){
   const t=clock.t,unit=(a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a))),s=(a,b)=>{const x=unit(a,b);return x*x*(3-2*x)}
   const alpha=(a,b)=>s(a,a+.16)*(1-s(b-.13,b))
   const renderMap=city&&t<9.64
   const shade=.94-.94*s(1.25,2.12)
   paper.style.opacity=shade
   canvas.style.filter=t>8.4&&t<9.6?'blur('+s(8.4,9.35)*5+'px)':'none'
   const reveal=s(8.38,9.33)
   wipe.style.clipPath='circle('+(reveal*76)+'% at 50% 50%)'
   wipe.style.visibility=t>8.38?'visible':'hidden'
   if(renderMap){
    const pos=city.render(t,s)
    labels.forEach((label,i)=>{
     const start=[2.29,3.82,4.65,5.43][i],end=[3.81,4.65,5.43,6.34][i]
     const [x,y]=pos(i,[3.1,5.3,1.9,1][i])
     label.style.left='clamp('+(label.offsetWidth/2+6)+'px,'+x+'%,calc(100% - '+(label.offsetWidth/2+6)+'px))';label.style.top=y+'%'
     label.style.opacity=alpha(start,end)
     label.style.transform='translate(-50%,-100%) translateY('+(-10+12*(1-s(start,start+.3)))+'px)'
    })
    const [x,y]=pos(0,3.1)
    pin.style.left=x+'%';pin.style.top=y+'%'
    pin.style.transform='translate(-50%,-100%) translateY('+(-42*(1-s(2,2.34)))+'px)'
    pin.style.opacity=alpha(2,8.38)
    km.textContent=Math.round(2+3*s(6,7.5))+' km'
    km.style.opacity=alpha(4,8.54)
   }else{labels.forEach(l=>l.style.opacity=0);pin.style.opacity=km.style.opacity=0}
   cards.forEach(([a,b],i)=>copy[i].forEach((line,j)=>{
    const entry=1-(1-unit(a+j*.085,a+.48+j*.085))**4
    const exit=s(b-.4+j*.044,b-.09+j*.044)
    line.style.transform='translateY('+((1-entry)*110-exit*110)+'%)'
   }))
   // Continuous arrow stroke folds into the pin at the loop seam.
   const fold=s(14.77,15.67),cap=1-s(14.8,15.12)
   const path=arrow.firstElementChild
   arrow.style.setProperty('--fold',String(fold))
   path.setAttribute('d','M'+(69-19*fold)+' '+(76+7*fold)+' C'+(58-46*fold)+' '+(76-56*fold)+' '+(43+45*fold)+' '+(76-56*fold)+' '+(31+19*fold)+' '+(76+7*fold))
   path.style.strokeDashoffset=1-s(13.24,13.82)
   arrow.children[1].style.opacity=cap*s(13.67,13.93)
   arrow.children[2].style.opacity=s(15.34,15.65)
   arrow.style.transform='translateY('+(-12*fold)+'%) scale('+(1-.53*fold)+')'
   arrow.style.opacity=1-s(16.16,16.5)
   if(t<.2)arrow.style.opacity=0
  }
  const tl=gsap.timeline({paused:true,repeat:-1}).to(clock,{t:16.5,duration:16.5,ease:'none',onUpdate:paint})
  function sync(){
   if(!city||reduce.matches){tl.pause();clock.t=13.98;paint();return}
   if(previewTime!=null){tl.pause();clock.t=previewTime;paint();return}
   if(visible&&!document.hidden)tl.play();else tl.pause()
  }
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()})
  if(previewTime!=null)el.seekFrame=(n)=>{clock.t=n;paint()};const ro=new ResizeObserver(()=>{if(el.clientWidth&&el.clientHeight&&previous!==el.clientWidth*100000+el.clientHeight){previous=el.clientWidth*100000+el.clientHeight;city?.resize(el.clientWidth,el.clientHeight);paint()}})
  io.observe(el);ro.observe(el);reduce.addEventListener('change',sync);document.addEventListener('visibilitychange',sync)
  sync()
  return ()=>{tl.kill();io.disconnect();ro.disconnect();reduce.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);city?.dispose()}
 },[previewTime])
 return <div ref={root} className={'bm-film '+className} role="img" aria-label="Illustrative city showing nearby promotional opportunities within 2 to 5 km. Enter your business location to get started.">
 <canvas/><div className="bm-paper"/>
 <div className="bm-pin"/>{captions.map((v,i)=><div className={'bm-label bm-l'+i} key={v}>{v}</div>)}<div className="bm-km"/>
 <div className="bm-wipe"/>
 {cards.map(([a,b,...lines],i)=><div key={a} className={'bm-title bm-t'+i}>{lines.map(v=><div key={v}><span>{v}</span></div>)}</div>)}
 <svg className="bm-arrow" viewBox="0 0 100 100" fill="none" stroke="#ff681b" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
 <path pathLength="1" strokeDasharray="1" strokeDashoffset="1"/>
 <path d="M36 71L31 76L36 81"/><circle cx="50" cy="52" r="6"/></svg>
 </div>
}
