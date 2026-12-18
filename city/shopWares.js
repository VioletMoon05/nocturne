import { TAU, cos, sin, tint } from './draft.js'
import { worktop, sheets, readingLamp, clerk } from './shopDesks.js'
import { knob } from './shopRadio.js'
import { valve } from './shopReceivers.js'
import { patch } from './pigment.js'

const iron=0x1f1727,copper=0xbb6746,brass=0xeda45b,cream=0xffe4bd
const rose=0x9c283f,plum=0x553043,blue=0x2e526c,pine=0x12625e
const pair=[-1,1]

// Cut stoppers and coloured flacons in staggered trays. Brass fan blades
// form a dark silhouette with a bright rim behind the principal bottle.
function parfums(d){
  const h=worktop(d,0,0,1.796,.331,plum)
  const p=(a,r,z)=>[sin(a)*r,h+.119+cos(a)*r,z]
  for(let k=-5;k<=5;k++) {
    const a=.213*k,r=1.114-.014*k*k
    const blade=(r,z,col)=>d.face([p(a-.027,.17,z),p(a+.027,.17,z),p(a+.097,r*.938,z),
      p(a,r,z),p(a-.097,r*.938,z)],col,'metal')
    blade(r,-.178,tint(brass,2.083))
    const c=k%2?0x177071:0x295779
    blade(r-.023,-.173,c)
    for(const s of pair){
      const edge=p(a+s*.088,r*.892,-.156),tip=p(a,r-.039,-.136)
      patch(d,[p(a,.217,-.136),p(a+s*.026,.212,-.154),edge,tip],
        [plum,c,tint(c,s<0?.37:2.137),tint(c,s<0?1.439:3.762)])
      d.face([p(a,r-.076,-.129),p(a+s*.067,r*.869,-.148),p(a+s*.062,r*.846,-.148),p(a,r-.109,-.129)],brass)
    }
    d.face([p(a,.268,-.121),p(a-.006,r-.216,-.121),p(a,r-.147,-.121),p(a+.006,r-.216,-.121)],tint(brass,2.644))
    d.ball(...p(a,r-.121,-.111),.014,.014,.01,tint(cream,2.444),'metal',5)
  }
  for(const i of [-2,-1,0,1,2]) {
    const x=i*.353,b=Math.abs(i),v=h+.068+(2-b)*.107,r=.126-.014*b
    const y=v+.317-.058*b,z=i%2===0?.007:.071
    const colour=[0xe67e3e,0xb02d4f,pine][b]
    d.block(x,h,-.004,.348,v-h,.318,plum)
    d.panel(x,v-.022,.159,.337,.014,brass)
    // Make the shoulders catch the long vertical window lights. The
    // darker edge is the far wall of the glass seen through the perfume.
    d.column(x,v,z,r*.907,.029,cream,'metal',r,10)
    const p=(j,t,a)=>[x+r*a*sin(j*.446),t,z+r*a*cos(j*.446)]
    for(let j=-4;j<4;j++) {
      const k=[.36,2.426,1.056,.67,.512,1.353,.582,1.998][j+4]
      const c=tint(colour,k)
      patch(d,[p(j,v+.028,1),p(j+1,v+.028,1),p(j+1,y,1),p(j,y,1)],[tint(c,.29),c,tint(c,1.328),tint(c,.871)])
      d.face([p(j,y,1),p(j+1,y,1),p(j+1,y+.062,.326),p(j,y+.062,.326)],tint(colour,1.3*k),'metal')
    }
    d.column(x,y+.059,z,.045,.047,brass,'metal',.044,8)
    d.column(x,y+.093,z,.048,.009,cream,'metal',.046,8)
    const label=r*1.338
    d.print('flacon',x,v+(y-v)*.39-.009,z+r+.002,label,label*.671,tint(0xffead1,1.208))
    for(const s of pair){
      const u=x+s*r*.751
      const b=z+r*.691
      d.face([[u-.005,v+.043,b],[u+.004,v+.029,b],[u+.004,y,b],[u-.003,y+.014,b]],tint(cream,s<0?1.29:.491))
      d.face([[u,y,b],[u+.006,y,b],[x+s*.024,y+.062,z+.041]],cream)
    }
    if(!b)continue
    for(let j=-3;j<3;j++){
      const c=j%2?tint(cream,.571):tint(0xc9edff,1.982)
      d.face([p(j,y+.106,.318),p(j+1,y+.106,.318),p(j+1,y+.179,.841),p(j,y+.179,.841)],c,'metal')
      d.face([p(j,y+.179,.841),p(j+1,y+.179,.841),p(j+.5,y+.229,.279)],j%2?cream:0x93aec2,'metal')
      d.face([p(j-.5,y+.229,.279),p(j+.5,y+.229,.279),p(j,y+.179,.841)],tint(c,1.362),'metal')
    }
    d.column(x,y+.226,z,.031,.008,cream,'metal',.026,7)
  }
  // A braided hose from the centre spray to a ribbed silk squeeze bulb.
  const y=h+.701
  d.column(0,y,.007,.034,.077,brass,'metal',.036,8)
  d.rod([-.114,y+.053,.007],[.081,y+.053,.007],.021,brass,'metal',8,.016,true)
  d.rod([-.116,y+.053,.007],[-.081,y+.053,.007],.028,cream,'metal',8,.023,true)
  const lead=[]
  for(let j=0;j<=10;j++)lead.push([.076+.037*j,y+.053+.159*sin(j*.332)+.008*j,.008+.042*sin(j*.279)])
  d.chain(lead,.009,brass,'metal',5)
  const [u,v,z]=lead.at(-1)
  d.rod([u,v,z],[u+.026,v-.057,z],.015,brass,'metal',6,.029)
  d.ball(u+.049,v-.124,z,.062,.094,.057,0xcd3863,'metal',8)
  for(const s of pair){
    const x=u+.049+s*.029
    d.chain([[u+.033,v-.048,z+.023],[x,v-.086,z+.052],[x,v-.147,z+.056],[u+.053,v-.204,z+.018]],.003,cream,'metal',3)
  }
  d.column(u+.049,v-.241,z,.012,.035,brass,'metal',.019,6)
  d.column(u+.049,v-.343,z,.032,.107,rose,'metal',.01,8)
}

