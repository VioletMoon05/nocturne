import { HALF, TAU, cos, sin, tint } from './draft.js'
import { bronze, copper, brass, iron, navy, oxide, verdigris, amber, ice, pearl, red, sides } from './southWharfAlloy.js'

// Battered pilasters descend either side of a terminal window. The light
// is held inside a fluted glass bar, with a separate standing seam over
// each facet. A maintenance hatch sits just above the plinth.
function lantern(d,x,y,z,h,color) {
  d.at(x,y,z,0,()=>{
    d.block(0,0,-.296,.81,h,.743,iron,'plate',.057)
    d.block(0,.017,-.057,.868,.721,.562,copper,'bronze',.052)
    d.panel(0,.176,.228,.596,.437,navy,'plate')
    for(let j=0;j<5;j++)d.bar(0,.227+j*.084,.254,.497,.037,.053,bronze,'bronze')
    d.column(0,.673,.071,.286,.386,bronze,'bronze',.369,8)
    d.column(0,1.013,.043,.31,h-1.721,color,'glass',.311,9)
    for(let j=-2;j<=2;j++){
      const x=.337*sin(j*.687),z=.046+.339*cos(j*.687)
      d.rod([x,1.003,z],[x,h-.617,z],.021,copper,'bronze',5)
    }
    for(const t of [.983,h-.761,h-.436,h-.243])d.column(0,t,.049,.398,.136,copper,'bronze',.397,9)
    d.column(0,h-.631,.061,.271,.196,brass,'bronze',.331,9)
    d.column(0,h-.126,.061,.322,.419,bronze,'bronze',.105,9)
    d.ball(0,h+.337,.058,.099,.177,.106,pearl,'bulb',8)
  })
}

function rib(d,x,y,z,w,h,c){
  const point=t=>[x+w*cos(t),y+h*sin(t),z]
  for(let k=0;k<26;k++){
    const a=k*Math.PI/26,b=(k+1)*Math.PI/26
    const p=point(a),q=point(b)
    d.rod(p,q,.122,bronze,'bronze',6)
    d.rod([p[0],p[1]+.081,z+.117],[q[0],q[1]+.081,z+.117],.041,c,'bulb',4)
    if(k%2===1)d.boss(p[0],p[1]-.213,z+.162,.068,pearl,'bulb')
  }
}

function valance(d,w,y,z,c){
  const count=Math.round(w/.412)
  d.block(0,y,.393,w,.719,z*2-.799,navy,'plate',.149)
  for(let j=0;j<count;j++){
    const x=(j+.5)*w/count-w*.5
    d.panel(x,y+.097,z,.227,.441,j%3===1?bronze:iron,'bronze')
    d.stud(x,y+.473,z+.064,.058,j%5===1?pearl:c)
    d.panel(x,y+.173,z+.056,.188,.078,c,'wake')
  }
  for(const h of [y,y+.667])d.bar(0,h,z,w+.179,.111,.135,copper,'bronze')
  for(let j=-4;j<=4;j++){
    const x=j*w*.109
    d.bar(x,y-.072,z*.47,.184,.158,z*.934,bronze,'bronze')
    d.bar(x,y-.172,z*.587,.109,.071,z*.588,pearl,'glass')
    if(j%2===0)continue
    d.rod([x,y+.631,z-.186],[x,y+1.573,.163],.034,copper,'bronze',5)
  }
}

// Bring the lettering to the front edge of the projecting canopy.
// This keeps all three names legible from the pavement below.
function nameboard(d,id,y,z,h,c) {
  const broad=id===1?6.19:6.489,wing=id===7?.717:.436
  d.block(0,y,.438,2*broad,h,.317,navy,'plate',.106)
  d.block(0,y-.143,z*.51,10.591,.174,z*.967,iron,'plate',.111)
  d.block(0,y+h-.041,z*.51,10.541,.086,z*.953,copper,'bronze',.083)
  for(let j=-4;j<=4;j++)d.bar(j*1.117,y-.177,z*.486,.128,.077,z*.876,bronze,'bronze')
  d.block(0,y+.024,z-.123,10.513,h-.047,.367,navy,'plate',.176)
  d.print(id,0,y+.124,z+.081,10.179,h-.248,tint(pearl,1.489))
  for(const v of [y+.051,y+h-.057])d.bar(0,v,z+.064,10.551,.088,.157,brass,'bronze')
  for(const s of sides){
    const p=(t,u)=>[s*(5.182+t*(broad-5.182)),y+u*h, .533+(z-.519)*(1.-t)]
    d.face([p(0,0),p(1,0),p(1,1),p(0,1)],iron,'plate')
    for(let j=0;j<3;j++){
      const q=.5+(j-1)*.229,a=p(0,q),b=p(1,q)
      d.rod(a,b,j===1?.059:.038,j===1?c:copper,j===1?'glass':'bronze',5)
      const x=s*(5.125+.172*j)
      d.rod([x,y+.041,z-.209-j*.094],[x,y+h+wing*(1-j*.43),z-.209-j*.094],.103,j%2?brass:bronze,'bronze',6,.049,true)
    }
    d.boss(5.433*s,y+h+.087,z-.391,.11,c,'glass',8,.091)
  }
}

