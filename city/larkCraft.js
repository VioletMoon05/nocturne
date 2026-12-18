import * as THREE from 'three'
import { random } from './draft.js'

// These small printed panels travel with the saloon. Their coordinates are
// local to the carriage so the inlaid floor and the leather never slide.
function textiles() {
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=c.height=1024
  const g=c.getContext('2d'),r=random(5881731)
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const line=(x,y,u,v,w,c)=>{
    g.beginPath()
    g.moveTo(x,y);g.lineTo(u,v)
    g.lineWidth=w
    g.strokeStyle=c
    g.stroke()
  }
  const shade=(x,y,u,v,...stops)=>{
    const p=g.createLinearGradient(x,y,u,v)
    for(const [t,c] of stops)p.addColorStop(t,c)
    return p
  }
  const orb=(x,y,a,b,c,d='#100e1900')=>{
    g.save()
    g.translate(x,y)
    g.scale(a,b)
    const p=g.createRadialGradient(0,0,0,0,0,1)
    p.addColorStop(0,c)
    p.addColorStop(1,d)
    rect(-1,-1,2,2,p)
    g.restore()
  }
  const crop=(x,y,w,h,fn)=>{
    g.save()
    g.beginPath()
    g.rect(x,y,w,h)
    g.clip()
    g.translate(x,y)
    fn()
    g.restore()
  }
  crop(0,0,512,1024,()=>{
    // Bookmatched dark walnut outside a narrow wine-red aisle runner.
    rect(0,0,512,1024,'#291822')
    for(let i=0;i<16;i++){
      const x=i*32
      rect(x,0,31,1024,['#6c4439','#795139','#71473a','#684335','#704039'][i%5])
      for(let j=0;j<62;j++){
        const u=x+r()*31
        const v=1024*r()
        line(u,v,u+.6*r(),v+(r()-.5)*713,1,r()<.5?'#28182224':'#fec47e19')
      }
      line(x,0,x,1024,1,'#181220')
      const join=(i%4)*128+39
      for(let k=join;k<1024;k+=512)line(x,k,x+31,k,2,'#48212a')
    }
    rect(150,0,212,1024,'#271528')
    rect(154,0,204,1024,'#632039')
    rect(167,0,178,1024,'#57152b')
    for(const s of [1,-1])for(const [x,w,c] of [
      [119,1,'#ce8b4c'],[113,3,'#422131'],[101,3,'#e3aa60'],[97,1,'#ffd28d'],
      [85,2,'#bd7949'],[77,1,'#b87347']])rect(256+x*s,0,w,1024,c)
    for(let i=0;i<16;i++){
      const z=32+64*i
      for(const s of [-1,1]){
        line(256,z,256+s*62,z+27,2,'#8b2b41')
        line(256,z+6,256+s*62,z+33,2,'#381423')
        line(256+s*91,z-32,256+s*97,z,2,'#ab7046')
        line(256+s*97,z,256+s*91,z+32,2,'#ab7046')
      }
      if(i%4===1)for(let n=0;n<3;n++){
        for(const s of [-1,1])line(256,z+7*n,256+s*(58-10*n),z+7*n+18,3,n===0?'#d69156':'#ab5944')
      }
    }
    for(let y=0;y<1024;y+=3)line(144,y,368,y,1,'#22122131')
    rect(0,0,512,1024,shade(0,0,512,0,[0,'#0a0712d6'],[.411,'#2d172500'],[.55,'#2d172500'],[1,'#0a0712d6']))
    orb(237,449,261,494,'#e899513d')
  })
  // Shallow button depressions and double stitched seams are printed to
  // complement the volume of each sprung cushion, welt and chair back.
  for(let i=0;i<2;i++)crop(512,i*126,256,126,()=>{
    rect(0,0,256,126,shade(0,0,0,126,[0,'#350f1d'],[.09,'#aa3444'],[.22,'#961e39'],[.731,'#6a132b'],[1,'#290c1e']))
    for(let j=-2;j<8;j++){
      line(j*64,0,j*64+128,126,2,'#23172c47')
      line(j*64,0,j*64-128,126,2,'#23172c47')
      line(j*64+2,0,j*64-126,126,1,'#fd9e6955')
      for(let n=0;n<3;n++){
        const x=32+j*64+(n%2)*32,y=32+n*32
        orb(x-3,y+9,31,18,'#ed685228')
        orb(x,y,20,15,'#220816c7')
        orb(x,y,6,5,'#110916')
        orb(x,y+1,4,3,'#ac4a41')
      }
    }
    rect(0,0,256,126,shade(0,0,256,0,[0,'#100d1cbb'],[.137,'#18021000'],[.857,'#18021000'],[1,'#100d1cbb']))
    for(const y of [6,115])for(let k=5;k<253;k+=6)line(k,y,k+3,y,.89,'#ffac7866')
  })
  crop(768,0,256,252,()=>{
    rect(0,0,256,252,shade(0,0,0,252,[0,'#0c1928'],[.26,'#24444f'],[.67,'#183035'],[1,'#070e1d']))
    for(let j=0;j<10;j++)for(let k=0;k<7;k++){
      const x=11+k*39,y=12+j*26
      line(x-22,y,x,y-12,2,'#ae74454d')
      line(x,y-12,x+17,y,2,'#ae74454d')
    }
    for(const h of [16,23,226,235])rect(0,h,256,h%2?2:3,'#a2613d')
  })
  crop(512,252,512,260,()=>{
    rect(0,0,512,260,shade(0,0,0,260,[0,'#462025'],[.37,'#946043'],[.79,'#69393a'],[1,'#351828']))
    for(let j=0;j<428;j++){
      const y=260*r(),x=r()*575-72
      line(x,y,x+287*r(),y+2*r(),1,r()<.5?'#3a182239':'#ffde921b')
    }
    for(const y of [19,29,228,238])rect(0,y,512,3,'#c58b50')
    for(let j=0;j<12;j++){
      const x=23+46*j
      for(const s of [-1,1]) {
        line(x,42,x+17*s,129,2,'#c78a5583')
        line(x+17*s,129,x,216,2,'#d67f4483')
      }
    }
    orb(263,42,163,137,'#ffcb7041')
  })
  crop(512,512,224,320,()=>{
    g.scale(.4375,.625)
    // Timber boarding just behind the buff strip at a platform edge.
    rect(0,0,512,512,'#121929')
    for(let i=0;i<16;i++){
      const x=i*32
      rect(x,0,30,512,['#34435a','#364059','#353f53','#324058','#404860'][i%5])
      for(let j=0;j<41;j++){
        const u=x+30*r(),v=r()*552-24
        line(u,v,u+r(),v+153*r(),1,r()<.5?'#c8ba9f24':'#100e263f')
      }
      for(const z of [31,244,463]){
        const v=z+i%2*13
        rect(x+13,v,5,5,'#101528')
        line(x+13,v,x+18,v,1,'#adc2ce')
      }
    }
    rect(0,0,512,512,shade(0,0,512,0,[0,'#080919c9'],[.37,'#0c112000'],[.92,'#21152b44'],[1,'#180f18dc']))
    orb(212,255,251,241,'#ecc78c25')
  })
  // Two curved stencil plates. Turn the inscription away on the plain
  // yard tanks, retaining the seams, stave shadows and field of rivets.
  for(let m=0;m<2;m++)crop(736,512+160*m,288,160,()=>{
    const paint=m?'#68413c':'#2d4a50'
    rect(0,0,288,160,paint)
    rect(0,0,288,160,shade(0,0,0,160,[0,'#17182cb8'],[.15,'#17103012'],[.68,'#84827a11'],[1,'#1610217f']))
    if(!m) {
      for(const x of [27,261]){
        line(x,81,x+(x===27?11:-11),81,7,'#d7baa06b')
      }
      g.strokeStyle='#d5bd8e99'
      g.lineWidth=1.5
      g.beginPath()
      g.ellipse(144,77,34,32,0,0,Math.PI*2)
      g.stroke()
      for(const s of [-1,1])for(let j=0;j<3;j++){
        line(144+39*s,66+j*8,144+(75-10*j)*s,66+j*8,3,'#d9bc8a96')
      }
      g.font='bold 24px Georgia,serif'
      g.textAlign='center'
      g.fillStyle='#edd7a99c'
      g.fillText('CW',144,85)
    }else {
      g.font='bold 37px Georgia,serif'
      g.textAlign='center'
      g.fillStyle='#e3c09b79'
      g.fillText('07',144,86)
      for(const y of [48,99])line(110,y,178,y,2,'#cfb29083')
    }
    const strips=m?24:8
    for(let i=0;i<strips;i++){
      const u=i*288/strips
      rect(u,0,288/strips,160,i%3===0?'#ffde9d09':i%3===1?'#1d103327':'#07061016')
      line(u,0,u,160,1.21,'#150f2082')
      line(u+1.3,0,u+1.3,160,.67,'#e8c59b54')
      for(const y of [13,121,152]){
        rect(u+3,y-1,3,3,'#1a142b95')
        line(u+3,y-1,u+6,y-1,1,'#e6b88b74')
      }
    }
    for(let k=0;k<470;k++){
      const x=288*r(),y=174*r()-7
      line(x,y,x+.37*r(),y+r()*(m?58:26),.35+r(),k%4?'#180d1a2f':'#ddc4a516')
    }
    for(let k=0;k<78;k++){
      const x=48+192*r(),y=44+r()*62
      line(x,y,x+1.14,y+r()*8,.72+r(),r()>.5?paint:'#1e18316b')
    }
  })
  // One timber sleeper and four clips per strip. The weathered grain,
  // contact at the rail foot and peened bolt heads travel with the ties.
  for(let k=0;k<4;k++)crop(512,832+k*36,512,36,()=>{
    const palette=['#432836','#53323a','#3b2732','#482c33']
    rect(0,0,512,36,palette[k])
    for(let i=0;i<132;i++) {
      const x=r()*547-22,y=r()*36,grain=i%5?'#2116296a':'#ce865730'
      line(x,y,x+77*r(),y+(r()-.5)*2,.86+r()*.42,grain)
    }
    for(let i=0;i<4;i++) {
      const x=r()*512,y=r()*36
      orb(x,y,6+r()*12,2+r()*3,'#110d16ad')
    }
    rect(0,0,512,36,shade(0,2,0,34,[0,'#0a0a17c6'],[.11,'#79423344'],[.48,'#a7603a00'],[.891,'#b8713d20'],[1,'#fba7756f']))
    for(const rail of [-2.352,-.918,.918,2.352]){
      const x=256+rail*508/6.332
      rect(x-29,0,56,36,shade(x-29,0,x+27,0,[0,'#13152400'],[.21,'#141322be'],[.51,'#0b0c17df'],[1,'#14132300']))
      rect(x-20,4,39,29,'#121826')
      rect(x-18,6,36,23,'#555366')
      rect(x-17,7,34,22,'#303342')
      for(const u of [-13,13]){
        const center=x+u
        for(const y of [11,24]){
          rect(center-3,y-3,6,7,'#171829')
          rect(center-2.5,y-2,5,5,'#635462')
          rect(center-2.5,y-2,4,1,'#bd9476')
        }
      }
    }
  })
  crop(512,976,512,48,()=>{
    rect(0,0,512,48,'#26354b')
    for(let i=-2;i<66;i++){
      const x=8*i,y=12+i%2*9
      line(x,y,x+5,y+8,2,'#3b4555')
      line(x,31-y*.39,x+7,22-y*.39,1.4,'#131928')
    }
    rect(0,1,512,4,'#435364')
    rect(1,42,512,3,'#131b29')
    for(const x of [14,484]){
      rect(x-4,0,9,48,'#101529')
      rect(x+5,0,1,48,'#425169')
    }
    for(const x of [36,464])for(const y of [11,35]){
      rect(x-6,y-4,12,8,'#101528')
      rect(x-4,y-4,8,3,'#7b7780')
    }
  })
  const m=new THREE.CanvasTexture(c)
  m.anisotropy=4
  m.colorSpace=THREE.SRGBColorSpace
  return m
}

export function larkMaterials(ctx){
  ctx.materials.larkTrim=ctx.ink(0xffffff,{vertexColors:true,map:textiles(),lit:.58,rim:.117,metal:.063})
  ctx.materials.sash=ctx.ink(0xffffff,{vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,
    forceSinglePass:true,rim:.1,metal:.048,opacity:.022})
}

const atlas=[[0,0,512,1024],[512,0,256,126],[512,126,256,126],[768,0,256,252],
  [512,252,512,260],[512,512,224,320],
  [512,832,512,36],[512,868,512,36],[512,904,512,36],[512,940,512,36],[512,976,512,48]]
export function trim(d,points,part,vertical=false,color=0xffffff) {
  const [x,y,w,h]=atlas[part],pad=2
  const a=(x+pad)/1024,b=(x+w-pad)/1024,t=1-(y+pad)/1024,v=1-(y+h-pad)/1024
  const uv=vertical?[[b,v],[a,v],[a,t],[b,t]]:[[a,v],[a,t],[b,t],[b,v]]
  d.face(points,color,'larkTrim',uv)
}
