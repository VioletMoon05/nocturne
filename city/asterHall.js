import { TAU, cos, sin, BRASS, BLACK, CREAM, tint } from './draft.js'
import { lamp } from './ornament.js'
import { arcadeGlass } from './duskExchange.js'
import { label } from './finishes.js'
import { plate } from './asterInk.js'
import { apron, returns, terrace } from './asterPlan.js'
import { paving } from './asterStone.js'
import { mountPanel } from './asterPanels.js'
import { canopy, fan, galleryFront, pendant } from './asterVault.js'
import { cage } from './asterLights.js'

const both=[-1,1], jade=0x194140, blue=0x17263b, onyx=0x101a29
const gold=0xffb260, bronze=0x76432f, mint=0x86e7de, coral=0xff7251
const X=-1.34, Z=53.12

function bar(d,x,y,z,w,h,t,c){
  d.block(x,y,z,w,h,t,c,'metal')
}

// The shape of the glass canopy is echoed by the cartwheel in the floor.
// Each bay has a warm leaf at the root and a cut blue tip.
function cupola(ctx,d){
  bar(d,0,6.604,53.947,26.096,.214,14.252,onyx)
  const n=24,turn=TAU/n
  const point=(i,r,y)=>[X+r*6.724*cos(turn*i),y,Z+r*4.718*sin(turn*i)]
  const rings=[[.128,6.441],[.425,6.295],[.716,5.863],[.91,5.368],[1,5.09]]
  const ray=(i,y=0)=>rings.map(([r,h])=>point(i,r,h+y))
  for(let j=0;j<n;j++){
    const a=ray(j),b=ray(j+1),dark=j%2
    const shades=dark?[0xf8c27a,0x3a827e,0x25676c,0x143441]:[0xd77550,0x246068,0x18414e,0x255968]
    for(let k=0;k<4;k++){
      d.face([a[k],a[k+1],b[k+1],b[k]],shades[k],'shade')
    }
    const start=point(j+.5,.398,6.245),tip=point(j+.5,.966,5.146)
    const u=point(j+.211,.68,5.818),v=point(j+.789,.68,5.818)
    d.face([start,u,tip,v],dark?0xffb865:mint,'shade')
    d.chain([start,u,tip,v,start],.017,bronze,'metal',4)
    const rim=ray(j,-.017)
    d.chain(rim,.039,BRASS,'metal',5)
    for(const k of [0,2,3,4]){
      d.rod(rim[k],b[k],k===4?.117:.031,bronze,'metal',6)
    }
    d.rod(point(j+.5,.924,5.318),point(j+.5,.953,5.197),.053,CREAM,'lamp',6)
    d.rod(point(j,1.01,5.024),point(j+1,1.01,5.024),.033,mint,'lamp',4)
    // A second chain of shorter leaves follows the outer leaded rim.
    const heel=point(j,.724,5.792)
    const lo=point(j-.13,.9,5.34),hi=point(j+.13,.9,5.34)
    d.face([heel,lo,rim[4],hi],dark?coral:gold,'shade')
    d.chain([lo,heel,hi],.017,BRASS,'metal',4)
    if(j%3===2){
      const [x,,z]=point(j,.961,5.3)
      d.column(x,4.759,z,.017,.435,bronze,'metal',.017,5)
      d.column(x,4.597,z,.013,.206,0xffb464,'shade',.073,6)
      d.column(x,4.799,z,.077,.144,bronze,'metal',.023,6)
    }
    if(!(j%2))d.rod(point(j,1,5.153),point(j,1.235,6.64),.087,bronze,'metal',6)
  }
  d.column(X,6.315,Z,.911,.189,bronze,'metal',.831,24)
  d.column(X,5.948,Z,.263,.423,BRASS,'metal',.711,16)
  d.column(X,3.887,Z,.042,2.118,bronze,'metal',.078,8)
  d.column(X,4.031,Z,.197,.939,tint(0xffc76a,1.525),'lamp',.283,8)
  d.column(X,3.693,Z,.041,.443,coral,'shade',.223,8)
  for(const y of [4.113,4.856,5.958])d.ring(X,y,Z,.257,.042,BRASS,'metal',12)
  pendant(d,X,Z)
  lamp(ctx,X,4.151,Z,gold,5.527,.392,8.646,1.545,'plate')
  for(const s of both)lamp(ctx,X+s*4.311,4.887,Z-.325,mint,4.377,.153,6.24,.84,'plate')
  // No column below the moving brass birds. Even the tallest bonnet
  // passes below the pendant. A steeply tilted camera stops at the ring.
  ctx.nav.wall(X,3.661,Z,6.241,2.74,6.241,true)
  ctx.nav.wall(X,4.587,Z,13.58,1.81,9.608)
}

