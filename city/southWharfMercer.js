import { HALF, sin, cos, TAU, tint } from './draft.js'
import { frontStyle } from './display.js'
import { landing } from './southWharfEtch.js'
import { printUV, keyUV } from './southWharfPrint.js'
import { bronze, copper, brass, iron, navy, coal, pearl, sides } from './southWharfAlloy.js'

const wine=0x741c28, rose=0xff936b, nickel=0xb2b9ac, cream=0xffdb9d

// A formed brass horn. Each petal is cut against a swept, flared axis,
// ending in an individually scalloped rolled lip. Foil UVs run along the
// joints so grain, seams and polished high spots turn with the bell.
function gramophone(d){
  const horn=(t,a)=>{
    const pulse=.5+.5*cos(a*12)
    const x=-1.722-.637*sin(t*Math.PI)+3.623*t*t+4.984*t*t*(1-t)
    const y=1.811+3.118*t+1.475*sin(t*Math.PI*.906)
    const z=1.21+2.313*t*t
    const dx=7.246*t-2.001*cos(t*Math.PI)+9.968*t-14.952*t*t
    const dy=3.118+4.198*cos(t*Math.PI*.906)
    const dz=4.626*t
    const pitch=Math.atan2(dy,Math.hypot(dx,dz)),yaw=Math.atan2(dz,dx)
    const radius=(.136+.162*t+1.959*t**3.111)*(1+.078*t*pulse)
    const u=radius*cos(a),v=radius*sin(a),lip=t**8*.156*pulse
    const b=lip*cos(pitch)-v*sin(pitch)
    return [x+cos(yaw)*b-sin(yaw)*u,y+cos(pitch)*v+lip*sin(pitch),z+sin(yaw)*b+cos(yaw)*u]
  }
  for(let j=0;j<48;j++){
    const a=(j+2)*TAU/48,b=a+TAU/48
    for(let i=0;i<15;i++){
      const u=i/15,v=(i+1)/15
      const L=tint(j%4===2?0xc17d33:0xe69442,.179+.953*u*u)
      const pu=horn(u,a),pv=horn(v,a)
      d.face([pu,pv,horn(v,b),horn(u,b)],L,'foil',[[u*6,a],[v*6,a],[v*6,b],[u*6,b]])
      if(j%4===0)d.rod(pu,pv,.026,copper,'bronze',4,.034)
    }
    d.rod(horn(1,a),horn(1,b),.062,brass,'bronze',6)
    d.rod(horn(.982,a),horn(.982,b),.021,cream,'glass',4)
  }
  d.column(-1.722,1.491,1.21,.262,.341,brass,'bronze',.164,14)
  d.block(0,.271,1.464,4.081,1.131,2.143,0x82402a,'walnut',.097)
  for(const s of sides){
    d.bar(1.843*s,.876,2.59,.194,.934,.179,bronze,'bronze')
    d.column(1.723*s,0,2.232,.193,.328,copper,'bronze',.256,9)
    d.boss(1.469*s,.893,2.541,.178,brass,'bronze',10,.079)
    d.boss(1.469*s,.893,2.627,.119,iron,'plate',10,.037)
  }
  d.bar(0,.774,2.559,2.363,.702,.066,navy,'plate')
  for(let j=-7;j<=7;j++)d.bar(j*.142,.774,2.613,.039,.614,.058,copper,'bronze')
  for(const h of [.269,1.406]){
    d.block(0,h,1.429,4.397,.136,2.498,0x6c3431,'walnut',.118)
    d.bar(0,h+.083,2.683,4.158,.061,.071,brass,'bronze')
  }
  d.column(.276,1.538,1.484,1.109,.121,copper,'bronze',1.183,32)
  d.column(.276,1.658,1.484,1.291,.074,coal,'plate',1.291,32)
  d.disc(.276,1.736,1.484,.412,.412,wine,'bronze',18)
  d.column(.276,1.727,1.484,.048,.147,nickel,'bronze',.041,8)
  const elbow=[-1.413,2.146,1.436],head=[-.253,1.855,2.157]
  d.chain([[-1.892,2.094,1.217],elbow,[-.772,2.251,1.551],[-.296,2.151,1.814],head],.067,nickel,'bronze',8)
  d.boss(...head,.158,bronze,'bronze',12,.108)
  d.chain([[2.037,.809,1.831],[2.531,.809,1.831],[2.846,.438,2.124]],.051,copper,'bronze',7)
  d.rod([2.826,.438,2.124],[3.221,.438,2.124],.073,coal,'bronze',8,.133,true)
  for(const s of sides)d.at(0,0,.883,0,()=>{
    const u=s*5.679
    // Short outriggers tie the brass stave to the masonry behind the
    // windows. The five lines and notes are pinned to these brackets.
    for(const x of [-1.991,3.441]){
      const k=u+s*x,y=2.916+.944*(x+2.28)/6.06
      const z=.543-.132*(x+2.28)/6.06
      d.bar(k,y,z-.034,.082,1.389,.102,iron,'plate')
      for(const a of sides){
        d.rod([k,y+.539*a,-1.117],[k,y+.539*a,z-.021],.061,bronze,'bronze',5)
        d.boss(k,y+.539*a,z,.053,brass,'bronze',6,.06)
      }
    }
    for(let j=-2;j<=2;j++){
      const h=2.916+j*.296
      d.rod([u-s*2.28,h,.543],[u+s*3.78,h+.944,.411],.029,j===0?rose:brass,j===0?'wake':'bronze',4)
    }
    for(let i=0;i<3;i++){
      const x=u+s*(i*1.566-.854),y=3.11+i*.257+.29*sin(3.87*i+1.59*s)
      const h=2.916+.944*(i*1.566+1.426)/6.06
      d.rod([x,h,.403],[x,y,.657],.036,iron,'plate',5)
      d.ball(x,y,.669,.329,.194,.136,rose,'glass',8)
      d.bar(x+.239,y+.514,.651,.078,1.096,.074,brass,'bronze')
    }
  })
}

