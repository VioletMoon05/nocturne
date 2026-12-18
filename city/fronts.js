import { HALF, TAU, cos, sin } from './draft.js'
import { pane } from './glazing.js'
import { flambeau } from './shopTorches.js'

const lapis=0x0d172d, onyx=0x070b18, malachite=0x121e32
const bronze=0x42262c, brass=0x774735, chrome=0x2d3856
const wine=0x3e1226, slate=0x151e3a, copper=0x4b272e
const celadon=0x4b6e86, amber=0xe69b60, biscuit=0xab674e

// The newer plate-glass stores have three separate silhouettes. At street
// level the flush jambs all respect the same sidewalk envelope as the older
// shops. The overhanging canopy and blades are above head height.
export const shopFaces=[
  [4.999,.266,4.882,.671,0xb67d54],
  [4.671,.382,5.229,.831,0xb3917a],
  [4.106,.304,4.927,.731,0xe3ad71],
  [4.307,.428,5.158,.716,0xc07952],
]

function door(d,w,h,c,glass) {
  // Side casings, soffit and a single inlaid step reveal the depth of
  // the paired leaves. Keep the paving and shop window sills unbroken.
  for(const side of [-1,1])d.block(side*(w*.5+.083),.107,.008,.196,h,.633,c,'stone',.039)
  d.block(0,h,.007,w+.312,.126,.637,c,'stone')
  d.block(0,.112,.038,w+.045,.061,.738,slate,'stone')
  d.at(0,0,-.503,0,()=>leaves(d,w,h,c,glass))
}

function leaves(d,w,h,c,glass) {
  d.block(0,.102,.183,w+.266,h,.114,c,'stone',.036)
  for(const s of [-1,1]) {
    const x=w*.249*s
    d.panel(x,.234,.243,w*.464,h-.326,bronze,'metal')
    d.panel(x,.368,.255,w*.434,h-.554,c,'metal')
    pane(d,s===1?1:6,x,.787,.266,w*.356,h-1.167,glass)
    for(const v of [-1,1])d.panel(x+w*.151*v,.939,.274,.044,h-1.274,bronze,'metal')
    d.panel(x,.492,.276,w*.364,.114,brass,'metal')
    d.panel(x,h-.863,.279,w*.396,.053,bronze,'metal')
    d.block(s*.182,1.177,.332,.074,.762,.097,brass,'metal',.014)
    for(const y of [1.171,1.846])d.block(s*.182,y,.282,.116,.112,.103,copper,'metal')
  }
}

// Gramophones, wireless sets and music sheets. A projecting enamel radio
// dial with graduated brass traces reads edge-on from the next crossing.
function dial(d,x,y,z) {
  d.block(x,y+.513,z*.5,.068,.096,z+.164,onyx,'metal')
  d.block(x,y-.513,z*.5,.068,.096,z+.164,onyx,'metal')
  d.rod([x-.123,y,z],[x+.123,y,z],.719,lapis,'metal',20,.719,true)
  for(const s of [-1,1])d.at(x,y,z,s*HALF,()=>{
    const p=(r,t,k=.132)=>[r*sin(t),r*cos(t),k]
    for(const [r,c,depth] of [[.677,celadon,.132],[.613,onyx,.141],[.467,bronze,.157],[.427,malachite,.159],[.127,amber,.168]]) {
      d.face(Array.from({length:20},(_,j)=>p(r,-TAU*j/20,depth)),c,'lamp')
    }
    for(let j=-5;j<=5;j++) {
      const t=j*.297
      d.rod(p(.494,t,.166),p(j%5===0?.597:.555,t,.166),.016,brass,'metal',4)
    }
    d.rod(p(0,0,.186),p(.574,.388,.186),.016,amber,'lamp',4)
    d.panel(0,-.339,.188,.481,.039,brass,'metal')
  })
}

