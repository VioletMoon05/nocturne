import * as THREE from 'three'
import { TAU,sin,cos,random } from './draft.js'
import { portPlate } from '../render/portPlate.js'

const warm='#ffe4b0',gold='#f8aa4b',ink='#111d29',green='#124044',sun='#f16a39'
const tiles={
  power:[0,0,1024,122],pumps:[0,122,512,102],bank:[512,122,512,102],
  steam:[0,224,144,800],notice:[144,224,326,429],shipping:[470,224,326,429],
  brass:[796,224,228,135],serial:[796,359,228,136],hazard:[796,495,228,158],
  glow:[144,653,648,371],stock:[792,653,232,371]
}

export const filament=[
  [[111,27],[89,19],[56,19],[41,25],[35,36],[35,48],[41,58],[59,63],[85,67],[102,73],[109,85],[109,99],[103,110],[92,117],[62,119],[35,110]],
  [[29,21],[114,21]],[[71,29],[71,120]],
  [[107,21],[37,21],[37,118],[107,118]],[[47,67],[99,67]],
  [[27,121],[67,21],[77,21],[117,121]],[[47,88],[97,88]],
  [[26,119],[26,21],[31,21],[71,86],[112,21],[117,21],[117,119]]
]
export const steps=[0,1,1,2,2,3,3,4]
export function chart(d,id,x,y,z,w,h,c=0xffffff){
  const [u,v,a,b]=tiles[id],l=(u+2)/1024,r=(u+a-2)/1024,bottom=1-(v+b-2)/1024,top=1-(v+2)/1024
  d.panel(x,y,z,w,h,c,'print',[[l,bottom],[r,bottom],[r,top],[l,top]])
}

