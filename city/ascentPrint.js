import * as THREE from 'three'
import {TAU,random,sin,cos} from './draft.js'
import {print,tools} from './argentPrint.js'
const stops=['#211830','#272135','#994133','#fb9954','#ffe4a3']
const black='#0a101e',ink='#102135',gold='#e09a4e',honey='#f9c474',pearl='#fff3c9'
const sides=[-1,1]

function windowLight(g,night) {
  const {rect,fade,ring,pen,poly}=tools(g),r=random(night?144:377)
  const palette=night?['#080c20','#192c54','#155675','#288282','#eea66d']:stops
  const x=642,y=345
  g.save()
  g.beginPath();g.rect(0,0,1024,704);g.clip()
  rect(fade(-93,798,...palette),0,0,1024,704)
  // An etched, sandblasted fan in two colours, aligned to the raised
  // bronze ribs on the outside. Lead solder bleeds into the painted sky.
  for(let j=0;j<32;j++) {
    const a=TAU*j/32,b=a+TAU/32,u=t=>x+901*sin(t),v=t=>y-901*cos(t)
    poly(j%3===1?'#d6f6ec28':j%3===0?'#04192345':'#ffb77815',x,y,u(a),v(a),u(b),v(b))
    pen(black,6,x,y,u(a),v(a));pen('#e2b67e7f',2,x+3,y,u(a)+3,v(a))
  }
  const disk=fade(y-120,268,pearl,night?'#81e1e0':'#ffdc73',night?'#659bbe':'#f87944')
  for(const z of [393,372,285,214,206,172,159,152,137,123]){
    ring(z===123?disk:ink,x,y,z,z===123?0:7)
    if(z!==123)ring(z===393||z===137?gold:'#eec9779f',x,y,z+4,2.7)
  }
  if(night){
    ring('#18314c',x-38,y-17,113)
    for(let n=0;n<205;n++){
      const a=r()*1023,b=r()*505
      if((a-x)**2+(b-y)**2>152**2||((a-x+38)**2+(b-y+17)**2<108**2))
        ring(n%4?'#ffe09d':'#caf8ff',a,b,r()*2.4+.4)
    }
    for(const [a,b,s] of [[631,324,37],[880,199,25],[327,381,22],[199,426,17],[280,251,31],[763,115,15]]){
      poly(pearl,a-s,b,a-4,b-4,a,b-1.6*s,a+4,b-4,a+s,b,a+4,b+4,a,b+s,a-4,b+4)
    }
  } else {
    for(let j=0;j<6;j++){
      const t=x-12+j*1.25,k=y+14+j*17,w=Math.sqrt(121**2-(k-y)**2)
      pen('#cd6a36d9',3+j*.81,t-w,k,t+w-28,k)
    }
    for(const [a,b,z] of [[119,379,1],[219,321,1.45],[441,289,.78],[392,350,.94],[803,213,.71]]) {
      poly(ink,a-38*z,b-12*z,a-22*z,b-12*z,a,b,a+19*z,b-14*z,a+37*z,b-19*z,a+12*z,b-2*z,a,b+9*z)
    }
  }
  for(let j=0;j<22;j++) {
    const a=r()*988,b=400+r()*192
    for(let k=0;k<3;k++)pen(night?'#85bbbfcc':'#f9da8eab',2.2,a+k*18,b+k*7,a+13+r()*164,b+k*7)
  }
  // Street, tower crowns and descending pools of reflected colour.
  for(let l=0;l<2;l++){
    for(let j=0;j<23;j++) {
      const a=j*47-7+l*20,base=581+l*38,h=r()*131+(l?12:63),b=base-h,c=l?black:'#172034'
      rect(c,a,b,52,h+65)
      if(j%3===0){
        rect(c,a+6,b-19,38,27)
        poly(c,a+11,b-17,a+25,b-76,a+39,b-17)
        pen(c,3,a+25,b,a+25,b-96)
        ring(honey,a+25,b-93,2)
      }
      rect(l?'#ad5c4299':'#dfb16d99',a+5,b+5,3.7,h-6)
      for(let i=0;i<3;i++)for(let v=b+11;v<base;v+=14)if(r()<.56)rect(r()<.48?'#ffd28299':honey,a+13+i*10,v,4,6.8)
    }
  }
  rect('#0e2434',0,627,1024,77)
  for(let i=0;i<358;i++){
    const a=r()*1024
    rect(i%4?'#8c5c3bcc':'#edc976ad',a,r()*67+628,3+r()*54,r()*3+1)
  }
  // Etched grain and small faults, held steady in the glass.
  for(let i=0;i<23641;i++)rect(i%2?'#fef3aa26':'#08122c52',r()*1024,r()*704,r()*3+1,r()*4+.6)
  g.restore()
}

