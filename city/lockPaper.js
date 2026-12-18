import { CanvasTexture, SRGBColorSpace, DoubleSide } from 'three'
import { random, TAU } from './draft.js'

// One pane contains the back wall of the office, another the printed enamel
// and tide staff. The silhouette, ledgers, bars and shades sit in front of it.
const panes={
  shelves:[0,0,672,324],name:[0,324,672,116],hours:[0,440,672,72],
  salt:[672,0,144,512],feet:[816,0,72,512],notice:[888,0,136,202],
  tag:[888,202,136,146],arrow:[888,348,136,164]
}
export function print(n,id,x,y,z,w,h,c=0xffffff,crop=0){
  const [u,v,a,b]=panes[id]
  const l=(u+2+Math.max(0,crop)*a)/1024,r=(u+a-2+Math.min(0,crop)*a)/1024
  const lo=1-(v+b-2)/512,hi=1-(v+2)/512
  n.panel(x,y,z,w,h,c,'lockPrint',[[l,lo],[r,lo],[r,hi],[l,hi]])
}
export function ledgerInk(ctx){
  if(typeof document==='undefined'){ctx.materials.lockPrint=ctx.materials.lamp;return}
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=512
  const g=canvas.getContext('2d'),r=random(15744)
  const red='#983622',blue='#123235',ink='#212126',gold='#ffce73',paper='#fcd499'
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  function word(str,x,y,w,size,col){
    g.save();g.fillStyle=col
    g.translate(x,y);g.font='700 '+size+'px Georgia,serif';g.textAlign='center'
    g.scale(w/g.measureText(str).width,1)
    g.fillText(str,0,0);g.restore()
  }
  function tile(id,f){
    const [x,y,w,h]=panes[id]
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
    f(w,h)
    // Flakes along the edges and heat cracks in the enamel.
    for(let j=0;j<.009*w*h;j++){
      fill(r()*w,r()*h,1+r()*1.91,.5+r()*3,r()>.48?'#ffe6ac36':'#240f2763')
    }
    g.restore()
  }
  tile('shelves',(w,h)=>{
    const glow=g.createRadialGradient(286,142,6,284,147,407)
    glow.addColorStop(0,'#fff6b7');glow.addColorStop(.53,'#ffa93e')
    glow.addColorStop(.81,'#ac4920');glow.addColorStop(1,'#2f2228')
    fill(0,0,w,h,glow)
    for(const [x,d] of [[0,114],[522,138]]){
      fill(x,32,d,h,'#4612149b')
      for(let j=0;j<5;j++){
        const y=59+j*54
        fill(x-6,y,d+12,6,'#391719')
        for(let u=x;u<x+d-9;){
          const a=6+r()*10,b=25+r()*23
          fill(u,y-b,a,b,r()>.7?'#653522':'#39191a')
          fill(u+2,y-b+7,a-4,4,'#a96430')
          u+=a+2
        }
      }
    }
    for(let k=0;k<4;k++)for(let j=0;j<6;j++){
      const u=389+k*32,v=73+j*22
      fill(u,v,31,21,'#792d16ad');fill(u+7,v+6,15,5,'#ec9a5b')
      fill(u+11,v+16,7,3,'#71230e')
    }
    fill(142,51,154,113,'#ffefb159')
    for(let k=0;k<8;k++){
      fill(148,59+k*12,138,1,'#7629108c')
      fill(153+k*16,57,1,101,'#7629106a')
    }
    for(let j=0;j<6;j++){
      const x=45+r()*578,h=9+40*r()
      fill(x,233-h,24,h,ink);fill(x+3,229-h,18,7,'#b27047')
    }
    fill(0,233,w,91,'#5d251e')
    for(let j=0;j<26;j++)fill(0,j*4,w,2,'#52150b3f')
    for(let j=0;j<326;j++)fill(w*r(),r()*h,1+r()*3,20+r()*142,r()>.68?'#51212015':'#fff3a720')
  })
  tile('name',(w,h)=>{
    fill(0,0,w,h,blue)
    for(const y of [6,13,102,107])fill(0,y,w,2,gold)
    word('T I D E   O F F I C E',w*.5,84,w-119,73,paper)
    for(const s of [-1,1])for(let k=-2;k<=2;k++)
      fill(w*.5+s*294,55+k*9,s*(33-6*Math.abs(k)),4,gold)
  })
  tile('hours',(w,h)=>{
    fill(0,0,w,h,'#5d1a15')
    word('NIGHT   PILOTS    •    ALL   TIDES',336,54,612,48,paper)
  })
  tile('feet',(w,h)=>{
    fill(0,0,w,h,paper)
    for(let j=0;j<10;j++){
      const y=7+j*50
      fill(0,y,35,6,red)
      word(String(10-j),49,y+28,24,28,ink)
      for(let k=1;k<5;k++)fill(0,y+k*10,15+(k%2)*7,3,ink)
    }
  })
  tile('notice',(w,h)=>{
    fill(0,0,w,h,'#dba96a')
    fill(6,6,124,43,red);word('NOTICE',68,40,115,33,paper)
    word('HIGH  WATER',68,75,110,24,ink)
    for(let j=0;j<11;j++)fill(15,83+j*7,80+r()*28,3,'#573631')
    word('PORT   AUTHORITY',68,187,110,14,ink)
  })
  tile('tag',(w,h)=>{
    fill(0,0,w,h,'#a44226')
    word('BERTH',68,39,108,35,paper)
    word('17',68,122,99,91,paper)
  })
  tile('arrow',(w,h)=>{
    fill(0,0,w,h,blue)
    g.strokeStyle=paper;g.lineWidth=6;g.beginPath();g.arc(68,33,14,0,TAU);g.stroke()
    fill(63,47,10,88,paper);fill(35,60,66,8,paper)
    g.lineWidth=10;g.beginPath();g.arc(68,89,46,.047,Math.PI-.047);g.stroke()
    for(const s of [-1,1]){
      g.beginPath();g.moveTo(68+s*46,74);g.lineTo(68+s*33,95)
      g.lineTo(68+s*57,91);g.fill()
    }
  })
  // Avoid a rectangular decal edge on the salt bloom and moisture trails.
  g.translate(672,0)
  g.beginPath();g.rect(0,0,144,512);g.clip()
  for(let i=0;i<264;i++){
    const x=r()*144,h=r()**4*487+12
    fill(x,0,1+r()*6,h,r()>.83?'#8e7544ad':'#192428be')
    for(let k=0;k<16;k++)fill(x+r()*8-4,h*r(),r()*4,1+r()*11,'#23342dc9')
  }
  const map=new CanvasTexture(canvas)
  map.anisotropy=4;map.colorSpace=SRGBColorSpace
  ctx.materials.lockPrint=ctx.ink(0xffffff,{map,side:DoubleSide,vertexColors:true,alphaTest:.427,lit:.31,rim:.079,emissive:.623})
}
