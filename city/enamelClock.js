import * as THREE from 'three'
import { TAU, sin, cos, random } from './draft.js'

// Narrow hand-lettered figures on an enamel dial. The 0, 6 and 9 have
// round counters and straight shoulders. The broad Art Deco numerals stay
// upright all the way around the face, including the two-figure hours.
const figures=[
  'M 0 -41 C 10 -41 17 -34 17 -23 L 17 23 C 17 34 10 41 0 41 C -10 41 -17 34 -17 23 L -17 -23 C -17 -34 -10 -41 0 -41 Z',
  'M -12 -28 L 5 -40 L 5 41 M -9 41 L 18 41',
  'M -17 -20 L -17 -24 C -17 -34 -10 -41 0 -41 C 11 -41 17 -34 17 -24 C 17 -9 -8 18 -16 41 L 19 41',
  'M -15 -40 L 17 -40 L -3 -5 C 12 -7 18 1 18 18 L 18 23 C 18 34 11 41 0 41 C -10 41 -16 33 -16 23',
  'M 12 45 L 12 -41 L -21 19 L 24 19',
  'M 17 -40 L -14 -40 L -16 -4 C 1 -11 17 -7 17 12 L 17 22 C 17 34 10 41 0 41 C -11 41 -17 34 -17 24',
  'M 17 -27 C 16 -37 8 -41 0 -41 C -10 -41 -17 -33 -17 -20 L -17 24 C -17 34 -10 41 0 41 C 10 41 17 34 17 24 L 17 12 C 17 2 10 -5 0 -5 C -10 -5 -17 2 -17 12',
  'M -19 -40 L 19 -40 L -13 43',
  'M 0 -41 C 10 -41 16 -35 16 -25 L 16 -18 C 16 -8 10 -2 0 -2 C -10 -2 -16 -8 -16 -18 L -16 -25 C -16 -35 -10 -41 0 -41 Z M 0 -2 C 11 -2 18 5 18 15 L 18 24 C 18 35 11 41 0 41 C -11 41 -18 35 -18 24 L -18 15 C -18 5 -11 -2 0 -2 Z',
  'M -16 27 C -15 36 -9 41 0 41 C 11 41 17 33 17 20 L 17 -24 C 17 -34 10 -41 0 -41 C -10 -41 -17 -34 -17 -24 L -17 -12 C -17 -2 -10 5 0 5 C 10 5 17 -2 17 -12'
]

export function dialTexture() {
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=c.height=1024
  const g=c.getContext('2d')
  const pict=figures.map(path=>new Path2D(path))
  const umber='#904026',ink='#251524',wax='#ffdf91',brass='#dd9246'
  const disk=(r,fill,weight=0)=>{
    g.beginPath();g.arc(0,0,r,0,TAU)
    if(weight){g.lineWidth=weight;g.strokeStyle=fill;g.stroke()}
    else {g.fillStyle=fill;g.fill()}
  }
  const line=(pts,color,weight=0)=>{
    g.beginPath()
    for(const p of pts)g.lineTo(...p)
    if(weight){g.lineWidth=weight;g.strokeStyle=color;g.stroke()}
    else {g.fillStyle=color;g.fill()}
  }
  function at(x,y,a,draw) {
    g.save();g.translate(x,y);g.rotate(a);draw();g.restore()
  }
  function star(x,y,w,h,col) {line([[x,y-h],[x+w,y],[x,y+h],[x-w,y]],col)}
  g.translate(512,512)
  const shade=g.createRadialGradient(0,-119,38,0,0,550)
  ;[[0,'#fff8db'],[.49,'#ffedba'],[.81,'#ffdda4'],[.945,'#ffbd6d'],[1,umber]]
    .forEach(([stop,hex])=>shade.addColorStop(stop,hex))
  g.fillStyle=shade;g.fillRect(-512,-512,1024,1024)
  disk(496,ink,8)
  disk(477,umber,3)
  disk(433,ink,3.5)
  disk(427,umber,1.7)
  disk(285,umber,3.6)
  disk(277,umber,1.6)
  disk(269,brass,5)
  disk(263,ink,3)
  const nib=random(3256)
  for(let i=0;i<960;i++){
    at(0,0,TAU*i/960,()=>{
      if(i%4===0)line([[0,-263],[0,-185]],'rgba(191,104,54,.22)',1.5)
      const r=289+136*nib()
      line([[0,-r],[0,-r+(nib()-.47)*.2]],'rgba(191,104,54,.17)',1.2)
    })
  }
  for(let i=0;i<60;i++){
    const a=TAU*i/60,major=i%5===0
    at(0,0,a,()=>{
      if(major){
        star(0,-459,13,26,ink)
        star(0,-459,5,13,brass)
        line([[0,-437],[0,-420]],ink,4)
        star(0,-235,11,25,umber)
        star(0,-235,5,13,wax)
      } else {
        line([[0,-479],[0,-450]],ink,5)
        line([[0,-255],[0,-245]],umber,3)
      }
      if(i%5===2)at(0,0,Math.PI/60,()=>{
        line([[0,-419],[0,-289]],'#9c4d2e',1.5)
        star(0,-358,5,10,'#b67635')
      })
    })
    if(!major) continue
    const value=String(i===0?12:i/5)
    const cardinal=i%15===0
    const r=i===0?354:353
    at(r*sin(a),-r*cos(a),0,()=>{
      if(cardinal)g.scale(1.155,1.241)
      else g.scale(1.067,1.105)
      for(let j=0;j<value.length;j++)at((j-(value.length-1)/2)*48,0,0,()=>{
        g.lineJoin='miter'
        for(const [shift,lineWidth,color] of [[3.7,12.7,'#e69c51'],[0,10.5,ink],[0,2.5,'#563125']]){
          g.save();g.translate(shift*.631,shift)
          g.strokeStyle=color;g.lineWidth=lineWidth
          g.stroke(pict[+value[j]])
          g.restore()
        }
      })
    })
  }
  for(let j=0;j<24;j++)at(0,0,TAU*j/24,()=>{
    const r=j%2===0?183:126
    line([[0,-58],[-16,-69],[0,-r]],'#da9053')
    line([[0,-58],[16,-69],[0,-r]],'#f4b967')
  })
  for(const s of [-1,1]) {
    line([[s*165,-58],[s*211,-58],[s*222,-67]],umber,4)
    line([[s*173,-51],[s*201,-51]],umber,2)
    at(s*192,0,0,()=>{star(0,0,18,7,umber);star(0,0,6,17,umber)})
  }
  disk(78,'#ffd181');disk(77,umber,2)
  disk(64,'#c57944')
  disk(58,ink)
  disk(53,brass,2)
  const arcType=(text,r,size,span,sign)=>{
    g.font='600 '+size+'px Georgia, serif'
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink
    ;[...text].forEach((v,i)=>{
      const a=(i/(text.length-1)-.5)*span*sign
      at(0,0,a,()=>g.fillText(v,0,-sign*r))
    })
  }
  arcType('NOCTURNE',202,33,1.339,1)
  arcType('OBSERVATORY',199,22,1.117,-1)
  for(const s of [-1,1])star(154*s,141,5,10,umber)
  const map=new THREE.CanvasTexture(c)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return map
}
