import { HALF,TAU,cos,sin,tint } from './draft.js'
import { Works, hydraulicSkin,steel,ink,coal,pine,blue,sea,brass,bronze,rust,amber,bone,sides } from './lockWorksSkin.js'
import { chart,filament,steps,lockWorksPrint } from './lockWorksType.js'
import { hydraulicWheel } from './lockWorksWheel.js'
import { stamp } from './lockEtch.js'
import { passageZ } from './lockPlan.js'
import { hydraulicArcade } from './lockWorksArcade.js'
import { hydraulicDock } from './lockWorksDock.js'
import { hydraulicFacade } from './lockWorksFacade.js'
import { hydraulicDeck } from './lockWorksDeck.js'
import { keeper } from './lockKeeper.js'

const garnet=0x871f1c

function blade(ctx,d){
  // Hexagonal channel letters picked out against turquoise enamel.
  d.at(211.531,3.382,-102.106,-2.417,()=>{
    const w=1.066,h=w*800/144
    d.mould(0,h*.5,.144,w+.273,h+.301,.428,ink,'iron',.136)
    d.mould(0,h*.5,.187,w+.119,h+.117,.107,brass,'brass',.063)
    d.bar(0,h*.5,.172,w+.052,h+.054,.084,blue,'lacquer')
    chart(d,'steam',0,0,.221,w,h)
    for(const [j,row] of filament.entries()){
      const y=steps[j]*143+48
      const p=([u,v])=>[w*(u/144-.5),h*(1-(v+y)/800),.296]
      for(let k=1;k<row.length;k++)d.rod(p(row[k-1]),p(row[k]),.021,tint(0xa4ffdd,1.637),'neon',6)
      for(const k of [0,row.length-1]){
        const [u,v]=p(row[k])
        d.pin(u,v,.216,.024,bronze,'brass',.075,6)
      }
    }
    for(const s of sides){
      const x=s*(w*.5+.108)
      d.bar(x,h*.5,.074,.041,h+.182,.239,bronze,'copper')
      for(let i=0;i<=15;i++){
        const y=.044+.39*i
        d.pin(x,y,.189,.032,s>0?bone:amber,i%2?'brass':'opal',.031,7)
      }
      d.bar(s*.413,h+.144,-.888,.089,.126,1.422,steel,'iron')
      d.rod([s*.413,h+.144,-1.431],[s*.402,h-.933,-.169],.061,bronze,'copper',7)
      for(const y of [.371,2.567,4.331]){
        d.bar(s*.456,y,-.843,.097,.113,1.437,steel,'iron')
        d.rod([s*.456,y+.592,-1.321],[s*.457,y,-.217],.047,brass,'brass',6)
      }
      for(let i=0;i<3;i++){
        const u=s*(.665+.096*i)
        d.bar(u,h-.301,.039,.074,1.327-.316*i,.127,pine,'verdigris')
        d.bar(u,h-.332,.117,.044,1.262-.297*i,.052,brass,'brass')
      }
    }
    d.pin(0,h+.382,-.141,.424,ink,'iron',.299,20)
    d.rim(0,h+.382,.213,.394,.043,.093,brass,'brass',24)
    for(let i=-1;i<=1;i++){
      const p=k=>[i*.127+.059*sin(k*.722),h+.149+k*.042,.179]
      for(let j=0;j<11;j++)d.rod(p(j),p(j+1),.016,amber,'opal',6)
    }
    d.bar(0,-.163,.012,1.401,.122,.491,brass,'copper',.071)
    for(let k=0;k<3;k++)d.bar(0,-.251-k*.076,.038,1.138-.339*k,.072,.366,k%2?amber:bronze,k%2?'hot':'brass')
  })
  ctx.glow(211.222,6.164,-102.379,sea,4.347,.259)
  ctx.nav.air(211.48,2.932,-102.097,1.831,7.387,1.94)
}

function valve(d,x,y,z,r){
  d.pin(x,y,z-.267,r*.282,steel,'iron',.368,10)
  d.rail(x,y,z,r,.038,garnet,'rust',22)
  for(let j=0;j<5;j++){
    const a=TAU*j/5
    d.rod([x,y,z-.026],[x+r*cos(a),y+r*sin(a),z],.024,rust,'rust',6)
    d.pin(x+r*cos(a),y+r*sin(a),z,.033,brass,'brass',.032,6)
  }
  d.pin(x,y,z+.068,.071,brass,'brass',.064)
  d.pin(x,y,z+.127,.047,coal,'iron',.037,6)
}

