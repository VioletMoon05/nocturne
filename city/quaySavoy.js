import { sin,cos,tint, TAU, HALF } from './draft.js'
import { cupolaGlass } from './quayLaylight.js'
import { tailor } from './quayShops.js'
import { filament } from './quayCurrent.js'
import { lamp } from './ornament.js'
import { enamel } from './opalGlass.js'
import { anthemion,brass,bronze,blue,curve,gem,gold,iris,jade,lantern,lily,night,overhead,pallor,pearl,pillar,sides,soot,wine } from './quayCraft.js'

const honey=0xffbb5e,viridian=0x14615c,plum=0x421b32,copper=0x864334
const count=16, z0=1.286, r=3.782
const edge=(k,y,radial=0)=>{
  const a=(k/count-.5)*Math.PI, radius=r+radial
  return [radius*sin(a),y,z0+radius*cos(a)]
}

// Nested bands are modelled all the way around the curved glasshouse,
// right down to the reeded underside one sees from the sidewalk.
function skirting(d,y,height,offset,tone,kind='metal',lip=offset) {
  for(let i=0;i<count;i++) {
    const a=edge(i,y,offset),b=edge(i+1,y,offset),c=edge(i+1,y+height,lip),e=edge(i,y+height,lip)
    d.face([a,b,c,e],tone,kind)
    d.face([[0,y,z0],b,a],tint(tone,.83),kind)
    if(kind!=='shade')d.face([[0,y+height,z0],e,c],tint(tone,.718),kind)
  }
}

function pavilion(ctx,d) {
  const base=10.717, height=3.642
  const arc=(i,v,extra=0)=>{
    const t=v*HALF
    return edge(i,base+height*sin(t),r*(cos(t)-1)+extra)
  }
  for(const [h,k,R,c] of [[10.222,.177,.119,night],[10.4,.072,.224,gold],[10.473,.191,.169,blue],[10.665,.072,.237,brass]])
    skirting(d,h,k,R,c)
  const stops=[0,.148,.31,.478,.627,.842]
  for(let j=0;j<count;j++){
    const cold=j%3===0
    for(let k=0;k<stops.length-1;k++){
      const u=stops[k],v=stops[k+1]
      const A=arc(j,u),B=arc(j+1,u),C=arc(j+1,v),D=arc(j,v)
      const core=arc(j+.5,(u+v)*.5,.041)
      const bright=(j+k)%2===0?0x529e9a:0x288186
      const refraction=cold?0xe0895c:k===1?0x85c5bf:0x498488
      enamel(d,[A,B,core],[0x204055,viridian,refraction])
      enamel(d,[B,C,core],[jade,0x283850,bright])
      enamel(d,[C,D,core],[0x14253b,0x274459,bright])
      enamel(d,[D,A,core],[viridian,0x243651,refraction])
      d.rod(arc(j,u,.071),arc(j+1,u,.071),k===0?.059:.025,copper,'metal',4)
      if(k===1||k===2){
        d.rod(arc(j,u,.065),arc(j+.5,(u+v)*.5,.085),.017,cold?gold:brass,'shade',4)
        d.rod(arc(j+.5,(u+v)*.5,.085),arc(j+1,u,.065),.017,brass,'metal',4)
      }
    }
    const a=edge(j,10.479,.194),b=edge(j+1,10.479,.194),m=edge(j+.5,10.632,.224)
    enamel(d,[a,b,m],[bronze,gold,pearl])
  }
  for(let j=0;j<=count;j++){
    const q=stops.map(v=>arc(j,v,.056))
    d.chain(q,j%4===0?.078:.049,j%2?blue:bronze,'metal',6)
    if(!(j%2))d.chain(stops.map(v=>arc(j,v,.109)),.021,j%4===0?gold:brass,'shade',4)
  }
  // Sealed ends and a slim copper lantern on the apex.
  for(const s of sides){
    const start=s<0?0:count
    for(let i=0;i<stops.length-1;i++){
      const a=arc(start,stops[i]),b=arc(start,stops[i+1])
      const left=[a[0],a[1],-.117],right=[b[0],b[1],-.117]
      d.face(s>0?[a,b,right,left]:[left,right,b,a],blue,'metal')
    }
  }
  for(const [y,s,h,t,c,mat] of [[14.147,1.168,.161,1.09,bronze,'metal'],[14.307,1.016,.114,.845,gold,'metal'],
    [14.417,.805,.905,.754,0xc66742,'shade'],[15.309,.914,.117,.87,brass,'metal'],
    [15.425,.883,.454,.431,0x235860,'metal'],[15.875,.439,.13,.315,bronze,'metal'],[16.003,.167,1.079,.031,gold,'metal']]){
    d.column(0,y,z0,s,h,c,mat,t,12)
  }
  for(let j=0;j<12;j++){
    const a=TAU*j/12
    d.rod([.806*sin(a),14.402,z0+.806*cos(a)],[.765*sin(a),15.31,z0+.765*cos(a)],.065,soot,'metal',6)
  }
  d.ball(0,17.075,z0,.084,.111,.084,pearl,'shade',8)
  lamp(ctx,...d.world(0,14.876,2.102),0xffb861,4.508,.316)
  overhead(ctx,d,0,10.467,2.135,8.051,3.841,4.652)
  overhead(ctx,d,0,14.302,z0,2.32,2.888,2.32)
}

