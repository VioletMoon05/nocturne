import { Draft, TAU, sin, cos, tint } from './draft.js'
import { wheel } from './movement.js'
import { dark,blue,jade,bronze,brass,pearl,coral,celadon,sides,sign,strip,garland,glow,bulbs } from './northCraft.js'

const wine=0x8a2030, amber=0xffbc4e
const yoke=55.961, z=-159.986, rack=8.637

function receiving(ctx,d,j) {
  const x=j*yoke
  d.block(x,6.436,1.289,4.439,.361,4.766,blue,'metal',.107)
  d.block(x,6.393,1.29,4.593,.133,4.803,bronze,'metal',.13)
  d.block(x,6.844,1.723,4.439,3.492,.521,jade,'metal')
  d.block(x,8.956,1.146,4.532,.408,4.722,wine,'metal',.162)
  d.block(x,9.385,1.163,4.538,.094,4.641,brass,'metal',.087)
  d.block(x+j*1.849,6.751,.041,.205,2.461,2.442,blue,'metal')
  // Keep a finger's width of daylight ahead of each lamp at full stop.
  d.block(x+j*1.844,7.517,.041,.166,.513,2.386,dark,'metal')
  d.at(x,0,-1.235,Math.PI,()=>{
    sign(d,j<0?'DISPATCH':'RECEIVING',0,9.23,-.043,4.322,.982,wine)
    for(const k of sides){
      d.block(k*2.058,6.721,-.096,.168,2.297,.179,bronze,'metal')
      strip(d,[k*2.01,6.954,.014],[k*2.01,8.78,.014],celadon,.038,true)
    }
    bulbs(d,0,9.179,-.021,3.757,14,pearl,.043)
  })
  for(const k of sides) {
    const u=x+k*1.868
    d.block(u,5.93,2.667,.333,4.691,1.328,blue,'metal')
    strip(d,[u,5.654,2.637],[u,6.488,-.893],bronze,.096)
    strip(d,[u,12.454,2.656],[u,9.144,-.984],brass,.066)
    d.block(u,6.267,.927,.147,.136,4.114,bronze,'metal')
    d.block(x+1.191*k,6.313,.927,.064,.078,4.127,brass,'metal')
  }
  for(let n=-3;n<=3;n++){
    d.block(x,6.305,.994+n*.488,2.278,.093,.227,blue,'metal',.031)
    d.block(x,6.287,.96+n*.488,2.032,.036,.039,bronze,'metal')
  }
  for(const k of sides) {
    const u=x+1.486*k
    d.column(u,6.181,-.518,.273,.229,bronze,'metal',.374,10)
    d.ball(u,6.206,-.518,.223,.209,.223,pearl,'diffuser',8)
    strip(d,[u,6.239,.296],[u,6.239,2.648],brass,.047)
  }
  for(const h of [7.11,8.522]){
    d.block(x,h,1.392,4.517,.148,.231,bronze,'metal')
    d.block(x,h+.04,1.259,4.354,.046,.069,coral,'diffuser')
  }
  glow(ctx,d,x,7.114,-.591,amber,5.919,7.693,1.714,.38)
  ctx.nav.air(...d.world(x,6.39,1.369),4.594,3.884,4.18)
}

// The pilot can read both loading bays from the street. The three lenses
// are wired to the actual stop and approach positions of the mail carrier.
function indicators(ctx,d){
  const posts=[],colours=[0xe42d20,amber,celadon]
  for(const j of sides){
    const lenses=[]
    d.at(j*yoke,6.387,-1.114,Math.PI,()=>{
      d.block(0,-.21,.056,2.312,.446,.278,bronze,'metal',.046)
      d.block(0,-.273,.176,1.837,.589,.157,dark,'metal',.043)
      for(const k of sides)d.block(k*1.037,-.029,.211,.173,.097,.041,pearl,'lamp')
      for(let i=0;i<3;i++){
        const x=(i-1)*.551
        wheel(d,x,0,.313,.24,.074,brass,'metal',12)
        wheel(d,x,0,.328,.208,.028,blue,'metal',12)
        lenses.push(d.batch('lamp').p.length/3)
        d.face(Array.from({length:12},(_,n)=>[x+.169*cos(TAU*n/12),.169*sin(TAU*n/12),.335]),dark,'lamp')
      }
      ctx.nav.air(...d.world(0,-.273,.119),2.34,.664,.398)
    })
    posts.push({j,lenses,active:-1})
  }
  return group=>{
    const rgb=group.getObjectByName(d.name+' • lamp').geometry.attributes.color
    return (x,east)=>{
      if(!group.visible)return
      for(const p of posts){
        const gap=yoke-p.j*x,inbound=east===(p.j>0)
        const state=gap<2.039?0:gap<17.413&&inbound?1:2
        if(p.active===state)continue
        p.active=state
        for(let i=0;i<3;i++){
          const [r,g,b]=tint(colours[i],state===i?2.651:.027)
          const a=p.lenses[i]
          for(let k=a;k<a+12;k++)rgb.setXYZ(k,r,g,b)
        }
        rgb.needsUpdate=true
      }
    }
  }
}

