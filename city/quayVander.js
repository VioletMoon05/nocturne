import { sin, cos, HALF } from './draft.js'
import { lamp } from './ornament.js'
import { enamel } from './opalGlass.js'
import { peacock } from './quayPeacock.js'
import { brass, bronze, blue, curve, gold, iris, jade, lantern, lily, night, overhead, pearl, pillar, sides } from './quayCraft.js'

const rib=0x171d31,slate=0x183d4b,ivory=0xffeaac
const reach=11.146,top=8.664,depth=2.127
const foot=x=>5.48+2.21*Math.pow(Math.max(0,1-(x/reach)**2),.542)

function carriage(ctx,d){
  // Open arch, springing from the wall above the shop fascias. Every
  // narrow rib has a continuous return across the illuminated soffit.
  for(let j=0;j<36;j++){
    const a=reach*(j/18-1),b=reach*((j+1)/18-1)
    const L=foot(a),R=foot(b)
    const band=(z,r,c,k='metal')=>d.face([[a,L-r,z],[b,R-r,z],[b,R-r,-z],[a,L-r,-z]],c,k)
    band(depth,0,iris)
    for(const s of sides){
      const z=s*depth
      const front=[[a,L,z],[b,R,z],[b,top,z],[a,top,z]]
      d.face(s<0?front.reverse():front,slate,'marble')
      const p=(x,y,w)=>[x,foot(x)+y,s*(depth+w)]
      for(const [h,w,l,c] of [[.072,.073,.096,bronze],[.213,.082,.029,gold],[.759,.043,.057,brass]]){
        d.rod(p(a,h,w),p(b,h,w),l,c,'metal',6)
      }
      const x=(a+b)*.5
      enamel(d,[p(a,.722,.062),p(x,.23,.184),p(b,.722,.062)],
      [0x357479,j%2?bronze:0x437883,night])
      const k=s*1.171
      const string=(u,y,v)=>[u,foot(u)-y,k+v*s]
      enamel(d,[string(a,.034,0),string(a,.034,.506),string(b,.034,.506),string(b,.034,0)],
        [j%2?bronze:0xb86a4e,j%2?pearl:gold,j%2?gold:pearl,bronze])
      for(const v of [-.042,.539])d.rod(string(a,.061,v),string(b,.061,v),.028,brass,'metal',4)
    }
    d.rod([a,L-.079,-depth],[a,L-.079,depth],.033,j%3?bronze:gold,'metal',5)
  }
  for(const [h,y,k,c] of [[.15,8.423,4.345,blue],[.083,8.568,4.452,gold],[.242,8.651,4.314,iris],[.076,8.892,4.532,brass]]){
    d.block(0,y,0,22.36+(k-4.314)*.25,h,k,c,'metal',.034)
  }
  for(const s of sides){
    for(let j=0;j<=4;j++) {
      const x=s*(.87+j*2.149)
      d.column(x,foot(x)-.134,0,.257,.179,bronze,'metal',.328,9)
      d.column(x,foot(x)-.206,0,.184,.086,honey,'shade',.217,9)
      if(j===2)lamp(ctx,...d.world(x,foot(x)-.341,0),0xffb155,3.417,.221,8.416,1.15)
    }
  }
  overhead(ctx,d,0,7.312,0,15.461,1.67,4.55)
  for(const s of sides)overhead(ctx,d,s*9.376,5.304,0,3.612,3.721,4.55)
}
const honey=0xffc07e

