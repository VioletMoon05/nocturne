import { vaultBounce } from './brindleLamps.js'
import * as THREE from 'three'
import { Draft, sin, cos, HALF, TAU, tint, random } from './draft.js'
import { WALK } from './navigation.js'
import { openingTime } from './movement.js'
import { latePress, paste, cutUV } from './lanewaysPress.js'
import { phonograph } from './lanewaysEcho.js'

const iron=0x1c1a24,slate=0x2b3547,steel=0x596062,black=0x100e18
const red=0x8d1b27,brass=0x9e6439,copper=0x673c31,gold=0xeeb25a
const bottle=0x234445,cream=0xffd28a,auburn=0x914833
const pair=[-1,1]

function round(d,x,y,z,r,col,sides=16,h=.029){
  d.rod([x,y,z-h],[x,y,z],r,col,'brass',sides,r,true)
}
function wheel(d,x,y,z,r,c,spokes=6){
  const rim=[]
  for(let k=0;k<=24;k++){
    const a=k*TAU/24
    const pt=[x+r*cos(a),y+r*sin(a),z]
    rim.push(pt)
    if(k<24&&k%(24/spokes)===0)d.rod([x,y,z-.022],pt,.072*r,c,'brass',4,.043*r)
  }
  d.chain(rim,.073*r,c,'brass',5)
  round(d,x,y,z+.042,r*.184,brass,8,.083)
  round(d,x,y,z+.054,r*.114,steel,6)
}
function meter(d,x,y,z,r,a){
  round(d,x,y,z-.014,r*1.173,iron,16,.124)
  round(d,x,y,z-.004,r*1.069,brass,16)
  paste(d,'meter',x,y-r,z,r*2,r*2)
  d.rod([x,y,z+.003],[x+r*.761*cos(a),y+r*.761*sin(a),z+.003],r*.028,red,'brass',4,r*.009)
  round(d,x,y,z+.011,r*.068,gold,7,.015)
}
function bracket(d,x,y,z){
  d.chain([[x,y,.06],[x,y,z-.121],[x,y-.027,z-.045],[x,y-.079,z],[x,y-.166,z]],.026,copper,'brass',6)
  d.rod([x,y-.351,.056],[x,y,z-.122],.014,brass,'brass',4)
  d.column(x,y-.257,z,.216,.121,iron,'brass',.06,9)
  d.column(x,y-.279,z,.223,.022,brass,'brass',.223,10)
  d.ball(x,y-.318,z,.086,.08,.086,cream,'lamp',7)
}
function blade(ctx,d,u,side,faces){
  // Brindle's garnet can be sighted from both directions along Crown.
  d.at(u,0,.831,0,()=>{
    const south=side>0
    ctx.nav.wall(...d.world(0,3.272,0),.283,2.991,south?1.095:1.424)
    for(const y of [3.606,5.687]){
      d.block(0,y,-.159,.072,.082,1.276,iron,'brass')
      d.rod([0,y+.459,-.722],[0,y+.081,.314],.027,copper,'brass',5)
      d.block(0,y-.153,-.733,.176,.586,.131,brass,'brass')
    }
    if(south) {
      d.block(0,3.434,0,.179,2.624,.824,red,'brass',.038)
      for(const k of pair){
        d.block(0,3.478,k*.387,.182,2.532,.046,brass,'brass')
        d.block(0,3.614,k*.422,.149,2.219,.034,iron,'brass')
        d.block(0,3.71,k*.446,.052,2.045,.022,0xff4931,'lamp')
        d.at(k*.097,0,0,k*HALF,()=>paste(d,'blade',0,3.471,.004,.742,2.556))
      }
      for(let k=0;k<3;k++)for(const y of [3.395-.057*k,6.023+.057*k]){
        d.block(0,y,0,.266,.053,.954-.234*k,k===1?red:brass,'brass',.042)
      }
      ctx.glow(...d.world(0,4.92,.469),0xff2634,2.881,.281,'plate')
    }else{
      d.rod([-.079,4.583,0],[.079,4.583,0],.693,iron,'brass',24,.691,true)
      for(const k of pair)d.at(k*.085,0,0,k*HALF,()=>{
        round(d,0,4.586,.029,.62,brass,24,.046)
        paste(d,'clock',0,3.997,.033,1.178,1.178)
        faces.push({center:d.world(0,4.586,.041),sign:d.s})
        round(d,0,4.586,.065,.041,copper,8,.038)
        for(let i=0;i<8;i++){
          const a=i*TAU/8
          round(d,.648*cos(a),4.586+.648*sin(a),.056,.029,steel,6)
        }
        for(const y of [3.879,5.283])d.block(0,y,.009,.621,.053,.109,brass,'brass',.016)
      })
      d.column(0,3.658,0,.041,.279,brass,'brass',.024,6)
      bracket(d,0,5.667,.39)
    }
  })
}
function outside(ctx,d,gate,faces){
  const {r,side}=gate,south=side>0
  d.at(gate.x,0,side*13,south?0:Math.PI,()=>{
    blade(ctx,d,-r-.469,side,faces)
    const h=south?1.328:1.047
    // The top of the opening is a fan of hollow brass reeds.
    const p=(a,z)=>[r*.98*cos(a),3.346+h*.969*sin(a),z]
    const edge=south?.343:.389
    const y=p(edge,0)[1],w=p(edge,0)[0]
    const arc=[]
    for(let j=0;j<=24;j++){
      const a=edge+(Math.PI-2*edge)*j/24
      arc.push(p(a,.097))
      if(j%2)continue
      d.rod([0,y,.075],p(a,.075),.023,j%4?slate:brass,'brass',5)
      if(j%4===2)d.ball(...p(a,.106),.034,.042,.034,gold,'brass',5)
    }
    d.chain(arc,.039,copper,'brass',4)
    d.block(0,y-.021,.077,w*2,.043,.089,iron,'brass')
    d.block(0,y-.042,.109,w*2,.018,.032,gold,'brass')
    round(d,0,y,.133,.244,iron,12)
    round(d,0,y,.143,.218,brass,12)
    round(d,0,y,.151,.176,south?0xb81c26:bottle,12)
    d.face([[-.108,y,.157],[0,y-.147,.157],[.108,y,.157],[0,y+.147,.157]],0xffc989,'lamp')
    for(const s of pair){
      if(south&&s===1)continue
      const end=12.089-gate.x*s*side,w=end-r
      const n=Math.max(2,Math.round(w/3.22)),bay=w/n
      for(let k=0;k<n;k++){
        const x=s*(r+(k+.5)*bay)
        bracket(d,x,3.664,.671)
        ctx.nav.wall(...d.world(x,3.227,.598),.449,.481,.611)
        if(k===n-1)continue
        d.block(x,.417,.243,bay-.764,.063,.312,brass,'brass',.014)
        for(let j=0;j<7;j++)d.block(x+(j-3)*(bay-.867)/7,.459,.352,.021,.371,.024,iron,'brass')
        d.block(x,.816,.35,bay-.827,.029,.043,copper,'brass')
      }
      // Insulated cables loop under the lower cornice.
      const cable=[]
      for(let i=0;i<=15;i++){
        const t=i/15
        cable.push([s*(r+.234+t*(w-.418)),5.989-.582*Math.abs(sin((n-1)*Math.PI*t)),.29])
      }
      d.chain(cable,.021,black,'brass',4)
    }
  })
}