function chimney(d,x,r){
  for(const [y,h,w,c,k] of [
    [.195,8.146,r,bronze,'copper'],[.169,.404,r+.061,steel,'iron'],
    [.462,.26,r+.042,pine,'verdigris'],[7.589,.423,r+.044,bronze,'brass']])
    d.column(x,y,.256,w,h,c,k,w,12)
  for(const h of [.47,.761,1.048,2.723,3.492,4.566,5.019,6.631,7.288,8.095]){
    d.column(x,h,.256,r+.029,.078,brass,'brass',r+.031,12)
    d.mould(x,h+.041,.286,2*r+.142,.213,.229,coal,'iron',.03)
    for(const s of sides)d.pin(x+s*(r+.047),h+.042,.279,.024,brass,'brass')
  }
}

function boilerRoom(d){
  // Set the silhouette behind the existing mullions. Stone keys are
  // independent blocks above the iron lintel, with pitched lower edges.
  d.at(216.77,0,-101.679,Math.PI,()=>{
    for(let i=-1;i<=1;i++){
      const x=2.896*i
      chart(d,'glow',x,.688,.043,2.129,2.957,i?0xb57c73:0xfac8ac)
      for(const k of sides){
        const u=x+k*1.116
        d.bar(u,2.013,.168,.086,3.106,.221,bronze,'copper')
        d.bar(u,2.072,.284,.024,3.063,.036,brass,'brass')
        for(const y of [.648,.844,1.68,2.612,3.415]){
          d.mould(u,y,.318,.176,.091,.224,pine,'verdigris',.036)
          d.pin(u,y,.307,.026,brass,'brass')
        }
      }
      const p=(i,z,r)=>[x-(1.093+r)*cos(i*Math.PI/17),3.657+(.814+r)*sin(i*Math.PI/17),z]
      for(let j=0;j<17;j++){
        const a=j+.041,b=j+.948,k=j===8,w=k?.262:.152,z=k?.238:.162
        d.face([p(a,z,0),p(b,z,0),p(b,z,w),p(a,z,w)],k?brass:j%3?steel:0x685342,k?'brass':'stone')
        d.face([p(a,.031,0),p(b,.031,0),p(b,z,0),p(a,z,0)],bronze,'copper')
        d.rod(p(a,z+.013,.021),p(b,z+.013,.021),.019,brass,'brass',5)
        if(j%2===0)d.pin(...p(j+.5,z,.086),.029,k?bone:brass,k?'opal':'brass')
      }
      for(const u of [-.843,0,.843])d.mould(x+u,.472,.334,.227,.289,.298,blue,'tile')
      d.mould(x,.611,.395,2.548,.169,.338,bronze,'copper',.056)
      // Short pipe returns and bands are visible through the river spray.
      for(const u of [-.837,-.651,.638,.822]){
        d.column(x+u,.685,.214,.061,.976,bronze,'copper',.061,9)
        for(const h of [.796,1.467,1.618])d.column(x+u,h,.214,.081,.061,brass,'brass',.079,9)
      }
      d.mould(x,1.294,.193,.936,1.39,.164,ink,'iron',.127)
      d.mould(x,1.303,.244,.831,1.282,.079,pine,'verdigris',.112)
      d.pin(x,1.502,.241,.326,brass,'brass',.111,23)
      stamp(d,'gauge',x,1.202,.361,.605,.605,bone)
      d.rim(x,1.502,.393,.314,.052,.056,bronze,'copper',23)
      const a=1.717+i*.969
      d.rod([x,1.502,.381],[x+.224*cos(a),1.502+.224*sin(a),.383],.017,garnet,'rust',5)
      d.pin(x,1.502,.377,.038,brass,'brass')
      chart(d,'serial',x,.791,.265,.501,.277)
      valve(d,x,2.679,.389,.362)
    }
    for(const u of [-4.463,-1.451,1.451,4.463])chimney(d,u,.103)
    for(const y of [4.781,5.031]){
      d.rod([-4.59,y,.374],[4.759,y,.374],.104,bronze,'copper',10)
      for(let j=-3;j<=3;j++){
        const x=1.363*j+(y>5?.211:0)
        d.rod([x-.047,y,.374],[x+.047,y,.374],.141,brass,'brass',12,.138,true)
      }
    }
    d.mould(0,5.936,.127,2.665,.837,.126,brass,'brass',.072)
    d.mould(0,5.936,.176,2.543,.733,.054,ink,'iron',.058)
    stamp(d,'year',0,5.643,.187,2.363,.588,tint(bone,.962))
    for(const s of sides){
      for(let j=-1;j<=1;j++)d.mould(s*2.688,5.936+j*.145,.158,2.48-.487*Math.abs(j),.059,.147,j?bronze:brass,'brass',.029)
      d.pin(s*1.481,5.934,.192,.098,brass,'brass')
    }
  })
}

