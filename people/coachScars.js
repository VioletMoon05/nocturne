import * as THREE from 'three'
import { sheet } from './coachParts.js'
import { Form, TAU, abs, clamp, cos, max, min, mix, sin } from './form.js'

// Fresh fracture edges stay on their actual pane, including the door
// glass. Rebuild only at impact, never during a swing or during a drive.
function random(seed) {
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function point(g,i) {
  const a=g.attributes.position
  return [a.getX(i),a.getY(i),a.getZ(i)]
}
function frame(g,pane) {
  const read=k=>point(g,pane.first+k)
  if(pane.name==='backlight') {
    const t=read(0),r=read(6),b=read(12),l=read(18)
    return (u,v)=>l.map((x,k)=>mix(x,r[k],u)+(v-.5)*(t[k]-b[k]))
  }
  const a=read(0),b=read(1),c=read(2),d=read(3)
  // Match the glazing's triangle diagonal, including a displaced pillar.
  return (u,v)=>a.map((x,k)=>u>v?(1-u)*x+(u-v)*b[k]+v*c[k]:(1-v)*x+u*c[k]+(v-u)*d[k])
}

function broken(f,at,crack) {
  const {pane,seed}=crack,dice=random(seed)
  const left=pane.name==='sash'?.223:.04
  // The main opening is empty. Short irregular teeth of blue glass
  // remain in the bottom rubber channel and at the rear post.
  for(const n of [0,1,2]) {
    const count=n===0?22:9
    const edge=(u,h)=>n===0?at(mix(left,.973,u),.012+h):
      n===1?at(.975-h,.026+.948*u):at(mix(left,.967,u),.978-h)
    for(let i=0;i<count;i++){
      if(dice()>.77)continue
      const k=(i+.93)/count,j=i/count
      const tall=.021+.148*dice()**3
      const base=edge(j,0),tip=edge(mix(j,k,dice()),tall)
      f.patch([base,edge(k,0),tip],dice()>.47?0x293a50:0x475b6a)
      f.patch([base,edge(j+.006,0),tip],0xabbccc)
    }
  }
}

function web(f,at,crack) {
  const {pane,load,seed}=crack,dice=random(seed)
  const front=pane.name==='screen',side=pane.name==='sash',oval=pane.name==='backlight'
  const center=front?[.583+dice()*.228,.224+dice()*.167]:[.451+dice()*.218,.233+dice()*.26]
  const lo=side?.237:oval?.146:.024,hi=oval?.854:.974
  const sx=side?.55:oval?.84:1,sy=oval?1:1.175
  const tints=[0xc7d5e1,0x8f9eac,0x616e83,0x39495e,0xadc1d2]
  const bound=([x,y])=>[clamp(x,lo,hi),clamp(y,oval?.14:.027,hi)]
  const radial=(a,r)=>bound([center[0]+r*cos(a)*sx,center[1]+r*sin(a)*sy])
  const edge=(a,b,w,col)=>{
    const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)
    if(d<.001)return
    const x=w*dy/d,y=-w*dx/d
    f.patch([at(a[0],a[1]),at(b[0],b[1]),at(b[0]+x*.61,b[1]+y*.61),at(a[0]+x,a[1]+y)],col)
  }
  const rays=8+Math.round(load*10)
  const inner=[]
  for(let i=0;i<rays;i++) {
    const angle=TAU*(i+.37*dice())/rays
    const r0=.012+dice()*.037
    let last=radial(angle,r0)
    inner.push(last)
    const extent=(.221+.599*dice())*(.34+.64*load)
    let a=angle
    for(let j=0;j<8;j++){
      const r=r0+extent*((j+1)/8)**1.37
      a+=.254*(dice()-.53)
      const next=radial(a,r)
      if((next[0]===last[0]||next[1]===last[1])&&j>0)break
      const w=(.00257+.00449*dice())*(1-.086*j)
      edge(last,next,w,tints[Math.floor(5*dice())])
      if(j<4&&dice()<.65) {
        const fork=radial(a+(dice()<.5?-.29:.231),r+.024+.084*dice())
        edge(next,fork,w*.64,tints[1+Math.floor(3*dice())])
      }
      if((j===1||j===3)&&dice()<.65){
        const angle=a+TAU/rays*.926
        edge(next,radial(angle,r*(.861+dice()*.246)),w*.65,tints[2])
      }
      last=next
    }
  }
  for(let i=0;i<inner.length;i++){
    const a=inner[i],b=inner[(i+1)%inner.length]
    edge(a,b,.005,tints[i%5])
    if(dice()<.635)f.patch([at(...a),at(...b),at(...center)],tints[1+i%4])
  }
}