// Both faces follow the city clock, including its midnight winding.
function dial(ctx,group,mats,faces){
  const d=new Draft(mats,'Brindle Lane • dispatch clock'),arms=[]
  for(const {center:[x,y,z],sign} of faces)for(const minute of [false,true]){
    const w=minute?.022:.036,h=minute?.469:.331
    const hand=[[-w,-.063],[w,-.063],[w,h*.85],[0,h],[-w,h*.85]]
    const offset=x+(minute?.006:0)*sign
    const index=d.batch('brass').p.length
    d.face(hand.map(([u,v])=>[offset,y+v,z-sign*u]),black,'brass')
    arms.push({index,y,z,sign,hand,period:minute?3600:43200})
  }
  const geometry=d.finish(group).children[0].geometry
  const attr=geometry.attributes.position
  geometry.boundingSphere.radius+=.57
  attr.setUsage(THREE.DynamicDrawUsage)
  let last=-1
  return ()=>{
    const t=Math.floor(ctx.clock.elapsed+openingTime)
    if(t===last)return
    last=t
    for(const {index,y,z,sign,hand,period} of arms){
      const angle=TAU*t/period
      let j=index
      for(const [u,v] of hand){
        attr.array[j+1]=y+v*cos(angle)-u*sin(angle)
        attr.array[j+2]=z-sign*(u*cos(angle)+v*sin(angle))
        j+=3
      }
    }
    attr.needsUpdate=true
  }
}

