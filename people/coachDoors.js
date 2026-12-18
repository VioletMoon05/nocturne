import * as THREE from 'three'
import { clamp, cos, sin } from './form.js'
import { doorCards, doorContour } from './coachCard.js'
import { models } from './coach.js'

const roof=c=>c.post?1.736:c.taxi?1.672:1.566
const division=(y,top)=>.474-.167*(y-1.054)/(top-1.071)
const outlines=models.map(doorContour)

// A shot may land while both doors are shut, even before a traffic car
// has separate moving parts. Store its hinge now in the same coordinates
// used by the split below. The forward vent and rear quarter stay fixed.
export function closedDoor(car,{x,y,z},variant=car.variant??0,glass=false) {
  if(car.bus||car.dir!==undefined)return 0
  const c=models[variant]
  if(!c||Math.abs(x)<.55||y<.475||z<-.9||z>.551)return 0
  const side=Math.sign(x)
  if(car.panels?.some(p=>p.side===side&&p.leaf.visible))return 0
  const top=roof(c)
  if(glass||y>1.058){
    if(c.open||y>top-.006)return 0
    const post=-.446-.03*(y-1.037)/(top-1.05)
    return z>=post&&z<=division(y,top)?side:0
  }
  const outline=outlines[variant]
  for(let i=1;i<outline.length;i++){
    const [a,b]=outline[i-1],[u,v]=outline[i]
    if((u-a)*(y-b)>(v-b)*(z-a))return 0
  }
  return side
}

