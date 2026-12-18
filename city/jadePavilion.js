import { HALF, TAU, cos, sin, tint } from './draft.js'
import { patch } from './pigment.js'
import { hoop } from './movement.js'
import { print } from './quarterEngraving.js'
import { blue, brass, gold, honey, ivory, ice, rose, ink, claret, red, signs, teal } from './jadeEaves.js'

const pearl=0xb6f2d3,shell=0x7fd6be,bronze=0x623535

// Five panes share a brass saddle. A folded milk-glass top tapers
// towards the copper finial, leaving dark metal between adjacent panes.
function finial(d,x,y,z,w,h,face,edge) {
  const shoulder=h-w*.91,bottom=w*.41
  const p=(u,v,t)=>[x+w*u,y+v,z+w*t]
  d.block(x,y+.026,z-.124,w+.094,h-.191,.309,blue,'metal',.063)
  for(const s of signs){
    const a=p(s*.464,bottom,.118),b=p(s*.464,shoulder,.118)
    const top=p(0,h,.231),heel=p(0,.053,.23)
    const high=p(0,shoulder-.149*w,.388),low=p(0,bottom+.302*w,.388)
    patch(d,[a,b,high,low],[edge,edge,face,tint(face,.59)],'shade')
    patch(d,[b,top,high],[edge,ivory,face],'shade')
    patch(d,[a,low,heel],[edge,face,honey],'shade')
    d.rod(a,b,.027,brass,'metal',6)
    d.rod(b,top,.033,gold,'metal',6,.015)
    d.rod(heel,a,.031,bronze,'metal',6)
    d.rod(p(s*.337,bottom,.199),p(s*.337,shoulder,.199),.012,brass,'metal',4)
  }
  d.rod(p(0,.017,.218),p(0,h,.231),.021,gold,'metal',6)
  d.ball(x,y+h,z+.218*w,.061,.096,.061,honey,'shade',8)
}

// The upper sign is fixed to the cut corner of the tower. The fan
// tips stay below the iron balcony on the Orchard side.
export function roofLantern(ctx,d) {
  d.at(33.21,0,-81.21,-HALF/2,()=>{
    const z=-2.234
    for(const s of signs){
      for(const [y,r] of [[13.742,1.983],[15.344,1.543],[17.462,1.421],[20.16,.905]]){
        d.rod([s*.573,y,-3.511],[s*r,y,z+.047],.096,brass,'metal',6)
        d.rod([s*.497,y+1.211,-3.436],[s*r,y,z+.047],.073,blue,'metal',6)
      }
      for(let j=0;j<3;j++){
        const x=s*(.673+.512*j),deck=13.742+j*.124
        const h=7.262-1.546*j,depth=z-.299*j
        d.block(x,deck-.16,depth-.246,.587,h+.209,.514,j%2?teal:claret,'metal',.101)
        d.block(x,deck+.016,depth-.022,.521,h-.244,.324,j%2?brass:teal,'metal',.061)
        finial(d,x,deck+.299,depth+.218,.326,h-.057,j%2?shell:honey,j%2?teal:claret)
        d.column(x,deck+h+.212,depth,.071,.913,gold,'metal',.012,6)
        d.ball(x,deck+h+.478,depth,.099,.13,.099,ivory,'shade',8)
        const edge=x+s*.299
        d.rod([edge,deck,depth+.044],[edge,deck+h+.16,depth+.044],.046,brass,'metal',5)
      }
    }
    d.block(0,13.63,z-.512,1.02,7.47,1.076,ink,'metal',.172)
    finial(d,0,15.853,z+.167,.806,6.153,ice,0x146757)
    for(const [y,w,c] of [[14.279,3.862,blue],[14.487,3.514,brass],[15.304,3.471,teal],[15.538,3.107,brass]]){
      d.block(0,y,z-.02,w,.185,1.451,c,'metal',.227)
      d.panel(0,y+.027,z+.72,w-.52,.024,honey,'shade')
    }
    for(let i=-6;i<=6;i++){
      const x=i*.231
      d.block(x,14.658,z+.548,.072,.668,.179,i%2?brass:teal,'metal',.025)
      d.ball(x,15.008,z+.705,.048,.13,.061,i%2?ivory:rose,'shade',6)
    }
    for(const [y,r,h,c] of [[20.928,.661,.237,teal],[21.17,.55,.191,brass],[21.354,.429,.198,red]]){
      d.column(0,y,z,r,h,c,'metal',r*.9,12)
    }
    d.ball(0,21.932,z,.523,.547,.523,tint(honey,1.337),'diffuser',16)
    for(let i=0;i<10;i++){
      const t=i*TAU/10
      const point=(r,y,a)=>[r*cos(t+a),y,z+r*sin(t+a)]
      d.rod(point(.273,21.494,0),point(.618,21.876,.212),.111,brass,'metal',6,.052)
      d.rod(point(.618,21.876,.212),point(.726,22.193,.38),.053,gold,'metal',6,.009)
    }
    d.column(0,22.321,z,.134,1.268,brass,'metal',.016,8)
    d.ring(0,22.591,z,.175,.048,gold,'metal',12)
    d.ball(0,22.64,z,.171,.232,.171,rose,'shade',9)
    const p=d.world(0,13.701,z-.116)
    ctx.nav.air(...p,3.876,9.863,3.876)
    ctx.nav.tower(...p,3.876,9.863,3.876,1.012)
  })
}