// A satellite office of the Herald. A replica of the city desk machine
// carries the matching North Star proof, including the curl around the roll.
function typewriter(d){
  const rail=(a,b,y,z,r,c)=>d.rod([a,y,z],[b,y,z],r,c,'bronze',13,r,true)
  for(const s of sides){
    const x=s*2.42
    d.block(x,.017,1.348,.522,.446,1.977,coal,'slate',.136)
    d.block(x,.344,1.122,.497,1.295,1.391,iron,'plate',.128)
    d.bar(x,1.576,1.48,.419,.207,1.731,nickel,'bronze')
    d.rod([x,1.643,1.218],[x,2.436,1.252],.087,brass,'bronze',8)
    rail(x,x+s*.797,2.602,1.214,.096,nickel)
    rail(x+.753*s,x+1.09*s,2.602,1.214,.236,coal)
  }
  d.block(0,.21,1.646,5.456,.312,2.692,iron,'slate',.155)
  d.block(0,.506,1.147,4.782,1.12,1.632,0x242632,'plate',.108)
  d.bar(0,.392,3.004,5.198,.079,.065,brass,'bronze')
  d.bar(0,1.518,2.049,4.866,.167,.208,nickel,'bronze')
  d.bar(0,2.223,1.095,5.82,.347,.563,coal,'slate')
  rail(-2.737,2.737,2.602,1.214,.327,coal)
  rail(-2.852,2.852,2.419,1.606,.062,nickel)
  d.chain([[-2.347,2.45,1.463],[-3.196,2.583,1.845],[-3.911,3.047,1.989]],.073,nickel,'bronze',8)
  d.rod([-3.903,3.048,1.989],[-4.41,3.103,2.147],.098,coal,'bronze',9,.142,true)
  for(let j=-9;j<=9;j++){
    const x=j*.224
    const step=Math.cos(j*.137)
    d.rod([x*.428,.621,1.966],[x,1.441,2.045],.021,bronze,'bronze',4)
    d.rod([x,1.646,1.416],[x*.566,1.995+.193*step,1.536],.034,nickel,'bronze',4)
    d.stud(x,2.251,1.375,.023,cream)
  }
  // Store the proof against a slightly bowed paper rest.
  const v=(u,t)=>[u*3.929,2.592+t*2.61,1.568-.606*t+.119*t*t+.081*sin(t*Math.PI)]
  const [low,,high]=printUV(20)
  for(let i=0;i<6;i++){
    const t=i/6,l=(i+1)/6,shade=.647+t*.32
    const uv=(s,t)=>[s?high[0]:low[0],low[1]+(high[1]-low[1])*t]
    d.face([v(-.5,t),v(.5,t),v(.5,l),v(-.5,l)],tint(pearl,shade),'leaflet',[uv(0,t),uv(1,t),uv(1,l),uv(0,l)])
  }
  for(let row=0;row<3;row++)for(let j=-5;j<=5;j++){
    const x=(j+(row%2)*.45)*.361,h=.81+row*.329,z=3.094-row*.144
    d.column(x,.502,z,.037,h-.491,bronze,'bronze',.041,6)
    d.rod([x,h,z],[x,h-.047,z+.132],.153,copper,'bronze',14,.165,true)
    d.rod([x,h-.047,z+.132],[x,h-.053,z+.148],.141,bronze,'bronze',14,.137,true)
    const cap=[],print=[]
    for(let k=0;k<14;k++){
      const t=k*TAU/14,a=cos(t),b=sin(t)
      cap.push([x+.128*a,h-.056+.121*b,z+.154+.043*b])
      print.push(keyUV(11*row+j+5,a,b))
    }
    d.face(cap,0xfff1d4,'leaflet',print)
  }
  d.bar(0,.632,3.196,2.361,.109,.179,navy,'plate')
  d.bar(0,.632,3.284,2.294,.034,.043,brass,'bronze')
}

