import * as THREE from 'three'
import { plateStars } from './plateStars.js'
import { breakGlass } from './fracture.js'

const v=()=>new THREE.Vector3()
const point=(a,i,m)=>v().fromBufferAttribute(a,i).applyMatrix4(m)

// Read the finished geometry. Stage bulbs have a common centre and share
// their power with the halo in the same four vertices. This includes the
// rotated Starlight frontage as well as the flat faces of the cinema.
function sockets(mesh,out){
  const {position,normal,color}=mesh.geometry.attributes
  if(!position||!normal||!color)return
  const cells=new Map()
  for(let i=0;i<position.count;i+=4){
    const at=point(position,i,mesh.matrixWorld)
    const key=Math.floor(at.x/5)+','+Math.floor(at.y/5)+','+Math.floor(at.z/5)
    if(!cells.has(key)){
      const cell={bounds:new THREE.Box3(),row:[],mesh}
      cells.set(key,cell)
      out.push(cell)
    }
    const cell=cells.get(key)
    const n=v().fromBufferAttribute(normal,i).transformDirection(mesh.matrixWorld)
    cell.bounds.expandByPoint(at)
    cell.row.push({at,n,color,i,r:color.getX(i),warm:color.getZ(i),mesh,age:0,off:false})
  }
  for(const cell of cells.values())cell.bounds.expandByScalar(.18)
}

function glazing(mesh,panes){
  const p=mesh.geometry.attributes.position,index=mesh.geometry.index
  if(!index)return
  const at=i=>point(p,index.getX(i),mesh.matrixWorld)
  for(let i=0;i+5<index.count;i+=3){
    if(index.getX(i)!==index.getX(i+3)||index.getX(i+2)!==index.getX(i+4))continue
    const a=at(i),b=at(i+1),c=at(i+5)
    const h=c.y-a.y,w=a.distanceTo(b)
    if(w<.52||h<1.1||Math.abs(a.y-b.y)>.004||Math.hypot(a.x-c.x,a.z-c.z)>.01)continue
    const axis=b.clone().sub(a).normalize()
    const n=v().set(-axis.z,0,axis.x)
    const center=b.lerp(c,.5)
    // Two surfaces of the same laminated pane share one stress point.
    const other=panes.find(q=>q.center.distanceToSquared(center)<.046**2)
    if(other){other.center.lerp(center,.5);continue}
    panes.push({center,axis,n,hw:w*.5-.048,hh:h*.5-.041})
    i+=3
  }
}

// Identify pendant glass by the real light inside it. Pulling down its
// colour alone would leave a halo and a reflection on the wet pavement.
function softLight(mesh,source,shafts){
  if(!shafts)return
  const {start,beam}=shafts.attributes
  // On the café fixtures the underside is baked onto the enamel cone.
  // Match the cone and pool by the beam's actual axis and mouth radius.
  for(let i=0;i<shafts.instanceCount;i++){
    if(Math.abs(start.getX(i)-source.x)>.015||Math.abs(start.getY(i)-source.y)>.015||
       Math.abs(start.getZ(i)-source.z)>.015)continue
    const r=start.getW(i)/.84,parts=[]
    for(const m of mesh.parent.children){
      const pool=m.name.endsWith(' • bloom')
      if(!pool&&!m.name.endsWith(' • shade'))continue
      const {position:p,color}=m.geometry.attributes
      if(!color)continue
      m.updateWorldMatrix(true,false)
      const center=v().copy(source).applyMatrix4(m.matrixWorld.clone().invert())
      const indices=[],rgb=[]
      for(let j=0;j<p.count;j++){
        const x=Math.abs(p.getX(j)-center.x),z=Math.abs(p.getZ(j)-center.z),y=p.getY(j)-center.y
        if(pool){
          if(Math.abs(x-3.51*r)>.015||Math.abs(z-3.51*r)>.015||y>-1)continue
        }else if(y<0||y>1.18*r||x*x+z*z>r*r||color.getX(j)<.34)continue
        indices.push(j)
        rgb.push(color.getX(j),color.getY(j),color.getZ(j))
      }
      if(indices.length)parts.push({color,indices,rgb})
    }
    return {beam,i,power:beam.getW(i),parts}
  }
}