function entrance(d){
  d.at(211.823,0,passageZ,-HALF,()=>{
    for(const s of sides){
      const p=s*2.997
      for(let j=0;j<8;j++){
        const y=.746+j*.551
        d.mould(p,y,.089,.649,.519,.128,j%3===0?0x856553:0x736867,'stone',.044)
        d.mould(s*2.471,y,.093,.178,.518,.135,0x625046,'stone',.026)
      }
      d.mould(s*2.432,1.367,.259,.133,1.601,.246,pine,'verdigris',.037)
      for(let k=0;k<3;k++)d.bar(s*(1.972+.058*k),1.301,.319,.037,1.588,.053,k===1?amber:brass,k===1?'ivory':'brass')
      d.mould(s*2.038,.531,.431,.512,.211,.351,bronze,'copper',.074)
      for(const f of [-.169,0,.169])d.pin(2.038*s+f,.519,.412,.031,brass,'brass')
      const p2=j=>[-3.107*cos(.331+j*.076),2.476+2.813*sin(.331+j*.076),.257]
      for(let j=0;j<16;j++){
        const [x,y,z]=p2(j)
        d.pin(x*s,y,z-.075,.038,j%3?brass:bone,j%3?'brass':'hot',.088,6)
      }
    }
    d.rim(3.763,1.433,.253,.622,.072,.118,brass,'brass',24)
    d.pin(3.763,1.433,.181,.578,pine,'lacquer',.034,22)
    valve(d,3.763,1.433,.412,.398)
    chart(d,'hazard',3.763,2.137,.167,.671,.481)
    d.mould(3.765,2.358,.157,.763,.569,.106,ink,'iron',.076)
    d.mould(-3.086,1.252,.251,.712,1.196,.187,ink,'iron',.049)
    chart(d,'stock',-3.083,.701,.262,.639,1.049)
    for(const h of [.757,1.779])d.bar(-3.073,h,.323,.62,.02,.102,brass,'brass')
    for(let k=0;k<3;k++)d.mould(.061,5.338+k*.071,.221+.019*k,7.277-1.531*k,.081,.206,k===1?brass:bronze,'brass',.032)
    // Projected egg-and-dart moulding around the original pump-house name.
    for(let j=-17;j<=17;j++)d.pin(.145*j+.061,6.531,.223,.032,j%3?brass:bone,j%3?'brass':'opal',.073)
    for(const s of sides)for(let i=0;i<2;i++)d.rod([2.741*s,5.71+.377*i,.355],[(s<0?3.312:4.443)*s,5.71+.377*i,.355],.057,brass,'brass',7)
  })
}

export function hydraulicWorks(ctx,parent){
  const coat=hydraulicSkin(ctx,lockWorksPrint())
  const d=new Works(coat,'hydraulic gallery')
  const n=new Works(coat,'boiler windows and valve boxes')
  const arch=new Works(coat,'service arches and casings')
  hydraulicWheel(ctx,parent,coat,d)
  hydraulicArcade(arch)
  hydraulicDeck(arch)
  keeper(ctx,parent,coat,arch)
  blade(ctx,d)
  boilerRoom(n)
  entrance(n)
  hydraulicDock(n)
  hydraulicFacade(n)
  const fixed=d.finish(parent),near=n.finish(parent),viaduct=arch.finish(parent)
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    const dist=(p.x-211)**2+(p.z+97)**2+(p.y-5)**2
    fixed.visible=dist<115**2
    near.visible=dist<56**2
    viaduct.visible=dist<85**2
  })
}