function fabric(d,ties){
  const h=worktop(d,0,0,1.595,ties?.551:.312)
  if(ties) {
    // Cardboard forms under two crisp dress shirts, each on an incline.
    for(const s of pair) {
      const x=.359*s
      const p=(u,v,z=0)=>[x+u,h+v+.051,.178-.434*v+z]
      const panel=(u,v,w,t,z,c)=>d.face([p(u-w*.5,v,z),p(u+w*.5,v,z),p(u+w*.5,v+t,z),p(u-w*.5,v+t,z)],c)
      panel(0,0,.647,.781,0,plum)
      panel(0,.021,.566,.724,.009,s<0?cream:0xe9d1b5)
      const c=s===1?rose:blue
      panel(0,.076,.108,.493,.03,c)
      d.face([p(-.054,.079,.031),p(0,.023,.034),p(.054,.079,.031)],c)
      for(let k=0;k<6;k++){
        const v=.092+k*.078
        d.face([p(-.054,v,.038),p(.054,v+.055,.038),p(.054,v+.063,.038),p(-.054,v+.008,.038)],brass)
      }
      for(const t of pair)
        d.face([p(0,.637,.096),p(.103*t,.498,.054),p(.187*t,.704,.026),p(.117*t,.736,.029)],0xfffae8)
      if(s<0){
        d.face([p(.091,.147,.062),p(.248,.113,.059),p(.267,.218,.061),p(.098,.261,.059)],cream)
        panel(.136,.183,.029,.029,.072,brass)
      }else panel(0,.36,.139,.018,.069,brass)
      for(const t of pair)d.rod(p(.12*t,.732,.041),p(.025*t,.637,.089),.012,cream,'stone',4)
      d.block(x,h+.584,-.019,.127,.101,.086,c,'stone',.029)
      d.block(x,h,.197,.672,.058,.051,copper,'metal')
      d.rod([x,h,-.122],p(0,.609,-.011),.014,brass,'metal',5)
    }
    return
  }
  const cloth=[plum,brass,pine,0xba4350,blue,cream]
  for(let i=0;i<6;i++){
    const u=-.686+.128*i,y=h+.741+.176*cos(i*3.041)
    const top=u-.112
    d.rod([u,h,-.055],[top,y,-.081],.071,cloth[i],'stone',8,.064,true)
    d.rod([top+.017,y-.09,-.08],[top+.011,y-.067,-.08],.067,cream,'stone',8)
    d.panel(u-.022,h+.136,.032,.089,.093,cream)
  }
  for(let i=0;i<5;i++){
    const x=.37+.028*cos(i*4),y=h+.077*i
    d.block(x,y,.013,.648,.077,.319,cloth[5-i],'stone',.036)
    d.panel(x+.073,y,.175,.047,.077,brass)
  }
  // The last length unfurls over the counter edge.
  for(let i=0;i<9;i++) {
    const p=(i,j)=>[.124+i*.059,h+.39-j*.178,.202+.019*cos(i*1.949)]
    d.face([p(i,4),p(i+1,4),p(i+1,0),p(i,0)],i%3===0?0xd95645:rose)
    d.face([p(i,0),p(i+1,0),[.124+(i+1)*.059,h+.39,-.116],[.124+i*.059,h+.39,-.116]],rose)
  }
}