function pier(d,x,h,light){
  d.block(x,.127,.174,.593,h,.48,0x7b604e,'ashlar',.049)
  for(let j=0;j<8;j++){
    const y=.197+j*.718
    d.block(x,y,.231,.568,.705,.424,tint(0x6b6061,.853+.116*sin(j*1.947+x)),'ashlar',.046)
  }
  d.block(x,.14,.221,.676,.667,.496,0x342832,'slate',.051)
  for(const s of sides){
    d.bar(x+s*.269,3.218,.477,.051,5.328,.088,bronze,'bronze')
    d.bar(x+s*.153,2.014,.45,.046,1.931,.103,copper,'bronze')
  }
  for(const y of [.193,.837,1.024,2.888,3.273,5.848,6.04])d.bar(x,y,.439,.629,.058,.151,bronze,'bronze')
  d.bar(x,1.972,.458,.205,1.875,.063,iron,'slate')
  for(const y of [1.143,2.703])d.boss(x,y,.489,.043,brass,'bronze',6)
  d.boss(x,3.623,.463,.219,bronze,'bronze',10,.067)
  d.boss(x,3.623,.53,.128,iron,'plate',10,.096)
  d.bar(x,3.612,.749,.149,.094,.278,copper,'bronze')
  d.column(x,3.62,.863,.124,.136,bronze,'bronze',.21,8)
  d.column(x,3.749,.863,.181,.601,light,'glass',.221,8)
  d.column(x,4.347,.863,.284,.116,bronze,'bronze',.143,8)
  for(let j=-2;j<=2;j++){
    const a=j*TAU/8
    d.rod([x+.183*sin(a),3.743,.863+.182*cos(a)],[x+.227*sin(a),4.357,.863+.227*cos(a)],.013,copper,'bronze',4)
  }
}