function radio(d) {
  for(const side of [-1,1]) {
    d.block(side*6.875,.12,.086,10.563,.443,.233,malachite,'stone',.044)
    d.block(side*6.882,.561,.121,10.579,.047,.281,chrome,'metal')
  }
  d.block(0,4.172,.079,24.454,2.606,.202,lapis,'stone')
  for(let i=-4;i<=4;i++) {
    if(i===0)continue
    const x=i*3.017
    const outer=Math.abs(i)===4
    d.block(x,.126,.129,outer?.474:.229,4.582,.278,onyx,'metal',.048)
    d.panel(x,.25,.275,.081,4.174,chrome,'metal')
    if(!outer)continue
    for(const j of [0,1,2]) {
      const u=x-Math.sign(i)*j*.284
      const h=6.68-j*.427
      d.block(u,4.033,.262,.229,h-4.033,.446,malachite,'metal',.042)
      d.panel(u,4.163,.496,.092,h-4.527,chrome,'metal')
      d.panel(u,h-.713,.507,.039,.542,celadon,'lamp')
    }
  }
  for(const y of [4.244,5.754,6.026,6.514]) {
    d.block(0,y,.183,24.614,.076,.269,chrome,'metal',.081)
  }
  d.block(0,4.312,.171,9.57,1.371,.378,onyx,'metal',.116)
  for(const s of [-1,1]) {
    for(let i=0;i<4;i++) {
      const w=6.634-i*.851
      d.panel(s*(4.437+w*.5),4.593+i*.241,.377,w,.081,i===0?celadon:chrome,i===0?'lamp':'metal')
    }
    d.block(s*2.361,2.085,.144,.277,1.642,.292,malachite,'metal',.059)
    d.panel(s*2.361,2.192,.304,.126,1.42,0xc6714b,'lamp')
  }
  d.block(0,3.794,1.011,8.691,.461,1.901,lapis,'metal',.571)
  d.block(0,3.711,1.021,8.524,.086,1.778,0x985135,'lamp',.526)
  for(const [h,c] of [[3.8,chrome],[3.983,celadon],[4.179,chrome]])
    d.block(0,h,1.032,8.811,.059,1.966,c,h===3.983?'lamp':'metal',.603)
  for(let k=-4;k<=4;k++) d.block(k*.913,3.691,.966,.053,.04,1.91,bronze,'metal')
  dial(d,6.042,5.404,1.267)
  door(d,3.118,3.753,malachite,0xc6987e)
}

export function scallop(d,x,w,colors=[wine,0x291527,biscuit],depth=1.923) {
  const bays=9
  for(let j=0;j<bays;j++) {
    const u=x-w*.5+j*w/bays,v=u+w/bays
    const color=colors[j%2]
    const point=(u,a)=>[u,4.216-1.309*(1-cos(a)),.128+depth*sin(a)]
    for(let k=0;k<4;k++) {
      const a=k*HALF/4,b=(k+1)*HALF/4
      d.face([point(u,b),point(v,b),point(v,a),point(u,a)],color,'shade')
    }
    const z=.128+depth
    const lip=[[u,2.908,z],[u,2.756,z],[(u+v)*.5-.136,2.619,z],[(u+v)*.5+.136,2.619,z],[v,2.756,z],[v,2.908,z]]
    d.face(lip,color,'shade')
    d.chain(lip.slice(1,-1),.013,colors[2],'metal',4)
    if(j%3===0)d.rod([u,2.779,z],[u,2.483,.021],.017,bronze,'metal',4)
  }
  for(const s of [-1,1]) {
    const u=x+s*w*.5
    const edge=[[u,2.86,.105]]
    for(let k=0;k<=4;k++) edge.push([u,4.216-1.309*(1-cos(k*HALF/4)),.128+depth*sin(k*HALF/4)])
    d.face(edge,colors[0],'shade')
  }
}

function fashions(d,shades) {
  for(const side of [-1,1]) {
    d.block(side*6.864,.12,.13,10.748,.277,.277,bronze,'stone')
    d.block(side*6.862,.419,.143,10.738,.077,.378,brass,'metal')
  }
  for(let k=-4;k<=4;k++) {
    if(!k)continue
    const x=k*3.016
    d.block(x,.389,.141,.416,6.317,.381,0x312034,'stone',.083)
    d.panel(x,.351,.343,.057,5.949,brass,'metal')
    d.block(x,.123,.136,.588,.391,.533,0x2e1d2b,'stone',.087)
    d.block(x,5.986,.214,.552,.342,.477,copper,'metal',.064)
    if(Math.abs(k)===4)d.block(x,6.307,.228,.651,.178,.481,brass,'metal',.056)
  }
  for(let k=-4;k<=3;k++) {
    const x=(k+.5)*3.016
    d.panel(x,5.114,.071,2.484,.827,0x221829,'stone')
    d.panel(x,5.237,.078,2.267,.567,0x4a2c38,'stone')
    d.face([[x-.443,5.521,.083],[x,5.375,.083],[x+.443,5.521,.083],[x,5.679,.083]],bronze,'metal')
  }
  for(const s of [-1,1]) {
    if(shades)scallop(d,s*7.486,8.419)
    d.block(s*2.531,1.736,.137,.286,1.224,.371,bronze,'metal',.057)
    d.column(s*2.531,1.83,.302,.091,.967,amber,'lamp',.133,6)
  }
  d.block(0,3.948,.117,7.86,1.121,.339,0x30162a,'metal',.051)
  for(const h of [3.931,5.045,6.517])d.block(0,h,.153,h>6?24.411:8.145,.044,.318,copper,'metal',.033)
  d.block(0,3.515,.511,5.622,.141,.975,0x291626,'metal',.232)
  d.block(0,3.492,.496,5.524,.048,.924,0x8e4536,'lamp',.206)
  for(const s of [-1,1]) d.rod([s*1.822,3.633,.863],[s*1.822,3.971,.101],.024,copper,'metal',4)
  door(d,2.932,3.439,0x362131,0xeaad73)
}

