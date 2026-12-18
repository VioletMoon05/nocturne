import * as THREE from 'three'
import { random } from './draft.js'

// A single press sheet holds both states of the proof, the glass keycaps,
// the street fascia and the binding labels. The carriage moves UVs between
// the two impressions, never repainting or uploading a canvas mid-phrase.
export const proof=['AFTER THE','LAST TRAM']
export const letters='QWERTYUIOPASDFGHJKLZXCVBNM.,'
export const folio=6.744,advance=.606,pageHeight=4.214,rows=[2.465,1.367]
const width=2048,height=1024,top=650
const blue='#0a1826',jet='#181425',cream='#ffedbf',red='#9b2420',gold='#edaa4e'
const uv=(x,y)=>[x/width,1-y/height]
export const pageUV=(x,y,ink)=>uv((ink?0:1024)+7+1010*(x/folio+.5),6+(top-12)*(1-y/pageHeight))
export const keyUV=(letter,u,v)=>{
  const i=letters.indexOf(letter)
  return uv(33+(i%14)*66+30*u,top+33+66*Math.floor(i/14)-30*v)
}
const bands={
  waterloo:[0,786,963,233],
  books:[967,786,579,233],
  library:[931,654,373,128],rare:[1309,654,373,128],
  tram:[1550,790,484,228],signature:[1685,654,349,128]
}
export function imprint(d,name,x,y,z,w,h,c=0xffffff){
  const [u,v,a,b]=bands[name]
  const grid=[[5,b-4],[a-5,b-4],[a-5,4],[5,4]].map(([i,j])=>uv(i+u,j+v))
  d.panel(x,y,z,w,h,c,'proof',grid)
}

function draw(g){
  const rng=random(3432)
  const box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const type=(word,x,y,h,w,c,face='Georgia',weight='bold')=>{
    g.fillStyle=c;g.textBaseline='middle';g.textAlign='center'
    g.font=weight+' '+h+'px '+face
    g.fillText(word,x,y,w)
  }
  box(blue,0,0,width,height)
  const paper=g.createLinearGradient(0,0,0,top)
  ;[[0,'#fed099'],[.079,'#fff0c5'],[.75,'#ffdeac'],[1,'#b0663f']].forEach(([t,c])=>paper.addColorStop(t,c))
  box(paper,0,0,1024,top)
  const rule=(c,x,y,w,t)=>{box(c,x,y,w,t);box(c,x,top-y-t,w,t)}
  rule('#854132',54,53,916,4)
  rule('#b77c41',54,62,916,2)
  for(const x of [54,967])box('#aa733e',x,54,3,542)
  for(const x of [55,967]){
    for(const y of [55,595]){
      g.save();g.translate(x,y);g.rotate(Math.PI/4)
      box(red,-14,-14,28,28);box(gold,-6,-6,12,12);g.restore()
    }
  }
  // Pen flourish beneath the hand-lettered imprint.
  g.strokeStyle=red;g.lineWidth=3
  g.beginPath();g.moveTo(112,122);g.bezierCurveTo(267,142,302,92,486,144)
  g.bezierCurveTo(544,166,515,117,493,143);g.bezierCurveTo(428,203,732,109,905,124)
  g.stroke()
  type('The Opal Quartet',512,103,59,560,red,'Georgia','italic')
  type('W A T E R L O O    •    L O N D O N',512,558,24,672,'#6a3926','Arial')
  for(let i=0;i<42000;i++){
    box(i%3?'#592e2510':'#fffbe834',rng()*1024,rng()*top,1.5,1.5)
  }
  g.drawImage(g.canvas,0,0,1024,top,1024,0,1024,top)
  for(const [j,word] of proof.entries())for(let i=0;i<word.length;i++){
    const [u,v]=pageUV((i-4)*advance,rows[j],true)
    type(word[i],u*width,(1-v)*height+4,j?137:120,85,j?red:jet,j?'Arial':'Georgia')
  }
  for(const [j,k] of [...letters].entries()){
    const x=33+66*(j%14),y=top+33+66*Math.floor(j/14)
    box(cream,x-32,y-32,64,64)
    type(k,x,y+2,46,45,jet)
  }
  const panel=(name,c,fn)=>{
    const [x,y,w,h]=bands[name]
    g.save();g.translate(x,y);box(c,0,0,w,h)
    for(const v of [14,h-18])box(gold,22,v,w-44,3)
    fn(w,h)
    g.restore()
  }
  panel('waterloo','#1e141c',(w,h)=>{
    for(const [i,c] of [...'WATERLOO'].entries())type(c,w*.5+109*(i-3.5),h*.53,153,106,cream)
  })
  panel('books','#481727',(w,h)=>{
    type('B O O K S',w*.5,h*.5,132,w-56,cream)
  })
  panel('library','#143438',(w,h)=>type('L I B R A R Y',w*.5,h*.51,64,w-68,cream,'Arial'))
  panel('rare','#143438',(w,h)=>type('R A R E   B O O K S',w*.5,h*.51,51,w-54,cream,'Arial'))
  panel('signature','#462131',(w,h)=>type('Waterloo',w*.5,h*.5,83,w-43,gold,'Georgia','italic bold'))
  panel('tram','#3e1216',(w,h)=>{
    type('AFTER THE',w*.5,58,53,w-86,cream)
    type('LAST TRAM',w*.5,126,68,w-75,gold,'Arial')
    type('P I A N O    &    V O I C E',w*.5,179,22,w-58,cream,'Arial')
  })
}

export function proofSurface(ctx){
  if(typeof document==='undefined'||!document.createElementNS)return ctx.pierSurfaces.shade
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  draw(canvas.getContext('2d'))
  const map=new THREE.CanvasTexture(canvas)
  map.name='Waterloo • stereotype plates'
  map.anisotropy=6
  map.colorSpace=THREE.SRGBColorSpace
  // The two states are half an atlas apart. Two exact repeats keep the
  // grain fixed to the paper when each letter changes its UVs.
  return ctx.ink(0xffffff,{map,vertexColors:true,side:THREE.DoubleSide,emissive:.768,lit:.222,rim:.113,metal:.074,
    scan:ctx.materials.enamel.userData?.veins,profile:[2,.365,.282,.726]})
}