// Trim the original pressed panels, handles, emblems and pinstripes
// together. Intersections use the same interpolated paint and normals on
// either side of the seam. The production traffic meshes skip this step.
const sides=[-1,1]
function split(source,c,parts,glass,interior) {
  if(glass&&c.open)return {view:()=>source,leaves:{},dispose(){}}
  const index=source.index.array
  const fields=Object.entries(source.attributes).map(([name,a])=>({name,a,n:a.itemSize,add:[]}))
  const count=source.attributes.position.count
  const pos=fields.find(k=>k.name==='position')
  let size=count
  const read=(f,i,j)=>i<count?f.a.array[i*f.n+j]:f.add[(i-count)*f.n+j]
  function cut(a,b,t) {
    if(t<1e-6)return a
    if(t>1-1e-6)return b
    for(const f of fields)for(let j=0;j<f.n;j++){
      const x=read(f,a,j)
      f.add.push(x+(read(f,b,j)-x)*t)
    }
    return size++
  }
  function fan(out,polygon) {
    for(let k=2;k<polygon.length;k++) {
      const a=polygon[0],b=polygon[k-1],d=polygon[k]
      if(a!==b&&a!==d&&b!==d)out.push(a,b,d)
    }
  }
  const fixed=[],loose={1:[],[-1]:[]}
  // Most faces are entirely on one side. Allocate split polygons only
  // for faces that actually straddle a seam, reusing signed distances.
  const signed=[]
  function trim(polygon,planes) {
    for(const distance of planes) {
      let n=0
      for(let k=0;k<polygon.length;k++) {
        signed[k]=distance(polygon[k])
        if(signed[k]<=0)n++
      }
      if(n===polygon.length)continue
      if(!n)return fan(fixed,polygon)
      const inside=[],outside=[]
      let a=polygon[polygon.length-1],u=signed[polygon.length-1]
      for(let k=0;k<polygon.length;k++) {
        const b=polygon[k],v=signed[k]
        if((u<=0)!==(v<=0)){
          const j=cut(a,b,u/(u-v))
          inside.push(j)
          outside.push(j)
        }
        if(v<=0)inside.push(b)
        else outside.push(b)
        u=v
        a=b
      }
      fan(fixed,outside)
      if(inside.length<3)return
      polygon=inside
    }
    return polygon
  }
  const contour=doorContour(c)
  const planes=contour.slice(1).map(([z,y],k)=>{
    const [a,b]=contour[k]
    return i=>(z-a)*(read(pos,i,1)-b)-(y-b)*(read(pos,i,2)-a)
  })
  const top=roof(c)
  // The small quarter light and the windscreen stay on the cowl.
  const vent=[i=>read(pos,i,2)-division(read(pos,i,1),top)]
  const ranges=[],mobile={1:[],[-1]:[]}
  for(const side of sides)for(const name of glass?['pane']:['skin','rail','edge','shut']){
    const span=parts[side][name]
    if(span)ranges.push({start:span[0],end:span[1],side,closed:name==='shut',planes:name==='skin'?planes:vent,back:parts[side].backing})
  }
  let n=0
  for(const r of ranges.sort((a,b)=>a.start-b.start)){
    for(;n<r.start;n++)fixed.push(index[n])
    // The far door is still visible through an open cabin. Keep its
    // lighter lining on the body, replacing it with the full card only
    // on the moving side or in the driver's seat.
    if(r.closed){
      for(;n<r.end;n++)loose[r.side].push(index[n])
      continue
    }
    for(;n<r.end;n+=3) {
      const triangle=[index[n],index[n+1],index[n+2]]
      const patch=trim(triangle,r.planes)
      if(!patch)continue
      fan(loose[r.side],patch)
      if(glass||!triangle.every(r.back))fan(mobile[r.side],patch)
    }
  }
  for(;n<index.length;n++)fixed.push(index[n])

  // The sill and striker remain in the body. The extra upholstered door
  // card is only submitted when the door is actually open.
  if(!glass) {
    const frame=interior.frame
    for(const f of fields) {
      const src=frame.attributes[f.name]
      if(src)for(const x of src.array)f.add.push(x)
      else for(let i=0;i<frame.attributes.position.count*f.n;i++)f.add.push(f.name==='nDry'?1:0)
    }
    for(const i of frame.index.array)fixed.push(size+i)
    size+=frame.attributes.position.count
    frame.dispose()
  }
  if(size>count)for(const f of fields) {
    const array=new f.a.array.constructor(size*f.n)
    array.set(f.a.array)
    array.set(f.add,f.a.array.length)
    source.setAttribute(f.name,new THREE.BufferAttribute(array,f.n))
  }
  const leaves={}
  for(const s of sides) {
    const card=glass?null:interior[s]
    if(!mobile[s].length)continue
    const ids=new Map(),list=mobile[s].map(i=>{
      if(!ids.has(i))ids.set(i,ids.size)
      return ids.get(i)
    })
    const leaf=new THREE.BufferGeometry()
    for(const [name,a] of Object.entries(source.attributes)) {
      const width=a.itemSize
      const array=new a.array.constructor((ids.size+(card?.attributes.position.count||0))*width)
      const attr=new THREE.BufferAttribute(array,width)
      for(const [i,j] of ids)attr.copyAt(j,a,i)
      if(card) {
        const attr=card.attributes[name]
        if(attr)array.set(attr.array,ids.size*width)
        else if(name==='nDry')array.fill(1,ids.size*width)
      }
      leaf.setAttribute(name,attr)
    }
    if(card) {
      leaf.userData.paintEnd=list.length
      for(const i of card.index.array)list.push(ids.size+i)
      card.dispose()
    }
    leaf.setIndex(list)
    leaf.computeBoundingSphere()
    leaves[s]=leaf
  }
  // Keep the original parked-car draw exactly as authored. The next
  // range contains the opened shell, with the two optional leaves at
  // opposite ends. Both share positions, colours and the damage stamp.
  const parked=index.length,passenger=loose[-1].length,driver=loose[1].length
  if(passenger||driver) {
    const Indices=size>65535?Uint32Array:Uint16Array
    const joined=new Indices(parked+passenger+fixed.length+driver)
    joined.set(index)
    joined.set(loose[-1],parked)
    joined.set(fixed,parked+passenger)
    joined.set(loose[1],parked+passenger+fixed.length)
    source.setIndex(new THREE.BufferAttribute(joined,1))
    source.setDrawRange(0,parked)
  }
  return slices(source,leaves,parked,passenger,driver)
}