function louvre(d,x,y,z,w,h){
  d.block(x,y,z-.02,w+.109,h+.068,.079,iron,'brass',.023)
  d.panel(x,y+.02,z+.023,w,h-.037,0xe9893c,'lamp')
  for(let j=0;j<11;j++)d.block(x+w*(j-5)/11,y,z+.042,.028,h,.057,black,'brass')
  for(const t of [0,.49,1])d.block(x,y+h*t-.022,z+.052,w+.087,.043,.067,t===0?copper:iron,'brass')
}
function service(ctx,d,gate){
  const {r,side}=gate
  d.at(gate.x,0,side*9.6185,side>0?0:Math.PI,()=>{
    for(const s of pair)d.at(s*r,0,0,-s*HALF,()=>{
      const slot=s<0?-1.828:.702
      louvre(d,slot,.393,.237,1.234,.276)
      ctx.glow(...d.world(slot,.52,.312),0xff8828,1.485,.159,'sconce')
      if(s<0){
        for(const y of [.518,.823,2.287,2.591,3.094]){
          d.column(-.47,y,.246,.119,.054,brass,'brass',.119,8)
          d.column(-.201,y,.282,.079,.054,slate,'brass',.079,8)
        }
        meter(d,-.416,1.763,.361,.198,side>0?.661:2.356)
        wheel(d,-.51,1.138,.349,.159,red,6)
        d.block(-.405,2.057,.321,.434,.162,.061,iron,'brass',.018)
        paste(d,'arrow',-.404,2.071,.356,.394,.134)
        for(const t of pair){
          d.block(-1.838+t*.552,.819,.158,.043,1.886,.047,copper,'brass')
          round(d,-1.838+t*.55,2.66,.193,.033,gold,6)
        }
      }else{
        d.block(1.946,.552,.089,.982,.734,.152,bottle,'brass',.027)
        d.block(1.946,1.244,.145,1.056,.054,.116,iron,'brass',.011)
        for(let j=-1;j<=1;j++){
          d.block(1.946+.293*j,.622,.17,.264,.55,.031,slate,'brass')
          for(let k=0;k<4;k++)d.block(1.946+.293*j,1.014+.035*k,.193,.192,.016,.019,iron,'brass')
          d.block(1.946+.293*j,.716,.198,.137,.047,.035,brass,'brass')
        }
        d.block(1.551,.706,.221,.181,.286,.026,wireTone,'brass',.011)
        paste(d,'manifest',1.551,.714,.241,.167,.27)
        d.block(1.554,.95,.249,.076,.049,.028,gold,'brass')
      }
    })
    for(const s of pair){
      const line=[]
      for(let j=0;j<=18;j++){
        const t=j/18
        line.push([s*(r-.356-.329*sin(Math.PI*t)),4.374-.743*Math.abs(sin(2*Math.PI*t)),-3.19+6.39*t])
      }
      d.chain(line,.023,iron,'brass',5)
      for(const z of [-1.714,1.514])d.rod([s*(r-.575),4.227,z],[s*(r-.575),3.701,z],.021,copper,'brass',5)
    }
  })
}
const wireTone=0x79432b

