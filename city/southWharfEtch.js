import { sin, cos, HALF, TAU, tint } from './draft.js'
import { bronze, copper, brass, iron, navy, coal, verdigris, amber, ice, pearl, sides } from './southWharfAlloy.js'

// A billfish cast in separate slivers of silvered copper. The section
// of the fish changes along a bent spine. As the camera passes below,
// the slivers turn from petrol blue on the back to pale gold underneath.
export function marlin(d){
  const spine=t=>.43+1.523*t-3.661*t*t
  const p=(t,k)=>{
    const span=.136+.997*Math.pow(sin(t*Math.PI),.697)*(1.416-.916*t)
    return [-4.397+8.867*t,spine(t)+k*span,.866+span*.701*(1.-k*k)]
  }
  const paint=[0xb4fff1,0x5fd3d9,0x2a969e,0x1f455f,0x264067]
  const stops=[-1,-.681,-.231,.187,.63,1]
  const count=16
  for(let j=0;j<count;j++){
    const t=j/count,u=(j+1)/count
    for(let k=0;k<5;k++){
      const a=stops[k],b=stops[k+1]
      d.face([p(t,a),p(u,a),p(u,b),p(t,b)],tint(paint[k],j%3===2?.937:1.019),k<2?'glass':'screw')
    }
    d.rod(p(t,.187),p(u,.187),.036,pearl,'wake',5)
    for(const s of sides)d.rod(p(t,s),p(u,s),.044,s===1?ice:brass,s===1?'bulb':'bronze',5)
    if(j>4&&j<14){
      const tip=p(t+.019,.713),mid=p(t-.021,.34),base=p(t+.02,-.176)
      tip[2]+=.037;mid[2]+=.041;base[2]+=.023
      d.chain([tip,mid,base],.036,ice,'screw',4)
      d.boss(...mid,.071,amber,'bulb',5)
    }
  }
  // Serrated sail, swept caudal fin and long bill are individually cut.
  for(let j=0;j<11;j++){
    const a=.223+.043*j,b=a+.052
    const point=t=>[p(t,1)[0]+.381+.309*j,spine(t)+4.137-j*.331,.701]
    const u=point(a),v=point(b)
    d.face([p(a,.76),u,v,p(b,.76)],j%2?0x196173:0x368799,'glass')
    d.rod(p(a,.946),u,.039,copper,'bronze',5)
    d.rod(u,v,.045,ice,'wake',5)
  }
  for(const t of [.282,.73]){
    const q=p(t,-.419)
    d.rod([q[0],q[1],-1.348],q,.129,iron,'plate',6)
    d.rod([q[0],q[1]+2.169,-1.429],[q[0],q[1],.119],.146,copper,'bronze',6)
  }
  for(const s of sides){
    const tail=[(s===1?6.969:4.119),s===1?.132:-4.475,.913]
    const root=p(.972,s*.908),fold=[4.843,-1.888+.804*s,1.013]
    d.face([root,tail,fold,p(1,0)],s===1?verdigris:0x2c6c7e,'glass')
    d.rod(root,tail,.057,brass,'bronze',6)
    d.rod(tail,fold,.041,ice,'wake',5)
    d.rod(p(1,0),tail,.037,pearl,'sail',4)
  }
  const tip=[-7.923,1.418,.831]
  d.face([p(.118,.241),p(0,-1),tip],brass,'screw')
  d.rod(p(.103,.189),tip,.111,pearl,'glass',6,.023,true)
  d.rod(p(0,-.898),p(.166,-.457),.057,coal,'plate',5)
  const eye=p(.137,.287)
  for(const [i,col] of [navy,amber,coal,pearl].entries())d.boss(eye[0]-.034*i,eye[1]+.019*i,eye[2]+.034+i*.071,.241-.058*i,col,i%2?'bulb':'plate',14,.079)
  for(let j=0;j<3;j++){
    const t=.218+.038*j,up=p(t,.651),bend=p(t+.039,-.073),end=p(t+.013,-.729)
    up[2]+=.063;bend[2]+=.101;end[2]+=.084
    d.chain([up,bend,end],.041,brass,'bronze',5)
  }
  const fin=[.474,-2.121,1.463]
  d.face([p(.309,-.321),p(.369,-.138),fin],0x8cf8df,'screw')
  d.rod(p(.367,-.106),fin,.051,brass,'bronze',6)
  for(const [x,y,r] of [[-4.817,2.688,.397],[-5.737,3.741,.607],[-3.769,3.936,.219],[4.836,2.75,.173],[5.433,3.776,.527],[6.163,2.933,.337]]){
    for(const s of sides){
      const q=[x+.75*s*r,y-.662*r,.45]
      d.rod([q[0],q[1],-1.452],q,.026,iron,'plate',4)
    }
    d.bezel(x,y,.453,r,.041,ice,'wake',14)
    d.boss(x-r*.36,y+r*.433,.462,r*.138,pearl,'bulb')
  }
  // Radial ribs support the sign and frame the fish in a coral sun.
  d.boss(-.469,.122,.059,4.187,navy,'plate',36,.074)
  d.bezel(-.469,.122,.135,4.123,.118,bronze,'bronze',32)
  d.bezel(-.469,.122,.212,3.911,.056,amber,'bulb',36)
  d.boss(-.469,.122,.207,3.781,0xdc5739,'glass',36,.052)
  for(let k=-8;k<=8;k++){
    const h=k*.393,w=Math.sqrt(3.687**2-h*h)
    d.panel(-.469,.122+h,.276,w*2,.099,0xff9562,'sail')
  }
  for(const s of sides){
    for(let k=0;k<5;k++){
      const y=k*.637-2.371,x=s*(7.337-k*.633)
      d.rod([s*1.919,y,.239],[x,y+.631,.159],.066,copper,'bronze',5)
      d.rod([x,y+.631,.16],[x-s*.673,y+.548,.176],.063,amber,'wake',4)
    }
    d.bar(s*5.552,.247,.029,.183,8.811,.271,iron,'plate')
    d.bar(s*5.552,3.118,.137,.061,2.617,.063,copper,'bronze')
  }
}

