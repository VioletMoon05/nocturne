import * as THREE from 'three'
import { random, TAU } from './draft.js'

// The railway workshops use wired glass, the public halls use ribbed glass,
// and the market conservatories have much larger panes. One atlas holds
// their transmitted light. The ironwork outside it is actual geometry.
function glassPlates() {
  if(typeof document==='undefined')return null
  const size=320, r=random(711112)
  const c=document.createElement('canvas')
  c.width=size*4;c.height=size*2
  const g=c.getContext('2d')
  const rect=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
  const path=(color,p)=>{g.fillStyle=color;g.fill(new Path2D(p))}
  const oval=(color,x,y,a,b=a,angle=0)=>{
    g.fillStyle=color;g.beginPath();g.ellipse(x,y,a,b,angle,0,TAU);g.fill()
  }
  const stroke=(color,w,points)=>{
    g.strokeStyle=color;g.lineWidth=w;g.beginPath()
    for(const p of points)g.lineTo(...p)
    g.stroke()
  }
  const bulb=(x,y,width,tail)=>{
    const glow=g.createRadialGradient(x,y,1,x,y,width*4.1)
    glow.addColorStop(0,'#fff8de')
    glow.addColorStop(.22,'#ffe3b998')
    glow.addColorStop(1,'#ffdb9100')
    rect(glow,x-width*4.1,y-width*4.1,width*8.2,width*8.2)
    stroke('#332433',2,[[x,y-tail],[x,y]])
    oval('#ffeff0',x,y,width*.74,width*.66)
    oval('#fff',x,y,width*.54,width*.492)
    path('#2f2131','M'+(x-width)+' '+(y-1)+' l'+width*.76+' '+(-width*.66)+' h'+width*.48+' l'+width*.76+' '+width*.66+'Z')
  }
  for(let index=0;index<8;index++) {
    const u=(index%4)*size,v=Math.floor(index/4)*size
    g.save()
    g.translate(u,v)
    g.beginPath();g.rect(0,0,size,size);g.clip()
    const vertical=g.createLinearGradient(0,0,0,size)
    vertical.addColorStop(0,index===4?'#4e3956':'#5c596a')
    vertical.addColorStop(.21,index===0?'#d2b1a4':'#e9dcce')
    vertical.addColorStop(.52,index===3?'#fff2d9':'#ebcdb7')
    vertical.addColorStop(.73,index===4?'#fff6f1':'#cfb6ad')
    vertical.addColorStop(1,index===4?'#9c757d':'#534255')
    rect(vertical,0,0,size,size)
    if(index===0) {
      for(let i=0;i<32;i++) {
        rect(i%2===0?'#31365329':'#fffddb25',i*10,0,5,size)
        if(i%5===2)rect('#fffeee56',i*10+4,0,2,size)
      }
      for(const y of [32,103,184,264,271]) {
        rect('#352438',0,y,320,4)
        rect('#f3dccb',0,y+4,320,1)
      }
      for(let i=0;i<10;i++)rect('#62526445',i*36,166+13*r(),22,11)
    } else if(index===1||index===6) {
      for(let j=0;j<16;j++) {
        const w=7+7*r()
        rect('#31233242',20*j,0,w,size)
        rect('#ead1ac49',20*j+w,0,3,size)
      }
      const center=index===1?161:214
      bulb(center,115,27,140)
      for(const s of [-1,1]) {
        rect('#321d31a1',145+s*126,65,22,181)
        rect('#2e1f34cf',129+s*126,62,53,5)
      }
      for(const y of [222,229])rect('#31283995',0,y,size,y===222?6:38)
      for(let i=0;i<6;i++)rect('#d0966d6d',i*59,236,36,24)
    } else if(index===2) {
      for(let i=-18;i<30;i++)for(const s of [-1,1])stroke('#31293655',1,[[i*29,0],[i*29+s*320,320]])
      for(const x of [0,151,306]) {
        rect('#2e2232af',x,0,14,320)
        rect('#e1b084af',x+14,0,2,320)
      }
      for(const y of [13,76,139,202,264,312])rect('#271a2bca',0,y,320,6)
      for(let i=0;i<3;i++) {
        const x=i*127,y=226+47*r()
        rect('#5237457a',x,y,113,97)
        stroke('#4530447d',5,[[x,y],[x+113,y+97]])
      }
    } else if(index===3) {
      for(let i=0;i<7;i++) {
        const x=i*53-5
        rect('#54445788',x,0,4,320)
        rect('#efdccbb0',x+4,0,2,320)
        stroke('#4e445488',3,[[x-42,61],[x,41],[x+42,61]])
      }
      for(const y of [122,131,238,245])rect('#5444578a',0,y,size,3)
      rect('#5d48555c',0,124,size,11)
      bulb(75,97,9,101)
      bulb(216,96,10,103)
      for(let i=0;i<8;i++) {
        const x=29+i*42
        const y=251-24*r()
        rect('#30233779',x,y,22,36)
        for(let j=0;j<5;j++)oval('#40304495',x+7+23*(r()-.5),y-6,6,19,r()*1.842-.88)
      }
    } else if(index===4) {
      for(let j=0;j<9;j++) {
        g.beginPath()
        g.ellipse(160,320,36+18*j,72+36*j,0,0,TAU)
        g.strokeStyle=j===1||j===4?'#251e32bc':'#251e3365'
        g.lineWidth=j===1||j===4?3:.96
        g.stroke()
      }
      for(let i=-9;i<=9;i++) {
        const t=i*Math.PI/18
        stroke('#382637b8',1.6,[[160,320],[160+197*Math.sin(t),320-383*Math.cos(t)]])
      }
    } else {
      // The clerk sits behind the warm plate glass of the two booking
      // windows. A desk lamp and a row of little ticket slots catch the eye.
      if(index===7){g.translate(320,0);g.scale(-1,1)}
      for(let i=0;i<6;i++)for(let j=0;j<9;j++) {
        const x=i*64-27,y=72+j*23
        rect('#64445974',x,y,59,20)
        rect('#442b3771',x+1,y+2,57,3)
        rect('#fff5d2af',x+18,y+8,23,6)
      }
      rect('#6e4256',0,268,320,1)
      rect('#392737',0,278,320,55)
      const dark='#2f2332'
      path(dark,'M115 281 Q109 239 126 232 L150 224 155 206 Q140 195 141 175 Q140 150 167 146 C189 143 201 157 199 176 L206 191 199 194 197 208 177 209 176 223 Q203 235 207 277 Z')
      path('#4d3443','M119 282 L146 239 164 229 179 282 Z')
      stroke('#ffe9b8',1.8,[[177,218],[181,226],[186,238],[168,230]])
      oval(dark,160,166,30,22)
      oval('#ead2b3',247,275,22,4)
      stroke('#311f31',3,[[246,274],[246,213],[233,206]])
      bulb(233,212,27,8)
      bulb(69,91,15,103)
      rect('#452b37',0,268,320,13)
      for(let i=0;i<7;i++)rect('#b87651',49+4*(i%3),242+i*4,48,3)
    }
    const sides=g.createLinearGradient(0,0,size,0)
    sides.addColorStop(0,'#1b163c7c')
    sides.addColorStop(.23,'#35213900')
    sides.addColorStop(.7,'#28163100')
    sides.addColorStop(1,'#1b163d6e')
    rect(sides,0,0,size,size)
    for(let j=0;j<1270;j++)rect('#ffefdf10',r()*size,r()*size,.83+r()*2.9,1.4)
    g.restore()
  }
  const map=new THREE.CanvasTexture(c)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return map
}

export function glazingInk(ctx) {
  ctx.materials.pane=ctx.ink(0xffffff,{map:glassPlates(),emissive:.96,vertexColors:true})
}

export function paneUV(index,x,y) {
  return [((index%4)+.008+.984*x)*.25,(1-(index>>2)+.008+.984*y)*.5]
}

export function pane(d,index,x,y,z,w,h,color) {
  const p=(x,y)=>paneUV(index,x,y)
  d.panel(x,y,z,w,h,color,'pane',[p(0,0),p(1,0),p(1,1),p(0,1)])
}