function fracture(car,q) {
  const g=car.windowGlass.geometry
  for(const pane of g.userData.panes) {
    const {name,side}=pane
    const key=name+side
    const same=side===q.s
    let force=0
    if(name==='screen'&&q.end&&q.h>0)force=q.power*(same?1:abs(q.x)<.309?.792:.475)-8.24
    if(name==='backlight'&&q.end&&q.h<0)force=q.power*(same?1:.72)-8
    if(same&&!q.end) {
      if(name==='sash')force=q.power*(1-.7*abs(q.z-.016))-6.18
      if(name==='quarter')force=q.power*(1-.81*abs(q.z+.794))-6.32
      if(name==='screen'&&q.z>.22)force=q.power*(1-.73*abs(q.z-.714))-9.49
    }
    if(force<=0)continue
    const load=clamp(force/9)
    const prior=car.fractures.get(key)
    if(prior&&prior.load>=load)continue
    const out=(name==='sash'||name==='quarter')&&load>.736
    const seed=prior?.seed??Math.floor(174*side+6877*q.x-1609*q.z+452*pane.first)
    car.fractures.set(key,{pane,load,seed,out})
    // Throw chips from the actual glazing, once on cracking and
    // again if the pane blows out of its channel on a later hit.
    if(!prior||out&&!prior.out){
      car.glassSpray??=[]
      car.glassSpray.push({pane,load,out})
    }
    if(!out)continue
    // Every clipped triangle in this pane retains at least one original
    // corner. Remove it from both closed and opened ranges in the copy.
    const ids=g.index.array
    for(let i=0;i<ids.length;i+=3)for(let j=0;j<3;j++) {
      const v=ids[i+j]
      if(v>=pane.first&&v<pane.end){ids[i]=ids[i+1]=ids[i+2]=0;break}
    }
    g.index.needsUpdate=true
    if(name==='sash')car.panels.find(p=>p.side===side).pane?.geometry.setDrawRange(0,0)
  }
}

// Project torn paint onto a small set of triangles in the original
// mesh. Barycentric coordinates keep it on each fold after later hits.
function surface(mesh,axis,along,vertical,sign,center,height,depth) {
  const g=mesh.geometry
  const original=mesh.userData.intact.attributes.position.array
  const moved=g.attributes.position.array
  // Select the painted sheet, never the wheel, ornament or upholstery
  // underneath it. Short spans also bound the CPU cost of a first dent.
  const parts=g.userData.parts
  const sheet=axis===0?null:depth<.6?parts.find(r=>r.name==='wing'&&r.side===Math.sign(height)):
    (center<0&&parts.find(r=>r.name==='lid'))||parts.find(r=>r.name==='hull')
  const faces=g.index.array,limit=sheet?.stop??g.userData.paintEnd
  const bucket=x=>clamp(Math.floor((x-center)*10)+7,0,14)
  // A door has fine upholstery close to the outer layer. Keep a sparse
  // two-dimensional index so samples only visit the nearby triangles.
  const row=y=>clamp(Math.floor((y-height)*19)+4,0,8)
  const strips=new Array(9*15)
  for(let i=sheet?.start??0;i<limit;i+=3){
    const a=faces[i]*3,b=faces[i+1]*3,c=faces[i+2]*3
    const x=original[a+along],y=original[a+vertical]
    if(abs(x-center)>.996||abs(y-height)>.514||sign*original[a+axis]<depth)continue
    const u=original[b+along]-x,v=original[b+vertical]-y
    const l=original[c+along]-x,m=original[c+vertical]-y
    const det=u*m-v*l
    if(abs(det)<1e-7)continue
    const t={a,b,c,x,y,u,v,l,m,d:1/det}
    const first=bucket(x+min(0,u,l)),last=bucket(x+max(0,u,l))
    const tail=row(y+max(0,v,m))*15
    for(let start=row(y+min(0,v,m))*15;start<=tail;start+=15){
      for(let j=start+first;j<=start+last;j++)(strips[j]??=[]).push(t)
    }
  }
  return (x,y,relief)=>{
    let high=-100,choice=null,bu=0,bv=0
    const column=strips[row(y)*15+bucket(x)]
    if(!column)return null
    for(const t of column) {
      const dx=x-t.x,dy=y-t.y
      const u=(dx*t.m-dy*t.l)*t.d,v=(dy*t.u-dx*t.v)*t.d
      if(u<0||v<0||u+v>1)continue
      const w=sign*(original[t.a+axis]*(1-u-v)+original[t.b+axis]*u+original[t.c+axis]*v)
      if(w>high){high=w;choice=t;bu=u;bv=v}
    }
    if(!choice)return null
    const {a,b,c}=choice
    const p=[]
    for(let i=0;i<3;i++)p.push(moved[a+i]*(1-bu-bv)+moved[b+i]*bu+moved[c+i]*bv)
    p[axis]+=sign*relief
    return p
  }
}
function scuff(f,mesh,axis,along,vertical,sign,x,y,depth,wide,tall,q) {
  const at=surface(mesh,axis,along,vertical,sign,x,y,depth)
  const dice=random(q.seed)
  const force=.26+.74*q.load
  for(let i=0;i<9+force*14;i++){
    const h=(dice()-.5)*tall
    const left=(dice()-.53)*wide*.87
    const length=(.081+.719*dice()**2)*wide*(.522+force*.529)
    const angle=.143*q.rake+(dice()-.5)*.091
    const width=(.0031+.0123*dice()**3)*force
    const n=2+Math.ceil(length*28)
    let a,b
    const col=i%6===0?0xc5bea8:i%5===0?0x814635:i%3===0?0x9197a0:0x151621
    for(let j=0;j<=n;j++) {
      const t=j/n,u=x+left+length*(t-.5)
      const v=y+h+angle*length*t+.002*dice()
      const w=width*sin(Math.PI*t)*(.56+dice())
      const p=at(u,v-w,.0043),r=at(u,v+w,.0047)
      if(a&&b&&p&&r&&abs(p[axis]-a[axis])<.051&&abs(r[axis]-b[axis])<.051)
        f.patch([a,b,r,p],col)
      a=p;b=r
    }
  }
}

