import * as THREE from 'three'
import { random, TAU, sin, cos } from './draft.js'
import { radioPlates, broadcastInk } from './shopBroadcastInk.js'
import { bookplates } from './shopBookplates.js'
import { embroidery, silkInk } from './shopBrocade.js'
import { wetPlate } from './plateOptics.js'
import { fractureUniforms } from './fracture.js'

// A single plate for the glazier, the bookbinder, and the chased brass
// fittings. Curtains and stock on the far side of the shop use the older
// wall atlas. The gilt corners on this sheet sit on the street-side glass.
const sheetHeight=2048
export const silkRow=1-869/sheetHeight
const areas={
  ...radioPlates,
  ...embroidery,
  pane:[0,0,328,496], stile:[328,0,216,496],
  vent:[544,0,480,112], seat:[544,112,480,112], rail:[544,224,480,144], tile:[544,368,480,128],
  chapter:[0,496,128,184],lore:[128,496,128,184],folio:[0,680,256,64],
  cover:[256,496,192,248], album:[448,496,248,248], case:[696,496,160,248],
  brass:[0,744,256,280], silk:[256,744,256,280], walnut:[512,744,256,280], skirt:[768,744,256,164],
  leaf:[768,908,256,116],
  chart:[0,1024,336,256],sailings:[336,1024,225,256],score:[561,1024,121,155],
  news:[682,1024,125,155],linen:[807,1024,217,256],
  letter:[561,1179,86,101],flacon:[647,1179,160,101]
}
for(let i=0;i<4;i++)areas[i]=[856,496+i*62,168,62]

export function plate(id) {
  const [x,y,w,h]=areas[id]
  const a=(x+3)/1024,b=(x+w-3)/1024,c=1-(y+h-3)/sheetHeight,e=1-(y+3)/sheetHeight
  return [[a,c],[b,c],[b,e],[a,e]]
}