// Inlaid threshold plates occupy the existing half-metre step. The
// grooves throw a brief reflection when looking down to open the door.
function grating(d,id,style){
  const r=[1.213,1.456,1.364,1.529][style]
  const p=(x,z)=>[x*r,.188,.126+.215*z]
  d.face([p(-1,-1),p(-1,1),p(1,1),p(1,-1)],id%2?0x361d28:0x0f2933,'plate')
  for(const s of sides){
    const z=.127+s*.212
    d.bar(0,.192,z,2*r+.028,.014,.019,brass,'bronze')
    d.bar(s*r,.191,.127,.019,.016,.405,copper,'bronze')
    for(let j=1;j<12;j++){
      const x=s*r*(.22+j*.0624)
      d.bar(x,.193,.127,.016,.012,j%3?.259:.351,j%3?bronze:brass,'bronze')
    }
  }
  d.disc(0,.193,.127,.214,.175,bronze,'bronze',16)
  d.disc(0,.196,.127,.189,.149,navy,'plate',16)
  for(let j=0;j<8;j++){
    const a=j*TAU/8
    const point=(t,k,y)=>[.181*sin(t)*k,y,.126+.148*cos(t)*k]
    for(const s of sides)d.face([point(a,0,.202),point(a+s*.357,.372,.202),point(a,j%2?.689:.966,.202)],s===1?brass:copper,'bronze')
  }
}

