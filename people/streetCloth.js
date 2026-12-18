import * as THREE from 'three'

// Each walker keeps a colour for the whole route. Only full outfits
// share these shells and their source buffers. The two untinted entries
// preserve the original wardrobe, as do outfits stitched to a briefcase.
const silk=[null,[.66,.94,.92],null,[.12,.54,1],[.74,.23,.36],[.32,.29,.85]]
const wool=[null,[.84,.44,.37],null,[.49,.87,.83],[.41,.43,.87],[.73,.48,.61]]
// Hat, silk facing and the tint of the face and hands stay together in
// both levels of detail. Keep white linen and the natural skin texture.
const felt=[null,[.37,.46,.72],null,[.82,.53,.39],[.51,.72,.64],[.66,.46,.53]]
const lining=[null,[.78,.62,.42],null,[.48,.26,.37],[.39,.59,.71],[.85,.71,.53]]
const tone=[null,[1,.91,.84],null,[.73,.57,.52],[.96,.96,1],[.84,.76,.81]]
export function streetCloth(company){
  const bank=new Map()
  let closed=false
  company?.release.push(()=>{
    closed=true
    for(const tones of bank.values())for(const g of tones)g?.dispose()
    bank.clear()
  })
  function patch(source,a,index,dye){
    if(!source||!dye)return source
    const {position,skinIndex}=source.attributes
    let tones=bank.get(skinIndex)
    if(!tones)bank.set(skinIndex,tones=[])
    if(tones[index])return tones[index]
    const sheet=new THREE.BufferGeometry()
    sheet.name=source.name
    sheet.index=source.index
    sheet.attributes={...source.attributes}
    sheet.boundingBox=source.boundingBox
    sheet.boundingSphere=source.boundingSphere
    const {arms,legs,hip,chest,skirt,head,bones}=a.rig
    const fabric=new Uint8Array(bones.length)
    fabric[hip]=fabric[chest]=fabric[skirt]=1
    fabric[head]=2
    for(const j of [-1,1]){
      const u=arms[j],l=legs[j]
      for(const bone of [u.upper,u.lower,u.hinge,l.hip,l.knee])fabric[bone]=1
      for(const bone of [u.hand,u.fingers,u.curl,u.thumb])if(bone!=null)fabric[bone]=2
    }
    const pigment=new Uint8Array(position.count*3).fill(255)
    for(let i=0;i<position.count;i++){
      const y=position.getY(i),part=fabric[skinIndex.getX(i)]
      if(y<.201||!part)continue
      let start=dye,end=lining[index],f=1,trim=0
      if(part===2) {
        start=tone[index]
        end=felt[index]
        if(y>1.656&&(a.style.woman||a.style.hat)) {
          const wide=Math.max(0,Math.abs(position.getX(i))-.083,Math.abs(position.getZ(i))-.12)
          trim=Math.max(0,Math.min(1,(y-1.686+.931*wide)/.039))
        }
      }else{
        if(y>1.538)continue
        f=Math.min(1,(1.538-y)/.062,(y-.201)/.093)
        if(y>1.207&&position.getZ(i)>.064) {
          const x=Math.abs(position.getX(i)),w=(y-1.207)*.34
          // Fold the lapel away from the pale triangle of shirt.
          trim=Math.max(0,1-Math.abs(x-w-.034)/.043)
          f*=.33+.67*Math.min(1,x/(w+.001))
        }
      }
      for(let k=0;k<3;k++){
        const c=start[k]+trim*(end[k]-start[k])
        pigment[3*i+k]=Math.round(255*(1+(c-1)*f))
      }
    }
    sheet.setAttribute('color',new THREE.BufferAttribute(pigment,3,true))
    tones[index]=sheet
    return sheet
  }
  function issue(slot){
    const q=slot.q
    if(!q||!slot.nearSuit)return
    const a=slot.actor
    const far=a.mesh.geometry===a.far
    const index=q.dye,dye=(q.woman?silk:wool)[index]
    a.close=patch(slot.nearSuit,a,index,dye)
    a.far=patch(slot.farSuit,a,index,dye)
    a.mesh.geometry=far?a.far:a.close
  }
  function join(slot){
    const a=slot.actor
    if(!a.fitting||a.style.item)return
    a.fitting.then(()=>{
      if(closed||a.mesh.userData.company==='fallback')return
      slot.nearSuit=a.close;slot.farSuit=a.far
      issue(slot)
    })
  }
  return {join,issue}
}
