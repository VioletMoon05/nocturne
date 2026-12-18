import { TAU, sin, cos, random } from './draft.js'
import { wheel } from './movement.js'
import { awningBox, leaf, side, coal, brass, garnet, gold, copper, ivory, ice, bend, cable } from './crownWire.js'
import { boxSign, counters, ribs } from './crownCounter.js'
import { petals, frond } from './crownBloom.js'

const rose=0xff826b,pink=0xffbaa4,pine=0x204e41,brocade=0x724137
const path=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))

// A hand-cut perfume bottle over the Aurore windows. Each tier of
// bevels meets the half-round foot and the gilt neck of the atomizer.
// The flat centre holds a cameo. Edge lighting only runs over the glass.
function scent(d){
  const tiers=[
    [0,1.244,.664],[.111,1.432,.719],[.314,1.58,.786],
    [1.602,1.567,.832],[2.063,1.233,.724],[2.408,.52,.423],[2.49,.42,.411]
  ]
  const shades=[0xb45549,0x71273a,0xd05446,0x9c3147,0xe6895a,0xf5af76,0xda433f]
  const p=(k,i)=>{
    const [y,w,b]=tiers[k]
    const a=(i+.5)*TAU/10
    return [w*sin(a),y,b*cos(a)]
  }
  for(let i=0;i<10;i++){
    const low=i%2===1
    for(let j=0;j<tiers.length-1;j++){
      const a=p(j,i),b=p(j,i+1),c=p(j+1,i+1),m=p(j+1,i)
      const tone=shades[j]
      const n=low?.75:1.3
      const o=[ [a,b,c], [a,c,m] ]
      for(let k=0;k<2;k++){
        const face=o[k]
        const flip=(face[1][0]-a[0])*(face[2][1]-a[1])<(face[1][1]-a[1])*(face[2][0]-a[0])
        if(flip){
          d.face(face,tone,'enamel')
          continue
        }
        leaf(d,face,tone,'diffuser',k===0?[n*.74,.37,n*1.23]:[n*.69,n*1.37,1.017])
      }
      if(j===0||j===3||j===5)d.rod(a,b,.032,brass,'metal',5)
    }
    bend(d,tiers.map((_,j)=>p(j,i)),.034,low?brass:pink,low?'metal':'diffuser',7)
  }
  d.column(0,2.445,0,.459,.333,brass,'metal',.457,12)
  for(const t of [2.454,2.712])d.ring(0,t,0,.461,.051,gold,'diffuser',12)
  d.column(0,2.753,0,.222,.291,coal,'enamel',.266,10)
  d.column(0,2.991,0,.365,.177,brass,'metal',.312,10)
  d.rod([-.476,3.042,.093],[.567,3.042,.093],.087,gold,'metal',7)
  const hose=path(23,t=>[.489+1.606*t,3.053-.631*t+.447*sin(t*Math.PI),.108+.448*t])
  bend(d,hose,.042,copper,'metal',6)
  d.ball(2.122,2.079,.621,.365,.544,.33,brocade,'velvet',12)
  for(let j=0;j<8;j++){
    const a=TAU*j/8
    const p=t=>[2.122+.369*cos(a)*sin(Math.PI*t),2.079+.546*cos(Math.PI*t),.621+.331*sin(a)*sin(Math.PI*t)]
    d.chain(path(8,p),.022,j%2?rose:brass,j%2?'diffuser':'metal',4)
  }
  d.ring(2.122,2.602,.622,.134,.044,brass,'metal',8)
  for(let j=0;j<3;j++){
    const plume=path(18,t=>[-.412-t*(1.237+j*.431),3.039+t*(.094+j*.318)+.561*sin(t*Math.PI),.092-.525*t])
    for(let i=4;i<plume.length;i+=3)d.ball(...plume[i],.049,.059,.048,j%2?pink:ivory,'diffuser',6)
  }
  wheel(d,0,1.085,.836,.683,.112,brass,'metal',24)
  wheel(d,0,1.085,.887,.592,.076,garnet,'enamel',20)
  petals(d,0,1.085,.913,.507,.281)
}