function drum(ctx,d) {
  for(const [y,h,r,c,m,t] of [[5.319,.052,-.176,0xf5ad62,'shade',-.177],[5.371,.101,-.191,bronze,'metal',.134],
    [5.473,.272,.143,0x311627,'marble'],[5.745,.065,.186,gold,'metal'],[5.811,.179,.129,blue,'marble'],
    [5.993,.049,.192,brass,'metal'],[6.042,.16,-.019,plum,'marble']])skirting(d,y,h,r,c,m,t)
  for(let i=0;i<count;i++){
    const q=(v,h,dr=.013)=>edge(i+v,h,dr)
    const glass=[q(0,6.193,-.093),q(1,6.193,-.093),q(1,10.344,-.093),q(0,10.344,-.093)]
    d.face(glass,0x467c9d,'crystal')
    d.rod(q(0,6.123),q(0,10.339),.047,bronze,'metal',5)
    for(const h of [6.772,9.617,9.78])d.rod(q(0,h),q(1,h),.037,h===6.772?brass:bronze,'metal',5)
    const mid=q(.5,9.53,.073)
    for(const j of [0,1]){
      d.rod(q(j,8.92),mid,.035,gold,'metal',5)
      d.rod(q(j,9.568),q(.5,9.99),.041,bronze,'metal',5)
      enamel(d,[q(j,9.756),q(j,10.231),q(.5,10.226),q(.5,9.989)],[viridian,soot,bronze,0xcc8244])
    }
    const vase=[q(0,5.511,.157),q(1,5.511,.157),q(.582,5.692,.179),q(.418,5.692,.179)]
    enamel(d,vase,[bronze,copper,honey,pearl])
    const p=q(.5,5.632,.19)
    d.ball(...p,.044,.046,.042,pearl,'shade',6)
    if(i%4===0)pillar(d,...edge(i,6.04,.179),.127,4.286,iris)
  }
  pillar(d,...edge(count,6.04,.179),.127,4.286,iris)
  const glow=(x,y,z,r)=>lamp(ctx,...d.world(x,y,z),0xffbd79,r,.226,r*1.322,1.461)
  glow(0,5.237,3.483,3.89)
  glow(0,8.85,3.323,3.092)
  overhead(ctx,d,0,5.23,2.681,8.27,5.328,5.24)
  // The back of the interior stands clear of the glass and the shell.
  d.block(0,5.357,.609,7.706,4.961,1.453,iris,'marble')
  for(let j=-4;j<=4;j++) {
    const x=j*.779
    d.block(x,6.212,1.364,.748,3.843,.146,0x491028,'velvet')
    for(let k=-1;k<=1;k++){
      const q=x+k*.241
      enamel(d,[[q-.114,6.325,1.457],[q+.113,6.325,1.457],[q+.113,9.984,1.457],[q-.114,9.984,1.457]],
        [0x321429,0x7a2240,0xa24a3a,0x270c28])
    }
    d.panel(x-.374,6.206,1.515,.031,3.851,bronze,'metal')
  }
  for(const s of sides){
    for(const [h,w,c] of [[5.311,.211,bronze],[5.522,.277,blue],[5.804,.112,brass],[5.911,.238,iris],[10.162,.273,iris],[10.436,.057,gold],[10.506,.209,bronze]]){
      const lip=c===brass?.032:0
      d.block(s*4.655,h,1.162,2.815+lip,w,2.514+lip,c,'metal',.092)
    }
    d.block(s*5.996,6.146,1.156,.152,4.033,2.509,iris,'marble',.056)
    d.at(s*4.947,6.082,1.88,0,()=>{
      for(const x of [-.993,.998])pillar(d,x,0,.436,.164,4.153)
      d.block(0,0,.291,1.952,.213,.18,soot,'marble')
      d.block(0,3.63,.118,1.957,.463,.415,blue,'marble')
      d.panel(0,.171,.252,1.973,3.592,0xa35747,'crystal')
      d.panel(0,.131,-1.546,2.101,3.669,0x761e39,'shade')
      for(let j=-2;j<=2;j++)d.block(j*.348,.167,.296,.048,3.595,.073,bronze,'metal')
      for(const h of [.981,3.22,3.541])d.block(0,h,.323,1.937,.043,.108,brass,'metal')
      d.rod([0,2.126,-.503],[0,3.862,-.503],.027,brass,'metal',5)
      lantern(null,d,0,2.223,-.503,.32)
      anthemion(d,0,3.624,.391,.53,pearl)
      const p=(i,r)=>[.991*cos(i*Math.PI),2.631+.992*sin(i*Math.PI),r>.05?.471:.529]
      for(const r of [.061,.023])d.chain(curve(18,t=>p(t,r)),r,r>.05?bronze:gold,'metal',5)
    })
    overhead(ctx,d,4.929*s,5.294,1.147,2.872,5.478,2.612)
  }
}