function stevedore(ctx,d){
  // A rain fly with a weighted, uneven edge. It breaks over the nearest
  // crate corner, short of the destination stencilled on the timber.
  d.at(4.85,1.733,-4.992,0,()=>{
    const profile=[[-.206,.058],[.21,.089],[.334,.071],[.393,.016],[.409,-.131],[.43,-.261]]
    const p=(i,k)=>{
      const [z,h]=profile[k],a=i/12
      const fold=.023*cos(i*2.12)+.01*sin(7*a+k)
      return [.921*a-.462,h+fold+(k===5?.18*a:0),z+fold]
    }
    for(let k=0;k<5;k++)for(let i=0;i<12;i++){
      const c=tint(i===2||i===10?0xa98b54:0x37595a,.81+.19*cos(i*2.19))
      d.face([p(i,k),p(i+1,k),p(i+1,k+1),p(i,k+1)],c,'brass')
    }
    const edge=Array.from({length:13},(_,i)=>p(i,5))
    d.chain(edge,.009,0x987553,'brass',4)
    for(const i of [1,6,11]){
      const [x,y,z]=edge[i]
      round(d,x,y+.019,z+.009,.013,brass,6,.021)
    }
    for(const s of pair){
      const x=.326*s
      d.chain([[x,.088,-.197],[x,.126,.16],[x,.074,.383],[x,-.056,.436]],.012,wireTone,'brass',4)
    }
  })
  ctx.nav.wall(...d.world(4.85,1.72,-4.992),1.05,.152,.736)
  // Storm lamp and coil of line on two cask heads, with the guard wires
  // standing clear of the hot chimney. Its amber comes from the glass.
  d.at(5.159,.802,-4.099,-.827,()=>{
    for(const [y,r,h,s,c] of [[0,.134,.046,.152,iron],[.046,.152,.061,.101,copper],
      [.108,.114,.034,.144,brass],[.142,.109,.077,.121,0xff983e],
      [.219,.121,.204,.074,0xffd27b],[.424,.091,.026,.139,brass],
      [.45,.139,.081,.064,iron],[.533,.064,.04,.06,copper]]){
      d.column(0,y,0,r,h,c,y>.14&&y<.42?'lamp':'brass',s,10)
    }
    for(const s of pair){
      d.chain([[s*.083,.081,0],[s*.164,.19,0],[s*.164,.431,0],[s*.081,.501,0]],.019,steel,'brass',6)
      d.rod([s*.082,.148,.111],[-s*.058,.417,.097],.007,brass,'brass',4)
    }
    const handle=[]
    for(let j=0;j<=10;j++)handle.push([.168*cos(j*Math.PI/10),.407+.349*sin(j*Math.PI/10),0])
    d.chain(handle,.009,iron,'brass',4)
    d.panel(0,-.365,.164,1.201,1.318,0x873c15,'bloom',[[0,0],[1,0],[1,1],[0,1]])
  })
  ctx.nav.wall(...d.world(5.159,.791,-4.099),.358,.776,.358,true)
  const line=[]
  for(let j=0;j<=68;j++){
    const a=j*TAU/17,r=.19+.029*cos(1.39*a)
    line.push([5.803+r*cos(a),1.012+.00227*j,-4.38+r*sin(a)])
  }
  line.push([6.074,1.017,-4.227],[6.166,.983,-4.174],[6.144,.569,-4.196])
  d.chain(line,.024,0x986641,'brass',4)
}

