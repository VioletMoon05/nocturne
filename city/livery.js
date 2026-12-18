import * as THREE from 'three'
import {random} from './draft.js'

// A continuous length of cut-pile carpet. The paired borders and central field
// share a repeat so mitres and selvages stay put at either width of runner.
export function jacquard(){
  if(typeof document==='undefined')return null
  const cloth=document.createElement('canvas')
  cloth.width=1024;cloth.height=512
  // The nap is painted on the CPU. Avoid a GPU readback while the city
  // shaders are linking, especially on the first visit.
  const c=cloth.getContext('2d',{willReadFrequently:true}),r=random(318)
  const path=(p,fill,stroke,w=1)=>{
    c.beginPath()
    for(const [x,y] of p)c.lineTo(x,y)
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
  }
  const band=(x,w,t)=>{c.fillStyle=t;c.fillRect(x,0,w,512)}
  band(0,1024,'#591631')
  for(let i=0;i<2;i++){
    c.save()
    if(i){c.translate(1024,0);c.scale(-1,1)}
    band(0,101,'#310f25');band(39,48,'#1b152b')
    for(const x of [9,23,35,90,96])band(x,2,'#ac674c')
    for(let y=-64;y<=512;y+=64){
      path([[41,y],[63,y+30],[85,y],[63,y+48]],'#ab5b45')
      path([[49,y],[63,y-14],[77,y],[63,y+17]],'#b5855a','#542137',3)
      path([[60,y],[63,y-8],[66,y],[63,y+8]],'#4c1930')
    }
    c.restore()
  }
  for(let j=-1;j<=4;j++)for(let i=0;i<7;i++){
    c.save();c.translate(128+i*128,128*j+(i%2)*64)
    for(let k=-4;k<=4;k++){
      c.save();c.rotate(k*.24)
      const h=79-4*Math.abs(k)
      path([[0,32],[-7,44-h],[0,32-h],[7,44-h]],k%2?'#6d2039':'#44132b','#802e3b',1.6)
      c.restore()
    }
    path([[0,-8],[-6,8],[0,22],[6,8]],'#ad5e4a')
    c.restore()
  }
  const pixels=c.getImageData(0,0,1024,512),data=pixels.data
  for(let i=0;i<data.length;i+=4){
    const nap=.86+.27*r()+.05*Math.sin(i*.785398+Math.floor(i/4096))
    for(let j=0;j<3;j++)data[i+j]*=nap
  }
  c.putImageData(pixels,0,0)
  const map=new THREE.CanvasTexture(cloth)
  map.colorSpace=THREE.SRGBColorSpace
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.anisotropy=8
  return map
}

export function runner(d,x,y,z,width,length,repeats,a=0){
  d.at(x,y,z,a,()=>{
    const u=width/2,v=length/2
    d.face([[-u,0,-v],[-u,0,v],[u,0,v],[u,0,-v]],0xffffff,'runner',
      [[0,0],[0,repeats],[1,repeats],[1,0]])
  })
}

// Bookmatched stone along the exposed hotel terrace, with bronze joint pins.
export function terraceSlabs(d){
  const r=random(771)
  for(let j=0;j<8;j++)for(let i=0;i<16;i++){
    const x=-3.91+i*1.022,z=-10.47+j*1.055
    const t=r(),u=r(),w=i%2?-.48:.48
    const corners=[[x+.008,z+.008],[x+.008,z+1.047],[x+1.014,z+1.047],[x+1.014,z+.008]]
    d.face(corners.map(([a,b])=>[a,.003,b]),(i+j)%2?0x273451:0x1b273f,'slab',
      [[t,u],[t,u+.5],[t+w,u+.5],[t+w,u]])
    if(i&&j){
      const gem=(size,y,c)=>d.face([[x-size,y,z],[x,y,z+size],[x+size,y,z],[x,y,z-size]],c,'metal')
      gem(.092,.005,0x101627)
      gem(.062,.007,0x915e46)
      gem(.038,.009,0x19253f)
    }
  }
}