function necklace(d) {
  const z=2.618
  d.rod([0,9.216,z],[0,10.38,z],.047,bronze,'metal')
  for(const [h,r,k,t,c] of [[9.574,.325,.738,.169,brass],[9.417,.623,.219,.361,bronze],
   [9.33,1.157,.124,.649,brass],[9.027,1.041,.324,1.08,0xffcf8a],[8.964,1.11,.092,1.159,bronze],
   [8.69,.764,.294,.788,0xf09762],[8.592,.79,.086,.826,gold],
   [8.329,.373,.304,.523,0xffdb98],[8.179,.234,.166,.412,bronze],[8.083,.046,.121,.251,brass]])
    d.column(0,h,z,r,k,c,c===bronze||c===brass||c===gold?'metal':'shade',t,22)
  for(let j=0;j<23;j++) {
    const a=TAU*j/23
    const p=(r,y)=>[r*cos(a),y,z+r*sin(a)]
    d.rod(p(1.124,9.418),p(.241,9.967),.017,brass,'metal',4)
    const y=8.671+.084*cos(6*a)
    d.rod(p(1.017,8.995),p(.994,y),.023,j%2?honey:pearl,'shade',5)
    filament(d,'savoy',j*.184,()=>d.ball(...p(.994,y),.036,.093,.036,j%2?gold:pallor,'shade',5))
  }
  for(const side of sides){
    const x=side*2.617
    d.column(x,6.231,2.312,.268,.523,soot,'metal',.492,9)
    d.column(x,6.728,2.312,.491,.061,brass,'metal',.501,9)
    for(let j=0;j<12;j++) {
      const a=j*2.397
      const pt=(u,b)=>[x+.721*u*cos(a)+b*sin(a),6.7+(1.583-.067*j)*u+.462*sin(Math.PI*u),2.31+.692*u*sin(a)-b*cos(a)]
      const blade=[pt(0,0),pt(.632,.153),pt(1,0),pt(.677,-.198)]
      d.face(blade,j%2?0x092524:0x1a3d35,'shade')
      d.chain([blade[0],pt(.636,0),blade[2]],.014,0x2b4f41,'metal',4)
    }
  }
}