// Give the shared geometry a small owner so temporary cutting lists can
// be released before the car reaches the scene.
function slices(source,leaves,parked,passenger,driver) {
  const views=[source]
  function view(mask) {
    if(views[mask])return views[mask]
    if(!leaves[1])return source
    const start=parked+(mask&1?passenger:0)
    const end=source.index.count-(mask&2?driver:0)
    const g=new THREE.BufferGeometry()
    for(const [name,a] of Object.entries(source.attributes))g.setAttribute(name,a)
    g.setIndex(source.index)
    g.userData=source.userData
    g.setDrawRange(start,end-start)
    g.boundingSphere=source.boundingSphere
    return views[mask]=g
  }
  function dispose(){
    for(const g of Object.values(leaves))g.dispose()
    for(let i=1;i<views.length;i++)views[i]?.dispose()
  }
  return {view,leaves,dispose}
}

export function openingKit(body,c,parts) {
  const interior=doorCards(c)
  const shell=split(body.shell,c,parts,false,interior)
  const glass=split(body.glass,c,parts,true)
  return {shell,glass,dispose(){shell.dispose();glass.dispose()}}
}

// The painted body owns a private range for its registration. The glass
// uses shared ranges until a collision makes a private, deformable copy.
function select(mesh,shape) {
  if(mesh.geometry.attributes.nMark) {
    // Keep the plate mask on this car even as both doors open or close.
    const {start,count}=shape.drawRange
    mesh.geometry.setDrawRange(start,count)
    mesh.userData.intact?.setDrawRange(start,count)
  } else if(mesh.userData.intact) {
    mesh.userData.intact=shape
    const {start,count}=shape.drawRange
    mesh.geometry.setDrawRange(start,count)
  } else mesh.geometry=shape
}

export function hangDoors(body,windows,kit) {
  const panels=sides.map(side=>{
    const leaf=new THREE.Group()
    leaf.name=side>0?'Driver’s door':'Passenger door'
    const shell=new THREE.Mesh(kit.shell.leaves[side],body.material)
    // Dry trim moves with the sheet metal even in a closed-side impact.
    shell.userData.door=true
    const g=kit.glass.leaves[side]
    const pane=g?new THREE.Mesh(g,windows.material):null
    leaf.add(shell)
    if(pane)leaf.add(pane)
    leaf.visible=false
    body.add(leaf)
    return {side,leaf,shell,pane,fraction:0}
  })
  let mask=0,inside=false
  // The driver sees the walnut rails, door pulls and pleats even with
  // the doors shut. Parked cars keep their single combined skin.
  function expose() {
    let next=0
    for(let i=0;i<2;i++){
      const p=panels[i]
      p.leaf.visible=inside||p.fraction>0
      if(p.leaf.visible)next|=1<<i
    }
    if(mask===next)return
    mask=next
    select(body,kit.shell.view(mask))
    select(windows,kit.glass.view(mask))
  }
  function cabin(show) {
    if(inside===show)return
    inside=show
    expose()
  }
  function setDoor(side,fraction) {
    const i=side>0?1:0
    const p=panels[i],u=Number.isFinite(fraction)?clamp(fraction):0
    if(p.fraction===u)return
    p.fraction=u
    const angle=-p.side*1.31*u
    const x=p.side*.79,z=.55,a=cos(angle),b=sin(angle)
    // Leave the vertices in coach coordinates so a dent also carries
    // across the moving panel when it swings on its two front hinges.
    p.leaf.position.set(x-x*a-z*b,0,z+x*b-z*a)
    p.leaf.rotation.y=angle
    if(p.scars) {
      p.scars.position.copy(p.leaf.position)
      p.scars.quaternion.copy(p.leaf.quaternion)
    }
    expose()
  }
  return {panels,setDoor,cabin}
}
