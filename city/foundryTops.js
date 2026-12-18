import { sin, cos, HALF, TAU, tint } from './draft.js'
import { whole } from './foundryCoat.js'

// Three generations of brick flue. Their top courses climb to the older
// district skyline, leaving two clear strips of sky between the stacks.
export const flues=[[-6.721,-7.135,112.18,2.814],[8.484,-.834,88.461,2.431],[-.877,9.271,67.889,2.176]]
const coal=0x091122,pitch=0x131f32,steel=0x2c3e55,metal=0x526177
const iron=0x243447
const red=0xb55b42,rust=0x7f4233,copper=0xa76c46,cream=0xf6ca89
const bond=0xffe0c8,hot=0xff8547,sole=31.412
function radius(top,r,h){return r*(1-.378*(h-sole)/(top-sole))}

function shaft(d,x,z,top,r,k) {
  const n=18,t=top-sole,lip=radius(top,r,top)
  d.column(x,30.034,z,r+.418,1.331,0xcb9676,'brick',r+.418,8)
  d.column(x,31.213,z,r+.541,.365,steel,'metal',r+.541,8)
  const h0=sole+.062,end=top-2.417
  const upper=radius(top,r,end)
  // The cylindrical coordinates keep each course level around the taper.
  for(let i=0;i<n;i++){
    const a=i*TAU/n,b=(i+1)*TAU/n
    const u=i*12.3/n,v=(i+1)*12.3/n
    const point=(t,h,R)=>[x+R*sin(t),h,z+R*cos(t)]
    const p=[point(a,h0,r),point(b,h0,r),point(b,end,upper),point(a,end,upper)]
    const tone=.641+.266*cos(a+.42)+.103*cos(3*a+k)
    d.face(p,tint(bond,tone),'drum',[[u,h0],[v,h0],[v,end],[u,end]])
  }
  for(const f of [.17,.44,.69,.9]){
    const h=sole+t*f,b=radius(top,r,h)
    d.column(x,h,z,b+.069,.201,pitch,'metal',b+.069,n,0,false)
  }
  const band=(y,h,w,col,to=w,kind='metal')=>d.column(x,top+y,z,lip+w,h,col,kind,lip+to,n,0,false)
  // A battered brick overhang carries a pale stripe and two iron bands.
  band(-3.652,.899,.101,0xbea18c,.087,'copper')
  band(-2.853,.431,.103,steel,.106)
  band(-2.446,.623,.106,rust,.357)
  band(-1.827,.892,.357,red,.357,'copper')
  band(-.947,.184,.403,coal)
  band(-.763,.411,.357,0x9a5642,.344,'copper')
  band(-.371,.317,.436,steel)
  band(-.064,.114,.422,metal)
  // A real opening remains legible from the balloon. Smoke starts below
  // the lip so no card edge touches the top course when viewed obliquely.
  for(let i=0;i<n;i++){
    const a=i*TAU/n,b=(i+1)*TAU/n
    const head=(q,o,h)=>[x+(lip+o)*sin(q),top+h,z+(lip+o)*cos(q)]
    d.face([head(a,.423,.044),head(b,.423,.044),head(b,-.159,.044),head(a,-.159,.044)],steel,'metal')
    d.face([head(a,-.159,.044),head(b,-.159,.044),head(b,-.159,-.46),head(a,-.159,-.46)],coal,'metal')
  }
  d.disc(x,top-.456,z,lip-.156,lip-.156,0x1b151f,'metal',n)
  d.column(x+lip,top+.011,z,.097,.372,pitch,'metal',.079,6)
  d.column(x+lip,top+.372,z,.144,.163,k===0?0xff4631:hot,'bulb',.089,8)
}