// Riveted hoist, chain slack and lifting eyes. These sit over the existing
// cage and above the cold-room visor, clear of the route between the arches.
function gantry(d) {
  d.at(1.417,3.564,-.756,0,()=>{
    for(const s of pair) {
      d.block(0,.116,s*.859,2.264,.119,.141,iron,'brass')
      d.block(0,.249,s*.859,2.324,.047,.189,brass,'brass')
      d.rod([s*.94,.26,.853],[s*.292,1.344,.211],.079,bottle,'brass',4)
      d.rod([s*1.06,1.397,-.856],[s*.624,.353,.733],.051,copper,'brass',4)
      for(let j=-5;j<=5;j++)round(d,j*.186,.174,.949,.027,steel,6)
      d.column(s*.664,.433,.64,.034,2.369,iron,'brass',.034,6)
    }
    round(d,0,.791,.52,.197,bottle,12,1.111)
    for(const z of [.302,.621]){
      wheel(d,0,.791,z,.612,brass,8)
      wheel(d,0,.791,z-.063,.529,iron,8)
    }
    round(d,0,.791,.72,.142,auburn,10,.303)
    round(d,0,.791,.749,.086,gold,8)
    // The old release pulls down around the sprocket in a slack loop.
    const loops=[]
    for(let i=0;i<=18;i++){
      const t=i/18
      loops.push([.698+.342*t,1.347-.89*sin(Math.PI*t),.944])
    }
    d.chain(loops,.016,copper,'brass',4)
    for(let i=1;i<18;i+=2)d.ball(...loops[i],.031,.038,.025,steel,'brass',5)
    for(const s of pair){
      const x=s*1.113
      for(let i=0;i<4;i++)d.block(x-.031*s,-3.257+.461*i,.996,.173,.235,.067,i%2?wireTone:brass,'brass')
      for(const y of [-2.921,-2.087,-1.237,-.611]){
        d.block(x,y,.983,.211,.098,.079,slate,'brass',.029)
        round(d,x,y+.05,1.041,.031,steel,6)
      }
    }
    d.block(-1.072,-2.166,.994,.186,.747,.061,iron,'brass')
    for(let j=0;j<3;j++){
      round(d,-1.072,-1.974+.181*j,1.034,.068,brass,10)
      round(d,-1.072,-1.974+.181*j,1.044,.046,j===2?red:slate,9)
    }
  })
  d.at(2.016,3.418,-5.683,0,()=>{
    for(const z of [-.436,.432]){
      d.block(0,0,z,5.541,.136,.137,iron,'brass')
      d.block(0,.108,z,5.659,.051,.158,copper,'brass')
    }
    for(let j=0;j<23;j++){
      const x=(j-11)*.238
      d.block(x,.156,0,.207,.06,1.041,j%3?slate:steel,'brass')
      d.block(x,.209,.432,.026,.694,.034,iron,'brass')
      if(j%6===0){
        d.rod([x,.003,.463],[x,-.422,-.358],.032,brass,'brass',4)
        round(d,x,.059,.514,.028,steel,6)
      }
    }
    for(const h of [.45,.872])d.block(0,h,.428,5.394,.06,.068,h>.5?brass:iron,'brass')
    for(const s of pair)d.block(s*2.618,.859,0,.046,.052,.898,brass,'brass')
    for(const x of [2.576,3.149]){
      d.block(x,-1.599,.538,.051,2.938,.073,iron,'brass')
      for(const y of [-1.398,1.231])d.rod([x,y,.532],[x,y,-.237],.026,copper,'brass',4)
    }
    for(let j=0;j<11;j++)d.rod([2.579,-1.527+.271*j,.541],[3.153,-1.527+.271*j,.541],.026,steel,'brass',5)
    d.block(.832,-.057,.067,1.739,.053,.298,iron,'brass')
    d.block(.832,-.062,.067,1.572,.008,.192,cream,'lamp')
  })
  // The service line runs over the outboard end of the wash house.
  d.at(-4.931,0,5.653,Math.PI,()=>{
    for(const s of pair)d.rod([s*1.496,5.152,-.434],[s*1.491,5.694,.174],.034,brass,'brass',5)
    wheel(d,1.495,5.347,.043,.211,brass,6)
    wheel(d,-1.495,5.347,.043,.211,iron,6)
    const fall=[]
    for(let i=0;i<=12;i++)fall.push([1.288+.41*i/12,5.344-1.561*sin(Math.PI*i/12),.019])
    d.chain(fall,.014,wireTone,'brass',4)
  })
}

// A gust from the extractor travels along the hems. Fixed clothes pegs,
// shoulders and rope keep the load under tension as the loose edges move.
function washing(ctx,root,mats) {
  const d=new Draft(mats,'Brindle Lane • laundry')
  const cord=x=>5.342-.271*(1-(x/1.495)**2)
  const rope=Array.from({length:25},(_,i)=>[-1.496+i*.12467,cord(-1.496+i*.12467),0])
  d.chain(rope,.015,0x94785d,'brass',4)
  const r=random(3277)
  const bottom=[]
  const b=d.batch('brass')
  for(const [x,w,h,col,shirt] of [[-1.175,.341,.823,0xb0474a],[-.573,.744,1.091,0xe5cfac,1],
    [.111,.332,.731,0x8b9984],[.416,.172,.49,0x631f2c],[.934,.704,1.066,0xbfb4a1,1]]){
    const y=cord(x)-.012
    for(const s of pair){
      const a=x+s*w*.296
      d.block(a,cord(a)-.074,.021,.029,.131,.033,0xc79b63,'brass')
      d.rod([a,cord(a)-.013,.027],[x,y-.108,.033],.007,iron,'brass',4)
    }
    const start=b.p.length/3,cols=shirt?12:7
    for(let i=0;i<=cols;i++){
      const a=i/cols-.5
      const sleeve=shirt&&Math.abs(a)>.351
      const length=h*(sleeve?.473:1)+r()*.046
      for(let j=0;j<=6;j++){
        const u=j/6,v=u**1.5
        const width=.93+.16*u-(shirt&&j===0?.32:0)
        const z=.036*cos(i*1.864+u*.744)+.09*v+.012*sin(u*7.553)
        const tone=(.724+.259*cos(i*1.994+u))*(j===6?.684:1)*(i%3||shirt?1:.624)
        d.vertex(b,x+a*w*width,y-length*u-(j===0?.062*Math.abs(a):0),z,.131*sin(i*1.861),.083,.973,tint(col,tone),a+.5,u)
        if(j)bottom.push([b.p.length-1,z,v,x+a*w])
        if(!i||!j)continue
        const k=start+i*7+j
        b.i.push(k-8,k-7,k-1,k-7,k,k-1)
      }
    }
  }
  const group=d.finish(root)
  group.position.set(-4.931,WALK,-42.304)
  group.rotation.y=Math.PI
  const cloth=group.children[0].geometry.attributes.position
  cloth.setUsage(THREE.DynamicDrawUsage)
  return (t,inside)=>{
    group.visible=inside
    if(!inside)return
    for(const [i,z,v,x] of bottom)cloth.array[i]=z+v*(.058*cos(t*1.8+x*3.347)+.033*sin(t*3.615-x*4.481))
    cloth.needsUpdate=true
  }
}