// The opera boxes have folded silk behind the glass and a round
// bronze tracery in the foreground. The original arched glazing
// remains in the two slender bays between the box and the corner.
function operaBox(d,s,south){
  const x=s*7.76,y=south?8.72:9.48
  d.at(x,y,.407,0,()=>{
    const rich=south?teal:claret
    d.block(0,.073,-.098,3.736,4.706,.461,blue,'metal',.168)
    print(d,south?'lattice':'folds',0,.468,.154,3.254,3.629,tint(0xffbe8a,.559))
    for(const j of signs){
      for(let i=0;i<4;i++){
        const point=(v,k)=>[j*(1.509-.192*k*(.15+.091*v*v)),.473+v,.252+k*.031+.109*(k%2)]
        const color=i%2?0x96202f:claret
        for(let v=0;v<3.59;v+=.9){
          patch(d,[point(v,i),point(v+.9,i),point(v+.9,i+1),point(v,i+1)],
            [tint(color,.52),color,tint(0x541321,.44),0x431226],'shade')
        }
        d.rod(point(0,i),point(.9,i),.017,brass,'metal',4)
      }
      d.column(j*1.651,.088,.455,.166,3.972,rich,'metal',.129,10)
      for(const [h,r] of [[.189,.227],[.629,.188],[3.644,.194],[3.947,.212],[4.104,.266]]){
        d.column(j*1.651,h,.455,r,.112,h===3.947?red:brass,'metal',r*.866,8)
      }
      d.rod([j*1.647,.676,.621],[j*1.647,3.636,.598],.016,honey,'shade',5)
      d.rod([j*1.653,3.472,.458],[j*2.013,4.203,.813],.106,brass,'metal',6,.139)
      d.rod([j*1.51,3.594,.444],[j*1.039,4.069,.783],.061,gold,'metal',6)
      for(const h of [.268,3.849])d.block(j*1.623,h,.349,.497,.131,.891,teal,'metal',.044)
    }
    const center=2.486
    for(const [r,z,w,c,m] of [[1.281,.555,.124,brass,'metal'],[1.181,.581,.021,ivory,'shade'],[1.111,.562,.074,rich,'metal']]){
      hoop(d,0,center,z,r,w,c,m,40)
    }
    for(let i=0;i<12;i++){
      const a=i*TAU/12
      const at=(t,r,z)=>[r*cos(a+t),center+r*sin(a+t),z]
      d.chain([at(-.236,1.101,.563),at(0,.817,.608),at(.236,1.101,.563)],.024,brass,'metal',5)
      d.ball(...at(0,.927,.612),.046,.046,.033,i%2?shell:gold,'shade',6)
    }
    d.rod([0,3.927,.578],[0,2.727,.585],.023,gold,'metal',6)
    d.ball(0,center,.599,.335,.447,.208,south?pearl:0xffb572,'shade',10)
    for(const j of signs){
      d.column(0,center+j*.381-.041,.597,.201,.078,brass,'metal',.19,9)
      d.rod([j*.131,center-.394,.675],[j*.131,center+.394,.675],.017,brass,'metal',5)
    }
    d.block(0,-.101,.316,3.985,.286,1.114,rich,'metal',.182)
    d.block(0,.18,.361,4.207,.131,1.206,brass,'metal',.17)
    d.panel(0,.211,.981,3.738,.047,south?shell:honey,'shade')
    d.block(0,.322,.718,3.249,.591,.224,blue,'metal')
    print(d,'scroll',0,.344,.846,3.183,.546,tint(0xffffff,.821))
    d.block(0,.902,.714,3.411,.081,.347,brass,'metal',.031)
    d.block(0,4.114,.335,4.104,.282,1.191,rich,'metal',.083)
    d.block(0,4.403,.233,4.228,.128,1.443,brass,'metal',.108)
    d.panel(0,4.15,.946,3.879,.043,honey,'shade')
    for(let j=-4;j<=4;j++){
      const x=j*.417
      d.block(x,4.541,.283,.189,.114+.069*(4-Math.abs(j)),.723,j%2?rich:brass,'metal',.041)
    }
  })
}