function machine(d) {
  const h=worktop(d,0,0,1.704,.577)
  d.block(.027,h,.011,1.142,.082,.356,iron,'metal',.036)
  d.print('rail',0,h+.016,.192,.917,.051,brass)
  // The profile of the arch is built of a foot, a tapered upright,
  // a curved shoulder and a sloping head with the needle at its left.
  d.column(.296,h+.082,-.017,.145,.139,iron,'metal',.106,8)
  d.column(.296,h+.221,-.017,.106,.204,iron,'metal',.084,8)
  d.column(.296,h+.226,-.017,.108,.017,brass,'metal',.104,8)
  d.column(.296,h+.244,-.017,.105,.009,copper,'metal',.104,8)
  d.rod([.296,h+.329,.083],[.296,h+.329,.098],.044,copper,'metal',9,.034,true)
  d.rod([.296,h+.406,-.016],[.214,h+.513,-.016],.084,iron,'metal',8,.101)
  d.rod([.256,h+.493,-.016],[-.374,h+.518,-.016],.099,iron,'metal',8,.085,true)
  d.rod([.235,h+.515,.081],[-.309,h+.533,.067],.007,brass,'metal',4)
  d.column(-.347,h+.294,.005,.066,.275,iron,'metal',.095,9)
  for(const y of [.314,.557])d.column(-.347,h+y,.005,.096,.016,brass,'metal',.093,8)
  d.rod([-.341,h+.101,.021],[-.341,h+.30,.021],.009,cream,'metal',5)
  d.block(-.359,h+.094,.034,.082,.016,.032,copper)
  d.panel(-.428,h+.071,.222,.403,.016,brass)
  d.face([[-.668,h+.088,.217],[-.224,h+.088,.217],[-.217,h+.088,-.141],[-.666,h+.088,-.128]],pine)
  d.face([[-.671,h-.347,.215],[-.231,h-.253,.201],[-.224,h+.088,.217],[-.668,h+.088,.217]],pine)
  const p=(i,r)=>[.532+sin(i*TAU/16)*r*.526,h+.441+cos(i*TAU/16)*r,.019+sin(i*TAU/16)*r*.802]
  for(let k=0;k<16;k++){
    d.rod(p(k,.211),p(k+1,.211),.019,copper,'metal',5)
    if(k%2===0)d.rod(p(k,0),p(k,.203),.01,brass,'metal',4)
  }
  d.rod([.191,h+.45,0],p(0,0),.033,copper,'metal',7)
  d.column(.135,h+.582,.004,.011,.186,brass,'metal',.009,6)
  d.column(.135,h+.612,.004,.048,.117,rose,'stone',.048,9)
  d.chain([[.135,h+.74,.004],[-.32,h+.635,.003],[-.336,h+.103,.046]],.003,cream,'stone',3)
}

function wirelessBench(d) {
  const h=worktop(d,0,0,1.784,.448)
  // A valve radio with its walnut roof off. The glass tubes catch the
  // light from a copper-coloured filament below a band of silvering.
  d.block(-.278,h,0,1.013,.299,.349,iron,'metal',.039)
  d.print('walnut',-.278,h+.017,.179,.947,.266,0xf1b799)
  d.print('dial',-.278,h+.113,.185,.437,.147,tint(0xffecd2,2.392))
  for(const s of pair){
    knob(d,-.278+s*.345,h+.144,.182,.067)
    d.panel(-.278+s*.234,h+.089,.184,.009,.167,brass)
  }
  for(let i=-2;i<=2;i++)d.block(-.278+.066*i,h+.036,.194,.051,.046,.033,i?iron:cream,'metal')
  for(let i=0;i<4;i++)valve(d,-.628+.222*i,h+.299,.061*(i%3))
  const wire=[[.11,h+.363,-.122],[.204,h+.663,-.092],[.27,h+.75,-.09],[.34,h+.45,-.054],[.33,h,-.081]]
  d.chain(wire,.013,iron,'metal',5)
  readingLamp(d,.553,h)
}