function gallery(ctx,d) {
  for(const side of sides){
    d.at(0,0,0,side<0?Math.PI:0,()=>{
      for(let j=-5;j<5;j++){
        const x=2.165*(j+.5),width=2.124
        const p=(v,h,z)=>[x+v,h,depth+z]
        d.face([p(-1.051,8.942,-.111),p(1.051,8.942,-.111),p(1.051,12.095,-.111),p(-1.051,12.095,-.111)],0x68abae,'glass')
        for(const h of [9.166,9.321,11.441,11.665,11.768]){
          d.block(x,h,depth,width,.053,.117,h>11.5?brass:bronze,'metal')
        }
        for(const t of [-.811,-.72,.72,.811])d.block(x+t,9.116,depth,.044,2.749,.112,bronze,'metal')
        for(let j=0;j<12;j++){
          const curve=(u,k)=>p(.99*sin((u/6-1)*HALF),10.372+1.043*cos((u/6-1)*HALF),k)
          const a=curve(j,.025),b=curve(j+1,.025)
          d.rod(a,b,.037,gold,'metal',4)
          enamel(d,[a,b,p(0,10.377,.009)],[j%2?0x802d37:0x835649,0xa15f48,0xf6ad61])
        }
        for(const h of [9.968,10.368])d.block(x,h,depth+.051,1.57,.043,.137,gold,'metal')
        if(Math.abs(x)>5.62) {
          const u=x*.961
          d.column(u,10.082,1.04,.024,2.561,brass,'metal',.031,6)
          lantern(null,d,u,9.913,1.04,.212,ivory)
          d.panel(u,9.037,.066,1.871,2.456,j%2?0x66354a:0x823a34,'shade')
        }
      }
      for(let j=-5;j<=5;j++)pillar(d,2.165*j,8.843,depth+.071,.127,3.138,slate)
      for(const x of [-9.619,9.619]){
        d.block(x,8.461,2.289,.518,.434,.437,iris,'marble',.071)
        lily(ctx,d,x,9.223,2.504,.27)
      }
      for(const [y,r] of [[11.913,.236],[12.157,.132]]){
        d.block(0,y,depth,22.471,r,.629,y>12?brass:blue,'metal')
      }
      // A natural counterpoise to the ornament on the other elevation.
      d.at(0,8.805,2.492,0,()=>peacock(ctx,d))
      for(const s of sides){
        const x=6.416*s
        d.block(x,8.881,2.47,.342,3.456,.384,blue,'marble',.061)
        lantern(ctx,d,x,12.822,2.47,.327,honey)
        d.column(x,13.413,2.47,.107,.488,brass,'metal',.013,8)
        for(const j of [-1,1])d.rod([x,10.71,2.493],[s*4.16,9.348,2.27+j*.089],.076,brass,'metal',4)
        overhead(ctx,d,2.81*s,7.861,2.999,5.915,7.47,1.872)
      }
      overhead(ctx,d,0,6.781,3.061,2.692,3.181,2.751)
    })
  }
  const roof=(i,x,z=0)=>{
    const t=HALF*(i/6-1)
    return [x,12.241+1.965*cos(t),2.292*sin(t)+z]
  }
  for(let i=0;i<12;i++) {
    for(let j=-5;j<5;j++){
      const x=2.216*j,u=x+2.216
      const pane=[roof(i,x),roof(i+1,x),roof(i+1,u),roof(i,u)]
      enamel(d,pane,[0x0c2e3a,0x3e6a76,j%2?0x294151:0x4f6762,0x102533])
      d.rod(roof(i,x),roof(i+1,x),.057,bronze,'metal',5)
    }
    d.rod(roof(i,11.08),roof(i+1,11.08),.051,bronze,'metal',4)
    d.rod(roof(i,-11.084),roof(i,11.084),i===6?.119:.042,i===6?gold:rib,'metal',4)
  }
  overhead(ctx,d,0,8.873,0,22.36,5.601,5.297)
}

function underpass(d) {
  for(let i=-4;i<=4;i++){
    const x=i*2.043
    d.rod([x,foot(x)-.093,-2.042],[x,foot(x)-.093,2.042],.083,bronze,'metal',5)
    if(i===4)continue
    const p=(t,z)=>[x+2.043*t,foot(x+2.043*t)-.131,z]
    for(const s of sides) {
      const bow=curve(12,t=>p(t,s*(1.081-.837*sin(t*Math.PI))))
      d.chain(bow,.022,gold,'metal',5)
      const mid=p(.5,0),ell=p(.5,.211*s)
      enamel(d,[ell,p(.856,0),[mid[0],mid[1]-.048,mid[2]],p(.144,0)],[blue,jade,pearl,jade])
      d.rod(p(.112,1.034*s),p(.888,1.034*s),.019,brass,'metal',5)
    }
  }
}

export function vander(ctx,d,detail){
  if(detail)underpass(d)
  else{
    carriage(ctx,d)
    gallery(ctx,d)
  }
}