// A long mountain screen painted on the same lacquer as the ornaments
// inside. Folding it around five bays catches reflections at each reveal.
function screen(d,south){
  const [[l,b],[r],[,t]]=d.materials.lacquerUV.landscape
  d.at(0,south?15.716:17.587,.502,0,()=>{
    d.block(0,.04,-.278,10.553,2.432,.799,blue,'metal',.146)
    const point=(i,y,depth=0)=>[(i-5)*1.016,y,.215+(i%2)*.204+depth]
    for(let i=0;i<10;i++){
      const a=l+(r-l)*i*.1,u=l+(r-l)*(i+1)*.1
      patch(d,[point(i,.215),point(i+1,.215),point(i+1,2.288),point(i,2.288)],
        [0xf5b496,0xefcbaf,0xfacab0,0xf5b496],'lacquer',[[a,b],[u,b],[u,t],[a,t]])
      for(const h of [.199,2.319])d.rod(point(i,h),point(i+1,h),.041,brass,'metal',5)
    }
    for(let j=0;j<=10;j+=2)d.rod(point(j,.108,.038),point(j,2.337,.038),.036,brass,'metal',6)
    for(const h of [.061,2.377]){
      d.block(0,h-.084,.197,10.997,.181,1.123,teal,'metal',.103)
      d.panel(0,h-.048,.778,10.663,.03,honey,'shade')
    }
    for(const s of signs){
      finial(d,5.364*s,-.309,.433,.48,3.506,south?ice:ivory,south?teal:claret)
      d.rod([5.594*s,2.384,.116],[6.052*s,2.869,.408],.091,brass,'metal',6,.035)
    }
  })
}

export function balconies(ctx,d,south) {
  for(const s of signs){
    operaBox(d,s,south)
    const p=d.world(s*7.76,south?8.586:9.346,.662)
    const w=4.243,depth=1.561
    ctx.nav.air(...p,south?w:depth,5.193,south?depth:w)
    ctx.nav.tower(...p,south?w:depth,5.193,south?depth:w,.104)
  }
  screen(d,south)
  const p=d.world(0,south?15.363:17.234,.566)
  ctx.nav.air(...p,south?11.442:1.48,3.676,south?1.48:11.442)
  ctx.nav.tower(...p,south?11.442:1.48,3.676,south?1.48:11.442,.245)
}
