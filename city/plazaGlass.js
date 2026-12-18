import * as THREE from 'three'

// The theatre cameras need a generous clearance around projecting signs.
// A round must instead meet the individual glass pieces and the metalwork
// between them. Keep the narrow phase local to this one installation.
export const floralGlass=new WeakMap()
const point=()=>new THREE.Vector3()

function bookmark(d,kind){
  const b=d.data.get(kind)
  return b?{vertex:b.p.length/3,index:b.i.length}:{vertex:0,index:0}
}
export function flowerWiring(ctx,d){
  const types=['metal','lamp','shade','brocade','marble','plaza','gleam']
  const parts=[]
  const knots=()=>types.map(kind=>bookmark(d,kind))
  let begin=knots()
  let radiance=ctx.lights.length,halo=ctx.lightPoints?.length||0
  function cut(bank){
    const end=knots()
    const pieces=[]
    for(let i=0;i<types.length;i++){
      if(types[i]==='gleam'&&!bank)continue
      if(end[i].index>begin[i].index)pieces.push({kind:types[i],lo:begin[i],hi:end[i]})
    }
    const feeds=[]
    while(radiance<ctx.lights.length){
      const p=ctx.lights[radiance++]
      feeds.push({p,key:'strength',rest:p.strength})
    }
    while(halo<ctx.lightPoints?.length){
      const p=ctx.lightPoints[halo++]
      feeds.push({p,key:'opacity',rest:p.opacity})
    }
    if(pieces.length)parts.push({pieces,bank,power:1,age:-1,feeds})
    begin=end
  }
  function mount(group,address){
    cut(null)
    const circuits=new Map(),all=new THREE.Box3()
    const a=point(),b=point(),c=point(),contact=point()
    function bind(root,part){
      const box=part.box=new THREE.Box3()
      for(const piece of part.pieces){
        const {kind,lo,hi}=piece
        const m=root.getObjectByName(root.name+' • '+kind)
        const {index,attributes:{position,color}}=m.geometry
        piece.position=position.array
        piece.faces=index.array
        if(kind!=='metal'&&part.bank){
          piece.color=color
          piece.rest=color.array.slice(lo.vertex*3,hi.vertex*3)
        }
        // Projected haloes and pools can dim with a broken tube, but
        // they have no physical face of their own.
        if(kind!=='gleam'){
          for(let i=lo.vertex;i<hi.vertex;i++)box.expandByPoint(a.fromBufferAttribute(position,i))
        }
      }
      all.union(box)
      if(!part.bank)return
      if(!circuits.has(part.bank))circuits.set(part.bank,[])
      circuits.get(part.bank).push(part)
    }
    for(const part of parts)bind(group,part)
    // The raised blade is fitted later with all the other street signs.
    // Keep its real solid case and iron stays, leaving the spaces between
    // them clear without copying any triangles or splitting draw calls.
    const blades=ctx.bladeTraces??=new Map()
    const skin=['metal','letters']
    blades.set(address,{
      mark:draft=>skin.map(kind=>bookmark(draft,kind)),
      link(root,before,after){
        const pieces=skin.map((kind,i)=>({kind,lo:before[i],hi:after[i]}))
        const part={pieces,bank:null}
        bind(root,part)
        parts.push(part)
      }
    })
    // Rays, drafted points and bounds are all in world metres. Boxes are
    // tight per petal, so the extra work for an unrelated shot is one AABB.
    function cast(ray,range){
      if(!ray.intersectBox(all,contact))return null
      if(contact.distanceToSquared(ray.origin)>range*range&&!all.containsPoint(ray.origin))return null
      let found=null
      // The stamen and tight inner cups project furthest. Testing them
      // first culls the solder work and the supporting ribs behind them.
      for(let j=parts.length-1;j>=0;j--){
        const part=parts[j]
        if(!ray.intersectBox(part.box,contact))continue
        if(contact.distanceToSquared(ray.origin)>range*range&&!part.box.containsPoint(ray.origin))continue
        for(const {kind,faces,position,lo,hi} of part.pieces){
          if(kind==='gleam')continue
          for(let i=lo.index;i<hi.index;i+=3){
            a.fromArray(position,3*faces[i])
            b.fromArray(position,3*faces[i+1])
            c.fromArray(position,3*faces[i+2])
            if(!ray.intersectTriangle(a,b,c,false,contact))continue
            const t=contact.distanceTo(ray.origin)
            if(t<.007||t>range+.000005)continue
            const normal=THREE.Triangle.getNormal(a,b,c,point())
            if(normal.dot(ray.direction)>0)normal.negate()
            found={kind:'flower',normal,part,distance:t}
            range=t
          }
        }
      }
      return found
    }
    const active=new Set()
    const lamps=parts.filter(p=>p.bank&&p.feeds.length)
    const bloom=parts.filter(p=>p.bank==='heart'||p.bank?.startsWith('row'))
    function output(bank){
      let value=0
      for(const p of bank)value+=p.power
      return value/bank.length
    }
    function spill(){
      let n=0,value=0
      for(const p of bloom){
        const share=p.bank==='heart'?20:1
        n+=share
        value+=share*p.power
      }
      for(const part of lamps){
        const power=part.bank==='heart'?value/n:
          part.bank==='leaf'?part.power:output(circuits.get(part.bank))
        for(const {p,key,rest} of part.feeds)p[key]=power*rest
      }
    }
    function set(part,power){
      part.power=power
      const gain=.053+.947*power
      for(const {color,rest,lo} of part.pieces){
        if(!color)continue
        const offset=lo.vertex*3
        for(let i=0;i<rest.length;i++)color.array[offset+i]=rest[i]*gain
        color.addUpdateRange(offset,rest.length)
        color.needsUpdate=true
      }
    }
    function hit(part){
      if(!part?.bank||part.age>=0)return false
      const bank=circuits.get(part.bank)
      // Independent sockets for the leaves. Three failed bulbs on a
      // concentric string trip just that row of petals.
      let faults=0
      for(const p of bank)if(p.age>=0)faults++
      const out=part.bank!=='leaf'&&faults>=2?bank:[part]
      for(const p of out)if(p.age<0){
        p.age=0
        set(p,.021)
        active.add(p)
      }
      spill()
      return true
    }
    function update(dt){
      if(!active.size)return
      for(const p of active){
        const t=p.age+=dt
        if(t>.369){active.delete(p);set(p,0);continue}
        const pulse=(v,r)=>Math.exp(-((t-v)*(t-v))/(r*r))
        set(p,.83*pulse(.073,.031)+.39*pulse(.226,.039))
      }
      spill()
    }
    function reset(){
      active.clear()
      for(const p of parts)if(p.age>=0){
        p.age=-1
        set(p,1)
      }
      for(const part of lamps)for(const {p,key,rest} of part.feeds)p[key]=rest
    }
    floralGlass.set(ctx.scene,{cast,hit,update,reset})
  }
  return {cut,mount}
}
