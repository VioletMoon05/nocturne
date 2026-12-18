import * as THREE from 'three'
import { TAU, cos, sin, random } from './draft.js'

// One set of vitreous signs for the two ends of Star Avenue. The fare and
// seven stops match the printed pocket timetable on the pavement. The clock
// has a fixed porcelain dial and three separate hands in the world.
const plates={
  dial:[0,0,640,640],west:[640,0,1408,160],east:[640,160,1408,160],
  tickets:[640,320,704,160],transfer:[1344,320,704,160],
  outbound:[640,480,704,160],inbound:[1344,480,704,160],
  crest:[0,640,384,384],fare:[384,640,384,384],service:[768,640,384,384],
  table:[1152,640,448,384],night:[1600,640,448,384]
}
const cream='#ffdfac',gold='#efa965',green='#a6f3e3',coffee='#3e2228',ink='#120f20'

function transfers() {
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=2048;c.height=1024
  const g=c.getContext('2d'),rand=random(1915)
  function sheet(name,draw) {
    const [x,y,w,h]=plates[name]
    g.save()
    g.translate(x,y)
    g.beginPath();g.rect(0,0,w,h);g.clip()
    draw(w,h)
    g.restore()
  }
  function box(x,y,w,h,color) {
    g.fillStyle=color;g.fillRect(x,y,w,h)
  }
  function ring(x,y,r,w,color) {
    g.beginPath();g.arc(x,y,r,0,TAU)
    if(!w){g.fillStyle=color;g.fill();return}
    g.lineWidth=w;g.strokeStyle=color;g.stroke()
  }
  function type(t,x,y,w,h,col=cream,gap=0,face='Arial') {
    g.save()
    g.translate(x,y)
    g.font='bold '+h+'px '+face
    g.fillStyle=col
    const step=[...t].map(l=>g.measureText(l).width+gap)
    const length=step.reduce((a,b)=>a+b)-gap
    g.scale(w/length,1)
    let u=-length*.5
    for(let i=0;i<t.length;i++) {
      g.fillText(t[i],u,h*.351);u+=step[i]
    }
    g.restore()
  }
  function shading(w,h,base,shine) {
    const color=g.createLinearGradient(0,0,0,h)
    for(const [t,col] of [[0,base],[.21,shine],[.36,shine],[.8,base],[1,base]])color.addColorStop(t,col)
    box(0,0,w,h,color)
  }
  sheet('dial',()=>{
    const dawn=g.createRadialGradient(310,300,0,320,320,323)
    for(const [t,col] of [[0,'#fff1d2'],[.56,'#ffdd9f'],[.89,'#ffd787'],[1,'#c77247']])dawn.addColorStop(t,col)
    ring(320,320,318,0,dawn)
    for(const [r,b,col] of [[302,4,coffee],[258,3,coffee],[174,3,'#84472a'],[168,1.25,coffee],[69,2,gold],[39,5,coffee]])ring(320,320,r,b,col)
    for(let i=0;i<60;i++) {
      const a=TAU*i/60
      g.save();g.translate(320,320);g.rotate(a)
      box(i%5===0?-6:-2,-303,i%5===0?12:4,i%5===0?45:25,ink)
      if(i%5===0){
        g.beginPath();g.moveTo(-5,-165);g.lineTo(0,-112);g.lineTo(5,-165);g.fillStyle='#bc663c';g.fill()
      }
      g.restore()
      if(i%5)continue
      const n=i/5||12
      type(String(n),320+216*sin(a),320-216*cos(a),n===1?21:n>9?67:39,81,ink,-3)
    }
    type('S T A R',320,229,89,17,coffee)
    type('TRANSIT',320,415,98,18,coffee,2)
    ring(320,320,27,0,ink)
  })
  for(const west of [true,false])sheet(west?'west':'east',(w,h)=>{
    const col=west?cream:green
    shading(w,h,west?'#230f20':'#07182a',west?'#51192c':'#0d383a')
    for(const y of [12,146])box(0,y,w,2,gold)
    for(const y of [18,139])box(0,y,w,1,'#c48255')
    const text=west?'WEST STATION':'EAST GATE'
    const width=west?1307:1190
    type(text,706,87,width,119,'#060c1b',21,'Georgia')
    type(text,704,82,width,119,'#f88d50',21,'Georgia')
    type(text,704,79,width,119,col,21,'Georgia')
    if(!west)for(const s of [-1,1]) {
      g.save();g.translate(704+s*636,80);g.rotate(Math.PI*.25)
      box(-17,-17,34,34,gold);box(-11,-11,22,22,green)
      g.restore()
    }
  })
  for(const [key,text] of [['tickets','TICKETS'],['transfer','TRANSFERS'],['outbound','EASTBOUND'],['inbound','WESTBOUND']]) {
    sheet(key,(w,h)=>{
      const office=key==='tickets'||key==='transfer'
      shading(w,h,office?'#180e21':'#ac673e',office?'#312739':'#ffdc9b')
      for(const y of [15,141])box(0,y,w,4,office?gold:ink)
      type(text,352,81,office?575:614,office?114:103,office?cream:ink,14)
    })
  }
  sheet('crest',()=>{
    type('24',193,215,349,310,'#995738',-11,'Georgia')
    type('24',187,202,349,310,'#ffecb3',-11,'Georgia')
  })
  for(const fare of [false,true])sheet(fare?'fare':'service',(w,h)=>{
    const back=fare?'#531126':'#092133'
    const accent=fare?cream:green
    box(0,0,w,h,back)
    g.strokeStyle=gold;g.lineWidth=7;g.strokeRect(17,17,350,350)
    g.lineWidth=2;g.strokeRect(26,26,332,332)
    for(const i of [94,101,284,291])box(48,i,288,3,gold)
    type(fare?'S I N G L E':'S E R V I C E',192,61,263,39,accent)
    type(fare?'10¢':'24',192,189,268,185,accent,-6,'Georgia')
    type(fare?'F A R E':'A L L   N I G H T',192,325,fare?175:272,34,accent)
  })
  sheet('table',(w,h)=>{
    shading(w,h,'#c88359','#ffe1ad')
    box(15,16,418,89,coffee)
    type('STAR AVENUE',224,49,357,48,cream,3,'Georgia')
    type('LINE 24     •     ALL NIGHT SERVICE',224,87,352,21,cream)
    box(42,132,5,217,coffee)
    const route=['WEST 144','WEST 96','MONARCH','OPAL ROOM','THE ROYALE','EAST 96','EAST 144']
    for(const [k,t] of route.entries()){
      const y=133+35*k
      ring(45,y,11,0,coffee);ring(45,y,5.5,0,cream)
      type(t,234,y,t.length*23,32,coffee,6)
      box(80,y+16,337,1,'#683522')
    }
  })
  sheet('night',(w,h)=>{
    const sky=g.createLinearGradient(48,50,408,361)
    sky.addColorStop(0,'#0c2431');sky.addColorStop(.42,'#247883');sky.addColorStop(1,'#142443')
    box(0,0,w,h,'#e5b376')
    box(13,13,w-26,h-26,sky)
    ring(312,113,75,0,'#f7dd9b')
    for(let i=0;i<14;i++) {
      const x=18+i*31,y=87+Math.round(rand()*122)
      box(x,y,30,290-y,ink);box(x+5,y-12,22,12,ink);box(x+9,y-18,14,6,ink)
      for(let k=0;k<3;k++)for(let j=y+9;j<249;j+=19)if(rand()>.45)box(x+5+k*7,j,3,10,gold)
    }
    box(14,264,420,106,'#691e26')
    type('MIDNIGHT',224,302,354,67,cream,2,'Georgia')
    type('S P E C I A L',224,346,259,28,gold)
    type('L I N E   2 4',109,52,142,29,cream)
    for(const i of [246,253,260])box(16,i,416,3,cream)
  })
  // Break up the highlights on the old enamel. Keep the cut-out edges
  // transparent so the relief under the type remains visible.
  for(let j=0;j<17500;j++)box(rand()*2048,rand()*1024,1+rand()*3,1+rand()*2,j%2?'#2b1a2514':'#ffefd021')
  const map=new THREE.CanvasTexture(c)
  map.name='Line 24 • enamel and porcelain'
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=5
  return map
}

export function transitInk(ctx) {
  ctx.materials.transfers=ctx.ink(0xffffff,{map:transfers(),emissive:.95,alphaTest:.35,vertexColors:true})
}

export function plaque(d,key,x,y,z,w,h,color=0xffffff) {
  const [a,b,l,t]=plates[key],u=(a+4)/2048,v=1-(b+t-4)/1024,r=(a+l-4)/2048,s=1-(b+4)/1024
  d.panel(x,y,z,w,h,color,'transfers',[[u,v],[r,v],[r,s],[u,s]])
}