function microphone(d) {
  const h=worktop(d,0,0,1.34,.319,plum)
  const x=-.151,y=h+.764
  d.column(x,h,-.029,.174,.055,iron,'metal',.143,12)
  d.column(x,h+.055,-.029,.097,.041,brass,'metal',.043,10)
  d.column(x,h+.096,-.029,.023,.371,copper,'metal',.023,7)
  d.column(x,h+.448,-.029,.047,.063,brass,'metal',.043,7)
  for(const side of pair){
    const u=x+side*.229
    d.chain([[x,y-.267,-.029],[x+side*.149,y-.237,-.021],[u,y-.153,-.021],[u,y+.084,-.021]],.023,copper,'metal',6)
    d.rod([x+side*.093,y+.017,-.021],[u+side*.029,y+.017,-.021],.039,brass,'metal',7,.029,true)
  }
  d.block(x,y-.212,0,.305,.453,.237,iron,'metal',.078)
  const silver=0xffeccc
  for(let i=-4;i<=4;i++){
    const u=.13-.012*Math.abs(i),v=y+.044*i
    d.chain([[x-u-.042,v,.043],[x-u,v,.097],[x,v,.139],[x+u,v,.097],[x+u+.042,v,.043]],.011,silver,'metal',5)
  }
  d.panel(x,y-.185,.152,.025,.402,brass)
  d.block(x,y+.204,0,.273,.041,.203,silver,'metal',.062)
  d.chain([[x-.048,y-.211,0],[x-.13,y-.397,.108],[x-.084,h+.051,.183],[x+.042,h+.008,.188],[.421,h+.008,.172]],.012,iron,'metal',5)
  sheets(d,.384,h)
}

function garland(d){
  const h=worktop(d,0,0,1.168,.214,pine)
  const y=h+.713
  for(const s of pair){
    const x=s*.336
    d.chain([[x,h,-.148],[s*.381,y-.382,-.024],[s*.518,y,-.027]],.013,brass,'metal',5)
  }
  const p=(a,r,z)=>[cos(a)*r,y+sin(a)*r,z]
  for(let j=0;j<29;j++) {
    const t=j*TAU/29
    const leaf=p(t,.536,0),tip=p(t+.372,.664,.016)
    d.rod(leaf,p(t+TAU/29,.536,0),.049,pine,'metal',4)
    d.face([leaf,p(t+.178,.665,.096),tip,p(t+.124,.552,.091)],j%3?pine:0x679272)
    d.face([leaf,p(t+.15,.417,.093),p(t+.391,.457,.111),p(t+.19,.509,.141)],0x427363)
    if(j%3===1)continue
    const [x,v]=p(t,.536+.037*cos(7*t),0)
    const c=j%4?j%2?0xd34437:rose:cream
    const petal=(k,r,z)=>[x+cos(t+k*TAU/6)*r,v+sin(t+k*TAU/6)*r,z+.018*cos(k*4.372)]
    for(let i=0;i<6;i++){
      const z=.143+.021*cos(t*6.22)
      d.face([[x,v,.167],petal(i,.095,z),petal(i+.39,.12,z+.031),petal(i+.8,.112,z),petal(i+1,.089,z-.013)],tint(c,i%2?.795:1.239))
    }
    d.rod([x,v,.156],[x,v,.2],.026,brass,'metal',5,.017,true)
  }
  for(const s of pair){
    d.face([[0,h+.103,.166],[s*.224,h+.046,.128],[s*.194,h+.236,.172],[0,h+.16,.174]],cream)
    d.face([[0,h+.139,.194],[s*.118,h+.072,.224],[s*.086,h-.123,.239],[s*.02,h-.067,.228]],brass)
  }
}

