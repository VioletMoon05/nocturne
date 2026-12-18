import * as THREE from 'three'
import { TAU, cos, sin, random } from './draft.js'

// The frieze, two iron-and-glass panels and the price boards share one plate.
// Press marks are in scene units. The tape is a separate repeatable strip.
export function print(w,h,draw){
  const opts={side:THREE.DoubleSide,vertexColors:true,toneMapped:false}
  if(typeof document==='undefined'||!document.createElementNS)return new THREE.MeshBasicMaterial(opts)
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  const g=c.getContext('2d',{alpha:false})
  draw(g)
  const map=new THREE.CanvasTexture(c)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=6
  map.wrapS=THREE.RepeatWrapping
  return new THREE.MeshBasicMaterial({...opts,map})
}

export function tools(g) {
  function pen(c,w,...args) {
    g.beginPath();g.moveTo(args[0],args[1])
    for(let i=2;i<args.length;i+=2)g.lineTo(args[i],args[i+1])
    g.lineWidth=w;g.strokeStyle=c;g.stroke()
  }
  function poly(c,...args) {
    g.beginPath();g.moveTo(args[0],args[1])
    for(let i=2;i<args.length;i+=2)g.lineTo(args[i],args[i+1])
    g.closePath();g.fillStyle=c;g.fill()
  }
  function rect(c,...args){g.fillStyle=c;g.fillRect(...args)}
  function ring(c,x,y,r,w){
    g.beginPath();g.arc(x,y,r,0,TAU)
    if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
    else{g.fillStyle=c;g.fill()}
  }
  function label(c,size,x,y,chars,max,track=0,style='serif',weight=500){
    g.font=weight+' '+size+'px '+style
    g.textAlign='center'
    g.textBaseline='middle'
    g.letterSpacing=track+'px'
    g.fillStyle=c
    g.fillText(chars,x+track*.5,y,max)
  }
  function fade(y,h,...colors){
    const f=g.createLinearGradient(0,y,0,y+h)
    colors.forEach((col,j)=>f.addColorStop(j/(colors.length-1),col))
    return f
  }
  return {pen,poly,rect,ring,label,fade}
}

const paper='#eeb36e', sun='#fff2bc', edge='#142333', noir='#0b111e'
function port(g){
  const {pen,poly,rect,ring,fade}=tools(g),r=random(1911)
  g.save()
  g.beginPath();g.rect(0,0,1024,1024);g.clip()
  rect(fade(0,885,'#142037','#115061','#cf9660','#3c3841'),0,0,1024,1024)
  // Sun on the river, with lead strips running in and out of the rays.
  const x=462,y=497
  for(let i=-21;i<=21;i++) {
    const a=i*.092,b=a+.051,u=k=>x+1016*sin(k),v=k=>y-1016*cos(k)
    poly(i%2?'#f3aa5730':'#f9dd9372',x,y,u(a),v(a),u(b),v(b))
    pen(edge,3,x,y,u(a),v(a))
  }
  for(const h of [171,183,196,242,327,450,477,602]) {
    ring(h===171?sun:edge,x,y,h,h===171?0:6)
    ring(paper,x,y,h+4,2)
  }
  for(const [dy,w] of [[183,62],[220,141],[244,93],[313,127],[415,155]]){
    for(const s of [-1,1]){
      const l=x+s*(197+r()*230)
      for(let j=0;j<3;j++)pen('#f5cf9d',5-j,l-j*35,dy+j*11,l+w+j*27,dy+j*11)
    }
  }
  for(let i=0;i<3;i++){
    const z=49+53*i
    pen(edge,3,603+z*.84,287-z*.46,615+z*.84,297-z*.46,639+z*.84,277-z*.46)
  }
  for(let i=0;i<27;i++){
    const a=i*43-20,b=333-207*sin((i+.5)/26*Math.PI)+196*r()
    const h=837-b
    rect('#0b2231',a,h,65,b)
    rect(i%3===0?'#3f6b6a':'#3d464f',a+3,h+2,59,b-4)
    for(let j=1;j<3;j++)rect('#e49f64',a+14*j,h,3,b)
  }
  for(const [a,b,u] of [[225,528,108],[779,379,126],[890,279,86],[302,304,48],[115,358,72],[734,254,63],[606,218,40],[450,231,64]]){
    const h=832-b
    for(let j=0;j<5;j++){
      const w=u*(.5-j*.076),v=h+u*(.79-j*.194)
      rect(edge,a-w,v,w*2,832-v)
      rect(fade(v,b,'#704337','#0b1829'),a-w+4,v+3,w,822-v)
      pen(paper,3,a-w,v+35,a-w,v,a+w,v)
      for(let k=0;k<7;k++){
        rect(k%2?paper:'#e6834e',a-w+4,v+12+33*k,2.5,15+5*r())
      }
    }
    poly(edge,a-u*.18,h+13,a,h-u*.51,a+u*.18,h+13)
    rect(paper,a,h-u*.75,2.8,b*.8)
  }
  rect(fade(773,251,'#b09461','#14646a','#081b33'),0,773,1024,251)
  for(let i=0;i<128;i++)rect(i%3?edge:paper,1024*r(),774+204*r(),r()*88,r()*5+2)
  rect(edge,0,712,1024,12)
  for(let i=0;i<24;i++)rect(edge,50*i,681,4,33)
  for(const a of [0,196,392,588,784,980]){
    pen(edge,22,a,803,a,734,a+24,715,a+106,708,a+166,721,a+185,740,a+185,803)
  }
  poly(noir,162,804,801,804,766,871,251,871)
  poly('#b35c3b',179,820,785,820,785,827,195,827)
  for(let i=0;i<3;i++) {
    const a=300+104*i
    rect(noir,a,735-i*5,48,85)
    rect('#ac5036',a+2,745-i*5,44,24)
    rect('#ddc897',a+4,748-i*5,9,20)
    pen(noir,7,a+94,776,a+94,684)
  }
  for(let i=0;i<33;i++)rect(paper,247+15*i,836,5,6)
  for(let i=0;i<3;i++) {
    const v=i*16+10
    pen(edge,9,v,965-v,v,950,1024-v,950,1024-v,v,v,v,v,954)
    for(const a of [85,941])pen(edge,5,a,v,a,1013-v)
  }
  g.restore()
}