// The parcels and return slips all sit on already solid packing cases.
function cargo(d,ctx){
  d.at(3.626,.576,1.799,-.078,()=>{
    const w=.767,h=.296,b=.497
    d.block(0,0,0,w,h,b,0x986139,'brass',.035)
    for(const s of pair){
      d.block(.189*s,.003,0,.018,h+.014,b+.024,0x54211c,'brass')
      d.face([[s*.351,.01,.248],[s*.167,.156,.248],[s*.351,h-.007,.248]],0x73472f,'brass')
    }
    d.block(0,.134,0,w+.012,.017,b+.043,0xb0794f,'brass',.013)
    paste(d,'fragile',0,.062,.276,.341,.179)
    d.block(.133,h+.005,0,.29,.012,.346,0x9b5441,'brass')
    const u=.124,v=h+.02
    const corner=(x,z)=>[u+x,v+.011*z,z]
    d.face([corner(-.143,.162),corner(.143,.162),corner(.143,-.162),corner(-.143,-.162)],
      0xe5c7a9,'notice',[[0,0],[1,0],[1,1],[0,1]].map(([x,y])=>cutUV('manifest',x,y)))
    d.rod([-.228,h+.03,-.239],[-.228,h+.03,.226],.012,copper,'brass',5)
    d.column(-.228,h+.03,.074,.047,.021,red,'brass',.036,9)
  })
  ctx.nav.wall(...d.world(3.626,.572,1.799),.842,.374,.594)
  d.at(3.626,1.164,.946,.041,()=>{
    for(let k=0;k<3;k++){
      d.at(.007*k,.052*k,.002*k,-.127+.041*k,()=>{
        d.block(0,0,0,.592,.052,.445,k===1?bottle:0xbba17a,'brass',.024)
        for(const x of pair)d.block(.212*x,0,0,.021,.058,.456,0x6a3731,'brass')
      })
    }
    for(const x of [-.114,.067,.251]){
      d.column(x,.158,.057,.041,.093,0x80452b,'brass',.041,7)
      d.column(x,.171,.057,.043,.058,x>0?red:0xe2c691,'brass',.044,7)
      d.column(x,.252,.057,.048,.009,brass,'brass',.048,7)
    }
  })
  ctx.nav.wall(...d.world(3.626,1.154,.946),.654,.299,.55)
  d.at(1.417,0,-.756,0,()=>{
    paste(d,'timber',-.437,.268,.694,.787,.532,0x9c8e85)
    // A curling manifest pinned under a nail. The upper rail stays readable.
    d.at(-.086,1.214,.731,-.088,()=>{
      for(let j=0;j<6;j++){
        const pt=(x,i)=>[(x-.5)*.181+.026*i/6,.285*i/6-.141,.04*(1-i/6)**2]
        d.face([pt(0,j),pt(1,j),pt(1,j+1),pt(0,j+1)],0xcfad87,'notice',
          [cutUV('manifest',0,j/6),cutUV('manifest',1,j/6),cutUV('manifest',1,(j+1)/6),cutUV('manifest',0,(j+1)/6)])
      }
      round(d,-.034,.118,.013,.012,brass,6)
    })
    // Honeycomb under the cage, clear of its front toe plate.
    louvre(d,0,.031,1.046,1.834,.137)
  })
  // A service grille under the cold-room shutter, copper drops, hose and key.
  d.at(1.68,0,-6.237,0,()=>{
    for(const s of pair)louvre(d,s*.766,.117,.28,1.246,.284)
    d.block(0,1.161,.268,.862,.056,.051,iron,'brass')
    round(d,0,1.173,.323,.071,gold,9)
    d.block(0,1.036,.311,.112,.098,.057,brass,'brass',.018)
    for(let j=0;j<4;j++){
      const loop=[]
      for(let i=0;i<=18;i++){
        const a=TAU*i/18
        loop.push([-1.44+(.212+j*.017)*sin(a),1.464+(.356+j*.016)*cos(a),.25+j*.018])
      }
      d.chain(loop,.022,j%2?bottle:slate,'brass',4)
    }
    d.rod([-1.421,1.898,.112],[-1.421,1.898,.362],.034,brass,'brass',5)
    d.rod([-1.211,1.213,.29],[-1.044,.699,.297],.021,bottle,'brass',5)
    d.rod([-1.047,.731,.297],[-1.025,.591,.299],.038,gold,'brass',6,.018)
  })
  d.at(7.5,0,-4.012,-HALF,()=>{
    paste(d,'steam',0,4.184,.161,2.412,1.569,0xd8ac7f)
    for(const s of pair)d.block(s*.673,4.297,.213,.036,1.445,.042,copper,'brass')
  })
  for(const [x,z,w] of [[3.68,1.43,1.16],[4.416,-4.882,1.784],[5.613,-4.28,.899],[-5.922,3.928,.902]]){
    d.disc(x,.026,z,w,.882,0x090817,'shadow',16)
  }
}