export function lockWorksPrint(){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=c.height=1024
  const g=c.getContext('2d'),rng=random(101839)
  const paper=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
  const line=(x,y,u,v,col,width=2)=>{
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=col;g.lineWidth=width;g.stroke()
  }
  const disc=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
  const text=(word,x,y,size,track,col,w,serif=false)=>{
    g.textBaseline='middle';g.textAlign='center'
    g.font='bold '+size+'px '+(serif?'Georgia,serif':'"Trebuchet MS",sans-serif')
    g.letterSpacing=track+'px';g.fillStyle=col;g.fillText(word,x+track*.5,y,w)
  }
  function tile(name,col,stroke,paint){
    const [x,y,w,h]=tiles[name]
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
    paper(0,0,w,h,col)
    paint(w,h)
    if(stroke){
      g.strokeStyle=stroke;g.lineWidth=2;g.strokeRect(7,7,w-14,h-14)
      for(const x of [13,w-13])for(const y of [13,h-13]){
        disc(x,y,4.6,gold);line(x-3,y+2,x+3,y-2,'#46261b',1.5)
      }
    }
    g.restore()
  }
  tile('power','#13212a','#b7854a',(w,h)=>{
    const label='HYDRAULIC WORKS'
    for(let i=0;i<132;i++)line(i*8,0,i*8,h,'#ca884014',2.6)
    text(label,512,72,85,7.76,'#43261e',945,true)
    text(label,512,67,85,7.76,warm,945,true)
    for(const x of [19,w-19])line(x,h*.36,x,h*.64,gold,5)
  })
  tile('pumps',green,gold,()=>text('ENGINE  ROOM',256,56,58,5,warm,454,true))
  tile('bank',ink,gold,()=>text('RIVERGATE',256,57,56,10.47,warm,439))
  tile('steam','#0a2429','#486c5b',()=>{
    g.lineCap='round';g.lineJoin='round'
    for(const [j,path] of filament.entries()){
      g.beginPath()
      for(const [i,[x,y]] of path.entries())g[i?'lineTo':'moveTo'](x,48+y+143*steps[j])
      for(const [width,col] of [[46,'#173638'],[33,'#20514c'],[23,'#207767'],[17,'#2d9e81'],[11,'#81ffb8'],[5,'#dcffe2']]){
        g.lineWidth=width;g.strokeStyle=col;g.stroke()
      }
    }
  })
  tile('notice','#3f2922','#f4bb70',()=>{
    text('BLACKWATER',163,46,36,3,warm,273,true)
    text('MUNICIPAL SUPPLY',163,79,15,3,gold,251)
    line(23,102,301,102,gold,1.5)
    for(let j=0;j<12;j++)line(29+j*24,111,29+j*24,298,'#735039',1)
    for(let j=0;j<8;j++)line(21,119+24*j,302,119+24*j,'#735039',1)
    for(let k=0;k<2;k++){
      const cx=105+108*k,y=204,r=k?56:69
      for(const v of [r,r-9,r-40,9]){
        g.beginPath();g.arc(cx,y,v,0,TAU);g.lineWidth=2;g.strokeStyle=warm;g.stroke()
      }
      for(let j=0;j<8;j++){
        const a=j*TAU/8
        line(cx+9*cos(a),y+9*sin(a),cx+(r-10)*cos(a),y+(r-10)*sin(a),gold,4)
      }
    }
    line(21,308,303,308,gold)
    text('THE STEAM HOIST',164,342,29,1.6,warm,285,true)
    text('ENGINE   No.   4',165,384,22,4,gold,261)
  })
  tile('shipping','#192337','#e2a85b',()=>{
    g.save();g.translate(14,14);g.scale(.613,.613);portPlate(g,'quay');g.restore()
    text('NORTH  STAR',164,359,37,2.5,warm,284,true)
    text('SAILING AT NIGHT',164,395,17,3,gold,271)
  })
  tile('brass','#462519','#e1ac68',()=>{
    text('B.  W.  Co.',114,53,38,4,gold,195,true)
    text('WATER  MAIN',114,96,21,3,warm,174)
  })
  tile('serial','#14363a',gold,()=>{
    text('1886',114,49,48,4,warm,173,true)
    text('EAST   BANK',114,98,21,3,gold,178)
  })
  tile('hazard','#591d16','#dfa350',()=>{
    text('DANGER',114,45,36,2,warm,178)
    line(20,75,208,75,gold)
    text('HIGH',114,94,21,3,gold,177)
    text('PRESSURE',114,121,21,3,gold,177)
  })
  tile('glow',ink,null,(w,h)=>{
    // A soot-dark boiler room beyond scored, backlit wired glass.
    const a=g.createLinearGradient(0,-21,0,h)
    a.addColorStop(0,'#2d2028');a.addColorStop(.31,'#df6d33')
    a.addColorStop(.68,'#ffb057');a.addColorStop(1,'#62201a');paper(0,0,w,h,a)
    for(let i=0;i<12;i++){
      const x=rng()*w,y=rng()*.53*h,d=23+rng()*53
      const c=i%2?'#491e1a7a':'#12162889'
      paper(x,y,d,h,c);paper(x+6,y-37,d-12,37,c)
      for(let j=0;j<4;j++)paper(x-4,y+j*69,d+8,7,c)
    }
    for(let j=0;j<3;j++){
      const x=141+196*j
      const light=g.createRadialGradient(x,146,4,x,146,126)
      light.addColorStop(0,'#fff4be');light.addColorStop(.23,'#f9873656');light.addColorStop(1,'#f47a1200')
      paper(x-126,20,252,252,light)
      line(x,0,x,117,'#251821',6);paper(x-21,111,42,12,'#37201d')
    }
    for(let i=-30;i<60;i++)for(const s of [-1,1])line(i*21,0,i*21+s*371,h,'#24243255',1.35)
    for(let j=0;j<97;j++)paper(j*6.75,0,2,h,'#ffeabb1e')
  })
  tile('stock',green,gold,()=>{
    for(let k=0;k<19;k++){
      const y=30+k*17
      line(18,y,k%3===0?69:47,y,warm,2)
      line(215,y,k%3===0?170:188,y,warm,2)
      if(k%3===0)text(String(30-5*k/3),114,y,25,2,warm,54)
    }
    paper(14,22,41,5,sun)
  })
  for(let i=0;i<20119;i++){
    paper(rng()*1024,rng()*1024,.367+2.7*rng(),1.66,rng()>.51?'#ffe9952b':'#11041538')
  }
  const map=new THREE.CanvasTexture(c)
  map.name='Blackwater • engraved enamel and wired glass'
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return map
}
