import { Draft, TAU, HALF, sin, cos, tint } from './draft.js'
import { paint } from './lapidary.js'
import { lamp } from './ornament.js'
import { iron, navy, brass, gilt, jade, bone, claret } from './arcadiaJoinery.js'

const sides=[-1,1], amber=0xffb459, celadon=0x82c9b9
const pupil=.301, brow=.343, reach=.411

// Two beaten copper shells swing down over the lit lenses on a common
// axle. Their whole travel fits beneath the fixed crest of the brow.
function eyelids(ctx,d,root){
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  if(reduced)return
  const lids=new Draft(d.materials,'Arcadia • the watchman')
  for(const s of sides){
    const p=(i,a)=>{
      const u=HALF*(i/7-1),r=.253*cos(u)
      return [s*pupil+.253*sin(u),r*cos(a),r*sin(a)]
    }
    const rows=[-1.66,-1.17,-.62,-.11,.43,.92,1.36,1.49,1.6]
    for(let j=1;j<rows.length;j++)for(let i=0;i<14;i++){
      const a=rows[j-1],b=rows[j]
      const c=j===8?gilt:j===7?iron:j===6?jade:j%2?0x94492d:0xae613b
      const pts=[p(i,a),p(i,b),p(i+1,b),p(i+1,a)]
      if(i===0)pts.shift()
      if(i===13)pts.pop()
      lids.face(pts,tint(c,.544+.396*sin(Math.PI*i/14)),'shade')
    }
  }
  const eyes=lids.finish(root)
  eyes.rotation.order='YXZ'
  eyes.rotation.y=-HALF
  eyes.position.set(...d.world(0,brow,reach))
  ctx.reflectionLimits.push({mesh:eyes})
  ctx.updates.push((dt,t)=>{
    const p=ctx.camera.position
    eyes.visible=p.x<34.9&&p.distanceToSquared(eyes.position)<2240
    if(!eyes.visible)return
    const clock=t%17.3
    const beat=Math.min(Math.abs(clock-2.78),Math.abs(clock-9.6),Math.abs(clock-10.27))
    const f=Math.min(1,Math.max(0,(.253-beat)/.209))
    eyes.visible=f>0
    eyes.rotation.x=-1.624+3.04*f*f*(3-2*f)
  })
}

function book(d,s){
  // The pages are convex, so a passing reader can see the gilt fore-edge.
  for(let j=0;j<=4;j++){
    const page=t=>{
      const w=1.399-j*.055,bend=sin(Math.PI*t)
      return [s*w*t,-.953+.061*j+(.247+.04*j)*t+.106*bend,.403+.046*bend-.213*t*t]
    }
    const up=([x,y,z])=>[x,y+.058,z]
    const low=j===0?claret:0x975133,high=j===0?brass:j%2?bone:gilt
    for(let i=0;i<8;i++){
      const a=page(i/8),b=page((i+1)/8)
      paint(d,[a,b,up(b),up(a)],[low,low,high,high])
      if(!j){
        const edge=([x,y,z])=>[x,y+.017,z-.664]
        paint(d,[a,b,edge(b),edge(a)],[brass,brass,claret,claret])
        const gild=([x,y,z],u)=>[x,y-.004+.017*u,z-.664*u]
        for(const t of [.119,.862])d.face([gild(a,t),gild(b,t),gild(b,t+.03),gild(a,t+.03)],gilt,'shade')
        if(i===7||(i===0&&s>0)){
          const post=i===0?a:b
          d.rod(gild(post,.1),gild(post,.901),.017,brass,'metal',4)
        }
      }
    }
  }
  for(let i=0;i<3;i++){
    const x=s*(.173+i*.066)
    d.rod([x,-.489,.373],[x,-.545,.457],.043,gilt,'metal',6,.03)
    d.rod([x,-.545,.457],[x,-.602,.451],.031,brass,'metal',6,.007)
  }
}

function quills(d,s){
  const at=(x,y,z)=>[s*x,y,z]
  const root=at(.263,-.388,.097)
  const rim=[at(.321,.614,.128),at(2.489,1.037,.034),at(1.221,-.114,.081),at(.327,-.384,.124)]
  paint(d,rim,[brass,gilt,brass,iron])
  for(let j=0;j<7;j++){
    const t=j/6
    const x=2.486-1.313*t,y=1.032-1.094*t
    const inner=.501-.745*t,l=.365,h=.255-.051*t
    const tip=at(x,y,.092),end=at(x-.177,y-.18,.094)
    const a=at(l,inner,.183),b=at(l,inner-.146,.189)
    const shoulder=at(x*.68,inner+(y-inner)*.549,h)
    const shaft=at(l,inner-.066,.269)
    paint(d,[a,tip,shoulder,shaft],[jade,celadon,0x2a979b,jade])
    paint(d,[shaft,shoulder,tip,end,b],[navy,jade,0x387780,0x23444e,navy])
    d.rod(a,tip,.027,gilt,'metal',5,.008)
    d.rod(shaft,shoulder,.039,j%2?amber:bone,'lamp',6,.021)
    d.rod(shoulder,tip,.021,gilt,'metal',5,.008)
    d.rod(end,tip,.026,brass,'metal',5,.011)
    if(j===6)paint(d,[end,b,root],[brass,jade,iron])
    for(let i=1;i<=4;i++){
      const u=.14*i+.131
      const p=(q,v)=>at(l+(x*.68-l)*q,inner-.066+(shoulder[1]-inner+.066)*q+v,.279+(h-.252)*q)
      d.face([p(u-.025,-.048),p(u,.013),p(u+.028,-.056),p(u,-.08)],i%3?brass:gilt,'shade')
    }
  }
}

