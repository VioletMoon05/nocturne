import * as THREE from 'three'

// The merchant fittings reuse two Poly Haven scans from car 24. The
// upholstery and cabinetry here need the actual tangent normal, not only
// the value map of the carriage. RG stores the GL normal, B the albedo
// around .416, A the measured roughness around .627. Linear throughout.
const cards=new WeakMap()
function card(ctx,url,name,profile,lit,rim,metal){
  const opts={lit,rim,metal,vertexColors:true}
  if(typeof document!=='undefined'&&document.createElementNS){
    const map=new THREE.TextureLoader().load(url)
    map.name=name
    map.wrapS=map.wrapT=THREE.RepeatWrapping
    map.anisotropy=6
    Object.assign(opts,{profile,scan:map})
  }
  return ctx.ink(0xffffff,opts)
}
export function quarterSurface(ctx){
  if(cards.has(ctx.materials))return cards.get(ctx.materials)
  const hide=card(ctx,new URL('./quarterHide.webp',import.meta.url).href,'East Quay • calfskin',
    [2.164,.947,.587,1.831],.618,.268,.079)
  const walnut=card(ctx,new URL('./quarterWalnut.webp',import.meta.url).href,'East Quay • walnut veneer',
    [1.203,.957,.383,1.849],.632,.222,.165)
  const brocade=ctx.ink(0xffffff,{
    vertexColors:true,side:THREE.DoubleSide,lit:.48,rim:.221,metal:0,
    scan:ctx.materials.velvet?.userData?.veins,profile:[3.724,1.652,.693,2.433]})
  // Backlit carved opal. The kiln and the metal ribs should read in
  // reflection as well as from the street. Keep coloured light in shadow.
  const shade=ctx.ink(0xffffff,{
    vertexColors:true,side:THREE.DoubleSide,emissive:.873,lit:.243,rim:.15,metal:.09,
    scan:ctx.materials.slab?.userData?.veins,profile:[.783,.975,.327,1.327]})
  const set={hide,walnut,brocade,shade}
  cards.set(ctx.materials,set)
  return set
}