export function glassBursts(car,emit) {
  if(!car?.glassSpray?.length)return
  for(const {pane,load,out} of car.glassSpray){
    const at=frame(car.windowGlass.geometry,pane)
    const side=pane.name==='sash'||pane.name==='quarter'
    emit(at,side?pane.side:0,side?0:pane.name==='screen'?1:-1,load,out)
  }
  car.glassSpray.length=0
}

function drop(owner) {
  const mesh=owner.scars
  if(!mesh)return
  mesh.removeFromParent()
  mesh.geometry.dispose()
  owner.scars=null
}
export function clearScars(car) {
  drop(car)
  for(const p of car.panels)drop(p)
  car.fractures=null
  car.glassSpray=null
  car.scrapes=null
}

export function scars(car,q) {
  car.fractures??=new Map()
  car.scrapes??=[]
  fracture(car,q)
  q.seed=Math.floor(18031*q.x+8971*q.z+317*car.dents)
  if(q.power>3.3||q.skid>.18)car.scrapes.push(q)
  if(car.scrapes.length>4)car.scrapes.shift()
  const short=car.variant%2
  const main=new Form(),door={1:new Form(),[-1]:new Form()}
  for(const r of car.scrapes){
    if(!r.end&&r.z>(short?-.483:-.811)&&r.z<.653){
      const p=car.panels.find(p=>p.side===r.s)
      const z=clamp(r.z,short?-.183:-.519,.286)
      scuff(door[r.s],p.shell,0,2,1,r.s,z,.683,.722,.556+.383*r.skid,.23,r)
    } else {
      const h=r.z>0?1:-1
      if(abs(r.x)>.309||!r.end)
        scuff(main,car.body,1,2,0,1,h*clamp(abs(r.z),1.286,2.006),.834*r.s,.54,.552,.237,r)
      if(r.end&&abs(r.x)<.689)
        scuff(main,car.body,1,2,0,1,h*(h>0?1.83:2.118),.203*r.s,.746,.529,.224,r)
    }
  }
  for(const r of car.fractures.values()) {
    const f=r.pane.name==='sash'?door[r.pane.side]:main
    const at=frame(car.windowGlass.geometry,r.pane)
    if(r.out)broken(f,at,r)
    else web(f,at,r)
  }
  function update(owner,f) {
    drop(owner)
    if(!f.points.length)return
    const g=sheet(f)
    const m=new THREE.Mesh(g,car.body.material)
    m.name='Splintered glazing and bare metal'
    if(owner.leaf){
      m.position.copy(owner.leaf.position)
      m.quaternion.copy(owner.leaf.quaternion)
    }
    car.body.add(m)
    owner.scars=m
  }
  update(car,main)
  for(const p of car.panels)update(p,door[p.side])
}