function union(d){
  // A gilt albatross, the shipping union's device. Each feather has a
  // solid leading edge and a narrow polished return, like a hood ornament.
  for(const s of sides){
    for(let j=0;j<5;j++){
      const x=s*(.328+j*.047),tip=s*(8.84-.803*j)
      const y=11.547-.468*j,b=15.369-.862*j
      const p=[x,y,.984],q=[s*3.614,y+.351,.922]
      const r=[tip,b,.559],t=[tip-s*.963,b-.753,.599]
      d.face([p,q,r,[s*5.293,y+1.979,.731]],j%2?0xd6873f:0xf7ad5f,'bronze')
      d.face([p,[x,y-.299,.693],t,r],j%2?0x844735:0xb1613d,'bronze')
      d.rod(p,r,.078,brass,'screw',5)
      d.rod(q,t,.038,amber,'wake',5)
    }
    d.face([[0,11.999,1.586],[s*.672,11.636,1.263],[s*.547,10.516,1.173],[0,8.912,1.177]],s>0?brass:bronze,'screw')
    d.rod([0,8.905,1.177],[s*.556,10.591,1.221],.038,amber,'bulb',4)
    d.rod([s*7.287,12.742,.613],[s*7.29,13.321,-.246],.111,iron,'plate',6)
    d.block(9.371*s,1.017,.233,1.178,17.972,.776,navy,'plate',.038)
    for(let j=0;j<3;j++){
      const x=9.369*s+.366*(j-1)
      d.bar(x,13.077,.684,.126,11.623,.187,copper,'bronze')
      d.panel(x,7.644,.798,.082,10.87,j===1?ice:brass,j===1?'bulb':'bronze')
    }
    lantern(d,9.381*s,.213,.881,6.369,ice)
    for(let j=0;j<3;j++){
      const x=s*(6.632+.794*j)
      d.block(x,6.447,.611,.709,1.615,.681,j%2?oxide:navy,'plate')
      d.panel(x,6.871,.973,.147,1.119,j%2?amber:ice,'bulb')
    }
    d.column(s*9.317,18.827,.152,.429,2.734,copper,'bronze',.093,8)
    d.ball(s*9.317,21.548,.152,.118,.188,.117,red,'bulb',6)
  }
  d.boss(0,11.593,1.263,.769,brass,'screw',23,.342)
  d.boss(0,11.593,1.577,.666,navy,'plate',22,.148)
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    const m=(h,t)=>[sin(a+t)*h,11.593+cos(a+t)*h,1.746+.013*(i%2)]
    d.face([m(.113,-.634),m(i%2?.356:.583,0),m(.107,.634)],i%2?brass:ice,'bulb')
  }
  d.boss(0,11.593,1.772,.144,pearl,'bulb',8,.041)
  d.bar(0,13.327,-.147,.631,9.373,.476,bronze,'bronze')
  d.bar(0,14.17,.143,.177,8.327,.143,ice,'bulb')
  d.bar(0,19.197,.019,19.926,.357,.597,iron,'plate')
  d.bar(0,19.21,.351,20.195,.076,.144,amber,'bulb')
  valance(d,17.764,5.794,2.126,ice)
  nameboard(d,1,6.424,2.153,1.607,ice)
  for(let j=-3;j<=3;j++){
    if(j===0)continue
    const x=(j-Math.sign(j)*.5)*3.983
    d.bar(x,3.21,.477,.143,4.633,.222,copper,'bronze')
    d.bar(x,3.158,.618,.041,4.203,.067,brass,'bronze')
    for(const h of [.853,1.279,4.247,5.358])d.bar(x,h,.566,.423,.109,.263,bronze,'bronze')
    d.boss(x,2.194,.633,.151,navy,'plate')
    d.boss(x,2.194,.688,.097,ice,'bulb')
  }
}

