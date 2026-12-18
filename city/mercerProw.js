import { sin, tint } from './draft.js'
import { compass } from './mercerLiner.js'
import { print } from './mercerPrint.js'
import { pane } from './mercerGlass.js'

const k='leaded',ink=0x10172d,brown=0x4a2634,iron=0x292539
const gold=0xe7a352,honey=0xffd076,brass=0x9f5733
const ivory=0xffdda2,red=0xc72925,pearl=tint(0xffdf92,2.746),ruby=tint(0xff4732,2.58)
const surf=tint(0x75f0ea,2.037)

// A ship's prow made in relief over the Star Avenue mouth. Two faces
// meet at the sharp forward plate. The aft end is foreshortened towards
// the wall so the funnels read as a rake from both directions of travel.
function hull(d){
  const stations=[
    [-5.87,1.192,8.152],[-4.251,1.553,8.324],[-2.129,2.09,8.571],
    [-.321,2.661,8.979],[.911,3.204,9.332],[1.827,3.865,9.777],
    [2.436,3.013,9.364],[2.96,2.084,9.092],[3.287,1.041,8.893]
  ]
  const v=([x,z,h],u,r)=>[x*(.913+.087*u),6.884+u*(h-6.884),z-.207*(1-u)+r]
  const bands=[
    [0,0,0x871d2b],[.143,.037,red],[.18,.048,brass],[.491,0,ink],
    [.514,.037,brass],[.831,0,ink],[.852,.021,honey],[.916,.046,ink],
    [.941,.081,gold],[1,.08,ivory]
  ]
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i]
    for(let j=1;j<bands.length;j++){
      const [t,s]=bands[j-1],[u,r,c]=bands[j]
      d.face([v(a,t,s),v(b,t,s),v(b,u,r),v(a,u,r)],c,k)
    }
    d.face([v(a,1,.08),v(b,1,.08),[b[0],b[2],.427],[a[0],a[2],.427]],iron,k)
    const plus=(f,u,dy,out)=>{
      const p=v(a,u,out),q=v(b,u,out)
      return [p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f+dy,p[2]+(q[2]-p[2])*f]
    }
    d.rod(plus(0,1,.197,.081),plus(1,1,.197,.081),.023,honey,k,4)
    const count=Math.max(2,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/.324))
    for(let j=0;j<count;j++){
      const f=(j+.5)/count
      d.rod(plus(f,1,-.011,.081),plus(f,1,.197,.081),.019,gold,k,4)
      if(i===5||i===6)continue
      const p=plus(f,.688,0,.03)
      const yaw=-Math.atan2(b[1]-a[1],b[0]-a[0])
      d.at(...p,yaw,()=>{
        const r=.081+i*.004
        d.rod([0,0,-.038],[0,0,.021],r,brass,k,9,r*.91,true)
        d.panel(0,-r*.517,.028,r*1.027,r*1.034,j%5?pearl:0xec813f,k)
      })
    }
  }
  const stem=stations[5]
  d.rod(v(stem,.088,.007),v(stem,1,.137),.046,gold,k,8,.079,true)
  d.rod([1.73,8.48,3.191],[1.73,8.48,3.83],.54,ink,k,24)
  compass(d,1.73,8.48,3.921,.588)
  // A glazed strip of bridge windows stepped back behind the bow.
  for(let i=0;i<2;i++){
    const x=-.473-.322*i,w=5.881-1.231*i,y=8.811+.518*i,z=2.27-.374*i
    const shape=[[-w*.5,.551],[w*.5,.551],[w*.5,z-.49],[w*.5-.591,z],[-w*.5+.591,z],[-w*.5,z-.49]]
    d.solid(x,y,0,shape,.533,ivory,k)
    d.solid(x,y+.462,0,shape,.122,brass,k,1.034)
    for(const j of [2,3,4]){
      const [u,r]=shape[j],[v,s]=shape[j+1]
      const n=j===3?10-i*2:2,width=Math.hypot(v-u,s-r)
      d.at(x+(u+v)*.5,y,(r+s)*.5,Math.atan2(s-r,u-v),()=>{
        d.panel(0,.084,.007,width-.035,.3,ink,k)
        for(let b=0;b<n;b++)d.panel(width*((b+.5)/n-.5),.114,.014,width/n-.064,.238,b%4?pearl:0xc77c3a,k)
      })
    }
  }
}

