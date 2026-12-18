import { CanvasTexture, MeshBasicMaterial, DoubleSide } from 'three'
import { sin, cos, tint, random, TAU } from './draft.js'
import { patch } from './pigment.js'

// A leaf is a pair of curved laminae joined along a pale raised vein.
// The edge curls over as it passes the widest point. Both margins meet
// at one fine tip rather than ending in a torn rectangle.
export function blade(d,point,hue,rib,exposure,twist,kind='paint') {
  const b=d.batch(kind)
  let prev=b.p.length/3
  const emit=(u,v,h,c)=>{
    const p=point(u,v,h)
    const q=point(u+.005,v,h)
    const s=point(u,v+.01,h+.01*(twist*(u-.29)-.4*Math.sign(v)))
    const a=q[0]-p[0],b1=q[1]-p[1],c1=q[2]-p[2]
    const e=s[0]-p[0],f=s[1]-p[1],g=s[2]-p[2]
    const x=b1*g-c1*f,y=c1*e-a*g,z=a*f-b1*e
    const inv=1/Math.max(1e-15,Math.hypot(x,y,z))
    const glint=Math.abs(x*.58+y*.68-z*.44)*inv
    d.vertex(b,...p,x*inv,y*inv,z*inv,tint(c,.83+.38*glint+.32*glint**8),u,v*.5+.5)
  }
  for(let i=0;i<4;i++){
    const u=[0,.29,.55,.81][i]
    const width=[.24,.94,1.,.56][i]
    const tilt=twist*(u-.29)
    const l=exposure*(.38+.67*sin(.11+u*2.21))
    const q=b.p.length/3
    emit(u,-width,-width*(.32+tilt),tint(hue,l*(.47+.21*tilt)))
    emit(u,0,.08*width,tint(rib,l*(.68+.23*u)))
    emit(u,width,width*(tilt-.32),tint(hue,l*(1.1-.36*tilt)))
    if(i>0){
      b.i.push(prev,q,q+1,prev,q+1,prev+1)
      b.i.push(prev+1,q+1,q+2,prev+1,q+2,prev+2)
    }
    prev=q
  }
  emit(1,0,0,tint(hue,exposure*.71))
  b.i.push(prev,prev+3,prev+1,prev+1,prev+3,prev+2)
}

// Draw the actual leaves into a soft floor projection once at construction.
// Blurring is applied to the combined crown so overlaps cannot make a hard
// black knot under the plant. The bowl has its own much narrower penumbra.
export function palmShade(d) {
  if(typeof document==='undefined'||!document.createElement){
    d.disc(0,.009,0,.512,.51,0x050611,'shadow',32)
    return null
  }
  const sheet=()=>{const c=document.createElement('canvas');c.width=c.height=256;return c}
  const crown=sheet(),map=sheet()
  const p=crown.getContext('2d'),q=map.getContext('2d')
  p.setTransform(64,0,0,64,128,100)
  p.lineCap='round'
  return {
    track(curve,width){
      p.beginPath()
      for(let i=0;i<=5;i++){
        const [x,y,z]=curve(i/5,0,0)
        p.lineTo(x+.08*y,z+.31*y)
      }
      p.lineWidth=width
      p.stroke()
    },
    finish(){
      q.globalAlpha=.29
      q.filter='blur(3px)'
      q.drawImage(crown,0,0)
      q.filter='none'
      q.globalAlpha=1
      const spot=(z,inner,outer,strength)=>{
        const fade=q.createRadialGradient(128,z,inner,128,z,outer)
        fade.addColorStop(0,'rgba(0,0,0,'+strength+')')
        fade.addColorStop(1,'transparent')
        q.fillStyle=fade
        q.fillRect(0,0,256,256)
      }
      spot(112,21,43,.39)
      spot(100,24,33,.81)
      const key='palmShade'+Math.round(d.ox*100)+'_'+Math.round(d.oz*100)
      const tex=new CanvasTexture(map)
      tex.flipY=false
      d.materials[key]=new MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:DoubleSide,forceSinglePass:true,toneMapped:false})
      d.face([[-2,.01,-1.5625],[-2,.01,2.4375],[2,.01,2.4375],[2,.01,-1.5625]],0xffffff,key,[[0,0],[0,1],[1,1],[1,0]])
    }
  }
}

// Low clumps of strap leaves, two sprays of moth orchids per pot. Use
// a separate stream to preserve the positions of all adjacent palms.
export function underplant(d,y,seed) {
  const r=random(seed)
  for(let j=0;j<30;j++){
    const a=2.4*j+.17*r(),dx=cos(a),dz=sin(a)
    const base=.113+.15*r(),len=.16+.164*r(),w=.019+.031*r()
    const lift=.079+.123*r(),fall=.114*r()
    blade(d,(t,v,h)=>{
      const l=base+t*len,b=v*w+.066*t*t
      return [dx*l-dz*b,y+lift*sin(2.26*t)-fall*t*t+h*w,dz*l+dx*b]
    },j%3===0?0x14433c:0x12313a,0x477164,.49+.59*r(),r()-.5)
  }
  for(const side of [-1,1]){
    const a=side*1.57+TAU*.2*r()
    d.at(0,0,0,a,()=>{
      const stalk=t=>[.04*sin(4*t),y+.343*sin(t*1.969),.217+.206*t*t]
      const dye=side===1?0xd69572:0x995370
      for(let j=0;j<7;j++)d.rod(stalk(j/7),stalk((j+1)/7),.004,0x465033,'paint',4,.003)
      for(let j=0;j<4;j++){
        const base=stalk(.42+.168*j)
        const x=base[0]+(j%2?.056:-.059),h=base[1]+.016,z=base[2]+.038
        d.rod(base,[x,h,z],.003,0x524d33,'paint',4)
        const size=.053-.004*j
        for(let k=0;k<5;k++){
          const t=k*TAU/5+.15*j
          const petal=(u,v)=>[x+size*(u*sin(t)+v*cos(t)),h+size*(u*cos(t)-v*sin(t)),z+size*(.25*u+.23*v*v)]
          patch(d,[petal(0,0),petal(.61,-.38),petal(.97,-.16),petal(1,.18),petal(.56,.38)],
            [0x61213e,tint(dye,.46),tint(dye,.91),tint(dye,.73),tint(dye,.35)])
        }
        d.ball(x,h-.008,z+.009,.01,.013,.009,0xc68546,'paint',5)
      }
    })
  }
}