function pendants(mesh,lights,halos,out,shafts,canopy=false){
  const {position:p,color}=mesh.geometry.attributes
  if(!color)return
  const bounds=new THREE.Box3().setFromBufferAttribute(p).applyMatrix4(mesh.matrixWorld)
  const local=v(),box=new THREE.Box3(),inv=mesh.matrixWorld.clone().invert()
  for(const source of lights){
    if(!canopy&&!source.strength)continue
    if(source.y<1.54||source.y>5.22||bounds.distanceToPoint(source)>.3)continue
    if(out.some(q=>q.source===source))continue
    const glow=canopy?source:halos.find(h=>h.color===source.color&&Math.abs(h.x-source.x)<.07&&
      Math.abs(h.y-source.y)<.07&&Math.abs(h.z-source.z)<.07)
    if(!glow)continue
    const indices=[],rgb=[]
    const center=v().copy(source).applyMatrix4(inv)
    box.makeEmpty()
    for(let i=0;i<p.count;i++){
      local.fromBufferAttribute(p,i)
      if(center.distanceToSquared(local)>.289**2)continue
      box.expandByPoint(local)
      indices.push(i)
      rgb.push(color.getX(i),color.getY(i),color.getZ(i))
    }
    if(indices.length<26)continue
    const extent=box.getSize(v())
    if(Math.min(extent.x,extent.y,extent.z)<.065)continue
    const at=box.getCenter(v()).applyMatrix4(mesh.matrixWorld)
    out.push({at,source,glow,indices,color,rgb,r:Math.max(.092,extent.length()*.303),soft:softLight(mesh,source,shafts),canopy,
      power:source.strength,opacity:glow.opacity,off:false})
  }
}

function setColor({indices,color,rgb},f){
  for(let j=0;j<indices.length;j++){
    const n=j*3
    color.setXYZ(indices[j],rgb[n]*f,rgb[n+1]*f,rgb[n+2]*f)
  }
  color.needsUpdate=true
}

function setLamp(item,k){
  const {source,glow,power,opacity,soft}=item
  if(!item.canopy)source.strength=power*k
  glow.opacity=opacity*k
  setColor(item,.018+.982*k)
  if(soft){
    soft.beam.setW(soft.i,soft.power*k)
    soft.beam.needsUpdate=true
    for(const part of soft.parts)setColor(part,.049+.951*k)
  }
}

function setBulb(p,k){
  for(let i=p.i;i<p.i+4;i++)p.color.setZ(i,p.warm*k)
  p.color.needsUpdate=true
}