function silk(ctx,d){
  for(const s of side){
    // Three swags are suspended from solid brackets, with high and low
    // edges woven through the brass pins of a separate strand of pearls.
    for(let j=0;j<3;j++){
      const offset=j*.217
      const p=(t,v)=>[
        s*(1.244+t*8.931+j*.302),
        8.312+.836*t+.359*j+v-(1.279+.314*j)*sin(t*Math.PI),
        1.124+offset+.492*sin(2*t*Math.PI)+.11*sin(t*Math.PI*7+v*12+j*.417)]
      for(let n=1;n<=28;n++){
        const a=(n-1)/28,b=n/28
        const pigment=j%2?0x842336:0xaa4544
        leaf(d,[p(a,0),p(b,0),p(b,.261),p(a,.261)],pigment,'velvet',[1.086,.453,1.267,2.86])
        d.rod(p(a,.269),p(b,.269),.031,j===0?pink:gold,'diffuser',5)
      }
      d.rod(p(1,.095),[s*(10.175+j*.302),9.251+.359*j,-.18],.073,copper,'metal',6)
      d.ball(...p(1,.095),.158,.18,.184,j%2?pink:rose,'diffuser',8)
    }
    const pearls=path(23,t=>[s*(1.437+t*8.705),7.591+1.441*t-1.896*sin(t*Math.PI),1.517-.317*sin(TAU*t)])
    bend(d,pearls,.023,brass,'metal',5)
    for(let i=0;i<pearls.length;i++){
      const r=.093+.045*sin(i*Math.PI/23)
      d.ball(...pearls[i],r,r,r,i%5?ivory:rose,'diffuser',6)
    }
    const x=7.683*s
    ribs(ctx,d,x,4.119,8.217,1.782,pink,5)
    boxSign(d,'aurore',s,x,4.892,4.849,.917,.643,3)
    for(const t of side){
      for(let j=0;j<3;j++){
        const u=x+t*(3.227+j*.293),h=2.257-j*.365
        d.block(u,4.351,.369,.161,h,.466,garnet,'metal',.029)
        d.panel(u,4.437,.637,.053,h-.158,j===1?gold:rose,'diffuser')
      }
    }
  }
  for(let j=0;j<3;j++){
    const h=6.037+j*.127,w=6.157-1.343*j
    d.block(0,h,1.133,w,.153,2.808-.162*j,copper,'metal',.067)
    d.panel(0,h+.024,2.541-.081*j,w-.128,.066,j===1?rose:gold,'diffuser')
  }
  for(let i=0;i<28;i++){
    const a=TAU*i/28
    const r=3.026+.377*cos(8*a)
    const p=(r,w)=>[r*sin(a)+w*cos(a),8.947+r*cos(a)-w*sin(a),.749]
    if(i<=11||i>=17)d.rod(p(1.7,0),p(r,0),.047,i%2===0?gold:rose,'diffuser',5)
  }
  cable(d,0,8.947,.707,2.715,2.715,-2.697,2.697,.076,brass,'metal',36)
  d.at(0,6.469,1.721,0,()=>scent(d))
  ribs(ctx,d,0,4.009,6.041,2.191,rose,4)
  // Both windows face Madison, so the long side of their airspace
  // runs along world Z. Leave the lane above the street unobstructed.
  ctx.nav.air(...d.world(0,5.964,1.323),2.776,6.521,22.166)
}

// The florist's wrought-iron bowls carry small fresh-cut sprays under
// the eaves. No greenery crosses the pavement at pedestrian height.
function basket(d,x,y,z,seed){
  const rand=random(seed)
  d.column(x,y,z,.181,.261,pine,'enamel',.524,10)
  d.column(x,y+.257,z,.534,.103,brass,'metal',.533,10)
  for(let i=0;i<6;i++){
    const a=TAU*i/6
    const p=t=>[x+t*.45*cos(a),y+.312*t,z+t*.45*sin(a)]
    d.rod(p(.227),p(1),.024,brass,'metal',5)
    if(i%2===0)d.rod(p(1),[x,y+1.376,z],.016,copper,'metal',4)
  }
  d.rod([x,y+1.327,z],[x,4.858,z],.044,brass,'metal',6)
  d.block(x,4.744,z*.5,.097,.122,z+.158,brass,'metal',.022)
  for(let j=0;j<14;j++){
    const a=(j+rand())*TAU/14,t=.331+rand()*.438
    const b=[x+.211*cos(a),y+.334,z+.263*sin(a)]
    const tip=[x+t*cos(a),y+.173+.344*rand(),z+t*sin(a)]
    frond(d,b,tip,.142,j%2?pine:0x408347)
    if(j%3===0){
      const v=[x+.52*cos(a),y+.537+rand()*.166,z+.521*sin(a)]
      d.rod(b,v,.019,pine,'metal',4)
      petals(d,...v,.17,.622*a,j%2===0)
    }
  }
}