function stacks(d){
  for(let j=0;j<3;j++){
    const x=-3.688+j*1.618,s=.702+j*.149,z=1.272+.283*j
    const p=(v,u=0)=>[x-.237*v*s,8.379+v*s,z+u]
    const bands=[[0,1],[1.467,1,red],[3.272,1,0xd23826],[3.349,1.012,ruby],[3.441,1.023,pearl],
      [3.552,1.039,red],[3.821,1.023,0x962629],[4.448,1.013,ink],[4.562,1.061,gold],[4.634,1.063,ink]]
    for(let i=1;i<bands.length;i++){
      const [a,r]=bands[i-1],[b,q,c]=bands[i]
      d.rod(p(a),p(b),r*.638*s,c,k,18,q*.638*s,i===bands.length-1)
    }
    const m=p(2.977,.681*s)
    compass(d,...m,.409*s)
    for(const side of [-1,1]){
      const c=[x+.691*s*side,8.312,z+.087]
      d.rod(c,[c[0]-.949*s,c[1]+4.062*s,c[2]],.039,brass,k,6)
    }
  }
  // A shipboard line of pennants lights successively out to the mast.
  const p=t=>[-5.924+t*7.711,9.261+4.814*t-.36*sin(Math.PI*t),1.919+t*1.147]
  d.rod([-5.549,7.147,1.147],p(0),.059,gold,k,6,.037,true)
  d.ball(...p(0),.074,.074,.074,pearl,k,6)
  d.rod([1.787,9.102,3.066],p(1),.067,gold,k,8,.031,true)
  d.rod([.947,13.416,3.066],[2.627,13.416,3.066],.029,honey,k,5)
  for(let j=0;j<26;j++){
    const a=p(j/26),b=p((j+1)/26),[x,y,z]=p((j+.5)/26)
    d.rod(a,b,.015,ink,k,4)
    pane(d,[[x-.041,y+.028,z+.014],[x+.042,y+.059,z+.014],[x+.042,y-.032,z+.014],[x-.042,y-.07,z+.014]],pearl,6,j*.483)
    if(j%3===1)d.face([a,b,[x-.174,y-.393,z+.05]],j%2?0x2bbdaa:red,k)
  }
  d.face([p(1),[2.802,13.832,3.081],[1.788,13.619,3.07]],red,k)
  d.ball(1.787,14.084,3.066,.102,.102,.102,pearl,k,8)
}

// Three curved metal spandrels on each side of the stem. Their white
// tips turn back over the dark face rather than ending at the wall.
function wake(d){
  for(const side of [-1,1])for(let j=0;j<3;j++){
    const sc=.823+.171*j,reach=(side>0?3.312:5.302)*sc
    const p=(i,u,z)=>{
      const a=i/19
      const x=side*(1.012+reach*(a+.059*sin(a*3.72)))
      const v=Math.pow(a,2.33)
      const y=6.631+.064*j+(1.124-.31*j)*v+.526*(1-v)*sin(a*3.224)+u*(.41-.274*a)
      return [x,y,3.913-.469*a-.812*a*a+.126*j+z]
    }
    for(let i=0;i<19;i++){
      const ribbon=(a,b,z,color)=>pane(d,[p(i,a,z),p(i+1,a,z),p(i+1,b,z),p(i,b,z)],color,5,i*.225-j*.71)
      ribbon(-.16,1,0,[0x284a64,0x136875,0x1f92a2][j])
      ribbon(.796,1.042,.021,j===1?ivory:surf)
      d.rod(p(i,.512,.009),p(i+1,.512,.009),.021,j===2?gold:brass,k,4)
    }
  }
}

export function prow(ctx,d){
  hull(d)
  stacks(d)
  wake(d)
  for(const x of [-3.62,1.461,2.624]){
    d.block(x,6.761,1.082,.168,1.276,2.121,iron,'metal',.039)
  }
  for(const [x,y,z,color,radius,strength] of [
    [-1.239,7.034,4.111,0x7fecfd,6.443,.611],
    [1.731,8.481,4.087,0xffbb5c,3.541,.327],
    [-.993,11.83,2.563,0xf04529,4.1,.17]
  ]){
    const [a,b,c]=d.world(x,y,z)
    ctx.lights.push({x:a,y:b,z:c,color,radius,strength})
    ctx.glow(a,b,c,color,radius*.56,strength*.622,'plate')
  }
}

