import * as THREE from 'three'
import { TAU, cos, sin, random } from './draft.js'

// The grooves and their reflections stay put under the lights. The paper
// label, runout mark and stars sit on a separate, driven spindle.
const n=1024
const tile=(x,y,w,h)=>[[x+3,y+h-3],[x+w-3,y+h-3],[x+w-3,y+3],[x+3,y+3]]
  .map(([a,b])=>[a/n,1-b/n])
export const marquee=tile(0,672,n,192)
export const strip=tile(0,864,n,160)
export const sleeve=tile(672,352,352,320)
export const groove=(u,v)=>[(336+332*u)/n,1-(336-332*v)/n]
export const record=(u,v)=>[(848+171*u)/n,1-(176-171*v)/n]

export function shellac(ink){
  if(typeof document==='undefined'||typeof Path2D==='undefined')return ink(0xffffff,{vertexColors:true})
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=n
  const c=canvas.getContext('2d'),rnd=random(1987)
  const dark='#061126',teal='#105971',ice='#6df5fa',paper='#fff0bb',gold='#edac59'
  const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const rule=(color,x,y,r,w,a=0,b=TAU)=>{
    c.beginPath();c.arc(x,y,r,a,b)
    c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  function gem(x,y,r,col) {
    c.beginPath()
    for(let i=0;i<8;i++){
      const a=i*TAU/8,R=i%2?r*.275:r
      c.lineTo(x+R*.849*cos(a),y+R*sin(a))
    }
    c.closePath();c.fillStyle=col;c.fill()
  }
  const word=(txt,y,w,size,col,font='Georgia, serif',weight='bold')=>{
    c.font=weight+' '+size+'px '+font
    c.fillStyle=col;c.textAlign='left';c.textBaseline='middle'
    const widths=Array.from(txt,k=>c.measureText(k).width)
    const track=(w-widths.reduce((a,b)=>a+b,0))/(txt.length-1)
    let x=-w/2
    for(let i=0;i<txt.length;i++){c.fillText(txt[i],x,y);x+=widths[i]+track}
  }
  rect(dark,0,0,n,n)
  c.save()
  c.translate(336,336)
  // Narrow bands of window light reflected in the black lacquer, crossed
  // by warm, softer streaks from the pendants of the supper club.
  const light=(a,t,w)=>Math.exp(-(((a-t)/w)**2))
  for(let i=0;i<420;i++) {
    const a=i*TAU/420,b=a+TAU/419
    const wet=light(a,.844,.32)+light(a,3.961,.36)
    const narrow=light(a,.976,.07)+light(a,4.117,.12)
    const warm=light(a,2.652,.264)+light(a,5.784,.223)
    const R=9+wet*12+narrow*23+warm*79
    const G=12+wet*51+narrow*36+warm*33
    const B=23+wet*68+narrow*27+warm*20
    rule('rgb('+R+' '+G+' '+B+')',0,0,167,335,a,b+.005)
  }
  for(let i=100;i<=328;i+=2){
    rule(i%14===0?'#bbe6ff4c':'#00020bef',0,0,i,rnd()*.91+.39)
    for(const a of [.888,4.007]){
      const width=.05+rnd()*.23
      rule('#c4faff72',0,0,i+.818,.217+rnd()*.85,a-width,a+width)
    }
  }
  for(const r of [116,167,254,301,324])rule('#c1eeff81',0,0,r,1.35)
  rule(dark,0,0,317,7)
  rule(gold,0,0,318,2)
  c.restore()

  c.save()
  c.translate(848,176)
  const paperColor=c.createLinearGradient(0,-162,0,159)
  paperColor.addColorStop(0,'#ff7349');paperColor.addColorStop(.41,'#d72d42');paperColor.addColorStop(1,'#790e29')
  rect(paperColor,-176,-176,352,352)
  for(const r of [169,161,154])rule(r===161?dark:gold,0,0,r,r===161?7:3.5)
  for(let j=0;j<44;j++){
    const a=TAU*j/44
    gem(161*cos(a),161*sin(a),3.48,paper)
  }
  c.fillStyle='#15152c'
  c.fill(new Path2D('M0 -151 A151 151 0 0 1 140 -57 L105 -40 L70 -57 L42 -43 L0 -61 L-42 -43 L-70 -57 L-105 -40 L-140 -57 A151 151 0 0 1 0 -151'))
  for(let j=0;j<5;j++) {
    const w=91-13*j
    rect(gold,-w,-77-j*6,2*w,2.83)
  }
  gem(0,-93,48,paper)
  gem(0,-93,21,'#e46436')
  word('BLUE STAR',-21,254,39,paper)
  word('O R C H E S T R A',22,208,14,gold)
  word('AFTER HOURS',65,221,19,paper)
  word('No.  3824',91,121,15,paper)
  word('78',122,39,27,gold)
  c.restore()

  c.save()
  c.translate(848,512)
  rect('#341637',-176,-160,352,320)
  const art=(col,d)=>{c.fillStyle=col;c.fill(new Path2D(d))}
  // An original two-colour saxophonist cut from a paper sleeve.
  art('#e84138','M-176 88 L176 -132 L176 -34 L-176 151 Z')
  art('#101128','M-145 118 Q-149 38 -64 -56 L-27 -67 L44 -13 L27 6 L141 87 L142 155 L-152 155Z')
  art('#faaf6a','M-52 -83 L-10 -91 L24 -49 L9 -49 L11 -36 L-26 -29 L-17 -3 L-57 -19 Z')
  art('#201226','M-99 -63 L-75 -71 L-72 -99 L-16 -122 L-4 -86 L37 -87 L-12 -63 Z')
  art('#ffc885','M34 29 L94 21 L104 88 Q58 128 44 93 L4 -26 L17 -29 L62 78 Q73 93 78 80 Z')
  art('#492134','M33 29 Q73 -9 97 25 Q66 52 33 29Z')
  art('#ffdeb1','M-49 -1 L-16 -11 L-6 62 L-65 9 Z')
  for(const s of [-1,1])for(let j=0;j<3;j++)gem(s*(87+j*23),-73+j*21,11+j*2,paper)
  rect(dark,-176,105,352,55)
  word('BLUE STAR',134,275,28,paper)
  c.restore()

  c.save()
  c.translate(512,768)
  const paint=c.createLinearGradient(0,-85,0,90)
  paint.addColorStop(0,'#143957');paint.addColorStop(.377,'#081530');paint.addColorStop(1,'#18314a')
  rect(paint,-512,-96,1024,192)
  for(const s of [-1,1]) {
    rect(teal,-512,s*73-3,1024,6)
    rect(gold,-498,s*81-1.5,996,3)
    gem(452*s,0,40,ice)
    gem(452*s,0,18,paper)
    gem(0,0,15,gold)
  }
  const serif='"Times New Roman",serif'
  for(const [y,col] of [[8,'#1b0b1e'],[5,'#a75833'],[1,paper]]){
    c.shadowColor=col;c.shadowBlur=y===1?9:0
    word('LONG  PLAY',y,770,99,col,serif,'normal')
  }
  c.shadowBlur=0
  rect('#0b243a',-512,96,1024,160)
  for(const s of [-1,1]){
    gem(s*438,174,39,gold)
    for(const i of [-1,1]){
      rect(teal,-503,172+i*59,1006,5)
      rect(ice,-498,174+i*48,996,2)
    }
  }
  word('LISTENING  BOOTHS',176,701,45,paper,'Arial, sans-serif')
  c.restore()
  for(let k=0;k<20000;k++)rect(k%2?'#a7ffe51b':'#05112234',n*rnd(),n*rnd(),rnd()*2.61,rnd()*1.92)
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=6
  map.name='Long Play • shellac and gilded paper'
  return ink(0xffffff,{map,vertexColors:true,emissive:.911,lit:.117,rim:.046})
}
