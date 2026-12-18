import { Draft, BRONZE, TAU, HALF, cos, sin, tint } from './draft.js'

// This tower is visible from a dozen blocks. Its nested, freestanding
// fan-shaped pediments are fully modeled on all four sides of every setback.
export function dawnCrown(ctx,x,y,z,w,angle,shaft,bay,cut) {
  const d=new Draft(ctx.materials,'Aurora • six silver fans')
  const width=w*cos(angle)+(w-2*cut)*sin(angle)+.912
  ctx.nav.air(x,y-shaft,z,width,shaft,width)
  ctx.nav.air(x,y-5.14,z,21.7,5.8,21.7)
  const silver=0x5873a4, gold=0xe5a263
  d.at(x,y,z,angle,()=>{
    d.block(0,0,0,w+.76,.47,w+.76,0x243b67,'metal',1.32)
    d.block(0,.47,0,w+.34,.16,w+.34,0xffba64,'lamp',1.28)
    for(let side=0;side<4;side++) d.at(0,0,0,side*HALF,()=>{
      // A fluted pier in each masonry strip between the lit bays. Its
      // limestone is washed by the row of footlights under the crown.
      const span=w-2*cut,n=Math.round(span/bay),face=w/2
      for(let i=0;i<=n;i++) {
        const u=(i/n-.5)*span
        const edge=i===0||i===n
        const width=edge?.439:.334
        const upper=edge?-5.104:-.398
        const depth=edge?.305:.238
        const bottom=-shaft+.197
        d.block(u,bottom,face+.055,width,upper-bottom,depth,0x243257,'metal',.046)
        d.block(u,bottom,face+.047+depth*.5,.129,upper-bottom,.059,0x455680,'metal')
        for(const s of [-1,1]){
          d.block(u+s*width*.32,bottom,face+.042+depth*.5,.031,upper-bottom,.042,0x141b30,'metal')
        }
        if(edge)continue
        const drop=3.423+4.279*(1-Math.abs(i*2/n-1))
        const h=face+.216
        const at=(v,r)=>[u+v,-.454-r*drop,h]
        for(let k=0;k<8;k++){
          const a=k/8,b=(k+1)/8
          const p=.124*(1-a*.916),q=.124*(1-b*.916)
          d.face([at(-p,a),at(-q,b),at(q,b),at(p,a)],tint(0xffc476,1.01*Math.exp(-.377*k)),'lamp')
        }
        d.block(u,-.777,face+.108,.448,.281,.309,0xa16c47,'metal',.041)
        d.block(u,-.794,face+.119,.383,.033,.318,0xffc583,'lamp',.023)
      }
      for(const sign of [-1,1]) {
        for(let j=0;j<3;j++) {
          const u=sign*(w/2-1.127-.29*j)
          const low=-5.13+j*.971
          d.block(u,low,w/2+.084,.187,-low+2.72-.452*j,.387,0x273b63,'metal',.048)
          d.block(u,low+.35,w/2+.299,.036,-low+1.7-.48*j,.032,BRONZE,'metal')
        }
      }
    })
    let h=.63
    const rads=[6.95,6.04,5.093,4.155,3.197,2.31]
    for(let layer=0;layer<rads.length;layer++) {
      const radius=rads[layer],base=radius-.414
      const rise=4.303-layer*.368
      ctx.nav.air(x,y+h,z,radius*2.93,rise+.17,radius*2.93)
      const step=rise*.765
      d.block(0,h,0,2*radius-.208,step,radius*2-.208,0x142443,'metal',.53)
      for(let side=0;side<4;side++) d.at(0,h,0,side*HALF,()=>{
        const over=radius+.066
        const foot=.38
        const point=(a,scale,z)=>[base*sin(a)*scale,foot+(rise-foot)*cos(a)*scale,over+z]
        const span=HALF*.978
        const n=9-2*Math.floor(layer/2)
        const arc=[]
        for(let i=0;i<=n*2;i++) {
          const a=span*(i/n-1)
          const p=point(a,1,0)
          arc.push(p)
          if (i===0) continue
          const q=arc[i-1]
          d.face([[q[0],0,over],[p[0],0,over],p,q],tint(0x293964,.91+.27*(i%2)),'stone')
          d.face([q,p,[p[0],p[1],over-.486],[q[0],q[1],over-.486]],silver,'metal')
        }
        d.chain(arc,.071,silver,'metal',4)
        const rim=arc.map(([x,y,z])=>[x*.96,foot+(y-foot)*.946,z+.045])
        d.chain(rim,.056,0xffbd75,'lamp',4)
        for(let i=0;i<n;i++) {
          const a=(i-(n-1)/2)*2*span/n
          const b=.64*span/n
          const lower=point(a,.35,.089)
          const p=point(a-b,.848,.089), q=point(a+b,.848,.089)
          d.face([lower,q,p],i%2===0 ? 0xffba6c : 0xffde91,'lamp')
          d.rod(point(a+b*1.42,.124,.087),point(a+b*1.42,.911,.087),.04,silver,'metal',4)
        }
        d.block(0,.06,over+.048,base*1.977,.127,.118,0x121a34,'metal')
      })
      h+=step
    }
    d.column(0,h,0,1.867,2.633,0x2d4974,'metal',.838,10)
    ctx.nav.air(x,y+h,z,3.96,6.43,3.96)
    ctx.nav.air(x,y+h+6.209,z,.37,7.72,.37)
    for(let i=0;i<10;i++) {
      const a=i*TAU/10
      d.rod([sin(a)*1.889,h,cos(a)*1.889],[sin(a)*.761,h+2.867,cos(a)*.761],.063,gold,'lamp',4)
    }
    d.column(0,h+2.629,0,.861,3.66,0xffba61,'lamp',.163,10)
    d.column(0,h+6.209,0,.179,7.428,0x233455,'metal',.051,6)
    d.ball(0,h+13.681,0,.162,.224,.162,0xff5362,'lamp',8)
    ctx.glow(x,y+h+13.681,z,0xff2942,3.448,.514)
    ctx.glow(x,y+h+3.811,z,0xffad50,13.16,.26)
    ctx.glow(x,y+2.759,z,0xffb879,24.61,.233)
  })
  d.finish(ctx.scene)
}