export function liveFittings(context,signal,burst,cue){
  const {scene,city,lights=[],lightPoints=[]}=context
  const bulbs=[],panes=[],lamps=[],shorting=new Set()
  const shafts=scene.getObjectByName('Limelight & pendant shafts')?.geometry
  // royaleCanopy's two amber shades emit through the halo pass only.
  const enamel=lightPoints.filter(h=>h.color===0xffb458&&h.size===1.79)
  scene.traverse(m=>{
    if(m.userData?.shopPlates)panes.push(...m.userData.shopPlates)
    if(!m.isMesh||m.isInstancedMesh)return
    const socket=m.name.endsWith(' • royaleLight')
    if(!socket&&(!m.name.startsWith('Street level • ')||!/(?: • glass| • lamp| • shade)$/.test(m.name)))return
    m.updateWorldMatrix(true,false)
    if(socket)sockets(m,bulbs)
    else if(m.name.endsWith(' • glass'))glazing(m,panes)
    else if(m.name.endsWith(' • lamp'))pendants(m,lights,lightPoints,lamps,shafts)
    else if(enamel.length)pendants(m,enamel,null,lamps,null,true)
  })
  const stars=plateStars(scene)
  const delta=v(),probe=v(),normal=v(),red=v()
  // Navigation uses a slightly inflated surround for the stone and
  // door frame. Never skip a distinct obstacle or the first actor.
  function lip(ray,t,limit,d,width){
    const gap=t-limit
    if(gap<=0)return true
    if(gap>1.26||Math.abs(d*gap)>width||limit<.006)return false
    for(let i=1,n=Math.ceil(gap/.084);i<=n;i++){
      ray.at(limit+i*gap/n,probe)
      if(city.cameraClear(probe.x,probe.y,probe.z,.047))return false
    }
    return true
  }
  function cast(ray,limit,hardStop){
    let record=null,near=hardStop+.00001
    const {origin,direction}=ray
    for(const p of panes){
      const d=direction.dot(p.n)
      if(Math.abs(d)<.072||(p.frontOnly&&d>0))continue
      const t=delta.subVectors(p.center,origin).dot(p.n)/d
      if(t<=.008||t>=near)continue
      const y=origin.y+t*direction.y-p.center.y
      if(Math.abs(y)>=p.hh)continue
      const x=ray.at(t,delta).sub(p.center).dot(p.axis)
      if(Math.abs(x)>=p.hw||!lip(ray,t,limit,d,p.lip??.389))continue
      const r=Math.min(.356,p.hw-Math.abs(x),p.hh-Math.abs(y))
      if(r<.032)continue
      record={kind:'plate',distance:t,item:p,n:p.n.clone().multiplyScalar(d>0?-1:1),size:r}
      near=t
    }
    for(const cell of bulbs){
      if(!cell.mesh.visible||!ray.intersectsBox(cell.bounds))continue
      for(const p of cell.row){
        if(p.off||p.warm<.081)continue
        const d=direction.dot(p.n)
        if(d>-.032)continue
        const t=delta.subVectors(p.at,origin).dot(p.n)/d
        if(t<=.01||t>=near)continue
        const radius=p.r+.014+Math.min(.047,t*.0023)
        if(ray.at(t,delta).distanceToSquared(p.at)>radius*radius||!lip(ray,t,limit,d,.274))continue
        record={kind:'chase',distance:t,item:p,n:p.n}
        near=t
      }
    }
    for(const p of lamps){
      if(p.off)continue
      const t=delta.subVectors(p.at,origin).dot(direction)
      if(t<=.01||t>near+p.r)continue
      const q=p.r*p.r-ray.at(t,delta).distanceToSquared(p.at)
      if(q<=0)continue
      const dist=t-Math.sqrt(q)
      // The theatre has one shallow navigational ceiling for the entire
      // row. Measure penetration normal to that underside, not along a
      // glancing ray from the far end of the marquee.
      const ceiling=p.canopy&&direction.y>.1
      if(dist<.008||dist>=near||!lip(ray,dist,limit,ceiling?direction.y:1,ceiling?.235:.319))continue
      record={kind:'pendant',distance:dist,item:p,n:ray.at(dist,delta).sub(p.at).normalize().clone()}
      near=dist
    }
    if(signal)for(let i=0;i<signal.frames.length;i++){
      if(signal.failed.has(i))continue
      const frame=signal.frames[i]
      normal.set(0,0,1).transformDirection(frame)
      const d=normal.dot(direction)
      if(d>-.1)continue
      red.set(0,2.699,.301).applyMatrix4(frame)
      const t=delta.subVectors(red,origin).dot(normal)/d
      if(t<=.01||t>=near||t>limit)continue
      if(ray.at(t,delta).distanceToSquared(red)>.094**2)continue
      record={kind:'signal',index:i,distance:t,n:normal.clone()}
      near=t
    }
    return record
  }
  function trip(b,delay){
    b.off=true
    if(delay<=0)setBulb(b,0)
    else{
      b.age=-delay
      shorting.add(b)
    }
  }
  function ring(at){
    // The two moulded lamps under the Royale share a feed with the
    // small circulating lights on their own gilt bezels.
    for(const cell of bulbs)for(const b of cell.row){
      if(b.off||b.n.y>-.97||Math.abs(b.at.y-at.y)>.214)continue
      const x=b.at.x-at.x,z=b.at.z-at.z
      if(Math.abs(Math.hypot(x,z)-.743)>.025)continue
      trip(b,.034+.076*Math.abs(Math.atan2(z,x)))
    }
  }
  function interrupt(p){
    // A struck socket disconnects a short run. The neighbouring filaments
    // stutter in sequence before they go out, leaving the next row alive.
    let nearest=1.176,vertical=false
    for(const cell of bulbs)if(cell.mesh===p.mesh)for(const b of cell.row){
      if(b===p||b.n.dot(p.n)<.971)continue
      const d=p.at.distanceTo(b.at)
      if(d<.01||d>=nearest)continue
      nearest=d
      vertical=Math.abs(p.at.y-b.at.y)>.7*d
    }
    for(const cell of bulbs)if(cell.mesh===p.mesh)for(const b of cell.row){
      if(b.off||b.n.dot(p.n)<.971)continue
      const d=p.at.distanceTo(b.at)
      if(d>1.176||(vertical?Math.hypot(b.at.x-p.at.x,b.at.z-p.at.z)>.063:Math.abs(b.at.y-p.at.y)>.082))continue
      trip(b,b===p?0:.142*d)
    }
  }
  function shot(result){
    const {fixture:f,point:p}=result
    const {kind,item,n}=f
    if(kind==='plate'){
      result.fractured=true
      if(!stars.hit(p,n,f.size))return
      // Suppress the moving street reflection only at the hole itself.
      // The aperture radius matches the dark stress ring in plateStars.
      if(item.frontOnly)breakGlass(p.x,p.y,p.z,.302*f.size)
      cue('cabinGlass',p.x,p.y,p.z,.92)
      burst(p.x,p.y,p.z,n.x,n.z,25,.082)
      return
    }
    if(kind==='signal')signal.breakAt(f.index)
    else if(kind==='pendant'){
      item.off=true
      setLamp(item,0)
      if(item.canopy)ring(item.at)
    }
    else if(kind==='chase')interrupt(item)
    else return
    result.electric=n
    const size=kind==='pendant'
    burst(p.x,p.y,p.z,n.x,n.z,size?44:19,size?.087:.047)
    cue(size?'lampHit':'tubeShort',p.x,p.y,p.z,size?.77:.62)
  }
  function update(dt){
    for(const b of shorting){
      const t=b.age+=dt
      if(t<0)continue
      if(t>.327){
        setBulb(b,0)
        shorting.delete(b)
      }else{
        const arc=(s,w)=>Math.exp(-((s-t)**2)/(w*w))
        setBulb(b,1.51*arc(.032,.034)+.72*arc(.142,.019)+.31*arc(.244,.024))
      }
    }
  }
  function reset(){
    for(const cell of bulbs)for(const b of cell.row)if(b.off){b.off=false;setBulb(b,1)}
    for(const p of lamps)if(p.off){p.off=false;setLamp(p,1)}
    stars.reset()
    shorting.clear()
  }
  return {cast,shot,update,reset,dispose:stars.dispose}
}