export function stockPlate() {
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=1024;c.height=sheetHeight
  const g=c.getContext('2d'),rand=random(3744)
  const ink='#130f20',ebony='#291626',teal='#16333a',gilt='#ffc780',gold='#d98c46',red='#aa3637',ivory='#ffebc3'
  const fill=(a,x,y,w,h)=>{g.fillStyle=a;g.fillRect(x,y,w,h)}
  function line(a,n,...p) {
    g.beginPath()
    for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
    g.lineWidth=n;g.strokeStyle=a;g.stroke()
  }
  function disc(a,x,y,r,n=0) {
    g.beginPath();g.arc(x,y,r,0,TAU)
    if(n){g.lineWidth=n;g.strokeStyle=a;g.stroke()}else{g.fillStyle=a;g.fill()}
  }
  function band(h,...colors) {
    const f=g.createLinearGradient(0,0,0,h)
    colors.forEach((s,i)=>f.addColorStop(i/(colors.length-1),s))
    return f
  }
  function stamp(key,a,make) {
    const [x,y,w,h]=areas[key]
    g.save()
    g.translate(x,y)
    g.beginPath();g.rect(0,0,w,h);g.clip()
    if(a)fill(a,0,0,w,h)
    make(w,h)
    g.restore()
  }
  function frame(col,w,h,p,n) {
    g.strokeStyle=col;g.lineWidth=n;g.strokeRect(p,p,w-2*p,h-2*p)
  }
  const sun=(x,y,r,a,n)=>{
    for(let i=-n;i<=n;i++) {
      const t=i*1.45/n,b=r*(i%2?.841:1)
      line(a,i%2?1.5:2.5,x+sin(t)*r*.26,y-cos(t)*r*.26,x+sin(t)*b,y-cos(t)*b)
    }
  }
  // Condensation collects in the putty. Much of the central pane has
  // been wiped by hand. A few runnels start at the old, uneven top seal.
  stamp('pane',null,(w,h)=>{
    for(const side of [0,1]){
      g.save()
      if(side){g.translate(w,h);g.rotate(Math.PI)}
      const fog=g.createLinearGradient(1,0,64,0)
      fog.addColorStop(0,'#93a4b666');fog.addColorStop(.52,'#8991a50e');fog.addColorStop(1,'#86959d00')
      fill(fog,0,0,w,h)
      fill(band(92,'#787c894d','#a99e8215','#9d967d00'),0,0,w,92)
      for(let i=0;i<108;i++){
        const x=rand()*w,y=rand()**2*34,d=3+rand()**5*241
        line('#ddddca18',.43+rand()*1.6,x,y,x+.18,y+d*.62,x-.63,y+d)
        disc('#ddd4b736',x-.63,y+d,.35+rand()*1.14)
      }
      g.restore()
    }
    for(let i=0;i<94;i++){
      g.beginPath();g.arc(104,366+rand()*23,94+rand()*203,-2+rand()*.98,-.83+rand()*.63)
      g.strokeStyle='#d7ded704';g.lineWidth=.25+rand()*.93;g.stroke()
    }
    for(let i=0;i<760;i++)disc('#d0cfbd2b',rand()*w,rand()*h,.3+rand()*.75)
    for(const s of [0,1]){
      g.save()
      if(s){g.translate(w,0);g.scale(-1,1)}
      line('#ffc66dc6',1.4,16,112,16,40,34,40,34,21,97,21)
      line('#ffd698d9',2.3,23,89,23,55,46,55,46,28,72,28)
      disc(gold,35,54,4,1.9)
      line('#ffc770c4',1.5,18,h-108,18,h-52,39,h-52,39,h-32,w*.51,h-32)
      line('#ffd694d4',2,26,h-91,26,h-66,53,h-66,53,h-41,90,h-41)
      g.restore()
    }
  })
  stamp('stile',ebony,(w,h)=>{
    fill(band(510,teal,'#65322c',ink,'#63352c'),6,3,204,493)
    for(let i=0;i<20;i++)fill(i%4===0?'#a5734e':'#291224',11+10*i,0,2.7,h)
    frame(gold,w,h,11,3);frame(gilt,w,h,19,1.6)
    for(const s of [0,1]){
      g.save()
      if(s){g.translate(w,h);g.rotate(Math.PI)}
      line(gold,5,35,79,35,169,108,262,181,169,181,79)
      line(gilt,2,48,125,48,162,108,238,168,162,168,125)
      line(gold,3,77,33,77,118,108,185,139,118,139,33)
      g.restore()
    }
    disc(ink,108,248,44);disc(gold,108,248,41,4)
    disc(gilt,108,248,34,1.5);disc(gold,108,248,17,3)
    disc(ivory,104,244,8)
  })
  stamp('vent',ink,(w,h)=>{
    for(let k=0;k<3;k++){
      const x=k*153+87
      sun(x,90,72,gold,11);disc(gold,x,90,23,4);disc(gilt,x,90,15,2)
      line(gold,4,x-74,74,x-74,16,x-25,16)
    }
    fill(ebony,0,89,w,30);frame(gold,w,h,8,3);line(gilt,2,8,91,w-8,91)
  })
  stamp('seat','#351929',(w,h)=>{
    for(let i=0;i<32;i++){
      const x=i*15
      fill(band(h,'#301427','#b77546','#4f2728','#7a4232'),x,0,11,h)
      fill('#fac78955',x,0,2,h)
    }
    for(const y of [11,90]){
      fill(ink,0,y,w,8)
      fill(gold,0,y,w,2)
    }
  })
  stamp('rail','#32172b',(w,h)=>{
    frame(gold,w,h,9,3);frame(gilt,w,h,18,1.5)
    for(const s of [-1,1]){
      for(let i=0;i<5;i++)line(gold,i===1?5:2,240+s*67,49+i*12,240+s*(199-i*19),49+i*12)
    }
    line(gold,5,240,17,308,72,240,125,172,72,240,17)
    disc(gilt,240,72,29,1.5);disc(gold,240,72,14,7)
  })
  stamp('tile','#423242',(w,h)=>{
    for(let x=-5;x<500;x+=16)for(let y=-3;y<143;y+=16){
      const fold=Math.abs(Math.round((x-240)/16))
      const l=Math.abs((y-64)/16)
      fill(l>2.9||fold>13?'#b0957b':(fold+Math.round(l))%5===1?teal:ink,x,y,15,15)
    }
    frame(gilt,w,h,18,1.5)
    line(gold,2.5,240,23,313,64,240,104,167,64,240,23)
    sun(240,76,34,gold,6)
  })
  bookplates(g,{stamp,fill,line,disc,frame,band})
  stamp('album',band(241,'#443555',red,'#621327'),(w,h)=>{
    // A two-colour upright bass for the quartet's second pressing.
    for(let i=0;i<14;i++)line('#fb953557',6,-3,33*i,257,33*i-176)
    disc(gilt,164,121,74)
    disc(ink,164,121,70,2)
    g.save()
    g.translate(166,114);g.rotate(.202)
    const bass=new Path2D('M-5 -22 C-46 -30 -49 1 -39 9 Q-25 28 -43 41 C-74 58 -62 108 -32 108 H32 C62 108 74 58 43 41 Q25 28 39 9 C49 1 46 -30 5 -22Z')
    g.strokeStyle=gilt;g.lineWidth=4;g.stroke(bass)
    g.fillStyle=ink;g.fill(bass)
    fill(ink,-6,-77,12,80)
    disc(ink,0,-81,11)
    for(const s of [-1,1]){
      for(const y of [-72,-61])fill(ink,s*6,y,s*8,3)
      const x=23*s
      line(gilt,3,x+6*s,16,x+3*s,16,x-4*s,53,x-8*s,55)
      for(const k of [1,4])line(gold,1.2,s*k,-62,s*k*2,106)
    }
    fill(gilt,-16,48,32,4)
    g.restore()
    g.fillStyle=ivory;g.textAlign='left'
    g.font='bold 20px Georgia,serif';g.fillText('THE',24,66)
    g.font='bold italic 52px Georgia,serif'
    g.fillText('Late',22,108,105);g.fillText('Set',24,151,81)
    fill(ink,0,205,w,43)
    g.fillStyle=gilt;g.textAlign='center';g.font='bold 16px Arial,sans-serif'
    g.fillText('OPAL ROOM QUARTET',124,225,204)
    frame(gold,w,h,9,4);frame(ivory,w,h,14,1)
  })
  stamp('case','#763025',(w,h)=>{
    frame(ink,w,h,10,9);frame(gold,w,h,18,2)
    g.setLineDash([6,3]);frame(gilt,w,h,23,1.5);g.setLineDash([])
    for(const x of [10,150])for(const y of [11,237])disc(gold,x,y,8)
  })
  for(let i=0;i<4;i++)stamp(i,'#ffe4b6',(w,h)=>{
    frame('#713126',w,h,6,1.8)
    g.textBaseline='middle';g.textAlign='center'
    g.fillStyle=ink;g.font='bold italic 40px Georgia, serif'
    g.fillText(['75¢','$1.50','$12.95','$24'][i],84,33)
  })
  stamp('brass',band(280,'#d69e69','#fff8bc','#f1bf8d','#bd704e','#f9c378','#e2b686'),(w,h)=>{
    for(let i=0;i<820;i++)fill(i%2?'#4323240d':'#fff8df19',rand()*w-50,rand()*h,rand()*130,.45+rand())
  })
  stamp('silk','#f4dabb',(w,h)=>{
    for(let i=0;i<210;i++)fill(i%3?'#290b231b':'#ffffff36',rand()*w,0,rand()*2.3,h)
    for(let y=0;y<h;y+=3)fill('#ffffff42',0,y,w,.95)
  })
  stamp('walnut','#c88a65',(w,h)=>{
    for(let i=0;i<310;i++){
      const t=rand()*h,a=rand()*h*.07
      line(i%3?'#49213124':'#ffbd8041',.4+rand()*2,0,t,63,t-a,162,t-a*.4,256,t+a)
    }
  })
  stamp('skirt','#b39084',(w,h)=>{
    fill('#21111e',0,103,w,34)
    for(let i=0;i<5;i++)line(gilt,4,i*52-26,108,i*52,132,i*52+26,108)
    fill(gold,0,142,w,8);fill(ivory,0,151,w,2)
  })
  stamp('leaf',ivory,(w,h)=>{
    for(let y=0;y<h;y+=2)fill(y%9?'#5c240e3f':'#26122491',0,y,w,.9)
    for(let x=0;x<19;x++)fill('#a4633d1e',rand()*w,0,4,h)
  })
  for(let i=0;i<36032;i++){
    const x=rand()*1024,y=rand()*1024
    if(x<328&&y<496)continue
    fill(i%4?'#250c252c':'#fff0c447',x,y,.43+rand()*2,.56+rand()*1.3)
  }
  // One extra strip of the original stock sheet. Forms, broadsides,
  // engraved route charts and the shade fabric have their own margins.
  const type=(word,x,y,font,col,max)=>{
    g.fillStyle=col;g.textAlign='center';g.font=font
    g.fillText(word,x,y,max)
  }
  stamp('chart','#315760',(w,h)=>{
    for(let i=0;i<22;i++)line('#efbb8342',.7,i*16,0,i*16,h)
    for(let i=0;i<16;i++)line('#efbb8342',.7,0,i*16,w,i*16)
    // Two opposing coastlines and three strings of ports.
    for(const flip of [false,true]){
      g.save()
      if(flip){g.translate(w,h);g.rotate(Math.PI)}
      g.beginPath();g.moveTo(0,0)
      for(let y=0;y<=260;y+=4) {
        const x=80+14*cos(y*.107)+39*sin(y*.037)+19*rand()+11*sin(y*.26)
        g.lineTo(x,y)
      }
      g.lineTo(0,260);g.closePath()
      g.fillStyle=flip?'#b87b4e':'#d29d6f';g.fill();g.strokeStyle=ivory;g.lineWidth=1.6;g.stroke()
      for(let i=0;i<70;i++){
        const x=rand()*86,y=rand()*h
        line('#62383694',1.2,x,y,x+9*rand(),y-.21)
      }
      g.restore()
    }
    for(let j=0;j<3;j++) {
      const ports=[[127,47,252,75],[83,119,214,152],[93,195,243,111]][j]
      const [a,b,d,e]=ports
      g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(155,14+j*61,d,e)
      g.strokeStyle=j===2?red:gilt;g.lineWidth=2;g.stroke()
      for(const [x,y] of [[a,b],[d,e]]){disc(ink,x,y,5);disc(ivory,x,y,2.5)}
    }
    for(let i=0;i<8;i++){
      const a=i*TAU/8,n=i%2?13:24
      line(gilt,1,182,186,182+sin(a)*n,186+cos(a)*n)
    }
    disc(ivory,182,186,16,1);disc(ivory,182,186,11,1.2)
    frame(ink,w,h,7,6);frame(gilt,w,h,14,1)
  })
  stamp('sailings',ink,(w,h)=>{
    frame(gold,w,h,7,3);frame(gilt,w,h,12,1)
    type('SAILINGS',112,47,'bold 26px Georgia,serif',gilt,159)
    const routes=['COASTAL','PACIFIC','EXPRESS','ATLANTIC','NIGHT MAIL']
    const times=['8.20','10.15','2.40','5.30','9.00']
    for(let i=0;i<5;i++){
      const v=63+i*31
      fill(i%2?'#24182b':'#352534',19,v,w-38,29)
      fill(gold,19,v,w-38,1)
      type(routes[i],75,v+21,'bold 14px Georgia,serif',ivory,101)
      type(times[i],165,v+21,'bold 17px Georgia,serif',i===4?gold:ivory,51)
    }
    for(let i=0;i<13;i++)disc(gold,40+i*12,232,1.7)
  })
  stamp('score',ivory,(w,h)=>{
    type('Nocturne',61,24,'italic 16px Georgia,serif',ink,99)
    for(let row=0;row<4;row++){
      const y=35+29*row
      for(let j=0;j<5;j++)fill('#432330',10,y+2.8*j,100,.66)
      for(let j=0;j<9;j++){
        const x=15+j*11,v=y+13*rand()
        disc(ink,x,v,1.85);fill(ink,x+1,v-9,1,10)
      }
    }
  })
  stamp('news',ivory,()=>{
    type('CITY EDITION',63,22,'bold 16px Georgia,serif',ink,105)
    fill(ink,10,26,105,1.6)
    type('FLOWER SHOW',63,44,'bold 15px Georgia,serif',red,105)
    // A botanical cut for the afternoon edition, in the same two inks
    // as the standing masthead. Short hatch marks shade its paper ground.
    const grain=random(731)
    fill(ink,11,50,68,60)
    for(let k=0;k<32;k++)line('#ebc28487',.91,12+k*2,107,12+k*2,76-rand()*26)
    for(const side of [-1,1]) {
      const x=43+side*8
      line(ivory,1.8,43,108,x,94,x+side*11,side===1?78:85)
      line(gilt,1.3,44,105,x+side*16,91,x+side*11,101,44,105)
      line(gilt,.8,44,105,x+side*14,95)
    }
    line(ivory,1.8,43,108,42,88,39,72)
    for(const [x,y,r]of [[62,78,10],[24,85,8],[39,70,16]]){
      disc(ink,x,y,r*.74)
      const n=r>12?9:6
      for(let i=0;i<n;i++){
        g.save()
        g.translate(x,y);g.rotate(i*TAU/n+x*.173)
        g.fillStyle=ivory
        g.beginPath();g.ellipse(0,-r*.567,r*(n===9?.209:.253),r*.485,.094,0,TAU);g.fill()
        line('#462637',.92,0,-r*.204,.27,-r*(.561+grain()*.371))
        g.restore()
      }
      disc(ink,x,y,r*.343);disc(gilt,x,y,r*.267)
      for(let k=0;k<5;k++)disc(ink,x+cos(k*1.24)*r*.153,y+sin(k*1.24)*r*.153,.821)
    }
    type('EXTRA',98,61,'bold 8px Georgia,serif',ink,33)
    for(let i=0;i<3;i++)for(let j=i<2?10:0;j<17;j++){
      paragraph(11+35*i,67+j*4.68,38+35*i+rand()*6,grain)
    }
  })
  stamp('letter','#ffe1ab',(w,h)=>{
    for(let i=0;i<8;i++)fill(i%3?'#312033':'#6c2c1b',9,12+i*9,50+rand()*16,1.3)
    disc(red,61,73,16,3);disc(red,61,73,13,1)
    fill(red,55,71,14,3)
  })
  function paragraph(x,y,end,grain=rand) {
    while(x<end-2){
      const n=Math.min(end-x,3+grain()*9)
      fill(ink,x,y,n,.85)
      for(let k=.44;k<n;k+=1.4)fill('#543031cf',x+k,y-grain(),.79,1.881)
      x+=n+1.421
    }
  }
  stamp('flacon',ivory,(w,h)=>{
    frame(ink,w,h,7,3);frame(red,w,h,12,1.4)
    type('P A R F U M',80,33,'bold 15px Georgia,serif',ink,115)
    type('Quai d’Or',80,65,'bold italic 34px Georgia,serif',ink,118)
    fill(red,43,75,74,2.6)
    for(const x of [29,131])disc(gold,x,76,4)
  })
  stamp('linen','#e2c3a9',(w,h)=>{
    for(let j=0;j<80;j++)fill('#51243733',0,j*3.2,w,1.26)
    for(let i=0;i<144;i++)fill(i%3?'#fff5c525':'#24112523',rand()*w,rand()*h*.45,.89+rand(),h)
    for(let s=0;s<2;s++){
      const x=s?198:16
      fill('#402330cc',x,0,3,256);fill('#ffecaeb9',x+4,0,1.5,256)
    }
    fill('#291934af',0,212,w,16)
    for(const y of [207,216,223,231])fill(ivory,0,y,w,1.3)
  })
  broadcastInk(g,{stamp,fill,line,disc,frame,band})
  silkInk(g,{stamp,fill,line,disc})
  const texture=new THREE.CanvasTexture(c)
  texture.colorSpace=THREE.SRGBColorSpace
  texture.anisotropy=4
  return texture
}