// Three folded, hammered-metal swifts circle underneath the canopy.
// Their suspension wires rotate with the birds from a common centre.
export function swifts(d){
  d.ring(0,5.371,0,1.407,.034,BRASS,'metal',24)
  for(let j=0;j<12;j++){
    d.at(0,0,0,j*TAU/12,()=>{
      const a=[1.401,5.371,0],b=[1.365,5.174,-.365],c=[1.212,5.371,-.699]
      d.chain([a,b,c],.011,BRASS,'metal',4)
      d.column(...b,.052,.097,gold,'shade',.01,5)
    })
  }
  for(let j=0;j<3;j++){
    d.at(0,0,0,j*TAU/3,()=>{
      const y=4.021+.287*j,x=1.879
      d.rod([0,5.437,0],[x,5.336,0],.031,BRASS,'metal',6)
      d.rod([x,5.336,0],[x,y,0],.011,BRASS,'metal',4)
      d.rod([x,5.336,0],[.113,5.834,0],.016,bronze,'metal',4)
      d.at(x,y,0,-.137,()=>{
        const hue=[0xf69045,0x71dad5,0xe75942][j]
        d.ball(0,0,0,.132,.119,.493,BRASS,'metal',9)
        d.ball(0,.043,.358,.121,.106,.171,hue,'shade',9)
        d.rod([0,.043,.464],[0,.039,.691],.071,CREAM,'metal',5,.004)
        for(const s of both){
          const root=[s*.053,.018,.221],knuckle=[s*.413,.173,s*.044]
          const tip=[s*1.095,.291+s*.21,-.411],inside=[s*.353,.102,-.277]
          d.ball(s*.101,.073,.392,.023,.022,.025,BLACK,'metal',6)
          d.rod([s*.083,.025,.292],[s*.121,.041,.409],.011,0xffd699,'shade',4)
          d.face([root,knuckle,inside,[s*.056,0,-.225]],hue,'shade')
          d.face([knuckle,tip,inside],s===1?hue:0xf9c375,'shade')
          d.chain([root,knuckle,tip,inside],.019,BRASS,'metal',5)
          for(let k=0;k<5;k++){
            const along=f=>tip.map((v,i)=>v+(inside[i]-v)*f*.2)
            const end=along(k),nose=along(k+.233),back=along(k+.925)
            nose[2]-=.213-k*.023
            nose[1]-=.031
            d.face([end,nose,back],k%2?CREAM:hue,'shade')
            d.rod(knuckle,nose,.009,bronze,'metal',4)
          }
          d.face([[s*.075,0,-.212],[s*.221,.108,-.843],[0,0,-.421]],0xfeb25e,'shade')
          d.rod([s*.074,0,-.211],[s*.221,.108,-.843],.012,BRASS,'metal',4)
        }
      })
    })
  }
  return [X,0,Z]
}
function salon(ctx,d,w,id,k){
  const court=id===0&&k===2
  const n=Math.max(1,Math.round(w/(court?3.361:3.663))),l=w/n
  const floor=apron+(court?terrace.riser*terrace.steps:0)
  const color=id===2?blue:jade
  const glass=court?arcadeGlass(ctx,d,1.349,.038,3.558):null
  // A splayed bronze reveal gives the inner wall its own bay rhythm.
  bar(d,0,.041,court?-.566:-.198,w+.038,6.739,court?.124:.349,onyx)
  if(court){
    bar(d,0,.061,-.183,w,1.282,.519,color)
    bar(d,0,3.557,-.21,w,3.043,.384,onyx)
    const u=terrace.x-d.ox
    bar(d,u,3.732,.04,3.265,.623,.193,bronze)
    d.panel(u,3.762,.146,3.183,.558,onyx,'metal')
    label(d,'FLEURS',u,3.793,.151,2.732,.507,0xffd699)
    for(const s of both){
      d.panel(u+s*1.418,3.951,.154,.111,.157,BRASS,'metal')
      for(let k=0;k<3;k++)d.panel(u+s*2.053,3.942+k*.091,.063,.717-k*.143,.026,BRASS,'metal')
    }
  }
  for(const [y,h,t,c]of [[.155,.379,.121,color],[.542,.038,.182,BRASS],[4.336,.134,.192,bronze],[4.51,.277,.281,color],[4.816,.084,.293,BRASS],[5.32,.212,.491,blue],[6.307,.281,.67,bronze]]){
    // Recess the skirting behind the return at each entrance pier.
    const lift=Math.abs(d.s)*.004
    bar(d,0,y+lift,.004,w+.011,h,t,c)
  }
  if(w>1.736)d.panel(0,4.561,.154,w-.137,.048,mint,'lamp')
  for(let i=0;i<n;i++){
    const u=(i+.5)*l-w*.5,r=l-.238
    if(r>.561){
      const display=court&&(i===1||i===3||i===4)
      if(!display)d.panel(u,.599,-.014,r,3.696,color,'metal')
      const type=court?['swift','shade','garden','shade','shade','swift'][i]:
        id===0?k===1?'night':'garden':
        id===1?['shade','swift','garden'][k]:['swift','garden',i?'alcove':'shade'][k]
      const width=Math.min(r-.218,court?2.68:2.955)
      const h=court?2.209:Math.min(2.688,width*(type==='garden'?1.067:1.411))
      const y=display?1.349:floor+.532+(width<1.4?.848:0)
      if(display){
        glass(u,width,3,[0,4,0,2,5][i])
        plate(d,type,u,y,-.489,width,h,i===4?0xffd5b7:0xd8b094)
        for(const s of both){
          bar(d,u+s*(width*.5+.161),y,-.217,.325,h,.581,blue)
          d.panel(u+s*(width*.5+.032),y,.087,.041,h,BRASS,'metal')
        }
        d.block(u,y+h-.034,-.189,width-.139,.029,.276,0xffdd94,'lamp')
        bar(d,u,y+h-.263,.064,width,.044,.047,bronze)
        for(let k=-3;k<=3;k++)bar(d,u+k*.33,y+h-.261,.062,.021,.258,.038,bronze)
      }else{
        d.panel(u,y-.123,.019,width+.175,h+.216,bronze,'metal')
        d.panel(u,y-.089,.025,width+.139,h+.148,BLACK,'metal')
        plate(d,type,u,y,.034,width,h,type==='shade'?0xf0ac8b:0xfff9ef,!!(i%2))
      }
      if(type==='shade'&&!display){
        d.panel(u,y+h*.752,.091,width,.039,bronze,'metal')
        for(const s of both)bar(d,u+s*width*.333,y,.057,.041,h,.059,bronze)
      }
      mountPanel(d,type,u,y,width,h,display,i+k)
      fan(d,u,r)
      bar(d,u,y-.084,.018,width+.295,.085,.24,BRASS)
      for(const s of both)d.panel(u+s*(width*.5+.049),y-.032,.044,.016,h+.069,BRASS,'metal')
      for(let m=-2;m<=2;m++){
        const v=u+r*m*.166
        const p=m?Math.abs(m)*.103:.021
        d.rod([u,5.572,.061],[v,6.263-p,.062],.017,BRASS,'metal',4)
      }
    }
    if(i===0&&k!==1)continue
    const x=u-l*.5
    bar(d,x,.144,.001,.255,4.201,.219,blue)
    bar(d,x,.173,.003,.327,.726,.284,bronze)
    bar(d,x,4.071,.009,.414,.261,.296,bronze)
    for(const s of both)d.panel(x+s*.075,.9,.117,.017,3.176,BRASS,'metal')
    const y=court?2.441:2.071
    d.column(x,y,.116,.126,.747,tint(gold,1.629),'lamp',.112,6)
    for(const v of [y-.069,y+.748])bar(d,x,v,.105,.296,.068,.319,BRASS)
    cage(d,x,y,.747,.263,true)
    lamp(ctx,...d.world(x,y+.42,.314),gold,1.888,.328,i%2||k===1?4.251:0,.753,'plate')
  }
}

