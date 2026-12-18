import * as THREE from 'three'
import { jacquard } from './livery.js'
export const names=[
  'NOCTURNE','OPAL ROOM','SKY LOUNGE','GRAND LIFT','MIDNIGHT','THE ROYALE','LUMIÈRE','PREMIÈRE',
  'VINCENT','ÉTOILE','MARLOWE','THE ORCHID','MONARCH','RADIO HALL','THE IVORY','ECLIPSE',
  'CARLTON','ATLAS','ORPHEUM','SAVOY','IMPERIAL','AURORE','STARDUST','PLAZA',
  'ARCADIA','VESPERS','WATERLOO','LONG PLAY','LA MODE','HERALD','FLEURS','CAFÉ JUNE',
  'HOTEL','CLUB','CINEMA','RECORDS','THEATRE','DANCING','JAZZ','AVENUE',
  '01   •   STREET','32   •   CLUB','OBSERVATORY','TICKETS','TONIGHT','PICTURES','DINER','TAXI',
  'HOLLYWOOD','CHICAGO','CROWN','LONDON','PARIS','TOKYO','EAST','SOUTH',
  'MAIN','BROADWAY','PARK','LEXINGTON','BELMONT','GRAND','VISTA','AEROSTAT'
]

function signsTexture() {
  const c=typeof document!=='undefined' ? document.createElement('canvas') : null
  if (!c) return null
  c.width=2048; c.height=2048
  const g=c.getContext('2d')
  g.fillStyle='white'
  g.textAlign='center'; g.textBaseline='middle'
  for (let i=0;i<names.length;i++) {
    const x=(i%4)*512, y=(i>>2)*128
    const letters=names[i]
    const serif=i%3===1 || i===0
    const size=Math.min(93,Math.floor(642/letters.length))
    g.font=(serif ? '500 ' : '400 ')+size+'px '+(serif ? '"Times New Roman",serif' : '"Century Gothic","Trebuchet MS",sans-serif')
    const widths=Array.from(letters,s=>g.measureText(s).width)
    const total=widths.reduce((a,b)=>a+b,0)
    const track=Math.min(size*.29,(456-total)/(letters.length-1))
    let pen=x+(512-total-track*(letters.length-1))*.5
    for(let k=0;k<letters.length;k++) {
      g.fillText(letters[k],pen+widths[k]/2,y+68)
      pen+=widths[k]+track
    }
  }
  const map=new THREE.CanvasTexture(c)
  map.anisotropy=4
  map.colorSpace=THREE.SRGBColorSpace
  return map
}

export function label(d,id,x,y,z,w,h,color) {
  const i=typeof id==='number' ? id : names.indexOf(id)
  const u=(i%4)/4, v=1-((i>>2)+1)/16
  d.panel(x,y,z,w,h,color,'sign',[[u,v],[u+.25,v],[u+.25,v+.0625],[u,v+.0625]])
}

function bounce() {
  const n=96,bytes=new Uint8Array(n*n*4)
  for(let y=0;y<n;y++) for(let x=0;x<n;x++) {
    const u=2*(x+.5)/n-1,v=2*(y+.5)/n-1
    const i=4*(x+n*y)
    bytes[i]=bytes[i+1]=bytes[i+2]=255
    bytes[i+3]=Math.floor(255*Math.max(0,1-u*u-v*v)**2.42)
  }
  const map=new THREE.DataTexture(bytes,n,n)
  map.magFilter=THREE.LinearFilter
  map.minFilter=THREE.LinearFilter
  map.needsUpdate=true
  return new THREE.MeshBasicMaterial({
    map,vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    blending:THREE.AdditiveBlending,forceSinglePass:true,toneMapped:false
  })
}

export function finishes(ink) {
  const loader=new THREE.TextureLoader()
  // Linear data. RG carry the tangent normal, B is calibrated luminance,
  // and A stores roughness. Layout and provenance in the project credits.
  function surface(url,profile){
    if(typeof document==='undefined'||!document.createElementNS)return {}
    const scan=loader.load(url)
    scan.wrapS=scan.wrapT=THREE.RepeatWrapping
    scan.anisotropy=6
    return {scan,profile}
  }
  const matte = { vertexColors:true }
  const polished = { ...matte, lit:.7, rim:.31, metal:.42 }
  const sheer = { ...matte, side:THREE.DoubleSide, transparent:true, depthWrite:false, forceSinglePass:true }
  const make=opts=>ink(0xffffff,opts)
  const white=surface(new URL('./bianco.webp',import.meta.url).href,[.92,1.27,.221,2.8])
  return {
    stone: make({...matte,lit:.68,rim:.155,...surface(new URL('./stucco.webp',import.meta.url).href,[.77,1.48,.69,2.25])}),
    ashlar: make({...matte,lit:.71,rim:.19,...surface(new URL('./ashlar.webp',import.meta.url).href,[.6,2.75,.62,2.6])}),
    metal: make({...polished,...surface(new URL('./castPlate.webp',import.meta.url).href,[1.35,1.28,.397,1.87])}),
    enamel: make({...matte,lit:.81,rim:.18,metal:.296,
      ...surface(new URL('./enamel.webp',import.meta.url).href,[.688,1.26,.486,1.687])}),
    runner: make({...matte,lit:.81,rim:.23,map:jacquard()}),
    dark: make(matte),
    velvet: make({...matte,lit:.77,rim:.34,...surface(new URL('./silk.webp',import.meta.url).href,[3.1,1.18,.76,1.63])}),
    lamp: make({...matte,emissive:1}),
    // Milk glass with a shallow surface. Keep raw light sources on 'lamp'.
    shade: make({...matte,lit:.174,rim:.053,emissive:.763,side:THREE.DoubleSide,
      scan:white.scan,profile:[.62,.48,.541,.873]}),
    marble: make({...polished,lit:.71,metal:.243,...surface(new URL('./nero.webp',import.meta.url).href,[.476,1.4,.37,2.14])}),
    slab: make({...polished,lit:.72,metal:.296,...white}),
    diffuser: make({...matte,lit:.28,rim:.14,emissive:.92,scan:white.scan,profile:[.29,.62,.37,1.08]}),
    bloom: bounce(),
    sign: make({...matte,emissive:.89,map:signsTexture(),alphaTest:.31}),
    glass: make({...sheer,rim:.3,metal:.22,opacity:.105}),
    amber: make({...sheer,side:THREE.FrontSide,emissive:.81,opacity:.62}),
    crystal: make({...sheer,rim:.52,metal:.34,opacity:.17}),
    shadow: make({...sheer,opacity:.55}),
  }
}