function guilloche(g){
  g.save()
  g.translate(1536,512)
  const {rect,ring,poly}=tools(g)
  rect('#0d2330',-512,-512,1024,1024)
  for(let j=0;j<66;j++) {
    const a=TAU*j/66,b=a+.067
    poly(j%3?'#21433f':'#3b5648',0,0,760*cos(a),760*sin(a),760*cos(b),760*sin(b))
    ring(j%3===0?'#d69246':'#885a37',0,0,390+j,1.5)
  }
  for(let i=0;i<48;i++){
    g.rotate(TAU/48)
    for(let j=0;j<5;j++){
      g.beginPath()
      g.ellipse(256,0,163+j*9,42+j*8,0,0,TAU)
      g.strokeStyle=j%2?'#efd199':'#724a3d'
      g.lineWidth=2;g.stroke()
    }
  }
  ring(edge,0,0,284)
  ring('#985036',0,0,271)
  ring('#1e3f45',0,0,258)
  for(let i=0;i<16;i++){
    g.rotate(TAU/16)
    const r=i%4?i%2?133:211:250
    poly(paper,0,0,-41,43,0,r)
    poly('#97462d',0,0,41,43,0,r)
  }
  ring(sun,0,0,62)
  ring(edge,0,0,58,5)
  g.restore()
}

function quotations(g,y){
  const {pen,rect,label}=tools(g),r=random(31)
  rect('#091622',0,y,2048,768)
  const words=['NORTH STAR','SUCRE','ORPHEUM','MARLOWE','CROWN','ROYAL','MERCER','MOON','MADISON','ATLAS','SEABOARD','WATERLOO']
  for(let i=0;i<4;i++){
    const u=512*i
    label(paper,40,u+256,y+52,['INDUSTRIAL','SHIPPING','MINERALS','RAILWAYS'][i],424,6)
    for(let j=0;j<12;j++){
      const h=y+108+53*j,up=r()<.56
      rect(j%2?'#121e2b':'#0c1722',u,h-18,512,51)
      pen('#37333a',2,u,h-18,u+504,h-18)
      label('#ccb493',30,u+139,h+8,words[(j+5*i)%12],218,2,'serif',500)
      label(up?'#9ad6bd':'#d87553',32,u+343,h+6,(up?'▲ ':'▼ ')+(16+~~(r()*153))+'  '+['¼','⅛','⅜','¾','½'][~~(5*r())],148,1,'serif')
      label('#dfcfac',29,u+460,h+8,(up?'+':'−')+(r()*4).toFixed(1),83,0,'serif')
    }
    pen(paper,4,u+4,y+18,u+4,y+744)
  }
}

export function argentPlate(){
  return print(2048,2048,g=>{
    const {rect,label,pen,fade}=tools(g),r=random(31)
    port(g)
    guilloche(g)
    const gilt=fade(1030,117,'#9b6934','#ffe2aa','#fffbce','#ebb062','#bc7741')
    rect('#081620',0,1024,2048,256)
    label(gilt,119,1024,1094,'ARGENT  EXCHANGE',1972,39,'serif',600)
    for(const [i,name] of ['NORTH    HALL','CLEARING','DEPOSITS','BONDS'].entries()){
      label('#ffdb9f',61,256+512*i,1221,name,468,11,'serif',600)
      for(const h of [1170,1266])pen('#87644c',4,512*i+13,h,512*i+499,h)
    }
    quotations(g,1280)
    for(let i=0;i<130000;i++)rect(i%2?'#fffdc51b':'#1309202e',2048*r(),2048*r(),r()*3+1,1+r())
  })
}

export function priceTape(){
  // The incandescent dots, mask and halation are rasterised once. Only a UV
  // translation changes per frame, including in the wet-road reflection.
  return print(4096,96,g=>{
    const {rect,label,poly}=tools(g)
    rect('#0b1019',0,0,4096,96)
    const quotes=['RLY 82⅜','NAC 27½','MRC 124','AUR 36⅛','ARK 193','OPL 93¾','NST 58⅝','GLD 46','ORC 17½','SIL 56','LAR 78¼','HBR 103']
    quotes.forEach((name,i)=>{
      const start=i*4096/12,up=(i*5)%7<4,c=up?'#91fff1':'#ff7d49'
      g.shadowBlur=6
      g.shadowColor=c
      label(i%3?paper:sun,62,start+153,52,name,260,5,'serif',600)
      poly(c,start+309,up?29:68,start+287,up?68:29,start+331,up?68:29)
      g.shadowBlur=0
    })
    for(let y=0;y<96;y+=6)rect('#060a1092',0,y,4096,1.6)
    for(let x=0;x<4096;x+=6)rect('#060a1092',x,0,1.5,96)
  })
}
export function crop(x,y,w,h,flip=false){
  const l=(x+1.5)/2048,r=(x+w-1.5)/2048,t=1-(y+1.5)/2048,b=1-(y+h-1.5)/2048
  return flip?[[r,b],[l,b],[l,t],[r,t]]:[[l,b],[r,b],[r,t],[l,t]]
}