export function lateShift(ctx,parent,mats,gates){
  const set={...mats,notice:ctx.ink(0xffffff,{map:latePress(),vertexColors:true,emissive:.27}),
    brass:ctx.ink(0xffffff,{lit:.613,rim:.208,metal:.489,emissive:.137,side:THREE.DoubleSide,vertexColors:true})}
  const root=new THREE.Group()
  root.name='Brindle Lane • memory'
  parent.add(root)
  const batch=(name,draw)=>{
    const d=new Draft(set,'Brindle Lane • '+name)
    d.at(0,WALK,-48,0,()=>draw(d))
    return d.finish(root)
  }
  const faces=[]
  const entries=gates.map(gate=>batch(gate.side>0?'garnet':'weigh house',d=>outside(ctx,d,gate,faces)))
  const setClock=dial(ctx,entries[1],set,faces)
  const servicePipes=batch('steam main',d=>{for(const gate of gates)service(ctx,d,gate)})
  let play
  const details=batch('night shift',d=>{
    gantry(d)
    vaultBounce(d)
    ctx.nav.wall(...d.world(1.417,3.574,-.756),2.452,1.534,2.031)
    ctx.nav.wall(...d.world(2.016,3.362,-5.683),5.623,1.063,1.074)
    ctx.nav.wall(...d.world(4.88,1.81,-5.156),.649,2.929,.098)
    cargo(d,ctx)
    stevedore(ctx,d)
    d.at(1.417,0,-.756,0,()=>{play=phonograph(ctx,d,root)})
  })
  const breeze=washing(ctx,root,set)
  for(const mesh of root.children)if(!entries.includes(mesh))ctx.reflectionLimits.push({mesh})
  for(const mesh of entries)ctx.reflectionLimits.push({mesh,x:0,z:-48,range:36})
  ctx.updates.push((dt,t,people)=>{
    const eye=ctx.camera.position,x=eye.x,z=eye.z+48
    const dist=x*x+z*z+eye.y*eye.y
    root.visible=eye.y<25&&dist<69**2
    if(!root.visible&&root.userData.play===0)return
    const inside=eye.y<8&&Math.abs(x)<13&&Math.abs(z)<15
    // A visitor looking out through a barrel vault sees the reverse of
    // its fanlight all the way back to the court.
    entries[0].visible=inside||z>11.719
    entries[1].visible=inside||z< -11.719
    if(entries[1].visible)setClock()
    const mouth=eye.y<11&&Math.abs(z)>11&&Math.abs(x)<15
    servicePipes.visible=inside||mouth&&dist<29**2
    const yard=inside||mouth&&dist<34**2
    details.visible=yard
    breeze(t,yard)
    play(dt,t,people?.hero?.position||eye,dist,yard)
  })
}
