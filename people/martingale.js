import * as THREE from 'three'

// The overcoat has a half-belt across the back, buttoned to a short
// folded tab at each side. Cut in the same bind space as the coat, in mm.
// Width from the centre seam, depth, and slope up the back at that width.
const panel=[
  [0,115,.18],[42,114,.19],[71,110,.19],[90,105,.19],[104,100,.2],
  [120,90,.22],[130,82,.24],[140,71,.26],[150,58,.3],[154,51,.34]
]
function depth(x,y) {
  const a=Math.abs(x)
  let i=1
  while(i<panel.length-1&&panel[i][0]<a)i++
  const [u,d,r]=panel[i-1],[v,e,s]=panel[i],t=(a-u)/(v-u)
  return d+(e-d)*t-y*(r+(s-r)*t)
}

export function martingale(source) {
  const {geometry:g,skeleton}=source
  const waist=skeleton.bones.findIndex(b=>b.name==='Waist')
  const hips=skeleton.bones.findIndex(b=>b.name==='Hips')
  const position=[],skinIndex=[],skinWeight=[],uv=[],faces=[]
  const count=()=>position.length/3
  // The two main influences already meet along this waist seam. Use the
  // measured blend, including the slight rise towards each side vent.
  function point(x,dy,h) {
    const y=1087+.00047*x*x+dy
    const f=Math.round(152+1.72*(y-1087))
    position.push(.001*x,.001*y,-.001*(depth(x,dy)+h))
    skinIndex.push(hips,waist,0,0)
    skinWeight.push(255-f,f,0,0)
    // Take the same dark navy wool from a plain area of the jacket.
    uv.push(Math.round((138+.31*x)*32),Math.round((1643-dy)*32))
  }
  const hem=[[-27,-3],[-26,3],[-23,5.5],[0,6],[23,5.5],[26,3],[27,-3]]
  const cut=[-151,-140,-125,-103,-81,-54,-25,0,25,54,81,103,125,140,151]
  function strip(xs,tab) {
    const first=count(),width=xs.length
    for(const [dy,h] of hem)for(const u of xs) {
      const a=Math.abs(u)
      const tip=tab?Math.max(0,(102-a)/36):0
      const x=u+Math.sign(u)*tip*.59*Math.abs(dy)
      const fold=Math.max(0,(Math.abs(x)-140)/11)
      const tuck=tab?Math.max(0,(77-a)/11):0
      point(x,dy,h+(tab?4.2:0)-13*fold-6*tuck)
    }
    for(let row=0;row<hem.length-1;row++)for(let i=0;i<width-1;i++) {
      const a=first+row*width+i,b=a+width
      faces.push(a,b,a+1,a+1,b,b+1)
    }
  }
  strip(cut,false)
  for(const side of [-1,1]) {
    const xs=[66,72,77,98,123,140,151]
    strip(side<0?xs.reverse().map(x=>-x):xs,true)
    // A concave centre and a rolled brass rim. Recess the shank into the
    // wool so that the edge stays closed even on an oblique view.
    const hub=count(),n=14
    point(side*97,0,14.3)
    for(const [r,h] of [[7.3,14.7],[9.1,13.9],[10.4,16.4],[12,15],[11.7,7]]) {
      const start=count()
      for(let i=0;i<n;i++) {
        const t=i*2*Math.PI/n
        point(side*97+.932*r*Math.sin(t),r*Math.cos(t),h)
        const a=start+i,b=start+(i+1)%n
        if(start===hub+1)faces.push(hub,a,b)
        else faces.push(a-n,a,b,b,b-n,a-n)
      }
    }
  }
  // Three pleats emerge from the breast welt. Match the shoulder
  // weighting at its outer end and borrow the shirt's ivory silk.
  const back=skeleton.bones.findIndex(b=>b.name==='Back')
  const arm=skeleton.bones.findIndex(b=>b.name==='UpperL')
  function pleat(left,peak,right,height,overlap){
    const start=count()
    for(let j=0;j<=6;j++)for(let i=0;i<=8;i++){
      const u=i/8,v=j/6
      const x=(left+(right-left)*u)*(1-v*.93)+peak*v*.93
      const y=1368+(x-105)*.12+v*height-5*(1-v)
      const h=Math.max(0,Math.min(1,(y-1368)/6))
      const z=119-.472*(x-105)-.215*(y-1368)+
        h*(5+overlap+2.3*Math.sin(u*Math.PI*2.5)*(1-v))-6*(1-h)
      const cuff=Math.round(Math.max(0,x-133)*3.5)
      position.push(.001*x,.001*y,.001*z)
      skinIndex.push(back,arm,0,0)
      skinWeight.push(255-cuff,cuff,0,0)
      uv.push(Math.round((1619+3*u)*32),Math.round((1230+3*v)*32))
      if(i&&j){
        const a=start+j*9+i
        faces.push(a-10,a-9,a,a-10,a,a-1)
      }
    }
  }
  pleat(122,149,154,19,0)
  pleat(111,133,146,24,2)
  pleat(104,116,136,16,4)
  // Append before first upload. Leave the body normals and every old
  // vertex number intact, including those used to measure the shoe soles.
  const patch=new THREE.BufferGeometry()
  patch.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
  patch.setIndex(faces)
  patch.computeVertexNormals()
  const first=g.attributes.position.count
  // The driving gloves refer to panels on the original suit by number.
  g.userData.bodyRange={vertices:first,indices:g.index.count}
  function extend(a,extra) {
    const array=new a.array.constructor(a.array.length+extra.length)
    array.set(a.array)
    array.set(extra,a.array.length)
    return new THREE.BufferAttribute(array,a.itemSize,a.normalized)
  }
  const values={position,normal:patch.attributes.normal.array,uv,skinIndex,skinWeight}
  for(const [key,extra] of Object.entries(values))g.setAttribute(key,extend(g.attributes[key],extra))
  g.setIndex(extend(g.index,faces.map(i=>i+first)))
  patch.dispose()
}
