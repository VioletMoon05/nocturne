import * as THREE from 'three'
import { random } from './draft.js'

// One locally drawn paint sheet for the liner. Separate clinched plates,
// side scuttles and glazed suites keep the count independent of cabin count.
function cut(x,y,w,h) {
  const l=(x+3)/1024,r=(x+w-3)/1024,t=1-(y+3)/1024,b=1-(y+h-3)/1024
  return [[l,b],[r,b],[r,t],[l,t]]
}
export const plateUV=Array.from({length:4},(_,i)=>cut((i%2)*512,(i>>1)*224,512,224))
export const brassUV=Array.from({length:8},(_,i)=>cut(i*128,480,128,128))
export const suiteUV=Array.from({length:16},(_,i)=>cut((i%8)*128,640+(i>>3)*192,128,192))

function pane(g,x,y,w,h,...colors) {
  const grad=g.createLinearGradient(0,y,0,y+h)
  colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
  g.fillStyle=grad
  g.fillRect(x,y,w,h)
}

function disk(g,x,y,r,c) {
  g.fillStyle=c
  g.beginPath()
  g.arc(x,y,r,0,2*Math.PI)
  g.fill()
}

function plate(g,rng,i) {
  const dark=['#152333','#182330','#122333','#162737'][i]
  pane(g,0,0,512,224,'#090e1c','#141b2b',dark,'#171928','#282131')
  // Vertical oxide traces stop at the edge of the next strake.
  for(let j=0;j<174;j++) {
    g.fillStyle=rng()>.4?'#080d1c19':'#9962530f'
    g.fillRect(rng()*511,rng()*126-71,.44+13*rng(),100+181*rng())
  }
  g.fillStyle='#10101f'
  g.fillRect(0,0,512,9)
  g.fillRect(0,0,9,224)
  g.fillStyle='#583e3d'
  g.fillRect(8,8,504,1.3)
  g.fillRect(8,9,1.2,212)
  for(let j=0;j<49;j++) {
    const x=j<34?15+j*14.8:16,y=j<34?16:30+(j-34)*13
    disk(g,x+1,y+1,3.4,'#080c17')
    disk(g,x,y-.2,2.6,'#2a394e')
    disk(g,x-.6,y-1,1.34,'#794c38')
    if(rng()<.19)pane(g,x-2,y+2,4,12+82*rng(),'#83412d6f','#9f554100')
  }
}

function port(g,i) {
  const grad=g.createLinearGradient(32,3,90,125)
  ;['#ffd99a','#7e4930','#261923','#d48b54','#37212a'].forEach((c,i)=>grad.addColorStop(i/4,c))
  disk(g,64,64,61,'#070e1a')
  disk(g,64,64,58,grad)
  disk(g,64,64,48,'#321627')
  disk(g,64,64,44,'#080e18')
  g.save()
  g.beginPath()
  g.arc(64,64,42,0,Math.PI*2)
  g.clip()
  if(i===0)pane(g,0,0,128,128,'#161b29','#354052','#0c1721','#3a3041')
  else {
    pane(g,0,0,128,128,'#3b1b22','#ffad5a','#fff2a8','#d57942','#683834')
    if(i===1||i===4||i===7){
      g.fillStyle='#66272a81'
      g.fillRect(0,18,128,i===7?52:27)
      g.fillStyle='#772d25'
      g.fillRect(0,i===7?70:45,128,4)
    }
    if(i===3||i===5) {
      pane(g,0,0,47,127,'#702530','#a44a32','#65202b')
      g.fillStyle='#491a29'
      g.fillRect(44,0,5,128)
    }
    if(i===6){
      g.fillStyle='#4c1f29'
      g.fillRect(61,0,5,128)
    }
  }
  g.restore()
  for(let j=0;j<12;j++) {
    const a=j*Math.PI/6
    disk(g,64+53*Math.cos(a),64+53*Math.sin(a),2.2,'#39202b')
  }
}

function suite(g,rng,i) {
  const warm=i>7,dim=i===0||i===8
  pane(g,0,0,128,192,'#120c1b','#865339','#080f19','#251c24')
  if(dim)pane(g,7,6,114,171,'#10121f','#4f5364','#231e29','#322739')
  else if(warm)pane(g,7,6,114,171,'#973f29','#ffd080','#ffedb3','#ffb456','#c26b31')
  else pane(g,7,6,114,171,'#854632','#ffba6c','#fff5cb','#fdd094','#be7455')
  // Silk drapes, drawn back to a tie on the salon windows.
  if(!dim&&i%4!==1)for(const s of [-1,1]) {
    const width=9+rng()*33
    g.save()
    g.translate(s===1?6:122,0)
    g.scale(s,1)
    for(let j=9;j>0;j--) {
      const w=width*j/9
      g.beginPath()
      g.moveTo(0,7)
      g.lineTo(w,7)
      g.quadraticCurveTo(w*.89,49,w*.33,107)
      g.quadraticCurveTo(w*.81,158,w*.74,176)
      g.lineTo(0,176)
      g.closePath()
      g.fillStyle=(warm?['#733126','#ab4e2f','#942f22']:['#a95545','#ec9760','#db6d42'])[j%3]
      g.fill()
    }
    g.restore()
  }
  if(i%5===1||i===12){
    // Profiles, coats and short-brimmed hats seen through the salon.
    const x=42+31*rng(),y=88+27*rng()
    g.fillStyle='#632d28'
    disk(g,x,y,11,'#632d28')
    g.fillRect(x-5,y+3,11,17)
    if(i%2===1){
      g.fillRect(x-18,y-8,34,4)
      g.fillRect(x-10,y-16,20,10)
    }
    g.beginPath()
    g.moveTo(x-26,178)
    g.lineTo(x-21,y+20)
    g.quadraticCurveTo(x,y+5,x+22,y+20)
    g.lineTo(x+27,178)
    g.fill()
  }
  g.fillStyle='#462129'
  g.fillRect(7,39,114,5)
  if(i%4===3)g.fillRect(62,3,4,171)
  g.fillStyle='#ffbb70'
  g.fillRect(7,45,114,1.3)
  for(let k=1;k<5;k++){
    g.fillStyle='#5c312a'
    g.fillRect(6+23*k,7,2.5,32)
  }
  if(!dim){
    g.fillStyle='#fffbbe'
    g.fillRect(16,13,96,4.4)
  }
}

const byCity=new WeakMap()

export function shipPaint(ctx) {
  if(typeof document==='undefined')return ctx.materials.lamp
  const painted=byCity.get(ctx)
  if(painted)return painted
  const c=document.createElement('canvas')
  c.width=c.height=1024
  const g=c.getContext('2d'),rng=random(20724)
  const tile=(x,y,w,h,fn)=>{
    g.save()
    g.translate(x,y)
    g.beginPath();g.rect(0,0,w,h);g.clip()
    fn()
    g.restore()
  }
  for(let j=0;j<4;j++)tile(j%2*512,(j>>1)*224,512,224,()=>plate(g,rng,j))
  for(let j=0;j<8;j++)tile(j*128,480,128,128,()=>port(g,j))
  for(let j=0;j<16;j++)tile(j%8*128,640+(j>>3)*192,128,192,()=>suite(g,rng,j))
  const map=new THREE.CanvasTexture(c)
  map.name='Rivergate • field plates and first class'
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  const paint=ctx.ink(0xffffff,{map,vertexColors:true,emissive:.83,alphaTest:.35})
  byCity.set(ctx,paint)
  return paint
}
