import * as THREE from 'three'
import { random, TAU, cos, sin } from './draft.js'
import { programme, winter } from './westBlockPosters.js'
import { engineDial } from './westBlockTelegraph.js'

// One lithographic sheet. The plates all have their own bleed, and a
// half-pixel gutter holds type when the print is seen across the avenue.
const plates={
  stardust:[0,0,1024,222],carlton:[0,224,1024,222],meter:[0,448,704,576],telegraph:[704,448,320,320],
  programme:[1024,0,512,820],winter:[1536,0,512,820],
  studio:[1024,822,512,202],tailor:[1536,822,512,202]
}

export function print(d,id,x,y,z,w,h,tone=0xffffff){
  const [u,v,r,s]=plates[id],l=(u+4)/2048,k=(u+r-4)/2048,b=1-(v+s-4)/1024,t=1-(v+4)/1024
  d.panel(x,y,z,w,h,tone,'print',[[l,b],[k,b],[k,t],[l,t]])
}

export function printCrop(d,id,vertices,samples){
  const [u,v,r,s]=plates[id]
  const uv=samples.map(([x,y])=>[(u+r*.5+x*(r*.5-2))/2048,1-(v+s*.5-y*(s*.5-2))/1024])
  d.face(vertices,0xffffff,'print',uv)
}

const navy='#081827',night='#10101e',wine='#4d1326',bronze='#8d4e37',paper='#ffebba',amber='#ffba66'
function needleScale({g,fill,line,type,disc}){
  const red='#c22827'
  const paper=g.createLinearGradient(0,0,0,576)
  ;[[0,'#ab6233'],[.135,'#ffdf9e'],[.51,'#fff2cd'],[.85,'#ffc574'],[1,'#a84932']].forEach(([t,c])=>paper.addColorStop(t,c))
  fill(paper,0,0,1024,576)
  const point=(q,r)=>[512+sin(q)*r,536-cos(q)*r]
  for(const [r,w] of [[371,8],[385,4],[467,3]]){
    for(let i=0;i<2;i++){
      g.beginPath()
      g.arc(512,536,r,(i?.442:-.991)-Math.PI/2,(i?.991:.442)-Math.PI/2)
      g.strokeStyle=i?red:navy;g.lineWidth=w;g.stroke()
    }
  }
  for(let i=0;i<=40;i++){
    const q=-.991+1.982*i/40,major=i%4===0,c=i>28?red:navy
    const [x,y]=point(q,major?431:402),[v,u]=point(q,376)
    line(c,major?7:4,x,y,v,u)
    if(major){
      const [tx,ty]=point(q,321)
      type(['−20','15','10','7','5','3','1','0','1','2','3'][i/4],tx,ty,36,66,c)
    }
  }
  for(const [x,label] of [[104,'−'],[920,'+']])type(label,x,356,56,116,red)
  type('V  U',512,362,55,209,navy,'Georgia')
  type('STARDUST',182,474,24,205,bronze)
  type('MODEL   31',842,474,24,205,bronze)
  for(const x of [80,944])for(const y of [76,493]){
    disc(bronze,x,y,18);line(navy,4,x-9,y+9,x+9,y-9)
  }
}
function sign({g,fill,line,type},star){
  const bg=g.createLinearGradient(0,0,0,222)
  bg.addColorStop(0,night);bg.addColorStop(.47,star?'#123547':'#551728');bg.addColorStop(1,navy)
  fill(bg,0,0,1024,222)
  const face=g.createLinearGradient(0,48,0,187)
  for(const [t,c] of [[0,'#ffdda1'],[.36,'#fff5c1'],[.56,'#ffc783'],[.61,'#fff7d8'],[1,'#f6a057']])face.addColorStop(t,c)
  const n=star?'STARDUST':'CARLTON',font=star?'Arial':'Georgia'
  g.save();g.translate(512,111);g.scale(1,1.16)
  for(let i=0;i<n.length;i++){
    const x=(i-(n.length-1)/2)*(star?119:135)
    type(n[i],x+1,1,153,star?111:121,bronze,font)
    type(n[i],x-1,-3,153,star?111:121,face,font)
  }
  g.restore()
  for(const y of [14,208])line(amber,4,22,y,1002,y)
}
function badge({g,fill,line,type},studio){
  fill(studio?navy:wine,0,0,512,202)
  for(const y of [14,188])line(amber,2,24,y,488,y)
  type(studio?'S T U D I O   2':'A T E L I E R',256,73,56,431,paper,'Georgia')
  type(studio?'RECORDINGS  •  BY  APPOINTMENT':'COUPE  &  RETOUCHES',256,144,24,414,amber)
}

export function printSurface(ctx){
  if(typeof document==='undefined'||!document.createElementNS)return ctx.pierSurfaces.shade
  const sheet=document.createElement('canvas')
  sheet.width=2048;sheet.height=1024
  const g=sheet.getContext('2d'),rng=random(857129)
  const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const line=(c,w,x,y,u,v)=>{
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke()
  }
  const disc=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
  const type=(t,x,y,size,width,c,family='Arial',style='bold')=>{
    g.textBaseline='middle';g.textAlign='center';g.fillStyle=c
    g.font=style+' '+size+'px '+family
    g.fillText(t,x,y,width)
  }
  const path=(c,commands,w=0)=>{
    const p=new Path2D(commands)
    if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}
    else {g.fillStyle=c;g.fill(p)}
  }
  const tools={g,fill,line,disc,type,path,rng}
  const layout={stardust:p=>sign(p,true),carlton:p=>sign(p,false),meter:needleScale,telegraph:engineDial,programme,winter,
    studio:p=>badge(p,true),tailor:p=>badge(p,false)}
  for(const [id,[x,y,w,h]] of Object.entries(plates)){
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
    fill(night,0,0,w,h)
    g.save()
    if(id==='meter')g.scale(w/1024,1)
    layout[id](tools)
    g.restore()
    g.globalAlpha=.146
    for(let j=0;j<w*h*.054;j++)fill(j%2?navy:paper,rng()*w,rng()*h,1.15,1.15)
    g.restore()
  }
  const map=new THREE.CanvasTexture(sheet)
  map.name='Grand • lithographs and glass dial stock'
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=6
  return ctx.ink(0xffffff,{map,vertexColors:true,side:THREE.DoubleSide,
    emissive:.736,lit:.291,metal:.068,rim:.108,
    scan:ctx.materials.enamel.userData?.veins,profile:[1.37,.542,.612,1.143]})
}