function stairTower(d) {
  d.at(-1.04,30.111,.142,0,()=>{
    d.block(0,0,0,8.427,10.753,8.497,0xbd8678,'brick',.348)
    d.block(0,6.941,0,8.833,.391,8.824,steel,'metal',.37)
    d.block(0,10.541,0,8.937,.521,8.912,pitch,'metal',.382)
    d.block(0,11.018,0,9.161,.236,9.13,metal,'metal',.328)
    d.block(0,11.256,0,6.693,1.637,6.575,iron,'metal',.097)
    d.block(0,12.891,0,6.993,.237,6.911,metal,'metal',.122)
    for(let j=0;j<4;j++)d.at(0,0,0,j*HALF,()=>{
      d.panel(0,7.792,4.256,7.529,2.315,j%2?0xffc898:cream,'lights',whole)
      for(const s of [-1,1]) {
        d.block(3.779*s,.219,4.325,.398,10.527,.369,0xbb8266,'brick')
        d.block(1.322*s,7.566,4.32,.149,2.871,.132,coal,'metal')
      }
      if(j===0||j===2)d.panel(0,3.661,4.266,6.761,2.741,0xffefdb,'company',whole)
      else d.panel(0,2.341,4.266,5.922,3.829,0xa1998b,'lights',whole)
      for(let k=0;k<4;k++)d.block(0,11.418+.339*k,3.347,5.963,.116,.168,coal,'metal')
    })
  })
}
// Repeated asymmetric roof lights. The glazed north face rises almost
// vertically. The felt-covered back slopes over the width of the shed.
function monitor(d,x,z,w,h,depth,count){
  for(let j=0;j<count;j++){
    const q=depth/count,v=z+j*q
    const a=30.129,b=a+h
    d.face([[x,a,v],[x+w,a,v],[x+w,b,v+.33],[x,b,v+.33]],0xffc588,'lights',whole)
    d.face([[x,b,v+.33],[x+w,b,v+.33],[x+w,a,v+q],[x,a,v+q]],steel,'metal')
    for(const u of [x,x+w])d.face([[u,a,v],[u,b,v+.33],[u,a,v+q]],rust,'copper')
    d.block(x+w*.5,b-.048,v+.331,w+.155,.149,.276,metal,'metal')
    for(let i=1;i<4;i++){
      const u=x+w*i/4
      d.rod([u,a,v-.018],[u,b,v+.311],.048,coal,'metal',4)
    }
  }
}
export function crown(d){
  stairTower(d)
  for(let i=0;i<flues.length;i++)shaft(d,...flues[i],i)
  monitor(d,-11.763,-3.119,5.431,2.611,14.791,4)
  monitor(d,4.981,3.109,6.236,2.193,8.075,2)
  monitor(d,1.91,-11.611,9.254,2.227,5.228,1)
  for(let j=0;j<4;j++)d.at(0,0,0,HALF*j,()=>{
    d.block(0,30.076,12.341,24.674,.721,.293,0xa46657,'brick')
    d.block(0,30.761,12.367,24.727,.171,.443,steel,'metal')
  })
}

function platform(d,x,z,top,r,k) {
  const h=top-5.476,b=radius(top,r,h)
  d.column(x,h,z,b+.402,.181,steel,'metal',b+.402,16)
  d.ring(x,h+1.032,z,b+.352,.033,copper,'metal',16)
  for(let i=0;i<12;i++){
    const a=i*TAU/12
    d.column(x+(b+.352)*sin(a),h,z+(b+.352)*cos(a),.032,1.039,pitch,'metal',.032,4)
  }
  // A tapered iron ladder is bolted to the lee face of each stack.
  const angle=k*.991+.617
  d.at(x,0,z,angle,()=>{
    const p=(u,y)=>[u,y,radius(top,r,y)+.134]
    for(const u of [-.272,.272])d.rod(p(u,32),p(u,h),.056,metal,'metal',4)
    const rows=Math.ceil((h-32)/.628)
    for(let i=0;i<rows;i++) {
      const y=32+i*(h-32)/rows,a=radius(top,r,y)
      d.face([[-.273,y,a+.145],[.273,y,a+.145],[.273,y+.081,a+.145],[-.273,y+.081,a+.145]],copper,'copper')
    }
  })
  for(let i=1;i<7;i++){
    const y=sole+(top-sole)*i/7,R=radius(top,r,y)
    d.column(x,y,z,R+.024,.085,copper,'copper',R+.021,16,0,false)
  }
}
export function yard(d) {
  for(let i=0;i<flues.length;i++)platform(d,...flues[i],i)
  // Steam drum, belt casing and two branches over the boiler house roof.
  for(let i=0;i<2;i++){
    const x=4.251+.779*i
    const outlet=34.912-i*.637
    d.chain([[x,30.224,8.325],[x,32.614,8.325],[x,33.007,7.924],
      [x,33.007,1.638],[x,33.382,1.363],[x,outlet,1.363],[3.05,outlet,1.363]],.236,
      i?rust:steel,'copper',8)
    for(const z of [3.115,5.788])d.block(x,30.117,z,.243,2.655,.213,iron,'metal')
  }
  d.column(-7.722,30.031,1.713,1.623,3.617,pitch,'metal',1.513,12)
  for(const y of [32.728,33.381])d.column(-7.722,y,1.713,1.598,.137,copper,'copper',1.598,12)
  d.column(-7.722,33.631,1.713,1.519,.191,steel,'metal',.382,12)
  // Service bridge to the taller boiler flue.
  d.block(4.972,37.204,-.944,4.151,.163,1.529,pitch,'metal')
  for(const s of [-1,1]){
    const z=-.944+.673*s
    for(const y of [36.58,37.894,38.22])d.block(4.972,y,z,4.167,.066,.072,steel,'metal')
    for(let i=0;i<5;i++){
      const x=3.128+.777*i
      d.column(x,36.612,z,.048,1.63,metal,'metal',.048,4)
      d.rod([x,36.589,z],[x+.752,37.184,z],.039,copper,'copper',4)
    }
  }
}