function mask(d,s){
  const p=(x,y,z)=>[s*x,y,z]
  const eye=(i,r,z)=>p(pupil+r*cos(TAU*i/26),brow+r*sin(TAU*i/26),z)
  const layers=[[.254,.418,iron],[.277,.455,brass],[.301,.435,gilt],[.338,.362,iron],[.378,.244,brass]]
  for(let i=0;i<26;i++)for(let j=1;j<layers.length;j++){
    const [r,a]=layers[j-1],[q,b,c]=layers[j]
    const pts=[eye(i,r,a),eye(i,q,b),eye(i+1,q,b),eye(i+1,r,a)]
    d.face(s>0?pts:pts.reverse(),c,'metal')
  }
  d.ball(s*pupil,brow,reach,.223,.216,.142,amber,'lamp',13)
  d.ball(s*pupil,brow-.045,.533,.135,.138,.047,iron,'shade',12)
  d.ball(s*pupil-.045,brow+.014,.576,.036,.039,.014,bone,'lamp',7)
  d.ball(s*pupil+.079,brow-.084,.57,.018,.021,.011,celadon,'shade',6)
  const ear=p(.738,1.016,.264)
  paint(d,[p(.031,.513,.386),p(.531,.339,.288),ear],[gilt,iron,brass])
  paint(d,[p(.132,.594,.408),p(.513,.516,.369),p(.639,.883,.33)],[jade,navy,celadon])
  paint(d,[p(.004,.381,.472),p(.271,.554,.521),p(.66,.773,.421),p(.011,.533,.477)],[brass,bone,gilt,0xfdedc1])
  d.rod(p(.017,.521,.482),ear,.026,brass,'metal',5,.009)
  for(let j=0;j<4;j++){
    const x=.448-.106*j,z=.319+.029*j
    const a=p(x,.092,z),b=p(x*.799,-.323-.039*j,z+.009),c=p(0,-.596,.378)
    paint(d,[a,b,c,p(x-.113,-.241-.046*j,z+.01)],[jade,0x3c918a,0x234364,navy])
    d.rod(a,b,.021,j%2?brass:gilt,'metal',4,.009)
    d.rod(b,c,.019,brass,'metal',4,.007)
  }
  // Split each side from the cheek into the raised keel of the bill.
  const bill=[p(.128,.144,.472),p(0,-.158,.554),p(0,.173,.603),p(0,.319,.507)]
  paint(d,bill,s>0?[brass,gilt,bone,gilt]:[gilt,bone,bone,bone])
}

function dial(d){
  const p=(i,r,z)=>[r*sin(i*HALF/18),.224+r*cos(i*HALF/18),z]
  for(let i=-18;i<18;i++){
    const arc=(r,v,z,w,c)=>d.face([p(i,r,z),p(i+1,r,z),p(i+1,v,w),p(i,v,w)],c,'metal')
    arc(1.036,1.193,-.064,-.064,navy)
    arc(1.025,1.049,-.031,-.031,gilt)
    arc(1.195,1.231,-.049,-.049,brass)
    arc(1.231,1.25,-.049,-.192,jade)
    if(i%2===0)d.rod(p(i,1.059,-.016),p(i,i%6===0?1.191:1.136,-.016),.011,brass,'metal',4)
  }
  const point=(x,y,z)=>[x,y+1.337,z]
  for(const s of sides)paint(d,[point(0,.225,.015),point(.107*s,.047,.038),point(0,-.166,.033)],[gilt,s>0?celadon:jade,brass])
}

export function owl(ctx,d,root){
  dial(d)
  d.ball(0,-.006,.059,.53,.789,.287,0x3d2832,'metal',14)
  for(const s of sides){
    quills(d,s)
    mask(d,s)
    book(d,s)
    ctx.glow(...d.world(.301*s,.36,.606),amber,1.27,.142,'plate')
  }
  eyelids(ctx,d,root)
  lamp(ctx,...d.world(0,-.83,.502),0xff9951,2.7,.232,3.52,.713,'plate')
}
