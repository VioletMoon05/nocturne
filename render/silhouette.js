import * as THREE from 'three'

// The floor stamp sees 25 pixels per metre. Sub-millimetre seams on the
// original jacket do not move its silhouette, but they still need to be
// skinned for every shadow pass. Collapse only the *index* in bind space.
// Both passes use exactly the same position and joint buffers as the actor.
const shadows=new WeakMap()
function simplify(geometry,table) {
  const {position,skinIndex,skinWeight}=geometry.attributes
  const indices=geometry.index?.array
  if(!indices||indices.length<51000||!skinIndex||!skinWeight||
     position.usage===THREE.DynamicDrawUsage||isFinite(geometry.drawRange.count))return geometry
  const count=position.count
  const cells=new Map()
  const remap=new Uint32Array(count)
  for(let i=0;i<count;i++) {
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i)
    // The much larger print on the counter resolves the hands, so retain
    // the actual outer arms and fingers even where they meet a cuff.
    if(table&&(Math.abs(x)>.292||y>1.442)) {
      remap[i]=i
      continue
    }
    const rate=table?71:34
    const key=(Math.floor((x+2)*rate)<<18)|(Math.floor((y+1)*rate)<<9)|Math.floor((z+2)*rate)
    let v=cells.get(key)
    if(v===undefined)cells.set(key,v=i)
    remap[i]=v
  }
  const buf=new indices.constructor(indices.length)
  let n=0
  for(let i=0;i<indices.length;i+=3){
    const a=remap[indices[i]],b=remap[indices[i+1]],c=remap[indices[i+2]]
    if(a===b||b===c||a===c)continue
    if(table&&Math.max(position.getY(a),position.getY(b),position.getY(c))<.532)continue
    buf[n++]=a;buf[n++]=b;buf[n++]=c
  }
  if(n<12||n>indices.length*.947)return geometry
  const mask=new THREE.BufferGeometry()
  mask.setAttribute('position',position)
  mask.setAttribute('skinIndex',skinIndex)
  mask.setAttribute('skinWeight',skinWeight)
  mask.setIndex(new THREE.BufferAttribute(buf.slice(0,n),1))
  mask.name=table?'Bar • silhouettes':'Ground • silhouettes'
  geometry.addEventListener('dispose',()=>{
    shadows.delete(geometry)
    mask.dispose()
  })
  return mask
}

export function silhouetteOf(geometry,table=false){
  let pair=shadows.get(geometry)
  if(!pair)shadows.set(geometry,pair=[])
  const index=table?1:0
  return pair[index]??(pair[index]=simplify(geometry,table))
}