function plants(d,palm){
  // A single tall aspidistra, or an armful of cream lilies in a glazed
  // urn. Split the leaves along the midrib for highlights on each turn.
  const h=palm?0:worktop(d,0,0,.914,.32)
  const stems=palm?18:11
  const c=palm?pine:blue
  d.column(0,h,0,.222,.054,copper,'metal',.188,12)
  d.column(0,h+.054,0,.151,.097,c,'stone',.104,10)
  d.column(0,h+.151,0,.104,.177,c,'stone',.221,10)
  d.column(0,h+.328,0,.221,.193,c,'stone',.174,10)
  d.column(0,h+.521,0,.174,.048,brass,'metal',.207,10)
  d.column(0,h+.339,0,.222,.011,brass,'metal',.218,10)
  d.column(0,h+.357,0,.217,.006,copper,'metal',.215,10)
  for(let i=0;i<stems;i++){
    const side=i%2?-1:1,f=i/stems
    const x=side*(.091+(palm?.782:.529)*f)
    const y=h+.604+(palm?.736:.483)*(1.-f)+.208*sin(i*4.157)
    const z=(palm?.146:.114)*cos(i*4.631)
    const root=[x*.085,h+.558,0],tip=[x,y,z]
    const c=i%3?0x337767:0x879f64
    if(palm) {
      // A soft bend at the leaf tip, with a lighter side on the fold.
      const p=(k,s=0)=>{
        const t=k/5,r=sin(t*TAU*.5)*.063*s
        return [root[0]+x*(.239*t+.675*t*t)+r*cos(t*1.217),
          root[1]+(y-root[1])*t+.838*t*(1-t)-r*side*t,z*t+.038*sin(i+3*t)+r*.581]
      }
      for(let k=0;k<5;k++)for(const s of pair){
        const f=tint(c,(s===1?1.164:.578)*(.56+.171*k))
        if(k===0)d.face([p(k),p(k+1,s),p(k+1)],f)
        else if(k===4)d.face([p(k),p(k,s),p(k+1)],f)
        else d.face([p(k),p(k,s),p(k+1,s),p(k+1)],f)
      }
    } else {
      const mid=[x*.518,h+.576+(y-h-.526)*.62,.779*z]
      d.chain([root,mid,tip],.012,0x569265,'metal',5)
      d.face([root,[x*.793,y-.117,z-.051],[x*1.211,y-.086,z-.023],[x*.41,y-.166,z+.012]],c)
      d.face([mid,[x*.72-.093*side,y-.029,z+.039],[x-.148*side,y+.056,z+.027],[x*.881,y-.127,z-.013]],pine)
      const petal=(j,a,b)=>{
        const t=TAU*j/6+i*2.5132
        return [x+a*cos(t)+.031*side,y+b-.035*sin(t),z+a*sin(t)]
      }
      for(let j=0;j<6;j++){
        d.face([tip,petal(j,.079,.083),petal(j+.59,.125,.101),petal(j+1,.079,.083)],j%2?0xffc9a2:cream)
      }
      d.rod(tip,[x+.034*side,y+.117,z],.011,brass,'metal',5,.021)
    }
  }
}

export function wares(d,subject){
  if(subject==='scent')return parfums(d)
  if(subject==='tie'||subject==='silks')return fabric(d,subject==='tie')
  if(subject==='machine')return machine(d)
  if(subject==='microphone')return microphone(d)
  if(subject==='valves')return wirelessBench(d)
  if(subject==='garland')return garland(d)
  if(subject==='palm'||subject==='urn')return plants(d,subject==='palm')
  clerk(d,subject)
}

// Late at night the dark windows separate one group of lit goods from
// the next. Fit these just inside the line of glass, under the lintel.
export function screening(d,subject){
  if(subject==='portiere') {
    for(const s of pair) {
      const p=(i,j)=>{
        const spread=[1.034,.798,.959,1.08][j]
        const v=[.062+.046*cos(3.197*i),.983,1.571,2.379][j]
        return [s*(1.091-spread*i/18)-.074*i/18,v,.012+.063*sin(i*1.811)]
      }
      for(let j=0;j<3;j++)for(let i=0;i<18;i++) {
        d.face([p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],tint(rose,.183+.471*(1+sin(1.811*i))))
        if(i===17)d.rod(p(i+1,j),p(i+1,j+1),.008,copper,'metal',4)
      }
      const x=s*.47-.074
      d.chain([[s*1.081,1.114,.078],[s*.672,.954,.089],[x,.977,.092],[x,.751,.093]],.011,brass,'metal',4)
      d.column(x,.619,.093,.031,.141,brass,'metal',.013,7)
    }
    return
  }
  const slats=subject==='venetian'
  const h=slats?.266:.642
  if(slats) {
    d.panel(0,.578,-.088,2.189,1.802,iron)
    for(let i=0;i<21;i++) {
      const y=h+i*.099,z=.021+.004*sin(i)
      d.face([[-1.093,y,z],[1.093,y,z],[1.093,y+.084,-.046],[-1.093,y+.084,-.046]],tint(0x3e2934,.62+.35*sin(i*.711)))
      d.panel(0,y,z+.001,2.186,.009,tint(copper,i%7===0?.966:.487))
    }
    for(const s of pair)d.panel(s*.813,h,.031,.036,2.39-h,iron)
  } else d.print('linen',0,h,-.038,2.189,2.39-h,0x335863)
  d.block(0,h-.036,-.009,2.184,.041,.084,plum)
  d.panel(0,h-.018,.036,2.184,.012,copper)
  const x=slats?.878:0
  d.rod([x,h-.032,.021],[x,.109,.056],.006,brass,'metal',4)
  d.column(x,.061,.056,.023,.056,brass,'metal',.011,7)
}