function shell(d){
  // Concave scallop shell over the Palace. A pair of ribs with an
  // amber glass fold between them runs to each irregular lip.
  const n=16
  for(let j=0;j<n;j++){
    const a=-1.205+j*2.41/n,b=a+2.41/n
    const p=(u,t,r)=>{
      const h=(6.636+1.834*cos(u*2.331))*r
      return [sin(u)*h,9.176+cos(u)*h,.681+(1-r)*.417+t]
    }
    const mid=(a+b)*.5
    for(let k=0;k<3;k++){
      const h=.121+.293*k,t=h+.293
      for(const s of sides){
        const x=s<0?a:b
        const col=s===1?0xff7c3e:0xf3b14c
        d.face([p(x,.114,h),p(mid,.368,h),p(mid,.368,t),p(x,.114,t)],
          tint(col,k===2?.73:k===0?.26:.581),'sail')
      }
      d.rod(p(a,.148,h),p(a,.148,t),.088,bronze,'bronze',6)
      d.rod(p(mid,.431,h),p(mid,.431,t),.046,k===1?red:amber,'wake',4)
    }
    const strip=[p(a,.132,1),p(mid,.327,1.03),p(b,.132,1)]
    d.chain(strip,.082,bronze,'bronze',6)
    d.boss(...strip[1],.081,pearl,'bulb')
  }
  d.ball(0,10.641,1.347,1.143,1.156,1.012,pearl,'sail',26)
  d.bezel(0,10.634,1.487,1.236,.091,brass,'bronze',32)
  for(const s of sides){
    for(let k=0;k<6;k++){
      const x=s*(1.194+.521*k)
      d.rod([x,9.313,.381],[x*1.377,10.367+.081*k,.172],.046,copper,'bronze',5)
    }
    d.rod([s*1.987,16.812,.628],[s*1.994,14.133,-3.419],.157,iron,'plate',6)
  }
}

function glassHall(d,palace){
  const hue=palace?red:ice
  rib(d,0,9.131,.367,10.963,5.696,hue)
  if(palace)shell(d)
  else {
    for(let j=-8;j<=8;j++){
      const a=j*.167
      const p=[10.897*sin(a),9.139+5.513*cos(a),.191]
      d.rod([0,9.034,.33],p,.083,verdigris,'bronze',5)
      const q=[p[0]*.864,9.139+4.74*cos(a),.433]
      d.boss(...q,.112,pearl,'bulb')
      if(j%2===0)d.rod(q,[p[0]*.449,9.139+2.467*cos(a),.521],.034,ice,'wake',5)
    }
  }
  // The braced canopy sweeps forward of the revolving doors. Open bay
  // over the lettering, solid panels only at the two ends.
  valance(d,palace?18.827:17.649,6.024,palace?2.672:2.22,hue)
  nameboard(d,palace?7:12,6.861,palace?2.701:2.25,1.919,hue)
  for(const s of sides){
    lantern(d,10.172*s,.224,.621,8.526,hue)
    for(let i=0;i<4;i++){
      const x=s*(7.194+.641*i)
      d.block(x,7.239,.329,.447,1.047,.547,iron,'plate')
      const t=[x,8.157,.631]
      d.face([[x-.192,7.356,.619],t,[x+.192,7.356,.619]],i%2?amber:hue,'sail')
    }
    for(const x of [2.062,6.173]){
      d.bar(s*x,3.399,.257,.219,5.353,.199,copper,'bronze')
      d.bar(s*x,3.715,.366,.049,4.456,.073,brass,'bronze')
      d.block(s*x,.296,.362,.638,.791,.447,iron,'plate',.047)
      d.block(s*x,.967,.381,.698,.107,.491,copper,'bronze',.049)
      d.boss(s*x,3.974,.461,.221,brass,'bronze',8,.167)
      d.boss(s*x,3.974,.627,.148,hue,'bulb')
    }
    for(const y of [.414,.631,1.151])d.bar(6.105*s,y,.329,7.161,.127,.336,bronze,'bronze')
  }
  for(let j=-2;j<=2;j++){
    const x=j*4.117
    d.bezel(x,4.416,.29,1.881,.061,copper,'bronze',16,.043,Math.PI-.043)
    for(let k=-4;k<=4;k++){
      const t=k*.289
      d.boss(x+1.687*sin(t),4.462+1.673*cos(t),.374,.046,k%2?hue:amber,'bulb')
    }
  }
}

function envelope(d,x,y,z,w){
  const p=(u,v,k)=>[x+w*u,y+w*v,z+k]
  d.bar(x,y,z,w,w*.591,.167,0xcd813d,'bronze')
  d.face([p(-.458,.267,.138),p(.458,.267,.138),p(0,-.047,.163)],cream,'sail')
  for(const s of sides){
    d.face([p(.466*s,.214,.117),p(.466*s,-.234,.117),p(.121*s,-.014,.111)],amber,'glass')
  }
  d.face([p(-.443,-.261,.097),p(0,.043,.121),p(.443,-.261,.097)],pearl,'sail')
  d.boss(x,y-.037*w,z+.174,w*.072,oxide,'plate',12,.092)
  d.boss(x,y-.037*w,z+.271,w*.058,red,'wake',12,.051)
}
const cream=0xffeacc

