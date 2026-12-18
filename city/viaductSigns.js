import * as THREE from 'three'
import { random, TAU, sin, cos, tint } from './draft.js'
import { counterStock } from './viaductOffice.js'

// Office silhouettes sit behind the leaded glass of the colonnade. Each
// leaf of a door has its own view through the blinds. Use the top two
// rows for fired enamel road plates, including their chipped lettering.
function lithograph(){
  if(typeof document==='undefined'||typeof Path2D==='undefined')return null
  const c=document.createElement('canvas')
  c.width=1024;c.height=1024
  const g=c.getContext('2d'),rand=random(657)
  const black='#160f1d',blue='#111d32',gold='#efac56',ivory='#ffdfa7'
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const line=(s,w,c)=>{g.lineWidth=w;g.strokeStyle=c;g.stroke(new Path2D(s))}
  const shape=(s,c)=>{g.fillStyle=c;g.fill(new Path2D(s))}
  const ellipse=(x,y,w,h,a,c)=>{g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fillStyle=c;g.fill()}
  const rule=(k,t,c)=>{g.lineWidth=t;g.strokeStyle=c;g.strokeRect(k,k,512-2*k,160-2*k)}
  const type=(s,x,y,size,w,col,font='Trebuchet MS, sans-serif')=>{
    g.font='bold '+size+'px '+font
    g.fillStyle=col;g.textBaseline='middle';g.textAlign='center'
    g.fillText(s,x,y,w)
  }
  for(let i=0;i<4;i++){
    g.save()
    g.translate(i%2*512,Math.floor(i/2)*116)
    g.scale(1,116/160)
    rect(0,0,512,160,i===3?'#f1b34d':i===0?'#183e35':i===1?'#182844':'#4d1c28')
    rule(10,4,i===3?black:ivory)
    rule(17,1.2,i===3?black:gold)
    if(i===3){
      type('C L E A R A N C E',256,46,43,390,black)
      type('12 FT   6 IN',256,104,67,326,black)
      for(const x of [61,451]){
        g.save();g.translate(x,82)
        shape('M -19 -24 L 0 -49 19 -24 6 -24 6 24 19 24 0 49 -19 24 -6 24 -6 -24 Z',black)
        g.restore()
      }
    }else{
      const reverse=i===1
      g.save()
      if(reverse){g.translate(512,0);g.scale(-1,1)}
      shape('M 33 80 L 87 40 87 63 130 63 130 97 87 97 87 120 Z',ivory)
      rect(146,32,2,96,gold)
      rect(152,32,1,96,gold)
      g.restore()
      const x=reverse?191:321
      type(['LEXINGTON','STAR AVENUE','MERCER'][i],x,83,64,298,ivory)
      for(const y of [31,128]){
        rect(x-119,y,238,1,gold)
        ellipse(x,y,4,4,0,gold)
      }
    }
    for(let k=0;k<1097;k++){
      const x=rand()*512,y=rand()*160,t=Math.min(x,y,512-x,160-y)
      const w=t<17?4:.6
      rect(x,y,.51+rand()*w,.82+rand()*1.51,rand()<.74?'#26121b93':'#dcb78a87')
    }
    g.restore()
  }
  // The pair of approach lanterns share the old enamel sheet. A driver
  // first sees a turning hand on the return, then the car and street name.
  const fleck=random(215)
  for(let i=0;i<4;i++){
    g.save()
    const w=i<2?384:128
    g.translate(i<2?384*i:768+128*(i-2),232)
    g.beginPath();g.rect(0,0,w,88);g.clip()
    const field=i===0?'#102c30':'#111d31'
    rect(0,0,w,88,i<2?field:'#ffc466')
    const key=i<2?gold:blue
    g.strokeStyle=key;g.lineWidth=2.25;g.strokeRect(6,6,w-12,76)
    if(i<2){
      type(i?'STAR AVE.':'MERCER',234,47,55,252,ivory)
      rect(90,18,2,52,gold)
      // Nickel radiator, spare tyres, dim-glass screen and two sealed lamps.
      shape('M 21 46 L 30 25 Q 32 19 39 19 H 59 Q 66 19 69 25 L 77 46 V 61 H 21 Z',ivory)
      shape('M 31 36 L 35 24 H 63 L 67 36 Z',field)
      rect(48,22,2,17,ivory)
      for(const x of [26,72]){
        rect(x-6,52,12,17,ivory)
        ellipse(x,47,11,10,0,ivory)
        ellipse(x,47,8,8,0,field)
        ellipse(x,47,6,6,0,gold)
      }
      rect(36,39,26,20,field)
      for(let x=39;x<62;x+=4)rect(x,41,1.4,17,gold)
      rect(15,60,68,3,ivory)
    }else{
      if(i===3){g.translate(w,0);g.scale(-1,1)}
      shape('M 21 72 V 56 Q 21 31 46 31 H 68 V 14 L 109 40 68 66 V 49 H 49 Q 39 49 39 59 V 72 Z',blue)
      rect(46,58,14,3,blue);rect(46,64,10,3,blue)
    }
    for(let k=0;k<w*.68;k++){
      const x=fleck()*w,y=fleck()*88
      rect(x,y,Math.min(x,y,w-x,88-y)<9?2.3:.8,.8+fleck(),fleck()<.7?'#170f1a84':'#ffcc9a67')
    }
    g.restore()
  }
  for(let i=0;i<4;i++){
    g.save()
    g.translate(i*256,320)
    g.beginPath();g.rect(0,0,256,448);g.clip()
    const light=g.createRadialGradient(i===1?99:180,167,4,128,248,291)
    light.addColorStop(0,'#fff2c5')
    light.addColorStop(.5,'#e6ad68')
    light.addColorStop(1,'#704139')
    rect(0,0,256,448,light)
    const ink='#3b2230',umber='#522a28'
    for(let j=-2;j<28;j++){
      g.save();g.rotate(-.019)
      rect(-8,16*j,293,8,j<8?'#1f152248':'#71332844')
      rect(-8,16*j,293,1,'#ffdcb8a4')
      g.restore()
    }
    g.save()
    g.filter='blur(3px)'
    if(i===0){
      // A small desk fan, filing cabinets and the bottom of a drawn shade.
      rect(48,353,236,111,umber)
      rect(45,341,247,12,ink)
      rect(104,325,96,17,ink);rect(142,217,19,121,ink)
      ellipse(152,206,83,82,0,ink);ellipse(152,206,77,76,0,'#ffc078')
      for(let j=0;j<4;j++){
        const a=j*TAU/4+.39
        ellipse(152+35*cos(a),206+35*sin(a),32,18,a-.42,ink)
      }
      for(let j=-3;j<=3;j++){
        const h=Math.sqrt(76*76-j*j*22*22)
        rect(152+j*22,206-h,3,h*2,ink)
      }
      ellipse(152,206,17,17,0,ink)
      rect(0,0,256,83,'#3f1926aa')
    }else if(i===1){
      // A wide shade on a turned brass neck. The cord trails out of sight.
      rect(0,377,203,76,umber)
      rect(0,363,224,14,ink)
      for(let j=0;j<4;j++)rect(119+rand()*13,352-16*j,92-rand()*25,14,umber)
      ellipse(74,357,47,13,0,ink)
      rect(69,205,10,151,ink)
      ellipse(74,291,18,39,0,umber)
      shape('M -4 219 L 13 153 Q 77 112 135 153 L 159 219 Z',ink)
      rect(14,214,122,6,'#fff8e2')
      line('M 91 343 Q 129 381 238 380',4,ink)
    }else if(i===2){
      shape('M 71 354 L 184 354 162 451 96 451 Z',ink)
      for(let j=0;j<13;j++){
        const x=rand()*278,y=87+214*rand()
        const a=Math.atan2(y-352,x-131)
        line('M 130 368 Q '+x+' 317 '+x+' '+y,5,umber)
        ellipse(x,y,47+rand()*43,10+rand()*11,a,ink)
      }
      rect(56,343,143,21,umber)
    }else{
      for(let j=-2;j<8;j++){
        const x=j*38,y=261+rand()*115
        rect(x,y,45,447-y,ink);rect(x+8,y-21,27,25,ink)
        for(let k=0;k<4;k++)rect(x+7,y+21*k,4,11,'#bb805c')
      }
      rect(0,0,256,42,umber)
      rect(0,0,63,448,'#4018268f')
      rect(188,0,68,448,'#4018268f')
      ellipse(128,183,59,59,0,'#fcd991')
    }
    g.restore()
    rect(0,0,256,448,'#66344c25')
    for(let x=0;x<256;x+=4){
      rect(x,0,1,448,'#fdd58c51')
      rect(x+1,0,1,448,'#47152658')
    }
    for(let j=0;j<375;j++)rect(rand()*256,rand()*448,.7,rand()*51,'#fee3a425')
    g.restore()
  }
  counterStock(g,{rect,line,shape,ellipse,type})
  const map=new THREE.CanvasTexture(c)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return map
}