function brasswork(d,x,id,style){
  const side=Math.sign(x)
  // The edge follows the old mullions. A separate brass bezel stands
  // slightly proud of the glass at eye level on each shop window.
  const z=style===3?.376:.36
  const bottom=style===3?1.079:.662
  d.block(x,bottom,z-.069,.211,2.801-bottom,.14,navy,'plate',.027)
  for(const s of sides)d.bar(x+s*.088,(bottom+2.862)*.5,z+.007,.023,2.866-bottom,.044,copper,'bronze')
  for(const y of [bottom+.107,1.376,2.344,2.808])d.bar(x,y,z+.027,.206,.048,.06,brass,'bronze')
  for(let j=0;j<2;j++){
    const y=1.62+.391*j
    const p=(u,v)=>[x+side*u,y+v,z+.036]
    d.face([p(-.07,0),p(0,.174),p(0,-.172)],brass,'bronze')
    d.face([p(.07,0),p(0,.174),p(0,-.172)],copper,'bronze')
  }
  d.boss(x,2.577,z+.017,.114,copper,'bronze',8,.03)
  d.boss(x,2.577,z+.051,.071,id%2?amber:ice,'glass',11,.029)
}

// Leaded laylight beneath the little awnings over the central doors.
// The narrow fashion entrance has a shallow fan. A wider grille fits
// the long quarter-round valance on the radio shops and banks.
export function landing(d,id,style){
  grating(d,id,style)
  if(style===0)return
  const fan=style===2
  const z=fan?.514:.982,y=fan?3.453:style===1?3.653:3.541
  const r=fan?2.302:style===1?3.846:3.175,depth=fan?.361:.719
  const c=id%2?0xebb16c:0x87d9d8
  const n=fan?6:10
  for(const s of sides){
    brasswork(d,s*3.017,id,style)
    d.bar(0,y,z+s*depth,2*r+.11,.082,.051,brass,'bronze')
    d.bar(r*s,y,z,.058,.069,depth*2+.073,copper,'bronze')
  }
  for(let j=0;j<n;j++){
    const left=-r+j*2*r/n,x=left+r/n,right=left+2*r/n
    const a=[left,y,z],b=[x,y,z+depth],v=[right,y,z],f=[x,y,z-depth]
    d.chain([a,b,v,f,a],.021,navy,'plate',4)
    d.face([[x-.204,y-.012,z],[x,y-.012,z+depth*.711],[x+.204,y-.012,z],[x,y-.012,z-depth*.711]],j%3===0?c:brass,j%3===0?'glass':'bronze')
    d.column(x,y-.082,z,.045,.077,pearl,'bulb',.083,7)
  }
  if(fan)return
  for(const i of [-3,-1,1,3]){
    const x=i*r*.241
    d.column(x,y-.166,z,.188,.146,bronze,'bronze',.259,10)
    d.column(x,y-.259,z,.104,.127,pearl,'sail',.166,10)
    d.column(x,y-.286,z,.053,.043,brass,'bronze',.08,7)
  }
}

// A lifebelt hangs by its painter, bolted to a window reveal.
// Four canvas bindings also hold the loose perimeter line.
export function belt(d,x,id){
  d.at(x,0,.371,0,()=>{
    const ink=id%2?0x203544:0x18222c
    d.block(0,.232,-.046,1.451,2.846,.181,ink,'plate',.077)
    d.block(0,.211,.019,1.512,.241,.218,bronze,'bronze',.039)
    for(const s of sides){
      d.bar(.672*s,1.695,.088,.067,2.538,.079,copper,'bronze')
      d.boss(.671*s,.638,.121,.039,brass,'bronze',6,.021)
      d.boss(.671*s,2.559,.121,.039,brass,'bronze',6,.021)
      d.rod([.354*s,2.047,.176],[0,2.357,.131],.013,amber,'rope',5)
    }
    d.boss(0,2.419,.055,.079,brass,'bronze',8,.123)
    d.boss(0,1.678,.039,.181,bronze,'bronze',8,.041)
    d.boss(0,1.678,.073,.14,navy,'plate',12,.029)
    d.boss(0,1.678,.103,.107,ice,'glass',12,.017)
    const p=(t,r,z)=>[sin(t)*r,1.677+cos(t)*r,z]
    const f=t=>p(t,.534+.055*cos(4*t),.158+.034*sin(t))
    for(let i=0;i<32;i++){
      const a=i*TAU/32,b=a+TAU/32
      const bound=i%8>=3&&i%8<5
      d.rod(p(a,.426,.162),p(b,.426,.162),bound?.091:.083,bound?pearl:0xf34828,bound?'bronze':'plate',8)
      d.rod(f(a),f(b),.014,brass,'rope',5)
      if(i%8===4)d.rod(p(a,.451,.166),f(a),.041,pearl,'bronze',6)
    }
    for(const y of [.719,1.034,2.614])d.bar(0,y,.122,1.27,.033,.063,brass,'bronze')
    d.print(id%2?13:4,0,.783,.163,1.109,.172,pearl)
    for(let j=-2;j<=2;j++)d.stud(j*.219,.564,.129,.022,j===0?ice:amber)
    d.block(0,2.821,.064,1.427,.129,.324,copper,'bronze',.076)
    d.bar(0,2.813,.133,.961,.066,.14,pearl,'sail')
    for(const side of sides)d.bar(.564*side,2.947,.138,.029,.213,.11,brass,'bronze')
  })
}