function bank(d) {
  for(const side of [-1,1]) {
    d.block(side*6.984,.118,.073,10.614,.683,.304,onyx,'stone',.058)
    d.block(side*6.998,.806,.096,10.639,.113,.362,bronze,'metal',.062)
  }
  d.block(0,4.141,.136,24.637,.168,.352,slate,'stone',.074)
  d.block(0,4.365,.083,24.584,2.271,.204,onyx,'stone')
  for(let i=-4;i<=4;i++) {
    if(!i)continue
    const x=i*3.017, wide=Math.abs(i)===1||Math.abs(i)===3
    d.block(x,.134,.142,.55,6.631,.421,slate,'stone',.048)
    d.block(x,.127,.132,.689,.766,.523,slate,'stone',.071)
    d.block(x,.903,.137,.651,.117,.504,bronze,'metal',.036)
    for(let j=-1;j<=1;j++) d.panel(x+j*.118,1.118,.357,.041,4.314,0x48435a,'metal')
    d.block(x,5.503,.118,.624,.844,.471,bronze,'metal',.056)
    d.block(x,5.569,.168,.422,.664,.423,slate,'stone',.051)
    if(wide) {
      d.block(x,6.176,.232,.531,.313,.687,slate,'stone',.064)
      d.block(x,6.489,.226,.576,.228,.704,bronze,'metal',.076)
      d.panel(x,6.228,.589,.091,.243,brass,'metal')
    }
  }
  for(const s of [-1,1]) {
    for(let j=1;j<=3;j++) {
      const x=s*(j+.5)*3.017
      d.panel(x,4.676,.21,2.133,1.641,0x232538,'metal')
      d.panel(x,4.799,.223,1.872,1.397,onyx,'metal')
      for(let k=-2;k<=2;k++) d.panel(x+.337*k,4.876,.231,.073,1.257,bronze,'metal')
      for(const k of [-1,1]) d.panel(x+.921*k,1.023,.051,.032,2.865,onyx,'metal')
    }
    const x=s*2.519
    d.column(x,2.257,.371,.14,1.121,amber,'lamp',.189,6)
    d.column(x,2.068,.353,.114,.193,bronze,'metal',.179,6)
    d.column(x,3.373,.351,.216,.118,bronze,'metal',.147,6)
  }
  d.block(0,4.156,.281,7.417,1.061,.277,onyx,'metal')
  d.block(0,3.77,.944,7.535,.362,1.696,slate,'stone',.259)
  d.block(0,3.692,.971,7.667,.082,1.838,bronze,'metal',.267)
  d.block(0,3.639,.973,7.423,.056,1.643,0x804430,'lamp',.212)
  for(let i=-6;i<=6;i++) {
    d.block(i*.537,3.577,.981,.059,.072,1.677,bronze,'metal')
    d.panel(i*.537,3.781,1.811,.135,.311,brass,'metal')
  }
  for(const h of [5.187,5.486,6.492])d.block(0,h,.137,h===6.492?24.491:7.629,.076,.621,copper,'metal',.033)
  for(let j=-5;j<=5;j++) {
    const a=j*.264
    d.rod([0,5.704,.243],[2.58*sin(a),5.704+.671*cos(a),.243],.037,brass,'metal',4)
  }
  door(d,3.271,3.66,onyx,0xb47767)
}

export function designFront(d,i,shades=true) {
  for(const side of [-1,1]){
    const offset=i===7?6.032:9.051
    flambeau(d,offset*side,2.38,i===6?.28:i===7?.348:.36,
      i===6?.137:.199,i===7?0xffbd87:0xffecd2,i===6?0x99a7ab:0xb97949)
  }
  if(i===6)radio(d)
  else if(i===7)fashions(d,shades)
  else bank(d)
}
