import * as THREE from 'three'
import { random, TAU } from './draft.js'

const W=960,H=576
const cut={
  front:[8,8,266,356],arts:[285,8,266,356],flyer:[562,8,198,259],
  left:[562,277,198,86],right:[8,375,196,86],transfer:[8,472,196,94],
  arcadia:[215,375,89,191],oak:[315,375,99,191],fan:[424,375,115,191],
  silt:[550,375,210,88],chaff:[550,473,210,93],
  table:[769,8,182,268],notices:[769,288,182,278]
}
export function galley(id,u,v) {
  const [x,y,w,h]=cut[id]
  return [(x+1+u*(w-2))/W,1.-(y+1+v*(h-2))/H]
}

// Print a second, water-stained copy of the physical sheets at the Herald.
// The two sides follow a night on Star Avenue, from the news about the
// all-night service to the review outside the theatre.
export function streetProof(ctx) {
  if(typeof document==='undefined'||typeof Path2D==='undefined')return null
  const source=ctx.scene.getObjectByName('Herald • the late edition')?.userData.imprint?.map?.image
  const plate=document.createElement('canvas')
  plate.width=W;plate.height=H
  const g=plate.getContext('2d'),rand=random(238174)
  const black='#131920',cream='#f5e6bc',wine='#852837',forest='#184849',gold='#d99351'
  const box=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const path=(c,d,width)=>{
    const p=new Path2D(d)
    if(width){g.lineWidth=width;g.strokeStyle=c;g.stroke(p)}
    else{g.fillStyle=c;g.fill(p)}
  }
  const oval=(c,x,y,rx,ry=rx,angle=0)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,angle,0,TAU);g.fill()
  }
  const type=(str,x,y,size,w,c,font='Arial')=>{
    g.font='bold '+size+'px '+font
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(str,x,y,w)
  }
  function damp(w,h) {
    // Absorbed ink darkens the folded edges and little crescent waterlines.
    g.globalCompositeOperation='source-atop'
    const v=g.createLinearGradient(0,0,w*.18,h)
    v.addColorStop(0,'#4f392b8c');v.addColorStop(.16,'#44222f29')
    v.addColorStop(.72,'#53444914');v.addColorStop(1,'#170e21a4')
    box(v,0,0,w,h)
    for(let i=0;i<11;i++) {
      const x=rand()*w,y=(rand()>.5?.953:.04)*h
      const r=rand()*.252*w
      oval('#3d312a19',x,y,r,r*.73)
      oval('#734a341a',x+1,y,r*.916,r*.7)
    }
    for(let i=0;i<w*h/111;i++)box(i%3?'#23192136':'#f4dfbc42',w*rand(),h*rand(),.66+2.7*rand(),1.26*rand())
  }
  function frame(id,draw,age=true) {
    const [x,y,w,h]=cut[id]
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
    draw(w,h)
    if(age)damp(w,h)
    g.restore()
  }
  function paper(w,h,inside) {
    const tears=inside?'M0 6 L83 2 L87 7 L90 1 L264 4 L259 105 L264 157 L258 216 L239 220 L245 227 L225 232 L215 256 L181 264 L184 269 L100 311 L73 304 L68 315 L21 327 L5 337 Z':
      'M3 3 L148 7 L155 17 L156 5 L232 3 L239 8 L263 6 L260 192 L236 195 L245 202 L260 206 L254 340 L217 350 L183 342 L112 351 L67 340 L65 325 L60 344 L1 349 L6 201 L3 198 Z'
    g.clip(new Path2D(tears))
    box('#eed8b4',0,0,w,h)
    if(source)g.drawImage(source,inside?546:10,10,516,688,0,0,w,h)
    else {
      type('The Herald',w/2,35,49,w-20,black,'Georgia')
      box(black,8,62,w-16,3)
      type(inside?'A NEW STAR AT THE ROYALE':'CITY STAYS AWAKE',w/2,92,29,w-21,black)
      for(let j=0;j<4;j++)for(let i=0;i<49;i++)box(black,12+62*j,122+4*i,46+rand()*11,1.61)
    }
    box('#71534459',121,0,8,h);box('#ffe6b882',129,0,3,h)
    box('#3f272844',0,169,w,4);box('#f5ebbd73',0,173,w,2)
    // A dark tide line runs down one edge of the fold.
    path('#463b3633','M261 0 L260 321 Q246 303 201 309 Q183 274 225 224 Q185 178 239 144 Q246 93 214 61 Z')
    for(let i=0;i<86;i++)oval('#26202850',228+28*rand(),h*rand(),.9+rand(),.65+rand())
  }
  frame('front',(w,h)=>paper(w,h,false))
  frame('arts',(w,h)=>paper(w,h,true))
  // An inexpensive two-colour insert distributed on the last tram.
  frame('flyer',(w,h)=>{
    g.clip(new Path2D('M5 2 L194 6 L193 196 L187 217 L157 220 L153 225 L129 223 L122 247 L100 247 L88 253 L45 242 L0 252 Z'))
    box(cream,0,0,w,h)
    box(wine,8,9,w-16,228);box(cream,12,13,w-24,220);box(black,16,17,w-32,211)
    oval(gold,98,114,72)
    for(let i=0;i<19;i++) {
      g.save();g.translate(98,117);g.rotate(i*TAU/19)
      path(wine,'M0 1 L-8 69 L4 69 Z');g.restore()
    }
    path(black,'M47 184 L49 105 L64 87 L129 85 L152 100 L154 178 L145 192 H48 Z')
    box(cream,64,95,70,15);type('24',99,103,15,34,black)
    box(cream,55,114,86,34);box(forest,57,116,82,30)
    for(let i=1;i<=2;i++)box(black,54+i*28,113,5,36)
    for(const y of [153,158,173])box(gold,56,y,85,1.55)
    oval(gold,99,165,13);oval(cream,99,165,8)
    type('MIDNIGHT',98,35,29,154,cream,'Georgia')
    type('L I N E    2 4',98,62,16,138,black)
    type('STAR AVENUE',99,196,24,149,cream)
    type('ALL NIGHT  •  EVERY NIGHT',99,218,9,138,gold)
    path('#35293072','M8 186 L191 168',3)
  })
  // As the corner lifts the fare and line number on the reverse face
  // the footpath. A little of the cover ink shows through the wet stock.
  frame('table',(w,h)=>{
    box('#ebd8a4',0,0,w,h)
    box(wine,4,5,w-8,104);box(cream,8,9,w-16,96);box(wine,11,12,w-22,90)
    oval(cream,56,59,33)
    type('24',56,60,43,55,wine,'Georgia')
    type('10¢',123,52,37,57,cream)
    type('S I N G L E',123,78,10,60,cream)
    type('STAR AVENUE',91,126,19,143,wine,'Georgia')
    box(wine,18,142,w-36,2)
    for(let k=0;k<7;k++){
      const y=151+14*k
      if(k<6)box(wine,35,y,1.8,14)
      oval(wine,36,y,4.2)
      type(['WEST 144','WEST 96','MONARCH','OPAL ROOM','THE ROYALE','EAST 96','EAST 144'][k],104,y,10,100,wine)
    }
    box(wine,18,245,w-36,1)
  })
  frame('notices',(w,h)=>{
    box('#c5b091',0,0,w,h)
    type('The Herald',w/2,26,31,w-16,black,'Georgia')
    box(black,10,47,w-20,2)
    type('P E R S O N A L S',w/2,62,11,w-18,black)
    for(let j=0;j<3;j++)for(let k=0;k<53;k++){
      box('#2b2224',12+55*j,74+k*3.7,k%11===0?34:36+12*rand(),k%11===0?2.2:1.3)
    }
  })
  for(const id of ['left','right','transfer'])frame(id,(w,h)=>{
    const travel=id==='transfer',hue=travel?forest:wine
    box(travel?'#dfd794':'#e3b67a',0,0,w,h)
    box(hue,4,5,w-8,h-10);box(cream,7,8,w-14,h-16)
    box(hue,10,11,123,28)
    type(travel?'LINE 24':'ROYALE',72,26,24,111,cream,'Georgia')
    type(travel?'RETURN':'ADMIT ONE',72,51,16,107,hue)
    type(travel?'STAR   AVENUE':'S T A L L S     •     25¢',71,68,10,94,black)
    type(travel?'10¢':id==='left'?'C14':'C15',163,44,23,41,hue)
    for(let i=0;i<12;i++)box(hue,136,7+i*6,1.5,3.6)
    g.save();g.globalCompositeOperation='destination-out'
    oval(black,0,h*.5,11);oval(black,w,h*.5,11)
    oval(black,id==='left'?48:109,65,4.8)
    if(id==='right')path(black,'M191 -1 L170 13 L181 18 L169 26 L180 31 L170 38 L177 43 L174 84 L205 87 L205 0 Z')
    g.restore()
  })
  frame('arcadia',(w,h)=>{
    box(cream,0,0,w,h);box(forest,5,4,w-10,h-8)
    for(let i=0;i<9;i++)box(gold,14+i*7,35-18*Math.sin(i*Math.PI/8),3,37)
    path(cream,'M8 41 Q24 39 44 51 Q65 38 81 41 L76 70 Q53 69 44 80 Q30 68 11 70 Z')
    path(black,'M44 53 L44 75',2)
    type('ARCADIA',44,103,19,74,cream,'Georgia')
    type('BOOKS',44,123,12,58,gold)
    for(const y of [141,149,157])box(cream,21,y,47,1.6)
  })
  for(const id of ['oak','fan'])frame(id,(w,h)=>{
    const fan=id==='fan'
    const dye=g.createLinearGradient(0,0,w,h)
    dye.addColorStop(0,fan?'#e8b447':'#c26229');dye.addColorStop(1,fan?'#88532b':'#542429')
    path(dye,fan?'M57 151 L21 109 L9 97 L11 81 L5 72 L7 54 L18 57 L16 41 L29 32 L26 21 L46 19 L52 8 L58 41 L69 16 L88 21 L92 35 L101 40 L96 54 L110 64 L106 84 L94 86 L98 96 Z':
      'M50 165 Q35 140 27 141 L19 128 L23 112 L5 99 Q0 80 19 88 Q27 84 10 61 Q8 42 26 52 L39 62 Q23 31 37 28 L47 29 L53 5 Q66 22 67 38 Q61 50 81 38 Q93 36 91 51 L75 78 Q92 66 96 78 L79 103 L88 113 L72 137 Z')
    path('#d5a558','M50 187 Q56 162 51 128 T53 29',2.6)
    for(const s of [-1,1])for(let i=0;i<4;i++)path('#f5cd7e9f','M52 '+(141-i*21)+' l'+s*(33-i*3)+' -38',1.4)
    g.globalCompositeOperation='source-atop'
    path('#6b232934','M51 13 L52 164 L0 145 L0 11 Z')
    for(let i=0;i<38;i++){
      const x=rand()*w,y=rand()*h
      oval('#5d27285c',x,y,1+rand()*3.8,rand()*4)
      if(i%5===0)oval('#f6cc919e',x+.7,y-1.5,1.25,.9)
    }
  })
  for(const id of ['silt','chaff'])frame(id,(w,h)=>{
    for(let i=0;i<57;i++){
      const x=rand()*w,y=h*(.24+.52*rand())
      const shade=rand()
      for(let j=0;j<6;j++) {
        const r=rand()**3*3.1+.4
        const u=x+rand()*22-11,v=y+rand()*15-8
        oval('#231c24ab',u,v,r*1.56,r)
        oval(shade>.67?'#b37b46cd':shade>.36?'#563b30c4':'#58454181',u,v-r*.36,r*1.39,r*.8,rand())
        if(j===1)oval('#dfbb75c2',u-.32,v-r*.57,r,.45)
      }
    }
  },false)
  const map=new THREE.CanvasTexture(plate)
  map.name='Star Avenue • wet print and fallen leaves'
  map.anisotropy=4
  map.colorSpace=THREE.SRGBColorSpace
  return map
}
