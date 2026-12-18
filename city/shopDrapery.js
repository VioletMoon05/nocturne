import * as THREE from 'three'
import { random, TAU, cos, sin } from './draft.js'

// These are the back rooms glimpsed through the displays. A cabinet is
// four metres tall, with the lamps and counters on a separate nearer plane.
// Keep clear margins at each side so a shop can be lined with mirrors.
export function displays() {
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=1280;c.height=1296
  const g=c.getContext('2d'),rand=random(918244)
  const ebony='#1c1425',umber='#57323b',ink='#171429',walnut='#8a4941'
  const honey='#ffa964',gilt='#ffe4aa',ivory='#fff7d6',fern='#335a5e'
  const cloth=['#91394a','#262541','#bd6b54',fern,'#81747a','#472837']
  const stain=['#603949','#563440','#382740','#3e5053','#482435','#4d3036','#362941','#5e2841']
  const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
  const oval=(x,y,u,v,col,a=0)=>{
    g.fillStyle=col;g.beginPath();g.ellipse(x,y,u,v,a,0,TAU);g.fill()
  }
  const path=(col,n,...points)=>{
    g.beginPath()
    for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
    if(n){g.lineWidth=n;g.strokeStyle=col;g.stroke()}
    else{g.fillStyle=col;g.fill()}
  }
  const blend=(x,y,u,v,...tones)=>{
    const s=g.createLinearGradient(x,y,u,v)
    tones.forEach((tone,i)=>s.addColorStop(i/(tones.length-1),tone))
    return s
  }
  const pool=(x,y,r,col)=>{
    const s=g.createRadialGradient(x,y,.01,x,y,r)
    s.addColorStop(0,col);s.addColorStop(1,col.slice(0,7)+'00')
    box(x-r,y-r,2*r,2*r,s)
  }
  const edge=(x,y,w,h,col,weight=1)=>{
    g.strokeStyle=col;g.lineWidth=weight;g.strokeRect(x,y,w,h)
  }
  const ledge=(x,y,w)=>{
    box(x,y,w,8,ebony);box(x,y,w,2,walnut)
    box(x,y+1,w,.74,honey);box(x,y+8,w,13,blend(x,y+8,x,y+21,'#160c2497','#130e1800'))
  }
  function potted(x,y,h,count,flowers) {
    for(let k=0;k<count;k++){
      const i=rand()-.5,t=x+i*h*.81,b=y-h*(.75+rand()*.452-Math.abs(i)*.613)
      path(fern,1,x,y,t,b)
      for(let j=0;j<6;j++){
        const u=.11+j*.164,a=j%2===0?1:-1
        oval(t*u+x*(1-u)+a*5,y+u*(b-y)+4,3+rand()*3,7+rand()*5,
          rand()<.5?'#204243':'#728963',i+a*.984)
      }
      if(flowers)for(let j=0;j<5;j++){
        const a=j*TAU/5
        oval(t+4*sin(a),b+3*cos(a),3.1,5.8,j%2?ivory:'#ca6748',-a)
      }
    }
    oval(x,y,14,3,gilt);box(x-12,y,24,14,blend(x-12,0,x+12,0,ebony,fern,'#94654e',ebony))
    box(x-12,y+4,24,1,honey)
  }
  function library(x,y,w,discs) {
    let u=x+4
    while(u<x+w-14){
      const b=rand()*(discs?3:6)+4,h=discs?42+rand()*3:31+rand()*21
      const c=cloth[Math.floor(rand()*cloth.length)]
      box(u,y-h,b-.42,h,c);box(u,y-h,.8,h,'#e4a16b67')
      box(u+1,y-h+3,b-2,1,rand()<.7?honey:walnut)
      if(!discs){
        box(u,y-5,b,1,walnut);box(u+1,y-h+6,b-2,.8,gilt)
        box(u+b*.5,y-h+10,.94,h*.31,honey)
      }
      u+=b
    }
    if(discs)for(const k of (w<115?[0]:[0,1])){
      const a=x+4+rand()*(w-56)*.25+k*(w-56)*.71
      const style=(Math.floor(y/65)+k*2)%4
      g.save()
      g.translate(a+23,y-24)
      g.rotate(k?.076:-.033)
      box(-23,-23,46,47,cloth[style]);edge(-21,-21,42,42,honey,.7)
      if(style===1){
        // A small run of the tram jacket behind the listening booth.
        oval(6,-6,12,12,gilt)
        for(let i=0;i<9;i++)box(-19+i*4.16,-8+7*sin(i*.997),4,19,ebony)
        box(-16,-1,22,9,honey)
        for(let i=0;i<5;i++)box(-14+i*4,1,2.89,4,ebony)
        box(-20,9,40,11,ink)
        box(-14,13,28,1.8,ivory);box(-10,17,20,.79,honey)
      }else if(style===0){
        oval(5,-1,14,14,gilt)
        oval(7,-3,8,7,ink);oval(6,9,10,9,ink)
        path(ink,2.46,10,-17,6,7)
        for(let j=0;j<3;j++)box(-16,-13+4*j,9-j,1.76,honey)
      }else{
        oval(0,0,17,17,ebony);oval(0,0,6,6,k?honey:gilt)
        oval(0,0,1,1,ebony)
      }
      g.restore()
    }
  }
  function hanging(x,y,w) {
    box(x,y,w,2,honey)
    for(let i=0;i<15;i++){
      const u=x+7+i*(w-25)/15,h=57+rand()*21,c=cloth[Math.floor(rand()*6)]
      box(u-1,y+7,13,79,'#160c1e71')
      path(gilt,.87,u,y+10,u+4,y,u+6,y,u+5,y+5)
      path(c,0,u-7,y+18,u,y+9,u+9,y+15,u+15,y+h,u-3,y+h)
      path('#ffbd807a',1.35,u-6,y+19,u+1,y+14,u+6,y+h)
      path('#1c1524a0',2,u-1,y+18,u+2,y+h)
      path(ebony,0,u-3,y+15,u+1,y+9,u+5,y+16,u+1,y+30)
      path('#f7d6a3a8',.841,u+1,y+12,u+5,y+16,u+1,y+31)
      for(let j=0;j<3;j++)oval(u+2+j*.6,y+31+j*8,.592,.832,honey)
      if(i===4||i===9){
        path(gilt,.55,u,y+9,u-4,y+25)
        path(gilt,0,u-6,y+24,u-2,y+25,u-3,y+31,u-7,y+30)
      }
    }
  }
  function wireless(x,y,k) {
    g.save()
    g.translate(x,y)
    const size=[.803,.759,.928][k%3],unit=k===0||k===3
    g.scale(unit?size:.63+size*.589,size)
    oval(1,-2,31,4,'#110d1685')
    const burr=blend(-22,0,21,0,ebony,walnut,'#8d5342','#533734',ebony)
    if(unit) {
      oval(0,-38,24,21,ebony);oval(0,-38,21,17,burr)
      box(-24,-38,48,38,ebony);box(-21,-38,42,35,burr)
      for(let j=-4;j<=4;j++){
        const t=-54+j*j*.586
        box(3*j-1,t,2,-t-19,ink)
      }
      oval(0,-14,8,8,ink);oval(0,-14,5,5,honey)
      for(const a of [-15,15])oval(a,-11,2.3,2.3,ebony)
    } else {
      box(-24,-34,48,34,ebony);box(-22,-32,44,28,burr)
      edge(-21,-31,42,26,'#a16c45',.8)
      box(-16,-28,32,8,ink);box(-14,-26,29,2,honey)
      oval(6,-13,7,7,umber);oval(6,-13,5,5,ink)
      for(let j=0;j<5;j++)box(-16,-18+j*2.4,13,1,ebony)
    }
    box(-25,-4,50,2,'#936044');box(-27,-2,54,2,ink)
    g.restore()
  }
  function sorter(x,y,w,n){
    const l=w/n
    for(let i=0;i<n;i++){
      const a=x+i*l
      box(a,y-39,l-2,36,ebony)
      box(a,y-37,l-2,32,blend(a,y-37,a,y-5,ink,umber))
      for(let j=0;j<5;j++){
        const u=a+4+rand()*2,t=y-10-4*j,b=l-13+rand()*4
        box(u,t,b,3,rand()<.5?'#8d5142':'#c88563')
        box(u+1,t,b-2,1,'#f9c386')
      }
      box(a,y-38,3,38,walnut)
      box(a+1,y-34,1,31,honey)
      box(a+4,y-6,l-9,4,umber)
    }
  }
  function dispatch(){
    // Clocks above the pigeonholes keep three different hours.
    for(let i=0;i<3;i++) {
      const x=73+i*85,y=125
      oval(x,y,35,35,ebony);oval(x,y,33,33,honey)
      oval(x,y,31,31,umber);oval(x,y,29,29,gilt)
      for(let k=0;k<12;k++){
        const a=k*TAU/12
        path(ebony,k%3?.96:2.1,x+cos(a)*23,y+sin(a)*23,x+cos(a)*27,y+sin(a)*27)
      }
      const t=[-.742,.771,2.457][i]
      path(ink,2.4,x+cos(t)*17,y+sin(t)*17,x,y,x-11,y-18)
      box(x-11,y+39,22,3,honey)
    }
    for(let j=0;j<3;j++){
      const y=231+j*45
      sorter(35,y,253,7)
      ledge(29,y,260)
    }
    box(26,178,268,8,umber);box(28,178,264,1,honey)
  }
  // Layers of moiré silk, tortoiseshell trim and a deep gilded reveal.
  function theatre(index,accent) {
    const curtains=index===0||index===7
    const mirror=blend(60,322,211,112,'#795357','#f0b887','#914d47','#432e49','#a57358')
    box(0,0,320,432,blend(0,0,0,422,ink,accent,'#875552',accent,ebony))
    for(let x=0;x<320;x+=12)box(x,0,2,411,'#250f182a')
    if(curtains||index===3) {
      for(const r of [119,115,109,107,103]) {
        const c=r===103?mirror:r%3===1?ebony:honey
        oval(160,202,r,r*1.27,c);box(160-r,202,2*r,197,c)
      }
      for(let j=0;j<8;j++)box(69+j*24,213,1,146,'#321a3877')
      if(index===3) {
        for(let j=0;j<9;j++)path(ebony,1.9,160,199,160+102*cos(j*Math.PI/8),199-129*sin(j*Math.PI/8))
        box(57,196,206,5,ebony)
        for(const y of [220,281,344]){
          for(let j=0;j<5;j++)potted(79+j*41,y-16,27+rand()*44,6,j%2)
          ledge(48,y,225)
        }
      } else {
        pool(165,181,114,'#e7b07d')
        hanging(69,211,182);ledge(57,293,206)
        for(const s of [-1,1])for(let j=0;j<19;j++){
          const x=160+s*(153-j*5),t=(j%3)*1.37,k=Math.sin(t)
          const c=j%3===0?'#36202b':j%3===1?index===0?'#a83f48':'#457078':accent
          const w=(x-160)*.711
          path(c,0,x,78,x+8*s,78,x+8*s+w*.317,192,x+s*14+w*.313,355,x-s*6,355,x+w*.334,193)
          path('#eaa06055',1,x,97,x+w*.337,197,x+6*s,357)
          if(k>.7)box(x,100,6,3,honey)
        }
      }
    } else {
      box(24,81,272,286,blend(0,81,0,365,ebony,accent,ebony))
      if(index===6)dispatch()
      else if(index===1){
        hanging(38,151,236);hanging(44,263,235)
        for(let k=0;k<6;k++)for(let j=0;j<3;j++) {
          box(33+k*42,132-9*j,39,8,cloth[(k*7+j)%6])
          box(35+k*42,132-9*j,33,1.2,honey)
        }
        ledge(28,141,264);ledge(28,250,264)
      } else {
        for(let j=0;j<4;j++){
          const y=153+j*65
          if(index===4&&j%2===1) {
            wireless(j===1?60:193,y,j===1?3:1)
            wireless(j===1?117:251,y,j===1?4:0)
            library(j===1?167:29,y,112,false)
          }else library(31,y,256,index===2)
          ledge(18,y,284)
        }
        if(index===5){
          // The bookseller's rolling ladder sits in front of the stacks.
          g.save()
          g.translate(201,80);g.rotate(-.113)
          box(-11,13,51,249,'#120e1f35')
          for(const a of [0,33]){
            box(a,0,5.7,273,ebony);box(a+1,0,3.2,273,walnut)
            box(a+1,0,1,273,honey)
            oval(a+3,10,4.7,4.7,gilt)
          }
          for(let j=0;j<11;j++){
            const t=27+j*22
            box(5,t,28,6,ebony);box(4,t,30,3.8,walnut);box(4,t,30,.91,honey)
          }
          g.restore()
        }
      }
      for(const x of (index===6?[24,285]:[24,148,285])) {
        box(x,70,13,289,ebony);box(x,73,3,287,walnut);box(x+1,73,1,287,honey)
      }
    }
    for(const s of [-1,1]){
      const x=160+s*148
      box(x-7,26,14,372,ebony);box(x-5,32,3,369,honey)
      pool(160+s*87,152,139,'#ffd49529')
    }
    ledge(0,67,320);ledge(4,355,313)
    box(0,0,320,423,blend(0,27,0,407,'#06051afe','#230e1527','#3e212d18','#160820c0'))
    for(let j=0;j<1658;j++)box(rand()*320,rand()*431,.52+rand()*1.9,rand()*1.21+.32,j%2?'#ffd7a425':'#250c2737')
  }
  function counter(index){
    const x=37+rand()*44,w=172+rand()*57,y=index===5?312:336+rand()*41
    box(x,y,w,138,blend(x,0,x+w,0,ebony,umber,walnut,ebony))
    for(let n=0;n<3;n++)edge(x+7+n*(w-10)/3,y+8,(w-10)/3-5,75,honey,.9)
    if(index===0||index===1||index===3||index===7){
      potted(x+w*.717,y-14,68+rand()*24,index===3?19:7,true)
      for(let i=0;i<4;i++){
        box(x+21+i*3,y-9-9*i,62,9,cloth[i]);box(x+44+i*3,y-9-9*i,3,9,gilt)
      }
    }else if(index===6)sorter(x+6,y,w-9,5)
    else if(index===4){wireless(x+62,y,1);library(x+w-86,y,71,true)}
    else library(x+22,y,w-42,index===2)
    ledge(x-3,y,w+6)
  }
  for(let index=0;index<16;index++) {
    const near=index>=8, row=Math.floor(index/4),i=index%8
    const x=index%4*320,y=near?864+(row-2)*216:row*432
    g.save();g.translate(x,y)
    g.beginPath();g.rect(0,0,320,near?216:432);g.clip()
    if(near){g.translate(0,-216);counter(i)}
    else theatre(i,stain[i])
    g.restore()
  }
  const texture=new THREE.CanvasTexture(c)
  texture.colorSpace=THREE.SRGBColorSpace
  texture.anisotropy=2
  return texture
}