export function fascia(d,north){
  const hue=north?0x13667a:0x7c273c,width=north?4.998:5.809
  const front=north?4.331:3.518
  // The route plate beneath the shipping office must remain legible
  // from both kerbs. The far ends recede in the same swept plan.
  for(const side of [-1,1]){
    const path=[[2.274,1.07],[3.391,1.318],[5.176,1.214],[6.782,.976]]
    for(let j=1;j<path.length;j++){
      const [x,z]=path[j-1],[u,v]=path[j]
      const p=(x,z,y,depth=0)=>[x*side,y,z+depth]
      const f=(y,h,c,depth)=>d.face([p(x,z,y,depth),p(u,v,y,depth),p(u,v,h,depth),p(x,z,h,depth)],c,k)
      f(5.523,6.381,ink,0)
      f(5.609,5.649,gold,.015)
      f(6.276,6.323,gold,.015)
      for(let i=0;i<3;i++){
        f(5.732+.167*i,5.821+.167*i,i===1?hue:brass,.021)
        f(5.79+.167*i,5.825+.167*i,i===1?(north?surf:ruby):honey,.032)
      }
    }
    const x=side*4.386
    compass(d,x,5.959,1.487,.354)
    d.rod([x,5.959,1.148],[x,5.959,1.483],.386,brown,k,16,.344)
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const u=side*(.532+.494*j)*s,z=1.411-(s>0?.081:.063)*j
      const tip=[x+u+s*side*.282,5.967,z+.037]
      const center=[x+u+s*side*.151,5.967,z+.066]
      for(const v of [-1,1])d.face([tip,center,[x+u,5.967+v*.282,z]],v===1?honey:brass,k)
    }
  }
  const plan=[[-6.804,.258],[6.804,.258],[6.804,1.317],[width*.5+.137,front],[-width*.5-.137,front],[-6.804,1.317]]
  d.solid(0,6.591,0,plan,.173,ink,k)
  d.solid(0,6.638,0,plan,.074,brass,k,1.009)
  // Each tapered bay carries a cut-glass pendant and polished frame.
  // These shallow fittings clear the projecting road plate below.
  for(let i=-5;i<=5;i++){
    const p=(a,r,h=6.536)=>{
      const span=width*.5+.029+(1-r)*2.371
      return [(i+a)*span/5.5,h,2.136+r*(front-2.246)]
    }
    const bulb=p(0,.719,6.441),base=p(0,.157,6.457)
    d.face([p(-.477,0),p(.477,0),p(.477,1),p(-.477,1)],hue,k)
    for(const s of [-1,1]){
      const edge=p(s*.381,.591,6.503)
      const tip=p(0,.938,6.489)
      d.face([base,edge,bulb],s>0?honey:brass,k)
      d.face([bulb,edge,tip],s>0?pearl:north?surf:ruby,k)
      d.chain([base,edge,tip],.018,gold,k,4)
      d.rod(p(s*.468,0,6.53),p(s*.468,1,6.53),.023,brass,k,4)
    }
    d.column(bulb[0],6.413,bulb[2],.038,.067,ivory,k,.089,6)
  }
  for(const s of [-1,1]){
    // A stepped lip on the lamp box throws a narrow reflected line.
    d.block(0,5.461,1.418+s*.468,3.757,.027,.049,brass,k)
    d.block(0,5.472,1.421+s*.281,3.596,.021,.023,gold,k)
  }
  d.block(0,6.563,front+.091,width+.194,.914,.206,ink,k,.063)
  d.block(0,6.613,front+.128,width+.114,.812,.182,hue,k,.026)
  print(d,north?'line':'mail',0,6.641,front+.229,width,.759,tint(0xffeece,1.944))
  for(const y of [6.553,7.443])d.block(0,y,front+.142,width+.321,.046,.162,gold,k,.026)
  for(const s of [-1,1]){
    const x=s*(width*.5+.149),u=s*6.783
    d.rod([x,6.647,front+.113],[u,6.647,1.232],.054,gold,k,6)
    for(let j=0;j<12;j++){
      const f=(j+.5)/12
      const a=x+f*(u-x),z=front+.069-f*(front-1.269)
      d.column(a,6.468,z,.071,.164,pearl,k,.046,6)
    }
    // Fixed structural knees above the 5.42 metre lintel.
    const r=2.45*s
    d.face([[r,6.361,.701],[r,6.594,front],[r,6.697,front],[r,6.736,.703]],brass,k)
    d.rod([r,6.316,1.001],[r,6.63,front-.219],.042,gold,k,6)
  }
}