function windowCase(d,x,y,plate){
  d.at(x,y,.298,0,()=>{
    d.block(0,0,.013,1.411,1.318,.241,0x27212d,'slate',.041)
    d.block(0,.133,.091,1.28,.986,.124,bronze,'bronze')
    if(x>0)d.print(plate,0,.296,.171,1.117,.739,cream)
    else{
      d.panel(0,.162,.158,1.172,.931,coal,'slate')
      if(plate===21){
        // Table radio grille and paired bakelite volume knobs.
        for(let j=-4;j<=4;j++){
          const u=j*.116
          d.bar(u,.793,.17,.081,.461-.024*Math.abs(j),.018,0x302524,'ashlar')
          d.bar(u,.798,.187,.01,.452-.024*Math.abs(j),.022,brass,'bronze')
        }
        d.bar(0,.46,.183,.97,.127,.046,copper,'bronze')
        d.bar(0,.46,.21,.891,.083,.029,cream,'glass')
        for(let i=-14;i<=14;i++){
          d.panel(i*.029,.43,.231,.007,i%4?.027:.063,navy,'plate')
        }
        d.bar(-.12,.467,.24,.017,.123,.019,wine,'plate')
        for(const s of sides){
          d.boss(s*.354,.293,.172,.087,brass,'bronze',12,.057)
          d.boss(s*.354,.293,.231,.067,coal,'slate',12,.046)
          d.bar(s*.354,.327,.281,.013,.046,.007,brass,'bronze')
        }
      }else{
        // A framed shipping notice with the paper folded over a ledge.
        d.print(18,0,.349,.179,.647,.697,pearl)
        for(const s of sides){
          d.bar(s*.339,.691,.194,.026,.724,.048,brass,'bronze')
          d.bar(s*.453,.651,.197,.048,.553,.051,copper,'bronze')
        }
        d.bar(0,.201,.213,1.033,.053,.213,copper,'bronze')
        for(let i=0;i<5;i++)d.bar(.019*sin(i*2.32),.236+i*.014,.243,.697,.011,.142,i%2?0xccab86:0x927056,'plate')
        d.boss(0,.347,.224,.062,brass,'bronze',10,.046)
        d.boss(0,.347,.271,.051,wine,'plate',10,.016)
      }
    }
    for(const s of sides){
      for(const y of [.213,1.048])d.boss(s*.561,y,.158,.022,brass,'bronze',6)
      d.bar(.622*s,.617,.153,.024,.978,.021,brass,'bronze')
    }
    d.bar(0,.11,.134,1.379,.042,.156,brass,'bronze')
    d.bar(0,1.175,.118,1.381,.088,.171,copper,'bronze')
    d.bar(0,1.122,.209,1.177,.028,.062,pearl,'bulb')
    d.bar(0,1.263,.09,1.522,.108,.383,iron,'plate')
  })
}