function terrace(d){
  for(let j=0;j<count;j++){
    const p=(a,y,z=.255)=>edge(j+a,y,z)
    d.rod(p(0,6.006),p(0,6.995),.031,bronze,'metal',5)
    for(const h of [6.111,6.87,6.967])d.rod(p(0,h),p(1,h),.025,h>6.88?gold:brass,'metal',4)
    for(const s of sides){
      const blossom=curve(11,t=>p(.5+s*(.147+.17*cos(3.887*t)),6.648-.217*sin(3.887*t),.261))
      d.chain([p(.5,6.158),...blossom],.017,s>0?gold:brass,'metal',4)
    }
    const a=(j+.5)*Math.PI/count-HALF
    d.at(...p(.5,6.322,.284),a,()=>gem(d,0,0,0,.082,.184,j%2===0?jade:pearl))
    d.rod(p(0,5.229,-.17),[0,5.223,1.285],.041,bronze,'metal',5)
    const q=p(.5,5.272,-.366)
    d.column(...q,.058,.117,0xffd98c,'shade',.073,7)
  }
  for(const f of [1.413,1.997,2.733,3.437]){
    d.chain(curve(32,t=>edge(t*count,5.27,f-r)),.019,bronze,'metal',4)
  }
}

export function savoy(ctx,d,detail){
  if(detail){
    tailor(ctx,d)
    terrace(d)
    cupolaGlass(d,edge,r)
    necklace(d)
    return
  }
  drum(ctx,d)
  pavilion(ctx,d)
  for(const s of sides){
    const x=s*9.298
    pillar(d,x-.907,5.614,.621,.166,6.921)
    pillar(d,x+.907,5.614,.621,.166,6.921)
    d.block(x,5.606,.317,2.234,.172,1.416,blue,'marble',.14)
    d.block(x,5.772,.365,2.179,.117,1.527,bronze,'metal',.139)
    d.block(x,12.504,.349,2.259,.167,1.426,bronze,'metal',.13)
    d.column(x,12.673,.475,.819,.518,iris,'marble',.557,10)
    d.column(x,13.186,.475,.555,.156,brass,'metal',.614,10)
    lily(ctx,d,x,14.178,.475,.457)
    // Fishtail banners, folded away from the illuminated blade.
    for(let j=0;j<13;j++){
      const q=(k,v)=>{
        const t=k/13,a=t-.5
        return [x+1.486*a,12.322-v*(4.867-.94*Math.abs(a)),.87+.178*cos(t*17)+.182*sin(4.1*v+2*t)]
      }
      for(let k=0;k<5;k++){
        const a=k/5,b=(k+1)/5
        d.face([q(j,b),q(j+1,b),q(j+1,a),q(j,a)],tint(wine,1+.441*cos(j*1.39)),'velvet')
      }
      d.rod(q(j,1),q(j+1,1),.034,gold,'metal',4)
    }
    d.rod([x-1.05,12.382,.991],[x+1.05,12.382,.991],.065,brass,'metal')
    d.rod([x,5.731,.76],[x,6.337,.76],.072,bronze,'metal')
    lantern(ctx,d,x,6.917,.76,.284,pearl)
    anthemion(d,x,9.378,1.186,.774,gold)
    overhead(ctx,d,x,5.547,.619,2.329,9.281,1.362)
  }
}