export function transferInk(ctx){
  return ctx.ink(0xffffff,{map:lithograph(),vertexColors:true,emissive:.621})
}
export function transfer(d,id,x,y,z,width,height,colour){
  const [i,j,w,h]=id<4?[id%2*512,Math.floor(id/2)*116,512,116]:
    id<8?[(id-4)*256,320,256,448]:
    id<10?[(id-8)*384,232,384,88]:
    id<12?[768+(id-10)*128,232,128,88]:
    id<16?[(id-12)*256,768,256,64]:[(id-16)*128,832,128,192]
  const l=(i+2)/1024,r=(i+w-2)/1024
  const b=1-(j+h-2)/1024,t=1-(j+2)/1024
  d.panel(x,y,z,width,height,colour,'transfer',[[l,b],[r,b],[r,t],[l,t]])
}

// Fold the two enamel returns into the projecting lintel. Its existing
// copper canopy covers the housing and the front clears both jamb lamps.
export function motorPlate(d,id){
  const half=1.861,out=2.021,edge=2.273,back=.927,y=5.475,h=.839
  const casing=[[-edge,.816],[edge,.816],[edge,back],[half,out],[-half,out],[-edge,back]]
  d.solid(0,y,0,casing,h,0x171724,'metal')
  const face=(key,width)=>{
    const col=tint(0xfff7e6,key<10?1.387:1.172)
    transfer(d,key,0,y+.023,.011,width-.021,h-.046,col)
    for(const v of [y+.012,y+h-.027])d.panel(0,v,.022,width,.017,0xefaf67,'lamp')
  }
  d.at(0,0,out,0,()=>face(id,half*2))
  for(const s of [-1,1]){
    const a=Math.atan2(out-back,edge-half)
    // A car approaching from the left turns left into this face.
    d.at(s*(edge+half)*.5,0,(out+back)*.5,s*a,()=>face(s<0?11:10,Math.hypot(edge-half,out-back)))
    d.rod([s*half,y,out],[s*half,y+h,out],.031,0xb3783e,'metal',5)
  }
}
export function tablet(d,id,w,y=1.93){
  const h=w*.313
  d.block(0,y-.041,.052,w+.093,h+.079,.071,0x2a2530,'metal',.028)
  d.block(0,y-.022,.082,w+.047,h+.046,.057,0xa76941,'metal',.017)
  transfer(d,id,0,y,.116,w,h,id===3?0xffdbad:0xfdedd3)
  for(const x of [-w*.477,w*.477])for(const v of [y+.042,y+h-.042])
    d.rod([x,v,.111],[x,v,.133],.017,0xaa7548,'metal',6,.015,true)
}
export function headroom(d,y,w,soffit){
  const h=.313*w
  for(const x of [-.36*w,.36*w]){
    d.rod([x,y+h,.04],[x,soffit(x),.04],.021,0x5f4434,'metal',6)
    d.block(x,y+h+.035,.051,.088,.059,.112,0x865740,'metal')
  }
  tablet(d,3,w,y)
  d.at(0,0,.012,Math.PI,()=>transfer(d,3,0,y,.011,w,h,0xffc59b))
}
