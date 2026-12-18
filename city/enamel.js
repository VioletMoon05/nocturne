import * as THREE from 'three'

// Station lettering shares its atlas with the street blades. The two axes
// are indexed in increasing world order, west to east and north to south.
const words=[
  'WEST STATION','EAST GATE','THE ORANGERY','LINE 24',
  'NORTH QUAY','VANDER','ORCHARD','CROWN',
  'STAR AVENUE','BELMONT','MONROE','RIVERSIDE',
  'WEST QUAY','MADISON','GRAND','LEXINGTON',
  'PARK','MERCER','MONTROSE','EAST QUAY',
  'CARAVAN','FREIGHT','POST OFFICE','DISPATCH',
  'THE EXCHANGE','BATHS','WINTER GARDEN','MARKET',
  'UNION','PALACE','RECEIVING','NIGHT MAIL',
  'WEST 144','WEST 96','WEST 48','OPAL ROOM',
  'EAST 48','EAST 96','EAST 144','24',
  'WESTBOUND','EASTBOUND','TRAM','LAST STOP',
]
const rows=Math.ceil(words.length/4)

function makeAtlas() {
  if(typeof document==='undefined') return null
  const c=document.createElement('canvas')
  c.width=2048;c.height=rows*128
  const g=c.getContext('2d')
  g.fillStyle='white';g.textAlign='center';g.textBaseline='middle'
  for(const [i,word] of words.entries()) {
    const letters=[...word]
    const size=Math.min(88,Math.floor(672/letters.length))
    const roman=(i<=2||i===22||i>=24&&i<30)
    g.font=(roman?'500 ':'600 ')+size+'px '+(roman?'"Times New Roman",serif':'"Trebuchet MS", sans-serif')
    const widths=letters.map(k=>g.measureText(k).width)
    const total=widths.reduce((a,b)=>a+b)
    const gap=Math.min((469-total)/(letters.length-1),size*(roman?.32:.16))
    let pen=(i%4)*512+256-(total+gap*(letters.length-1))*.5
    const y=(i>>2)*128+69
    for(const [j,k] of letters.entries()) {
      g.fillText(k,pen+widths[j]*.5,y)
      pen+=widths[j]+gap
    }
  }
  const map=new THREE.CanvasTexture(c)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return map
}

export function enamelInk(ctx) {
  ctx.materials.letter=ctx.ink(0xffffff,{map:makeAtlas(),alphaTest:.251,emissive:.89,vertexColors:true})
}

export function enamel(d,word,x,y,z,w,h,color) {
  const i=typeof word==='number'?word:words.indexOf(word)
  if (i<0 || i>=words.length) throw Error('Missing lettering for '+word)
  const u=(i%4)/4,v=1-((i>>2)+1)/rows
  d.panel(x,y,z,w,h,color,'letter',[[u,v],[u+.25,v],[u+.25,v+1/rows],[u,v+1/rows]])
}
