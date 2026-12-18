import * as THREE from 'three'
import { TAU, sin, cos, random } from './draft.js'

// The last shop windows on each side already contain little models. Pick
// those up in the advertisements, without changing the business names.
const signs=[
  ['SAILINGS','BERTHS','CABIN CLASS','NEXT SAILING','Pier 7  •  Thursdays'],
  ['WIRELESS','AERIALS','SHORT WAVE','RADIO SERVICE','Aerials fitted  •  Repairs'],
  ['NIGHT EXPRESS','FARES','PULLMAN','SLEEPING CARS','Buffet car  •  All routes'],
  ['BESPOKE','SUITS','ALTERATIONS','EVENING WEAR','Hand-cut  •  By appointment'],
  ['GRAMOPHONES','SHELLAC','RECITALS','DANCE RECORDS','For the home  •  78 rpm'],
  ['PARFUMERIE','SILKS','MODES','HAUTE COUTURE','Paris  •  Nouveautés'],
  ['MENSWEAR','SHIRTS','TIES','SHIRTS & TIES','Silk  •  Poplin  •  Cotton'],
  ['PASSAGE','POST','CABLES','PASSAGE OFFICE','Drafts  •  Foreign exchange']
]
const paper='#ffeab7',amber='#e0925d',jade='#a1f7e2',navy='#0a1424',garnet='#3d1726'

function print() {
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=2048;c.height=1024
  const g=c.getContext('2d'),r=random(1931)
  function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
  function dot(x,y,r,col){
    g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()
  }
  function type(word,x,y,w,h,col,serif=false,gap=5){
    g.save()
    g.translate(x,y)
    g.font='bold '+h+'px '+(serif?'Georgia':'Arial')
    g.fillStyle=col
    const widths=Array.from(word,s=>g.measureText(s).width+gap)
    const W=widths.reduce((a,b)=>a+b)-gap
    g.scale(w/W,1)
    let a=-W*.5
    for(let i=0;i<word.length;i++){
      g.fillText(word[i],a,.353*h)
      a+=widths[i]
    }
    g.restore()
  }
  function gradient(y,h,c1,c2) {
    const v=g.createLinearGradient(0,y,0,y+h)
    for(const [t,c] of [[0,c1],[.16,c2],[.47,c2],[.73,c1],[.86,c1],[1,c2]])v.addColorStop(t,c)
    return v
  }
  for(let i=0;i<8;i++){
    const [name,left,right,item,details]=signs[i]
    const warm=i===2||i===5||i===7,serif=i===3||i===5
    const bg=warm?garnet:navy,lit=warm?'#ffa36a':i===3?'#ffeabe':jade
    g.save()
    g.translate(0,i*128)
    // Rolled steel and painted shadow behind the edge-lit letters.
    rect(0,0,768,128,gradient(0,128,bg,warm?'#642231':'#163143'))
    const w=Math.min(630,87*name.length)
    type(name,385,66,w,88,0===i?'#326161':amber,serif,10)
    type(name,384,62,w,88,lit,serif,10)
    for(const x of [33,735]){
      dot(x,64,12,lit)
      for(const h of [38,90])dot(x,h,4,amber)
    }
    for(const y of [9,116])rect(0,y,768,2,amber)
    for(let j=0;j<2;j++){
      const x=768+j*192,s=j?right:left
      // Behind the black address letters keep a full band of opal.
      // At pavement distance all 128 rows fall into a handful of pixels.
      rect(x,0,192,128,gradient(0,128,'#ac6b42','#f6d199'))
      rect(x+4,22,184,84,gradient(22,84,'#ebbf89','#ffdc9c'))
      for(const y of [26,100])rect(x+19,y,154,2,bg)
      type(s,x+96,64,Math.min(169,s.length*25),56,bg)
    }
    g.restore()
    g.save()
    g.translate(1152+(i%2)*448,(i>>1)*256)
    rect(0,0,448,256,gradient(0,256,bg,warm?'#733337':'#224555'))
    rect(12,12,424,232,lit)
    rect(16,16,416,224,bg)
    for(let j=0;j<23;j++){
      const a=(j-11)*Math.PI/23
      g.save();g.translate(224,109);g.rotate(a)
      rect(-2,-59-20*cos(a*4),4,34,amber)
      g.restore()
    }
    dot(224,105,28,lit);dot(224,105,18,bg)
    rect(112,117,224,9,bg)
    for(const x of [48,279]){
      for(let k=0;k<3;k++)rect(x+k*9,79+k*9,121-k*18,3,k===1?lit:amber)
    }
    type(item,224,151,358,46,lit,serif,3)
    type(details,224,204,337,27,paper,true,1)
    for(const x of [28,420])for(const y of [28,228]){
      dot(x,y,5,amber)
      rect(x-4,y,8,2,bg)
    }
    g.restore()
  }
  for(let j=0;j<18000;j++)rect(r()*2048,r()*1024,.3+r()*2,.3+r()*3,j%4?'#150e2417':'#fff3d81f')
  const map=new THREE.CanvasTexture(c)
  map.name='Star Avenue • vitreous lettering'
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=6
  return map
}

export function streetInk(ctx){
  ctx.materials.trade=ctx.ink(0xffffff,{map:print(),emissive:.94,vertexColors:true})
}

export function trade(d,index,key,x,y,z,w,h,color=0xffffff){
  const [a,b,l,t]=key==='medal'?[1152+448*(index%2),256*(index>>1),448,256]:
    key==='title'?[0,index*128,768,128]:[key==='left'?768:960,index*128,192,128]
  const u=(a+4)/2048,v=1-(b+t-4)/1024,r=(a+l-4)/2048,s=1-(b+4)/1024
  d.panel(x,y,z,w,h,color,'trade',[[u,v],[r,v],[r,s],[u,s]])
}