function facade(ctx,d,music){
  const z=music?96:144,h=music?6.534:8.438
  const lamp=music?rose:0xc4ecf7,trim=music?wine:0x173544
  d.at(61,0,z,HALF,()=>{
    // Iron outriggers sit over the shop's own lettering. Open lattice below
    // the stage keeps the centre light and the two shopfronts distinct.
    const depth=music?2.872:3.871,span=music?6.741:6.048
    d.block(0,h-.263,depth*.48,span,.263,depth,iron,'plate',.143)
    d.bar(0,h-.098,depth*.983,span-.194,.048,.059,copper,'bronze')
    for(const s of sides){
      const x=s*span*.39
      d.rod([x,h-.193,depth*.833],[x,h+2.273,.061],.041,brass,'bronze',5)
      d.rod([x,h+.147,.093],[x,h-.167,depth],.089,bronze,'bronze',6)
      d.bar(x,h-.314,depth*.47,.152,.154,depth,bronze,'bronze')
      d.boss(x,h-.286,depth*.959,.095,brass,'bronze',8,.061)
      d.bar((music?1.722:2.42)*s,h+.012,music?2.201:1.319,.556,.074,music?.681:2.064,bronze,'bronze')
      for(let j=0;j<3;j++){
        const y=6.277+j*.179,dx=(7.503+.267*j)*s
        d.bar(dx,y,.791-j*.17,8.892-.516*j,.124,.367,bronze,'bronze')
        d.bar(dx,y+.043,.983-j*.17,8.831-.516*j,.032,.044,j?brass:lamp,j?'bronze':'bulb')
      }
    }
    if(!music){
      // The old iron balcony carries the press display. Step the return
      // away from the fascia, with cast brackets below the projecting lip.
      for(const s of sides){
        d.bar(s*2.471,h+.012,3.046,.479,.091,.819,bronze,'bronze')
        d.rod([s*2.437,h-.274,3.526],[s*2.437,h-1.092,.073],.103,copper,'bronze',7)
      }
      for(let i=-3;i<=3;i++){
        const x=i*.696
        d.bar(x,h-.292,1.798,.046,.126,3.616,copper,'bronze')
        d.bar(x,h-.312,2.332,.198,.091,.793,cream,'glass')
      }
    }
    d.at(0,h,music?0:.573,0,()=>music?gramophone(d):typewriter(d))
    d.front={s:1,c:0,mid:d.batch('plate').i.length}
    landing(d,music?1:2,frontStyle(1,z/48,1))
    for(const s of sides){
      pier(d,s*11.783,h,lamp)
      windowCase(d,s*10.583,1.085,music?21:20)
      // Segment the marble, with dark reveals between the cut stones.
      for(let j=0;j<8;j++){
        const x=s*(2.275+1.193*j)
        d.block(x,.138,.258,1.181,.196,.342,0x452e31,'slate',.011)
        d.bar(x,.355,.361,1.192,.054,.196,copper,'bronze')
      }
      const u=s*(music?7.993:8.531),v=music?4.236:4.538
      d.bar(u,5.639,.731,4.646,.114,1.734,iron,'plate')
      d.bar(u,5.758,1.591,4.774,.131,.194,trim,'slate')
      d.bar(u,5.597,1.621,4.771,.043,.163,copper,'bronze')
      for(let k=-3;k<=3;k++){
        const x=u+k*.634
        d.bar(x,5.572,.822,.046,.069,1.641,brass,'bronze')
        if(k%2===0)d.bar(x,5.56,.868,.227,.091,.916,cream,'glass')
      }
      for(const k of [-1,0,1]){
        const x=u+k*1.621,y=v+Math.abs(k)*.297
        d.column(x,y+.138,1.381,.029,5.522-y,brass,'bronze',.028,6)
        d.column(x,y+.071,1.381,.267,.211,iron,'bronze',.091,11)
        d.column(x,y+.078,1.381,.302,.057,copper,'bronze',.251,11)
        d.ball(x,y+.013,1.381,.187,.136,.187,k?cream:pearl,'glass',10)
      }
    }
  })
  ctx.nav.air(62.972,h-.372,z,4.09,music?8.967:5.797,7.01)
  if(music)ctx.nav.air(65.28,h+3.308,z-1.892,2.553,4.516,4.371)
  for(const s of sides){
    ctx.nav.wall(61.422,.12,z+11.047*s,.241,2.719,2.16)
    ctx.nav.air(61.887,4.011,z+s*8,1.821,2.899,5.621)
  }
}

export function mercerShops(batch){
  batch('Heartbeat',63.73,7.517,96,6.843,15.486,25.934,122,(ctx,d)=>facade(ctx,d,true))
  batch('Herald city desk',62.848,7.142,144,4.627,14.652,25.934,117,(ctx,d)=>facade(ctx,d,false))
}