// A stepped, rounded ship's bridge over the pair of doors. All details
// follow the actual curve of the gallery, including the soffit.
export function pilotHouse(d,id,wide=false) {
  const side=wide?7.472:4.437
  const span=side-1.416,tone=id===1?amber:ice
  const points=[]
  for(const s of sides){
    for(let k=0;k<=6;k++){
      const t=(s<0?6-k:k)*HALF/6
      points.push([s*(span+1.416*sin(t)),.279+1.416*cos(t)])
    }
  }
  const outline=(x,y,z,a)=>[x,y,z+a]
  for(let j=0;j<points.length-1;j++){
    const [x,z]=points[j],[u,v]=points[j+1]
    for(const [lo,hi,c,k,off] of [
      [6.373,6.893,iron,'plate',0],
      [6.872,7.017,bronze,'bronze',.011],
      [7.008,7.851,0x153445,'plate',-.058],
      [7.818,7.933,copper,'bronze',.033],
      [7.912,8.031,navy,'plate',.036]
    ]){
      d.face([outline(x,lo,z,off),outline(u,lo,v,off),outline(u,hi,v,off),outline(x,hi,z,off)],c,k)
    }
    d.face([[x,6.379,z],[u,6.379,v],[u,6.379,.019],[x,6.379,.019]],bronze,'plate')
    d.face([[x,8.03,z],[u,8.03,v],[u,8.03,.019],[x,8.03,.019]],navy,'plate')
    for(const y of [6.459,6.769,7.854,8.212,8.789]){
      const light=y===6.769
      d.rod([x,y,z+.043],[u,y,v+.043],light?.034:.049,light?tone:brass,light?'wake':'bronze',5)
    }
    if(j%2===0)d.column(x,7.847,z,.047,.979,bronze,'bronze',.047,6)
    if(j%2&&j!==5)d.boss(x,6.616,z+.032,.046,pearl,'bulb')
  }
  const n=wide?5:3
  for(let i=-n;i<=n;i++){
    const x=(span-.398)*i/n
    d.bar(x,8.397,1.696,.064,.893,.074,bronze,'bronze')
    d.column(x,8.803,1.713,.086,.107,brass,'bronze',.041,7)
    d.boss(x,7.421,1.626,.363,copper,'bronze',14,.09)
    d.boss(x,7.421,1.709,.267,navy,'plate',12,.046)
    d.boss(x,7.421,1.756,.202,i%3?amber:tone,'glass',13,.033)
    d.rod([x-.167,7.316,1.809],[x+.167,7.542,1.809],.022,bronze,'bronze',4)
    d.bar(x,6.312,.889,.101,.153,1.851,copper,'bronze')
    if(i%2===0)d.bar(x+.264,6.306,.894,.243,.158,1.214,tone,'glass')
  }
  for(const s of sides) {
    d.bar(s*(side+.081),7.476,.136,.309,2.236,.434,bronze,'bronze')
    d.column(s*(side+.081),8.553,.131,.172,1.121,tone,'glass',.116,8)
    d.column(s*(side+.081),9.653,.131,.154,.306,brass,'bronze',.018,8)
  }
}