export function returnLine(ctx,d) {
  // The low wire along the south pavement passes below the Lark's track,
  // and between the hanging lamps and abutments of both sorting galleries.
  for(const j of sides){
    receiving(ctx,d,j)
    d.block(0,rack+.078,j*.169,yoke*2+.13,.097,.076,bronze,'metal')
    d.block(0,rack+.14,j*.169,yoke*2+.08,.044,.118,brass,'metal')
  }
  d.block(0,rack+.185,0,yoke*2+.14,.191,.426,blue,'metal')
  d.block(0,rack+.246,-.229,yoke*2,.037,.062,celadon,'lamp')
  d.block(0,rack+.356,0,yoke*2,.061,.539,bronze,'metal')
  const spans=[-53.941,-45.866,-37.782,-10.996,0,10.996,37.637,47.954,53.831]
  for(let n=0;n<spans.length;n++){
    const x=spans[n]
    if(n>0){
      const first=spans[n-1]
      for(const j of sides){
        const a=[first,9.653,j*.187],b=[x,9.653,j*.187]
        garland(d,a,b,-.026+.0213*(x-first),.043,blue)
      }
      const count=Math.ceil((x-first)/2.744)
      for(let k=1;k<count;k++){
        const u=first+(x-first)*k/count
        const h=9.663-(4*(k/count)*(1-k/count))*(-.026+.0213*(x-first))
        strip(d,[u,9.018,-.185],[u,h,-.184],bronze,.021)
      }
    }
    if(n===1)continue
    d.block(x,8.973,1.589,.226,.243,3.993,jade,'metal')
    strip(d,[x,11.546,2.968],[x,9.181,-.297],bronze,.062)
    d.block(x,8.93,0,.237,.734,.614,bronze,'metal',.035)
    for(const j of sides)d.column(x,9.693,j*.172,.092,.224,celadon,'diffuser',.074,7)
  }
  ctx.nav.air(0,8.683,z,111.461,.836,.587)
  return indicators(ctx,d)
}

function coach(d) {
  // Stamped elliptical sections and waist lines give the shuttle a pulled
  // aluminium nose at either end and two brass luggage grilles on each side.
  const sections=[[-1.803,.212,.21],[-1.653,.439,.441],[-1.306,.589,.617],[-.852,.597,.669],[.852,.597,.669],[1.306,.589,.617],[1.653,.439,.441],[1.803,.212,.21]]
  const p=(i,k)=>[sections[i][0],sections[i][1]*cos(TAU*k/16),sections[i][2]*sin(TAU*k/16)]
  for(let i=0;i<sections.length-1;i++)for(let k=0;k<16;k++){
    const c=k>5&&k<10?blue:(k===4||k===11)?brass:wine
    d.face([p(i,k),p(i,k+1),p(i+1,k+1),p(i+1,k)],c,'metal')
  }
  for(const j of sides){
    d.rod([j*1.751,0,0],[j*1.859,0,0],.241,brass,'metal',10,.171,true)
    d.rod([j*1.844,0,0],[j*1.889,0,0],.147,pearl,'diffuser',10,.123,true)
    d.rod([j*.728,.486,0],[j*.728,.969,0],.091,jade,'metal',6)
    for(const k of sides)wheelAt(j*.728,k)
    d.at(0,0,0,j>0?0:Math.PI,()=>{
      for(const k of sides) {
        const x=k*1.173
        d.block(x,-.198,.633,.516,.445,.092,blue,'metal',.034)
        d.panel(x,-.153,.687,.434,.313,amber,'diffuser')
        for(let n=0;n<4;n++)
          d.block(x-.161+n*.107,-.168,.69,.031,.388,.036,bronze,'metal')
      }
      sign(d,'AIR MAIL',0,-.197,.684,1.65,.434,wine)
      for(const h of [-.287,.284])d.block(0,h,.611,2.546,.046,.068,pearl,'lamp')
    })
  }
  d.block(0,.751,0,1.824,.137,.261,dark,'metal')
  d.block(0,-.631,0,1.646,.114,.516,blue,'metal',.046)
  for(let n=-2;n<=2;n++)d.column(n*.264,-.662,0,.074,.046,pearl,'lamp',.096,7)
  function wheelAt(x,k) {
    d.at(x,.949,.221*k,k>0?0:Math.PI,()=>{
      wheel(d,0,0,.076,.117,.147,dark,'metal',10)
      wheel(d,0,0,.094,.068,.034,brass,'metal',8)
    })
  }
}

export function mail(ctx,materials,indicate) {
  const d=new Draft(materials,'North Quay • Dispatch No. 8')
  coach(d)
  const shuttle=d.finish(ctx.scene)
  ctx.reflectionLimits.push({mesh:shuttle,x:0,z,range:111})
  const light={x:0,y:7.328,z:z-.34,color:amber,radius:7.638,strength:0}
  ctx.lights.push(light)
  // A trapezoidal speed profile with coasting, retardation and a pause
  // at each mail dock. Both bogies follow the same return rail.
  const travel=16.4,ramp=2.853,span=travel+3.955,distance=2*(yoke-.166)
  const speed=distance/(travel-ramp)
  let last
  ctx.updates.push((dt,t)=>{
    const p=ctx.camera.position,u=(t+8.9)%(2*span),time=Math.min(travel,u%span)
    const s=time<ramp?.5*speed*time*time/ramp:time<=travel-ramp
      ?speed*(time-ramp*.5)
      :distance-.5*speed*(travel-time)**2/ramp
    const east=u<span,x=(s-distance*.5)*(east?1:-1)
    shuttle.position.set(x,7.881,z)
    shuttle.visible=p.y> -1.35&&(p.x-x)**2+(p.z-z)**2<144**2
    light.strength=shuttle.visible?1.66:0
    light.x=x
    indicate?.(x,east)
    if(time===travel&&last<travel&&p.y>-.1&&(p.x-x)**2+(p.z-z)**2+(p.y-7.68)**2<22**2)
      ctx.sound?.play?.('bell',x,7.68,z)
    last=time
  })
}