// A flat pane views the buildings at a different angle from the rooms.
// A little distortion of the rolled surface breaks up their reflected light.
export function plateGlass(map,street) {
  const [[x,y],,[right,top]]=plate('pane')
  const vertexShader=`
    attribute vec4 lamps;
    attribute vec4 standard;
    attribute float seal;
    varying vec2 p;
    varying vec3 angle;
    varying vec4 pane;
    varying vec4 headlights;
    varying vec2 here;
    varying vec4 surface;
    flat varying vec4 paneType;
    flat varying vec4 lantern;
    flat varying float sealID;
    void main(){
      vec4 pt=instanceMatrix*vec4(position,1.);
      vec3 v=cameraPosition-pt.xyz;
      vec2 normal=instanceMatrix[2].xz;
      vec2 right=vec2(normal.y,-normal.x);
      float axis=dot(pt.xz,normal);
      float band=floor(axis/48.+.5);
      float face=normal.x>.5?1.:normal.x<-.5?3.:normal.y>.5?0.:2.;
      angle=vec3(dot(v.xz,right),v.y,dot(v.xz,normal));
      pane=vec4(-dot(pt.xz,right),pt.y,face*8.+band+4.,35.+48.*band-axis);
      float wear=fract(dot(instanceMatrix[3].xz,vec2(.137,.209)));
      float width=length(instanceMatrix[0].xyz);
      paneType=vec4(wear,step(2.54,width),width*.5,instanceMatrix[1].y*.5);
      surface=vec4(pt.xyz,abs(normal.x));
      lantern=standard;
      p=vec2(wear<.41?1.-uv.x:uv.x,uv.y);
      vec3 offset=pt.xyz-instanceMatrix[3].xyz;
      here=vec2(dot(offset.xz,right),offset.y);
      headlights=lamps;
      sealID=seal;
      gl_Position=projectionMatrix*viewMatrix*pt;
    }`
  const fragmentShader=`
    varying vec2 p;
    varying vec3 angle;
    varying vec4 pane;
    varying vec4 headlights;
    varying vec2 here;
    varying vec4 surface;
    flat varying vec4 paneType;
    flat varying vec4 lantern;
    flat varying float sealID;
    uniform sampler2D sheet;
    uniform sampler2D district;
    uniform sampler2D rain;
    uniform vec4 brokenGlass[16];
    uniform int brokenCount;
    void main(){
      vec4 glass=texture2D(sheet,vec2(${x},${y})+p*vec2(${right-x},${top-y}));
      float wear=paneType.x;
      float gold=smoothstep(.037,.375,glass.r-glass.b);
      float corner=wear<.19?.025:wear<.39?.31:wear<.61?.66*step(.5,p.y):.793;
      glass.a*=mix(.421+wear*.225,corner*(1.-paneType.y),gold);
      float span=length(angle);
      vec3 v=angle/max(span,.01);
      vec2 inset=max(vec2(0.),paneType.zw-abs(here));
      float edge=min(inset.x,inset.y);
      vec2 fw=fwidth(here);
      float pixel=max(.0005,max(fw.x,fw.y));
      float closeUp=1.-smoothstep(.007,.034,pixel);
      float seal=1.-smoothstep(.014,.184,edge);
      float lower=1.-smoothstep(.0,.335,p.y);
      // Gravity and the cloth marks are fixed to each physical sheet. A
      // broad, clean central area keeps the stock behind the glass visible.
      vec2 local=here*vec2(.636,.428)+wear*vec2(3.109,1.471);
      vec4 water=texture2D(rain,local);
      float wet=closeUp*min(1.,.15+wear*.264+.56*seal+.18*lower+(sealID<0.?.18:0.));
      vec2 ripple=(water.rg-vec2(128./255.))*wet;
      float beads=water.b*wet;
      float trace=water.a*wet;
      vec2 slope=v.xy/max(v.z,.071);
      vec2 bend=.069*sin(12.617*p.yx+2.91*p.xy+wear)+.079*(p-.5);
      bend+=vec2(.022,.005)*sin(here.x*19.14+here.y*.497+wear*7.);
      vec2 at=pane.xy+vec2(1.,-1.)*slope*pane.w+bend;
      float row=pane.z+1.-(3.+min(40.,abs(at.y)*2.765))/48.;
      vec2 uv=vec2(.5+at.x/384.,1.-row*(48./1664.));
      float range=(1.-smoothstep(161.,192.,abs(at.x)))*(1.-smoothstep(10.,26.,abs(at.y)));
      // Use the footprint of the unperturbed image. A bright bead must not
      // change the mip level of the entire reflected shop as the eye moves.
      vec3 street=textureGrad(district,uv+ripple*vec2(.019,.009),dFdx(uv),dFdy(uv)).rgb;
      float road=1.-smoothstep(-.46,.127,at.y);
      vec3 pavement=mix(vec3(1.),vec3(.217,.249,.33),road);
      vec3 veil=vec3(.015,.031,.076)*(.43+.57*smoothstep(-.27,.41,-v.y));
      vec3 bounce=veil+street*range*pavement*1.574;
      float rim=1.-max(v.z,0.);
      float tint=.103+.163*rim*rim+.516*rim*rim*rim*rim;
      // Project onto the apparent tangent plane through the source.
      // The globe centre includes the 120 mm pavement height already.
      // Keep that centre fixed even when viewed at a steep angle.
      if(lantern.w>.001){
        vec2 light=(here-lantern.xy+ripple*.139+bend*.072)/max(.001,lantern.z);
        float flatView=max(.061,length(v.xz));
        vec2 tangent=vec2(light.x*v.z,light.y*flatView*flatView-light.x*v.x*v.y)/flatView;
        float r=length(tangent*vec2(1.,.716));
        float aa=min(1.26,pixel/max(lantern.z,.001));
        float opal=1.-smoothstep(.689-aa*.45,1.+aa*.61,r);
        float cap=1.-smoothstep(.024,.188+aa,max(abs(tangent.y-.936)-.091,abs(tangent.x)-1.614));
        float ridge=1.-smoothstep(.021,.126+aa,abs(tangent.y-.793));
        float halo=exp2(-r*.728);
        vec3 gilt=vec3(.461,.199,.074)*ridge*cap;
        bounce+=lantern.w*(vec3(1.512,.802,.333)*opal*(1.-.83*cap)+gilt+vec3(.485,.227,.091)*halo);
      }
      if(abs(headlights.w)>.001) {
        vec2 da=abs(here.x-headlights.xy);
        vec2 delta=vec2(min(da.x,da.y),here.y-headlights.z)+ripple*.164;
        float dot2=dot(delta,delta);
        vec3 light=headlights.w>0.?vec3(1.73,.983,.427):vec3(1.374,.061,.044);
        bounce+=light*abs(headlights.w)*(.35*exp2(-11.*dot2)+exp2(-394.*dot2));
      }
      float gleam=max(0.,dot(ripple,vec2(-.76,1.72)));
      vec3 silk=mix(vec3(.108,.198,.311),vec3(.571,.271,.109),smoothstep(.267,.876,p.y));
      bounce+=silk*(.13*seal+.37*trace+1.61*gleam+.23*beads);
      tint=min(.864,tint+.172*beads+.133*trace+.031*seal);
      float opacity=tint+glass.a*(1.-tint);
      vec3 color=mix(bounce,glass.rgb,glass.a/max(.01,opacity));
      float letter=sealID<0.?-sealID-1.:sealID;
      if(sealID<0.){
        // Clear arcs at eye height where a cloth has passed over the pane.
        // Long beads pull the mist down into the cold bottom frame.
        vec2 q=p+vec2(.03*wear,.021*sin(17.*p.x+wear*55.));
        float along=length((q-vec2(.31+.23*wear,-.08))*vec2(.64,1.));
        float wipe=smoothstep(.152,.201,abs(along-.34)+.011*sin(193.*along));
        vec2 border=min(p,1.-p);
        float fog=1.-smoothstep(.001,.246,min(border.x,border.y));
        float mist=clamp(.019+.126*wipe+.412*fog+.121*glass.a-.331*trace,0.,.67);
        vec3 steam=mix(vec3(.094,.118,.164),vec3(.414,.218,.111),p.y)+bounce*.45;
        color=mix(color,steam,mist/max(.01,opacity+mist*(1.-opacity)));
        opacity+=mist*(1.-opacity);
      }
      // The deep rebate shadows the outer centimetres of the display.
      // An irregular, polished edge catches one last fine line of light.
      float seam=1.-smoothstep(.002,.019+pixel,edge);
      float cornerShade=(1.-smoothstep(.009,.137,inset.x))*(1.-smoothstep(.009,.146,inset.y));
      float shadow=clamp(.224*seal+.421*seam+.157*cornerShade,0.,.72);
      opacity+=shadow*(1.-opacity);
      color=mix(color,vec3(.002,.004,.009),shadow/max(.01,opacity));
      float polish=1.-smoothstep(.001,.005+pixel,abs(edge-.023));
      color+=mix(vec3(.074,.131,.164),vec3(.314,.133,.061),p.y)*
        closeUp*polish*(.58+.22*sin(here.y*6.+wear*17.)+.2*bounce.r);
      float fall=(1.-smoothstep(23.,41.,span))*(1.-.367*paneType.y);
      if(letter>.5) {
        bool hours=letter>3.5;
        vec2 size=hours?vec2(.471,.118):letter>2.5?vec2(2.139,.535):vec2(2.077,.519);
        float atY=hours?1.589:letter<1.5?2.286:letter<2.5?2.413:2.771;
        vec2 q=vec2(here.x,pane.y-atY)/size+.5;
        vec2 tape=vec2((letter-1.+q.x)*.25,q.y/13.);
        vec2 margin=abs(q-.5);
        float matte=step(max(margin.x,margin.y),.496);
        vec4 leaf=texture2D(district,tape);
        float cut=leaf.a*matte*(1.-smoothstep(15.,26.,span));
        leaf.rgb*=.53+.14*v.z+.124*cos(8.*v.x+11.*q.y);
        float lead=cut+opacity*fall*(1.-cut);
        gl_FragColor=vec4(mix(color,leaf.rgb,cut/max(.01,lead)),lead);
      } else gl_FragColor=vec4(color,opacity*fall);
      // The plate sits just in front of the recessed breakable wall.
      // A hole in the glass must remove the reflection at that point too.
      for(int i=0;i<16;i++){
        if(i>=brokenCount)break;
        vec4 hit=brokenGlass[i];
        vec3 d=surface.xyz-hit.xyz;
        if(abs(mix(d.z,d.x,surface.w))>.551)continue;
        float r=length(vec2(mix(d.x,d.z,surface.w),d.y))/hit.w;
        gl_FragColor.a*=smoothstep(.341,.671,r);
      }
      #include <colorspace_fragment>
    }`
  return new THREE.ShaderMaterial({uniforms:{sheet:{value:map},district:{value:street},rain:{value:wetPlate()},...fractureUniforms},vertexShader,fragmentShader,
    transparent:true,depthWrite:false,toneMapped:false})
}

// The public trading halls and copper-framed café have their own jambs and
// thresholds. Install just the reflective face, behind the existing ironwork.
export function frontGlass(ctx,d,x,y,z,w,h,mark=0) {
  if(!ctx.art)return
  const [px,py,pz]=d.world(x,y+.5*h,z)
  const panes=ctx.frontGlass??=new Map()
  if(!panes.has(d)){
    const [cx,,cz]=d.world(0,0,z)
    panes.set(d,{x:cx,z:cz,s:d.s,c:d.c,panes:[],parts:[]})
  }
  const m=new THREE.Matrix4().makeRotationY(Math.atan2(d.s,d.c))
  m.scale(new THREE.Vector3(w,h,1))
  panes.get(d).panes.push({matrix:m.setPosition(px,py,pz),mark})
}