function bouquets(ctx,d){
  // Six tall iris leaves wrap the central fan of three blown flowers.
  const spring=0xc8efbd
  const spray=[[-2.681,8.717,.998,1.244,-.089,false],[.127,9.876,1.261,1.797,.218,true],[2.821,8.551,1.149,1.281,.053,false]]
  for(const [x,y,z,r,t,amber]of spray){
    const stalk=path(10,k=>[x*k+.173*sin(Math.PI*k),5.96+(y-6)*k,z+.082*sin(k*Math.PI)])
    bend(d,stalk,.092,brass,'metal')
    bend(d,stalk.map(([a,b,c])=>[a+.026,b,c+.084]),.033,spring)
    petals(d,x,y,z+.104,r,t,amber)
    d.rod([x,y,z],[x,y,-.241],.109,copper,'metal',6)
  }
  for(const s of side){
    for(let i=0;i<3;i++){
      const tip=[s*(5.562+i*1.983),7.128+i*.451,.622]
      const p=t=>[t*tip[0],6.237+t*(tip[1]-6.237)+.601*sin(t*Math.PI),.731+.133*t]
      const rail=path(17,p)
      for(let j=1;j<rail.length;j++){
        const at=(n,direction)=>[rail[n][0],rail[n][1]+direction*(.478-.092*i)*sin(n*Math.PI/17),rail[n][2]-.135]
        for(const u of side)leaf(d,[rail[j-1],rail[j],at(j,u),at(j-1,u)],u>0?0x3c6a49:0x194137,'enamel')
      }
      bend(d,rail,.027,i===2?spring:gold)
      d.rod(tip,[tip[0],tip[1],-.127],.074,copper,'metal',6)
    }
    const x=s*7.569
    boxSign(d,'fleurs',s,x,5.171,5.382,.895,.644,2)
    for(const k of [1,2,3]){
      const u=(k+.5)*3.017*s
      cable(d,u,2.986,.319,1.207,1.139,.12,Math.PI-.12,.019,brass,'metal',15)
      d.rod([u-1.238,3.011,.32],[u+1.238,3.011,.32],.026,copper,'metal',6)
      const p=(a,t)=>[u+1.179*t*sin(a),2.984+1.081*t*cos(a),.348]
      for(let i=-3;i<=3;i++){
        const a=i*.374
        d.rod(p(a,.167),p(a,.993),.021,i%2?spring:brass,i%2?'diffuser':'metal',4)
      }
      if(k!==2){
        basket(d,u,3.374,1.338,100+s*k)
        awningBox(ctx,d,u,3.226,1.281,1.697,1.716,1.767)
      }
    }
    for(let j=0;j<6;j++){
      const x=(3.328+.442*j)*s,h=1.667-j*.184
      d.block(x,4.822,.472,.298,h,.409,pine,'enamel',.048)
      d.panel(x,4.874,.684,.047,h-.179,j%2?gold:ice,'diffuser')
    }
  }
  for(let j=0;j<3;j++){
    const v=6.121+.158*j,w=4.433-1.086*j
    d.block(0,v,.683,w,.134,1.275,pine,'enamel',.042)
    d.panel(0,v+.034,1.329,w-.24,.051,j===1?ivory:ice,'diffuser')
  }
  for(let i=-11;i<=11;i++){
    const x=i*.274
    d.ball(x,4.039,1.844,.036,.038,.029,i%3?gold:ivory,'diffuser',6)
  }
  ctx.nav.air(...d.world(0,3.896,.929),1.917,.372,6.241)
  ctx.nav.air(...d.world(0,4.737,.906),2.038,7.227,21.337)
}

// The western station corner already has the Night Express engine and
// the jewelled Carlton crest. Keep the reverse approach quieter, with
// repeated window bays and lettering that lead into the station clock.
function depot(ctx,d,id,fine){
  const berth=id==='express',s=berth?1:-1
  if(fine)return counters(d,id,berth?3:2,s)
  const x=(berth?7.846:7.613)*s,c=berth?0xffae68:0x69dfea
  boxSign(d,id,s,x,4.863,5.126,.922,.714,berth?1:3)
  if(berth)ribs(ctx,d,x,3.712,7.737,1.994,c,5)
  else {
    // Cap the existing striped blind without covering its chisel edge.
    d.block(x,4.212,.247,8.671,.167,.393,brass,'metal',.061)
    d.panel(x,4.248,.457,8.474,.071,c,'diffuser')
  }
  for(let k=0;k<6;k++){
    const u=x+s*(.522*k-1.301)
    const h=1.389-.174*Math.abs(k-2.5)
    d.block(u,6.387,.525,.349,h,.398,coal,'enamel',.087)
    d.panel(u,6.427,.73,.099,h-.127,k%2?c:gold,'diffuser')
  }
  for(const t of side)for(let i=0;i<3;i++){
    const u=x+t*(3.137+.319*i),h=3.895-.612*i
    d.block(u,4.469,.294,.182,h,.525,coal,'enamel',.049)
    d.panel(u,4.537,.566,.052,h-.167,i===1?c:gold,'diffuser')
  }
  for(const a of [4.556,6.089]){
    const u=x-s*.121
    d.block(u,a,.536,6.843,.108,.584,copper,'metal',.06)
    d.panel(u,a+.038,.842,6.688,.048,c,'diffuser')
    for(let i=-10;i<=10;i++){
      d.ball(u+.302*i,a+.114,.835,.039,.04,.036,i%3?ivory:c,'diffuser',5)
    }
  }
  ctx.nav.air(...d.world(x,4.166,.553),8.711,4.35,1.184)
}

export function lowerMadison(ctx,d,id,fine){
  if(id==='club'||id==='express')return depot(ctx,d,id,fine)
  if(fine){
    for(const s of side)counters(d,id,0,s)
  }else if(id==='fleurs')bouquets(ctx,d)
  else silk(ctx,d)
}
