import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export function makeCity(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,300)
 scene.background=new T.Color(0xf5f5f5)
 const sun=new T.DirectionalLight(0xffffff,1.58)
 sun.position.set(-35,56,22)
 scene.add(sun,new T.HemisphereLight(0xffffff,0xdddddd,2.42))
 const groups=[[],[],[],[]], dummy=new T.Object3D()
 let seed=183
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 function add(x,y,z,w,h,d,color=0xffffff,id=-1,k=0,angle=0){
  dummy.position.set(x,y+h/2,z)
  dummy.scale.set(w,h,d)
  dummy.rotation.set(0,angle,0)
  dummy.updateMatrix()
  groups[k===0&&(id<0||h<.3)?3:k].push({matrix:dummy.matrix.clone(),color:new T.Color(color),id})
 }
 const tile=document.createElement('canvas')
 tile.width=tile.height=2048
 const pen=tile.getContext('2d')
 pen.scale(16,16);pen.translate(64,64)
 pen.fillStyle='#dedede';pen.fillRect(-64,-64,128,128)
 function stroke(path,col,width,dash=[]){
  pen.setLineDash(dash);pen.strokeStyle=col;pen.lineWidth=width;pen.stroke(new Path2D(path));pen.setLineDash([])
 }
 for(let i=-9;i<=9;i++){
  let a=i*7+3.5
  for(let path of ['M'+a+' -65V65','M-65 '+a+'H65'])stroke(path,'#fff',.055,[.45,.36])
 }
 const bend='M-66 22 C-33 22 -26 -16 0 -17 S35 -12 66 -42'
 stroke(bend,'#fff',3.9);stroke(bend,'#cecece',3.1);stroke(bend,'#fff',.095,[.7,.45])
 function shadow(x,z,w,d,h){
  pen.fillStyle='#00000013';pen.shadowColor='#00000040';pen.shadowBlur=9
  pen.fillRect(x-w/2+h*.14,z-d/2-h*.085,w,d)
  pen.shadowBlur=0
 }
 function tree(x,z,id=-1){
  let r=.19+rnd()*.19
  shadow(x,z,r*1.6,r*1.6,.7)
  add(x,.08,z,.08,.48,.08,0xbfbfbf)
  add(x,.3,z,r*2,r*2.8,r*2,0xe8e8e8,id,1)
 }
 const targets=[[0,0],[-7,0],[7,-7],[7,7],[-14,7],[14,7],[0,21],[-21,-7],[21,-7],[14,21],[-21,14],[-7,-21],[0,-28],[28,0],[-28,0],[-14,21],[21,14]]
 function tower(x,z,w,d,h,id){
  shadow(x,z,w,d,h)
  add(x,.09,z,w,h,d,0xf9f9f9,id)
  add(x,h+.09,z,w+.11,.1,d+.11,0xffffff,id)
  add(x,h+.19,z,w*.81,.035,d*.81,0xe3e3e3,id)
  add(x-w*.12,h+.22,z+.1,w*.32,.24,d*.29,0xfafafa,id)
  if(Math.hypot(x,z)>36)return
  for(let f=.45;f<h-.12;f+=.57){
   add(x,f,z+d*.5,w*.87,.17,.035,0xcacaca,id,2)
   add(x+w*.5,f,z,.035,.17,d*.82,0xcdcdcd,id,2)
   if(h>2.5)add(x,f-.13,z+d*.5,w*.97,.048,.17,0xffffff,id,2)
  }
  for(let i=1;i<4;i++)add(x+w*(i/4-.5),.1,z+d*.5,.057,h,.055,0xffffff,id,2)
 }
 for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
  let x=i*7,z=j*7,id=targets.findIndex(([a,b])=>a===x&&b===z)
  if(id<0&&Math.abs(z+17-.007*x*x)<3.6&&Math.abs(x)<29)continue
  pen.fillStyle='#f8f8f8';pen.beginPath();pen.roundRect(x-2.94,z-2.94,5.88,5.88,.45);pen.fill()
  const kind=Math.floor(rnd()*6)
  if(id===3||(kind===0&&id<0)){
   pen.fillStyle='#ededed';pen.fillRect(x-2.45,z-2.45,4.9,4.9)
   stroke('M'+(x-2.5)+' '+(z+1.6)+'l5 -3.2','#fff',.4)
   for(let k=0;k<15;k++)tree(x+rnd()*4.5-2.25,z+rnd()*4.5-2.25,id)
   add(x,.05,z,2,.15,1.2,0xdddddd,id)
  }else if(id===0){
   tower(0,0,3.6,3,2.65,0);tower(-1.1,-1.85,1.4,1.1,1.6,0)
   add(0,.6,1.76,3.9,.12,.67,0xffffff,0)
   for(let k=-2;k<=2;k++)tree(k,2.48)
  }else if(id===1||kind===1&&id<0){
   for(let a of [-1.45,1.45])tower(x+a,z,1.85,4.1,3.5+rnd()*1.6,id)
  }else if(id===2||kind===2){
   tower(x,z,4.5,3.3,1.45,id);tower(x+1.4,z+1.9,1.65,1.1,.85,id)
  }else{
   for(let a of [-1.25,1.25])for(let b of [-1.3,1.3]){
    tower(x+a,z+b,1.48+rnd()*.67,1.4+rnd()*.7,.64+rnd()*(kind===4?3.7:1.1),id)
   }
  }
  if(Math.abs(x)+Math.abs(z)<49)for(let k=0;k<4;k++)tree(x-2.6,z-2+k*1.23)
 }
 const tex=new T.CanvasTexture(tile);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const ground=new T.Mesh(new T.PlaneGeometry(128,128),new T.MeshBasicMaterial({map:tex}))
 ground.rotation.x=-Math.PI/2;scene.add(ground)
 const changing=[]
 groups.map((items,k)=>{
  const shape=k===1?new T.IcosahedronGeometry(.5,0):k===0?new RoundedBoxGeometry(1,1,1,1,.025):new T.BoxGeometry()
  const batch=new T.InstancedMesh(shape,new T.MeshLambertMaterial(),items.length)
  items.forEach(({matrix,color,id},i)=>{
   batch.setMatrixAt(i,matrix);batch.setColorAt(i,color)
   if(id>=0)changing.push({batch,i,color,id})
  })
  scene.add(batch);return batch
 })
 const ring=new T.Mesh(new T.RingGeometry(.986,1,192),new T.MeshBasicMaterial({color:0xff681b}))
 const fill=new T.Mesh(new T.CircleGeometry(1,192),new T.MeshBasicMaterial({color:0xff681b,transparent:true,opacity:.14,depthWrite:false}))
 for(const m of [ring,fill]){m.rotation.x=-Math.PI/2;m.position.y=m===ring?.045:.025;scene.add(m)}
 const routes=targets.slice(4,10).map(([x,z])=>{
  const curve=new T.CatmullRomCurve3([new T.Vector3(0,.1,0),new T.Vector3(x*.46,1.9,z*.55),new T.Vector3(x,.2,z)])
  const path=new T.Mesh(new T.TubeGeometry(curve,48,.047,4,false),new T.MeshBasicMaterial({color:0xff681b}))
  scene.add(path);return path
 })
 const orange=new T.Color(0xff681b),tmp=new T.Color()
 const stop=targets.map(([x,z],id)=>id===0?2.15:id<4?[0,3.78,4.51,5.23][id]:6.05+(Math.hypot(x,z)-12)*.071)
 let aspect=1
 return {
 resize(w,h){renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(w,h,false);aspect=w/h},
 render(t,s){
  const dive=s(1.33,2.65),pull=s(3.24,4.58),wide=s(5.92,7.38),top=s(7.9,9.12)
  const span=49-34*dive+17*pull+42*wide+5*top
  camera.left=-span*Math.max(1,aspect)/2;camera.right=-camera.left
  camera.top=span*Math.max(1,1/aspect)/2;camera.bottom=-camera.top
  const elevation=.77+.56*(1-dive)+pull*.14+wide*.14+top*.46
  const azimuth=.61-.28*dive+.12*wide
  camera.position.set(92*Math.sin(azimuth)*Math.cos(elevation),92*Math.sin(elevation),92*Math.cos(azimuth)*Math.cos(elevation))
  camera.lookAt(0,0,0);camera.updateProjectionMatrix();camera.updateMatrixWorld()
  const radius=12*s(3.38,4.56)+18*s(6,7.5)
  for(const m of [ring,fill]){m.visible=radius>.01;m.scale.setScalar(radius)}
  routes.forEach((m,i)=>m.geometry.setDrawRange(0,24*Math.floor(48*s(6.18+i*.15,6.98+i*.15))))
  for(const {batch,i,color,id} of changing){
   const q=s(stop[id],stop[id]+.3)
   batch.setColorAt(i,tmp.copy(color).lerp(orange,q));batch.instanceColor.needsUpdate=true
  }
  renderer.render(scene,camera)
  return (id,y)=>{const [x,z]=targets[id],v=new T.Vector3(x,y,z).project(camera);return [(v.x+1)*50,(1-v.y)*50]}
 },
 dispose(){scene.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();if(m.isInstancedMesh)m.dispose()}});tex.dispose();renderer.dispose()}
 }
}
