import * as THREE from 'three'
import { random, TAU, sin, cos } from './draft.js'

const W=1536,H=1120
const cut=(x,y,w,h)=>{
  const a=(x+2)/W,b=1-(y+h-2)/H,c=(x+w-2)/W,d=1-(y+2)/H
  return [[a,b],[c,b],[c,d],[a,d]]
}
export const tide=cut(0,0,1024,608)
export const title=cut(0,608,1024,164)
export const crest=cut(1024,0,512,512)
export const blade=cut(1024,512,156,512)
export const notice=j=>cut(1180,512+128*j,356,128)
export const frieze=cut(0,772,1024,124)
export const floorPanel=cut(0,896,1024,128)
export const number=i=>cut((i%18)*84,1024+Math.floor(i/18)*48,84,48)
export function shellUV(x,y){return [(1280+252*x)/W,1-(256-252*y)/H]}

export function mosaics(ink,scan){
  if(typeof document==='undefined'||typeof Path2D==='undefined')return ink(0xffffff,{vertexColors:true})
  const canvas=document.createElement('canvas')
  canvas.width=W;canvas.height=H
  const c=canvas.getContext('2d'),r=random(8391)
  const midnight='#101934',jade='#136359',mint='#50e4bb',ivory='#fff3bf'
  const blue='#1e4380',sand='#e49a4f',brass='#b66738',wine='#9c2935'
  const rect=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const oval=(col,x,y,w,h=w)=>{
    c.beginPath();c.ellipse(x,y,w,h,0,0,TAU)
    c.fillStyle=col;c.fill()
  }
  const pen=(s,col,edge=midnight,weight=0)=>{
    const p=new Path2D(s)
    c.fillStyle=col;c.fill(p)
    if(weight){c.strokeStyle=edge;c.lineWidth=weight;c.stroke(p)}
  }
  const at=(x,y,a,fn,s=1,k=1)=>{
    c.save();c.translate(x,y);c.rotate(a);c.scale(s,k);fn();c.restore()
  }
  const stroke=(col,w,x,y,...points)=>{
    c.beginPath();c.moveTo(x,y)
    for(let j=0;j<points.length;j+=2)c.lineTo(points[j],points[j+1])
    c.lineWidth=w;c.strokeStyle=col;c.stroke()
  }
  const grad=(x,y,u,v,...colors)=>{
    const g=c.createLinearGradient(x,y,u,v)
    colors.forEach((col,j)=>g.addColorStop(j/(colors.length-1),col))
    return g
  }
  const type=(s,x,y,w,h,col,font='Georgia')=>{
    c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
    c.font='bold '+h+'px '+font
    c.fillText(s,x,y,w)
  }
  const star=(x,y,size,col=ivory)=>at(x,y,0,()=>pen('M0 -1 L.21 -.22 .81 0 .21 .22 0 1 -.21 .22 -.81 0 -.21 -.22Z',col),size,size)
  const flakes=(w,h,b)=>{
    for(let i=0;i<=w;i+=b)for(let j=0;j<=h;j+=b){
      rect(r()<.5?'#ffe9bf27':'#04162f3a',i,j,b-.71,b-.86)
      rect('#03142532',i+b-.7,j,.82,b-.8)
      rect('#08132333',i,j+b-.8,b,.81)
    }
  }
  function shell(x,y,size,left=jade,right=mint){
    at(x,y,0,()=>{
      for(let j=-5;j<=5;j++)at(0,0,j*.224,()=>{
        const h=1-Math.abs(j)*.036
        at(0,0,0,()=>{
          pen('M0 8 Q-44 -77 -36 -198 Q-20 -247 0 -248 Q20 -247 36 -198 Q44 -77 0 8Z',left,midnight,7)
          pen('M0 8 Q-6 -103 -22 -203 L0 -236 22 -203 Q6 -103 0 8Z',right)
          stroke(ivory,3,0,-13,0,-235)
        },h,h)
      })
      oval(sand,0,0,56);oval(midnight,0,0,44);oval(ivory,0,0,38)
      oval('#ffffff',-12,-13,11)
    },size,size)
  }
  function carp(s,bright,dull){
    // Engraved dorsal fin, forked tail and three bands of fish-scale tesserae.
    at(0,0,0,()=>{
      pen('M-53 -40 Q-100 -105 -191 -117 Q-159 -70 -153 -16Z',dull,midnight,6)
      pen('M-208 2 C-304 -16 -344 -100 -378 -121 Q-404 -47 -350 33 Q-401 55 -419 118 Q-335 127 -208 33Z',bright,midnight,7)
      pen('M9 0 C-27 -55 -119 -83 -246 7 C-127 101 -43 83 9 0Z',bright,midnight,7)
      pen('M-28 22 Q-122 65 -228 7 Q-99 113 -28 22Z',dull)
      pen('M-69 27 Q-135 108 -214 83 Q-164 24 -69 27Z',dull,midnight,4)
      for(let j=0;j<3;j++)for(let i=0;i<5;i++){
        const x=-89-i*23-(j%2)*12,y=-17+j*18
        at(x,y,0,()=>pen('M-8 -12 Q12 0 -8 12 Q-15 0 -8 -12Z',dull,midnight,1.5))
      }
      oval(midnight,-42,-8,11);oval(ivory,-38,-11,4)
      pen('M-48 -28 Q-107 -7 -42 37 Q-94 -5 -48 -28Z',midnight)
      stroke(ivory,2,-11,2,-36,3)
    },s,s)
  }
  at(0,0,0,()=>{
    c.beginPath();c.rect(0,0,1024,608);c.clip()
    rect(grad(0,0,0,608,midnight,blue,jade,midnight),0,0,1024,608)
    for(let j=-9;j<=9;j++){
      const x=512+j*86
      stroke(j%2?mint:blue,8,512,353,x,-15)
    }
    for(let j=0;j<90;j++){
      const x=36+941*r(),y=34+499*r()
      if(j%5)oval(r()>.5?'#a3ffd999':'#ffe3a170',x,y,r()*5+1)
      else star(x,y,3+16*r())
    }
    for(const [rad,col] of [[204,sand],[196,midnight],[181,brass],[175,jade],[164,midnight],[159,blue]])oval(col,512,304,rad)
    for(let j=0;j<32;j++){
      const a=j*TAU/32
      star(512+187*cos(a),304+187*sin(a),9,j%2?sand:ivory)
    }
    shell(512,376,.778,jade,mint)
    for(const s of [-1,1])at(512,304,0,()=>{
      at(-58,-157,.235,()=>carp(.804,ivory,'#45b7a4'))
      at(333,162,-.231,()=>carp(.686,'#ffc266',wine))
      for(let j=0;j<17;j++)at(-422+j*21,299,.591*sin(j*2.17),()=>{
        const l=.518+r()*.6
        at(0,0,0,()=>pen('M0 0 Q-59 -96 -9 -176 Q-1 -92 23 -54Z',j%2?jade:'#3d9981',midnight,4),1,l)
      })
    },s,s)
    for(const s of [-1,1])for(let k=0;k<3;k++){
      rect(k%2?midnight:sand,13+k*8,304+s*(289-k*9)-2,998-k*16,5)
      rect(k%2?midnight:sand,512+s*(499-k*9)-2,15+k*8,5,578-k*16)
    }
    flakes(1024,608,7)
  })
  at(1024,0,0,()=>{
    c.beginPath();c.rect(0,0,512,512);c.clip()
    rect(midnight,0,0,512,512)
    for(const [size,col] of [[254,sand],[247,midnight],[239,mint],[230,jade],[211,midnight]])oval(col,256,256,size)
    for(let j=0;j<36;j++){
      const a=j*TAU/36
      star(256+220*cos(a),256+220*sin(a),8.5)
    }
    shell(256,333,1,jade,mint)
    for(const s of [-1,1])for(let i=0;i<3;i++)at(256,338+s*3+16*i,.05,()=>{
      pen('M-40 25 Q-147 -25 -196 -77 Q-176 -24 -46 37Z',i%2?mint:brass)
    },s,1)
    star(256,419,17)
    flakes(512,512,6)
  })
  at(0,608,0,()=>{
    rect(grad(0,0,0,164,midnight,'#164546',midnight),0,0,1024,164)
    type('N A C R E',512,94,607,128,sand)
    type('N A C R E',512,89,607,128,ivory)
    for(const s of [-1,1]){
      star(512+s*365,83,32)
      for(let j=-2;j<=2;j++)stroke(j%2?sand:mint,4,512+s*405,83+18*j,512+s*488,83+11*j)
      rect(sand,9,82+s*71,1006,3)
      rect(mint,9,82+s*76,1006,1.5)
    }
  })
  at(0,772,0,()=>{
    rect(midnight,0,0,1024,124)
    type('M I N E R A L    B A T H S',512,66,893,79,ivory)
    for(const s of [-1,1])star(512+s*474,64,21,mint)
  })
  at(0,896,0,()=>{
    rect(midnight,0,0,1024,128)
    for(let j=0;j<8;j++){
      const x=64+128*j
      oval(jade,x,64,62);oval(ivory,x,64,48);oval(blue,x,64,39)
      star(x,64,33,sand);star(x,64,15,ivory)
    }
    for(const s of [-1,1])rect(sand,0,64+s*58-2,1024,3)
    flakes(1024,128,7.5)
  })
  at(1024,512,0,()=>{
    rect(midnight,0,0,156,512)
    for(let i=0;i<5;i++)type('NACRE'[i],78,66+96*i,126,95,ivory)
    for(const s of [-1,1])rect(mint,78+s*69,7,3,498)
  })
  for(let i=0;i<4;i++)at(1180,512+i*128,0,()=>{
    rect(jade,0,0,356,128);rect(midnight,8,7,340,114)
    type(['OPEN  LATE','BATHS','VANDER','TOWELS'][i],178,68,308,i===0?44:65,ivory)
    for(const s of [-1,1])rect(sand,13,64+s*51,330,2.5)
  })
  for(let i=0;i<36;i++)at((i%18)*84,1024+Math.floor(i/18)*48,0,()=>{
    rect(midnight,0,0,84,48)
    type(String(i+1).padStart(2,'0'),42,26,59,36,ivory)
    for(const s of [-1,1])oval(42+s*32,24,2,sand)
  })
  const tex=new THREE.CanvasTexture(canvas)
  tex.name='Nacre • pearl and coral'
  tex.anisotropy=4;tex.colorSpace=THREE.SRGBColorSpace
  return ink(0xffffff,{map:tex,vertexColors:true,emissive:.793,lit:.294,rim:.132,metal:.093,
    scan,profile:[4.878,1.16,.329,1.446]})
}