function dispatch(d){
  d.block(0,11.727,.194,.611,6.071,.736,bronze,'bronze')
  for(const s of sides){
    d.rod([0,16.671,.386],[5.716*s,13.173,-4.411],.184,iron,'plate',6)
    for(let j=0;j<6;j++){
      const h=14.627-j*.547,u=s*2.191,r=s*(9.377-j*.837)
      const p=[u,h,.577],q=[r,h+1.264,.327]
      d.face([p,q,[r-.657*s,h+.801,.333],[u,h-.384,.569]],j%2?bronze:copper,'bronze')
      d.rod(p,q,.084,j%2?amber:red,'flame',5)
      d.rod([u,h-.334,.61],[r-.691*s,h+.823,.38],.054,brass,'bronze',5)
    }
    lantern(d,9.519*s,.22,.497,6.659,amber)
  }
  d.bar(0,7.864,.571,11.524,1.733,.496,navy,'plate')
  d.print(15,0,7.124,.848,11.193,1.519,tint(pearl,1.484))
  envelope(d,0,13.394,.751,5.416)
  for(const h of [6.939,8.817])d.bar(0,h,.818,12.414,.142,.137,brass,'bronze')
  for(let k=-8;k<=8;k++)d.stud(.69*k,6.693,.586,.059,amber)
}

// Behind the retained grate. The inward-lit half of the workshop is
// visible in parallax between the bars from the pavement.
function loading(d,dive) {
  for(const s of sides){
    const u=s*5.748
    d.block(u,.537,-1.803,3.718,1.27,1.581,0x673628,'plate')
    for(let j=-3;j<=3;j++)d.bar(u+j*.511,1.196,-.981,.053,1.234,.091,bronze,'bronze')
    for(const h of [.662,1.687])d.bar(u,h,-.961,3.816,.114,.108,copper,'bronze')
    d.print(dive?8:11,u,1.12,-.911,2.627,.352,pearl)
    for(const t of [-1,0,1]){
      const x=u+t*.729,h=dive?1.494:1.039+t*.132
      if(dive){
        d.column(x,1.817,-1.728,.291,h,t?0x295562:oxide,'bronze',.289,9)
        d.column(x,1.801+h,-1.728,.292,.316,brass,'bronze',.128,9)
        for(let k=0;k<3;k++)d.column(x,1.987+.521*k,-1.728,.306,.117,iron,'plate',.306,9)
      }else {
        d.block(x,1.821,-1.74,.716,h,.873,0xc08754,'plate',.053)
        d.bar(x,1.821+h*.5,-1.289,.072,h-.031,.064,bronze,'bronze')
        d.panel(x+.13,1.973,-1.282,.176,.214,pearl,'glass')
      }
    }
    for(const x of [s*2.351,s*5.422]){
      d.rod([x,6.022,-2.644],[x,4.254,-2.644],.049,iron,'plate',5)
      d.column(x,4.224,-2.644,.431,.277,bronze,'bronze',.231,8)
      d.column(x,4.117,-2.644,.36,.111,pearl,'bulb',.368,8)
    }
    for(let j=0;j<2;j++){
      const x=s*(1.267+1.439*j)
      d.block(x,.761,-3.103,1.271,3.08,.31,navy,'plate')
      d.print(dive?(j?19:17):(j?16:18),x,1.231,-2.918,1.16,1.416,0xffffff)
      for(const h of [.883,1.063,2.721,3.414])d.bar(x,h,-2.884,1.247,.098,.127,copper,'bronze')
      for(let k=-2;k<=2;k++)d.stud(x+k*.212,3.077,-2.769,.046,k%2?red:amber)
    }
  }
  for(let k=-2;k<=2;k++)d.bar(k*1.476,5.777,-1.976,.711,.046,2.95,dive?0x43cfcb:0xfda55a,'bulb')
}

export function embankmentGates(batch,light){
  for(const [x,z,name,bearing,draw,col] of [
    [178.793,72,'Union',-HALF,union,ice],
    [178.793,120,'Market',-HALF,d=>glassHall(d,false),ice],
    [168,178.793,'Palace',Math.PI,d=>glassHall(d,true),red],
    [178.793,168,'Night Mail',-HALF,d=>{dispatch(d);loading(d,false)},amber],
    [120,178.793,'Receiving',Math.PI,d=>loading(d,true),ice]
  ]){
    const side=bearing===-HALF
    batch(name,x,10.981,z,side?11:25,23.731,side?25:11,135,(_,d)=>{
      d.at(x,0,z,bearing,()=>{
        draw(d)
        for(const sign of sides){
          const [u,y,v]=d.world(6.734*sign,4.839,1.69)
          light(u,y,v,col,10.556,1.674,2.82,.221)
        }
      })
    },side?'x':'z')
  }
}
