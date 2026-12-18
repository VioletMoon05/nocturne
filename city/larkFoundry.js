import * as THREE from 'three'
import { random, TAU } from './draft.js'

// The dies are shared between the two stations, the overhead lattice and
// the signal gantry. Leave the brightest reflections to the real fittings.
const dies={
  tread:[0,0,512,112],riser:[0,112,512,80],arch:[0,192,512,128],
  plate:[0,320,512,246],grate:[0,566,512,202],
  drawers:[512,0,512,306],card:[512,306,263,314],clock:[775,306,249,249],
  stub:[775,555,249,65],local:[512,620,256,74],arrival:[768,620,256,74],
  north:[512,694,256,74],south:[768,694,256,74]
}
const width=1024,height=768
function mill() {
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  const g=canvas.getContext('2d'),r=random(6017543)
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const wire=(x,y,u,v,t,c)=>{
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v)
    g.strokeStyle=c;g.lineWidth=t;g.stroke()
  }
  const round=(x,y,q,c)=>{
    g.fillStyle=c;g.beginPath();g.arc(x,y,q,0,TAU);g.fill()
  }
  const arc=(x,y,q,c,t)=>{
    g.beginPath();g.arc(x,y,q,0,TAU);g.lineWidth=t;g.strokeStyle=c;g.stroke()
  }
  const print=(text,x,y,h,c,w,font='Georgia')=>{
    g.font='bold '+h+'px '+font
    g.textAlign='center';g.textBaseline='middle'
    g.fillStyle=c;g.fillText(text,x,y,w)
  }
  const grade=(x,y,u,v,...stops)=>{
    const a=g.createLinearGradient(x,y,u,v)
    for(const [t,c] of stops)a.addColorStop(t,c)
    return a
  }
  const pool=(x,y,q,c)=>{
    const p=g.createRadialGradient(x,y,0,x,y,q)
    p.addColorStop(0,c);p.addColorStop(1,c.slice(0,7)+'00')
    fill(x-q,y-q,q*2,q*2,p)
  }
  const draw=(id,fn)=>{
    const [x,y,w,h]=dies[id]
    g.save()
    g.translate(x,y)
    g.beginPath();g.rect(0,0,w,h);g.clip()
    fn(w,h)
    g.restore()
  }
  function freckle(w,h,k=1){
    for(let i=0;i<134*k;i++){
      const x=w*r(),y=h*r(),a=2+r()*14
      pool(x,y,a,i%5===0?'#ad623544':i%3===0?'#1d263562':'#1d171a38')
      for(let j=0;j<9;j++)fill(x+(r()-.5)*a,y+(r()-.5)*a,.51+r()*1.61,.51+r()*1.47,
        j%5===0?'#ffe8ba77':j%3===0?'#b4673877':'#110f2283')
    }
    for(let j=0;j<117*k;j++){
      const x=w*r(),y=h*r()
      wire(x,y,x+r(),y+r()*h*.52,.44+r()*1.51,r()<.3?'#e7f1ff20':'#070f192c')
    }
  }
  function rivet(x,y,q) {
    // Copper runs down from the hole, the peened head keeps one wet edge.
    const t=q*(2+r()*7)
    fill(x-q*.64,y,q*1.28,t,grade(x,y,x,y+t,[0,'#b46633ad'],[1,'#6a352500']))
    wire(x,y,x+.22,y+t,1,'#52232195')
    pool(x,y,q*2.36,'#a94f21c9')
    round(x+.78,y+1.46,q*1.19,'#0d1423')
    round(x,y,q,grade(x,y-q,x+.42*q,y+q,[0,'#f1d09b'],[.27,'#837879'],[.76,'#544747'],[1,'#191a25']))
    round(x-.27*q,y-.41*q,q*.24,'#ffebb4cf')
  }
  draw('tread',(w,h)=>{
    fill(0,0,w,h,grade(0,0,0,h,[0,'#151927'],[.19,'#40516c'],[.62,'#61738a'],[1,'#334558']))
    // Raised alternating lozenges run across the worn central path.
    for(let k=0;k<5;k++)for(let j=-1;j<24;j++) {
      const x=8+23*j+11.5*(k&1),y=13+17*k,s=k%2?-1:1
      wire(x-5,y+6*s+2,x+5,y-6*s+2,4.15,'#162132')
      wire(x-5,y+6*s,x+5,y-6*s,3.21,'#77818d')
      wire(x-5,y+6*s-1,x+5,y-6*s-1,1.15,'#b6c7ca')
    }
    fill(0,0,w,h,grade(0,0,w,0,[0,'#1b1625da'],[.23,'#23132200'],[.44,'#ffd7a347'],[.68,'#ffd7a315'],[1,'#141324d1']))
    freckle(w,h,.67)
    for(const x of [14,498])for(const y of [18,81])rivet(x,y,5)
    for(const y of [91,96,101,106]){
      fill(0,y,w,4,'#161e31')
      fill(0,y,w,1.81,'#bcafa1')
    }
  })
  draw('riser',(w,h)=>{
    fill(0,0,w,h,grade(0,0,0,h,[0,'#101729'],[.43,'#37485f'],[.72,'#293754'],[1,'#101525']))
    for(let j=0;j<21;j++){
      const x=35+22*j
      fill(x,21,11,45,'#646a6d')
      fill(x,19,10,45,'#111d2a')
      fill(x+1,20,8,39,'#0d1323')
    }
    freckle(w,h,.67)
    for(const x of [16,496])for(const y of [18,63])rivet(x,y,5)
  })
  draw('arch',(w,h)=>{
    fill(0,0,w,h,grade(0,0,0,h,[0,'#85959e'],[.17,'#212b43'],[.74,'#465971'],[1,'#172337']))
    freckle(w,h,1.1)
    for(const y of [8,h-11]){
      fill(0,y,w,5,'#182131')
      fill(0,y,w,1.76,'#c7c2ab')
      for(let x=23;x<w;x+=47)rivet(x,y<18?27:h-27,6.72)
    }
  })
  draw('plate',(w,h)=>{
    fill(0,0,w,h,grade(0,0,0,h,[0,'#141928'],[.19,'#3b5261'],[.65,'#45545c'],[1,'#282339']))
    freckle(w,h,1.64)
    for(const s of [-1,1]) {
      const y=h*.5+s*101
      fill(0,y,w,3,'#897568')
      fill(0,y+3,w,4,'#161d32')
      for(let i=0;i<7;i++)rivet(17+i*79.62,y-s*27,8.18)
    }
    for(const x of [12,491]){
      fill(x,0,8,h,'#0b151f')
      fill(x+2,0,2,h,'#878888')
    }
  })
  draw('grate',(w,h)=>{
    fill(0,0,w,h,'#0c101b')
    for(let j=-1;j<=11;j++){
      const y=8+18*j
      fill(0,y,w,9,'#24313e')
      fill(0,y,w,2,'#758394')
      fill(0,y+7,w,3,'#0d1720')
    }
    for(let j=0;j<17;j++){
      const x=9+31*j
      fill(x,0,9,h,'#0d151f')
      fill(x,0,6,h,'#445065')
      fill(x,0,1.8,h,'#8998a9')
    }
    for(const x of [11,258,498])for(const y of [14,183])rivet(x,y,7)
    freckle(w,h)
  })
  // The clerk's rack of ticket drawers sits behind the raised grille.
  draw('drawers',(w,h)=>{
    fill(0,0,w,h,'#241923')
    for(let j=0;j<6;j++)for(let i=0;i<5;i++){
      const x=i*102+4,y=j*50+5
      fill(x,y,97,43,['#996044','#74362c','#723028','#785539'][(i*3+j)%4])
      fill(x,y,97,3,'#df9d67')
      fill(x+24,y+8,46,18,'#3c2122')
      fill(x+26,y+10,42,14,'#e3be81')
      print('L '+(104+i+j*5),x+46,y+18,11,'#502123',36)
      fill(x+35,y+30,26,9,'#35111a')
      fill(x+35,y+30,26,4,'#d89552')
    }
    pool(241,108,227,'#fbc77569')
    fill(0,0,w,h,grade(0,0,w,0,[0,'#0f0b1bb8'],[.42,'#17152300'],[1,'#200e21be']))
  })
  draw('card',(w,h)=>{
    fill(0,0,w,h,grade(0,0,w,h,[0,'#f7cb89'],[.6,'#ffe8b2'],[1,'#c38a54']))
    const red='#702335',navy='#2e2935'
    for(const b of [8,14]){
      g.strokeStyle=red;g.lineWidth=2;g.strokeRect(b,b,w-b*2,h-b*2)
    }
    print('THE LARK',w/2,43,31,red,213)
    print('E L E V A T E D',w/2,68,14,navy,196)
    for(const y of [89,94,235,240])fill(27,y,209,2,red)
    fill(41,119,3,90,red)
    for(const y of [126,204]){
      round(43,y,9,red);round(43,y,4,'#fadd92')
    }
    print('LARKSPUR',142,126,22,navy,163)
    print('LOCAL',142,165,16,red,150)
    print('SOUTH FOUNDRY',143,204,18,navy,173)
    print('NIGHT SERVICE',132,270,20,red,201)
    freckle(w,h,.14)
  })
  draw('clock',(w,h)=>{
    const x=w*.5
    fill(0,0,w,h,'#182332')
    round(x,x,119,'#eab669')
    round(x,x,113,'#251625')
    round(x,x,106,'#ffe8ae')
    arc(x,x,83,'#62412e',2)
    for(let j=0;j<60;j++){
      const a=TAU*j/60,t=Math.cos(a),s=Math.sin(a)
      wire(x+90*t,x+90*s,x+100*t,x+100*s,j%5===0?4:1.4,'#30202b')
      if(j%5===0)print(String((j/5+3)%12||12),x+68*t,x+68*s,17,'#231a22',31)
    }
    print('LARK',x,153,13,'#5b2d2b',61)
    round(x,x,7,'#7b423b')
  })
  draw('stub',(w,h)=>{
    fill(0,0,w,h,'#fdcc82')
    for(let j=0;j<8;j++)round(36,5+8*j,1.86,'#753832')
    print('THE LARK',122,23,19,'#362131',145)
    print('LOCAL   0467',122,47,12,'#672232',143)
    arc(216,32,20,'#7c2b26',3)
    print('L',216,34,19,'#7c2b26',21)
  })
  for(const [id,word] of [['north','LARKSPUR'],['south','SOUTH FOUNDRY'],['arrival','AT PLATFORM'],['local','LOCAL']]){
    draw(id,(w,h)=>{
      fill(0,0,w,h,id==='south'?'#622432':'#123c40')
      for(const y of [7,h-9])fill(9,y,w-18,2,'#bb8257')
      print(word,w/2,39,27,'#ffe1a2',w-38)
      for(const x of [12,w-13])rivet(x,h*.5,4.5)
    })
  }
  const map=new THREE.CanvasTexture(canvas)
  map.name='The Lark • pressings and parcels'
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return map
}

export function pressings(ctx) {
  ctx.materials.casting=ctx.ink(0xffffff,{vertexColors:true,map:mill(),lit:.463,rim:.21,metal:.302})
}

export function imprint(d,part,points,tone=0xffffff,coords) {
  const [x,y,w,h]=dies[part],pad=2
  const uv=(coords||[[0,0],[1,0],[1,1],[0,1]]).map(([u,v])=>[
    (x+pad+(w-2*pad)*u)/width,1-(y+pad+(h-2*pad)*(1-v))/height])
  d.face(points,tone,'casting',uv)
}
export function transfer(d,part,x,y,z,w,h,tone) {
  imprint(d,part,[[x-w*.5,y,z],[x+w*.5,y,z],[x+w*.5,y+h,z],[x-w*.5,y+h,z]],tone)
}