function gallery(d){
  const {x,z,span,riser,steps,tread,edge}=terrace
  const h=steps*riser,base=span-steps*tread,w=base*2
  bar(d,x,apron,z,w,h,2.18,blue)
  for(const s of both)for(let j=0;j<steps;j++){
    const u=x+s*(span-(j+.5)*tread),t=(j+1)*riser
    bar(d,u,apron-.004,z,tread,t+.004,2.18,blue)
    bar(d,u+s*(tread*.5-.018),apron+t-.021,z,.047,.025,2.195,BRASS)
  }
  for(let j=-8;j<=8;j++){
    d.panel(x+j*.556,.174,edge+.012,.393,.541,j%2?jade:bronze,'metal')
  }
  bar(d,x,apron+h-.045,edge-.042,w,.041,.093,BRASS)
  for(const s of both)bar(d,x+s*(base-.162),apron+h-.001,z,.034,.008,2.159,BRASS)
  const post=(u,y)=>{
    bar(d,u,y,edge-.044,.076,.924,.078,bronze)
    bar(d,u,y+.762,edge-.044,.123,.087,.113,BRASS)
  }
  const t=apron+h
  for(let j=-7;j<=7;j++){
    const u=x+j*base/7
    post(u,t)
    if(j===7)break
    const a=base/14
    d.chain([[u,t+.536,edge],[u+a,t+.209,edge],[u+2*a,t+.536,edge],[u+a,t+.816,edge],[u,t+.536,edge]],.015,BRASS,'metal',4)
  }
  for(const dy of [.106,.912]){
    bar(d,x,t+dy,edge-.044,w,.055,.091,BRASS)
    for(const s of both)d.rod([x+s*base,t+dy+.022,edge-.044],[x+s*span,apron+dy+.022,edge-.044],.038,BRASS,'metal')
  }
  for(const s of both)for(let i=0;i<steps;i++){
    post(x+s*(span-tread*i),apron+i*riser)
  }
}

export function court(ctx,d){
  paving(d)
  for(const [id,chain] of returns.entries()){
    for(let j=0;j<chain.length-1;j++){
      const [x,z]=chain[j],[u,v]=chain[j+1]
      const w=Math.hypot(x-u,z-v)
      d.at((x+u)*.5,0,(z+v)*.5,Math.atan2(v-z,x-u),()=>salon(ctx,d,w,id,j))
    }
  }
  cupola(ctx,d)
  canopy(d,X,Z)
  gallery(d)
  galleryFront(d)
}