function fascia(g) {
  const {rect,fade,pen,label,ring,poly}=tools(g)
  g.save();g.translate(0,704)
  rect(black,0,0,2048,384)
  rect(fade(4,372,'#302535','#182e37','#0a1a2b','#351d22'),0,17,2048,356)
  for(let x=0;x<2048;x+=28){
    pen('#b68b5d45',2,x,16,x+92,187,x,362)
  }
  for(const h of [27,44,340,357])pen(h===27||h===357?gold:'#7d4140',4,14,h,2032,h)
  for(const s of sides){
    const x=s<0?108:1940
    for(const w of [112,91,64,37]){
      const r=w*.571
      pen(w<64?gold:'#987544',6,x-r,192,x,192-w,x+r,192,x,192+w,x-r,192)
    }
    ring('#e69a4c',x,192,15)
    poly(pearl,x-8,192,x,161,x+8,192,x,223)
  }
  label('#020912',213,1024,216,'NIGHT  ASCENT',1573,33,'Georgia',600)
  label('#8e4a2b',213,1024,212,'NIGHT  ASCENT',1573,33,'Georgia',600)
  g.shadowBlur=12;g.shadowColor='#ed9a49'
  label(fade(121,160,'#e29452','#ffe6aa','#fff5d4','#e7a064'),213,1024,206,'NIGHT  ASCENT',1573,33,'Georgia',600)
  g.restore()
}

// Light lost through two sets of glazing. Soft curtains, balcony silhouettes,
// illuminated adverts and the long line of the opposite lamps show through.
function salon(g,col){
  const {rect,fade,pen,ring,poly,label}=tools(g)
  const r=random(971-7*col),cool=col%2===1
  const paper=cool?'#bee9d6':pearl
  g.save();g.translate(col*512,1088)
  g.beginPath();g.rect(0,0,512,960);g.clip()
  rect(fade(7,873,ink,cool?'#0c3949':'#67332c',cool?'#729d9e':'#fcae5a',ink),0,0,512,960)
  for(let j=0;j<13;j++){
    const x=j*48-63,w=r()*48+56,h=163+r()*278
    rect('#07152987',x,825-h,w,h)
    for(let i=x+11;i<x+w;i+=13)for(let y=851-h;y<810;y+=21)
      if(r()<.793)rect(r()<.54?'#fce5bc71':'#070d1f39',i,y,5,11)
  }
  for(let i=0;i<3;i++){
    const x=159*i+99,y=74+i%2*45
    pen(black,4,x,0,x,y)
    ring('#e2ab7350',x,y,22); ring(paper,x,y,10)
  }
  for(let k=0;k<11;k++){
    const a=Math.PI*k/10
    const e=Math.PI*(k+1)/10
    if(k<10)poly(k%2?'#cf9643a6':'#bc3e295d',256,421,256+227*cos(a),421-255*sin(a),256+227*cos(e),421-255*sin(e))
    pen(ink,7,256,421,256+227*cos(a),421-255*sin(a))
  }
  ring(ink,256,421,82)
  for(const v of [66,71])ring(gold,256,421,v,3)
  label(paper,51,256,420,['I','II','III','IV'][col],88,1,'serif')
  for(const s of sides){
    const x=256+s*198
    for(let j=0;j<6;j++) {
      const u=x+j*17*s
      poly(j%2?'#661c29aa':'#290f1dc5',u-s*141,0,u,0,u+24*s,640,u-9*s,640)
      pen('#ec84465d',4,u-73*s,29,u+11*s,671)
    }
    for(let j=0;j<4;j++)rect('#0b0f20bc',x+j*s*21,0,11,963)
  }
  // The actual lamps behind the rails are on separate metal standards.
  for(let i=0;i<91;i++)rect('#b8e4dc14',r()*512,289+r()*633,r()*6,15+r()*69)
  for(let i=0;i<4200;i++)rect(r()<.5?'#09132829':'#c9ece626',512*r(),960*r(),18*r(),r()*3)
  g.restore()
}
export function ascentPlate(ctx){
  const plate=print(2048,2048,g=>{
    windowLight(g,false)
    g.save();g.translate(1024,0);windowLight(g,true);g.restore()
    fascia(g)
    for(let i=0;i<4;i++)salon(g,i)
  })
  if(!plate.map)return plate
  return ctx.ink(0xffffff,{map:plate.map,vertexColors:true,side:THREE.DoubleSide,
    lit:.259,rim:.114,metal:.169,emissive:.096,
    scan:ctx.materials.enamel.userData?.veins,profile:[3.844,1.113,.471,1.715]})
}
