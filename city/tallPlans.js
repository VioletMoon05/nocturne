import { rectangle, sin, cos, tint } from './draft.js'

// Keep a local coordinate system for every lot. The direction of the long
// window plane, its projecting pilasters and the narrower shaft always agree.
const slate=0x182747, iron=0x0b1428, nickel=0x364462, shade=0x070e1b
const gilded=tint(0xffbd72,1.435), signal=tint(0xf66c43,1.2)

export function drawTower(b,p) {
  const {x,z,w,depth:d,h,key,tone,kind,yaw,rank,r}=p
  const c=cos(yaw),s=sin(yaw)
  const deep=Math.max(0,Math.min(1,(p.distance-428)/137))
  const pitch=(1.96+.447*r())*(1.+.149*deep)
  const storey=(3.12+.669*r())*(1.+.252*deep)
  const bevel=rank===3?.057:rank===2?.036:0
  const cap=tint(tone,1.613), returnWall=tint(tone,.594)
  const N=kind%3, side=r()>.5?1:-1, grand=rank===3
  let unit=key
  function make(a,e,y,width,depth,rise,form,colour=tone,taper=1,cut=0,bay=pitch,roof=true) {
    if(rise<.05||width<.049||depth<.049)return
    const shape=rectangle(width,depth,Math.min(width,depth)*cut)
    for(const point of shape){
      const [u,v]=point
      point[0]=u*c+v*s
      point[1]=v*c-u*s
    }
    const story=form===48?storey*1.749:form===49||form===50?rise:storey
    b.band(x+a*c+e*s,y,z+e*c-a*s,shape,rise,colour,form,
      unit+=1.9437,bay,story,taper,roof)
  }

  const recess=key%10<1.34&&rank<2
  const role=recess?46:kind%4===3?25:N===2?47:46

  // Along the edge of town, turn the lower offices towards the streets
  // that approach them. A recessed main wall leaves room for the stairs
  // and a shorter wing, each with its own roof. Keep all three below the
  // original coping and inside the surveyed plot.
  function lower(height,cut=0,roof=true) {
    if(Math.max(Math.abs(x),Math.abs(z))>=244){
      make(0,0,0,w,d,height,role,tone,1,cut,pitch,roof)
      return
    }
    const localX=z*s-x*c,localZ=-x*s-z*c
    const across=Math.abs(localX)>Math.abs(localZ)
    const face=Math.sign(across?localX:localZ)
    const W=across?d:w,D=across?w:d
    const hand=side*W
    function layer(a,e,y,width,depth,H,form,paint,bay=pitch,taper=1,roof=true) {
      const U=hand*a,V=face*D*e,A=W*width,B=D*depth
      make(across?V:U,across?U:V,y,across?B:A,across?A:B,H,form,paint,taper,0,bay,roof)
    }
    const floor=height*(.306+.319*(key%1))
    const stair=height*(.708+.219*((key*.978)%1))
    const bank=N===2?.612:.731
    const back=rank>0?.054:.099
    layer(0,-back*.5,0,1,1-back,height,role,tone,pitch,1,roof)
    const centre=.5-bank*.5
    if(N===2&&floor>25){
      // The covered markets have an upper mezzanine under the working
      // floors. The corner stairs cut its glass into three unequal bays.
      const sill=floor*(.483+.213*((key*.345)%1))
      layer(centre,.414,0,bank,.172,sill,46,slate,pitch*.901,1,false)
      layer(centre,.417,sill,bank+.006,.193,.579,21,nickel,.637,1,false)
      layer(centre,.414,sill+.579,bank,.172,4.18,kind<6?49:3,iron,1.617,1,false)
      layer(centre,.417,sill+4.759,bank+.009,.193,.647,21,slate,.639)
      layer(centre,.414,sill+5.406,bank,.172,floor-sill-5.406,25,slate,pitch*.92,1,false)
      layer(.473,.141,0,.079,.451,floor+7.861,48,returnWall,1.544)
      layer(.473,.141,floor+7.861,.087,.461,.773,10,nickel)
    }else layer(centre,.414,0,bank,.172,floor,kind%2?47:46,slate,pitch*.901,1,false)
    layer(.5-bank*.5,.414,floor,bank+.009,.201,.627,21,nickel,.492)
    if(N===1){
      layer(.193,.411,floor+.627,.531,.179,3.772,49,iron,1.662,1,false)
      layer(.193,.411,floor+4.399,.542,.198,.567,10,slate)
    }else if(N===0){
      layer(.078,.429,floor+.627,.427,.137,1.381,21,slate,.669)
      layer(-.103,.421,floor+.627,.114,.141,5.684,48,returnWall,1.204)
    }
    const a=-(bank*.5+.02),A=.96-bank
    layer(a,.413,0,A,.19,stair,kind%3?48:25,returnWall,1.354,1,false)
    layer(a,.413,stair,A+.012,.202,.618,10,nickel)
    if(N!==1){
      layer(a,.423,stair+.618,A*.923,.171,3.51,N===0?26:49,iron,1.097,.81)
      layer(a,.423,stair+4.128,A*.806,.147,.43,10,slate)
    }
    if(N===2){
      const top=floor+1.53
      for(const offset of [.026,.388])
        layer(offset,.485,0,.069,.072,top,20,iron,.617)
    }
  }
  if(h<79||rank===0&&h<118){
    // Short bulkheads and elevator machine rooms among the deep courtyards.
    const plant=h>56&&p.distance<323
    lower(h,0,!plant)
    if(plant){
      make(0,0,h-.318,w+.219,d+.216,.318,21,slate,1,0,.616)
      const wall=(a,b,y,W,D,H,role=10,c=iron,taper=1)=>make(a*w,b*d,h+y,W*w,D*d,H,role,c,taper)
      if(kind%3===0){
        // Lift head with three north-light sawteeth alongside the stair.
        wall(-.218,.036,0,.291,.621,4.371,46,slate)
        wall(-.218,.036,4.371,.311,.638,.413,10,nickel)
        wall(.176,.042,0,.447,.722,1.217,21,slate)
        for(let i=-1;i<2;i++){
          wall(.176,i*.217+.042,1.217,.407,.198,1.628,48,iron,.63)
          wall(.176,i*.217+.042,2.845,.29,.149,.337,10,slate)
        }
        wall(-.223,-.182,4.784,.031,.032,6.87,10,iron,.183)
      }else if(kind%3===1){
        // A rooftop machine hall with rows of light under the eaves.
        wall(.12,-.064,0,.544,.693,3.318,46)
        wall(.12,-.064,3.318,.561,.719,.494,10,nickel)
        wall(.204,-.13,3.812,.311,.389,2.748,10,slate)
        wall(-.267,.081,0,.148,.442,4.91,48,iron)
        wall(-.267,.081,4.91,.163,.48,.54,10,slate)
        wall(-.264,.083,5.45,.119,.318,1.341,10,iron,.65)
      }else{
        // An industrial staircase and the offset parapet facing the port.
        wall(.012,.011,0,.738,.699,2.337,46,iron)
        for(const a of [-1,1])wall(a*.266,.011,2.337,.089,.748,.516,10,slate)
        wall(.032,-.172,2.337,.312,.267,5.199,48,iron)
        wall(.032,-.172,7.536,.328,.296,.393,10,nickel)
      }
      return
    }
    if(h>39&&p.distance<439){
      const u=(r()-.5)*w*.48,v=(r()-.5)*d*.41
      make(u,v,h,.564*w,.459*d,2.87+r()*3.92,10,iron)
    }
    return
  }

  // All dimensions are measured from the coping down. Leave an uneven
  // interval between the bank of offices and the crown's first light.
  const narrow=kind===1||kind===5||kind===10
  const broad=kind===4||kind===6||kind===9
  const W=w*((narrow?.338:broad?.578:.448)+.099*r())
  const D=d*((narrow?.424:broad?.545:.398)+.114*r())
  const depthOfCrown=Math.min(h*.203,Math.max(W,D)*(.897+.38*r()+(grand?.46:0)+(narrow?.54:0)))
  const top=h-depthOfCrown
  const foot=top*(.303+.225*r())
  const shoulder=top*((narrow?.547:.616)+.156*r())
  const width=w*(broad?.824:.717),depth=d*(broad?.798:.714)
  const u=w*(N===0?.049:.096)*side, v=d*(r()-.5)*.14
  const shaft=recess?46:kind===4?47:kind===11?48:kind===9?46:rank===3?47:role
  const neck=rank>=2?Math.min(4.693,.119*(top-shoulder)):0
  const start=rank===0?top*.633:foot
  lower(start,bevel,!grand)
  if(rank>0) {
    make(u*.52,v*.63,foot,width,depth,shoulder-foot,recess?46:kind===8?48:kind%2?46:47,tone,1,bevel,pitch,rank<2)
    if(rank>=2) {
      const up=.873+.824*r()
      make(u*.52,v*.63,shoulder-up,width+.37,depth+.39,up,21,slate,1,bevel,.781)
      make(u,v,shoulder,W+.818,D+.814,neck,49,cap,1,bevel,1.588)
      // Paired returns alternate between the dark lift riser and a line
      // of tall divided windows leading up from a much lower terrace.
      const wall=side*(width*.452)
      const extension=shoulder+(.308+r()*.476)*(top-shoulder)
      const a=u-wall*.699
      make(a,v,foot-.384,w*.161,D*.748,extension-foot+.384,48,returnWall,1,0,1.739)
      make(a,v,extension,w*.162,D*.75,.871,10,slate)
      if(grand) {
        make(0,0,foot-.859,w+.39,d+.392,.859,21,slate,1,bevel,.776)
        make(a,v,extension+.871,w*.134,D*.569,3.483,49,iron,.791,0,1.61)
        const H=extension*.62
        for(const l of [-1,1]){
          const bar=l*width*.442+u*.52
          const height=H+(l>0?4.6:0)
          make(bar,l*depth*.468,foot*.637,width*.145,depth*.224,height-foot*.637,48,returnWall,1,0,1.52)
        }
      }
    }
  }
  const y=rank>0?shoulder+neck:start
  make(u,v,y,W,D,top-y,shaft,cap,1,bevel,pitch*.927)
  if(rank>=2){
    // Interrupted vertical blackstone ribs stand just proud of the sash.
    for(const a of [-1,1]){
      const end=top+(a===side?.889:0.)
      const m=.487*W*a
      const n=(a*side)*D*.466
      make(u+m,v+n,y-.43,W*.093,D*.113,end-y+.43,10,shade)
      if(grand){
        make(u-m,v+n,y-.43,W*.089,D*.109,end-y+.43,10,iron)
        make(u+m,v+n,end,W*.09,D*.11,2.718,10,nickel,.278)
      }
    }
  }
  const head=(l,j,A,B,a,e,form=10,taper=1,colour=slate,cut=0,bay=1.463)=>
    make(u+W*l,v+D*j,top+depthOfCrown*a,A*W,B*D,(e-a)*depthOfCrown,form,colour,taper,cut,bay)
  const level=(A,B,a,e,form,taper,colour,cut,bay)=>head(0,0,A,B,a,e,form,taper,colour,cut,bay)
  const mast=(a,off=0,lamp=false)=>{
    const thin=Math.min(W*.059,.548)
    const tintHeight=lamp?.631:0
    make(u+W*off,v,top+depthOfCrown*a,thin,thin,(1-a)*depthOfCrown-tintHeight,10,shade,.341)
    if(lamp)make(u+W*off,v,h-tintHeight,.449,.45,tintHeight,11,signal)
  }
  if(!rank){
    level(.842,.898,0,.441,46)
    level(.663,.717,.441,1,10,kind%2?.543:.92)
    return
  }
  if(grand)level(1.021,1.023,-.021,.023,10,1,nickel,.066)
  switch(kind){
    case 0: // A gold fillet and twin swept lanterns beside a thin aerial.
      level(1,1,0,.039,11,1,gilded)
      level(.962,.927,.039,.271,50,.771,iron,.075,1.084)
      level(.673,.691,.271,.459,10,.671,iron)
      level(.442,.457,.459,.676,49,.972,iron,0,1.365)
      for(const a of [-1,1])head(a*.104,0,.2,.429,.676,.793,10,.364)
      mast(.756,.058,grand)
      break
    case 1: // Steep hipped roof rising from a narrow setback.
      level(.969,.963,0,.127,49)
      level(.896,.921,.127,.582,10,.304,iron)
      level(.28,.265,.582,.682,50,.89,cap)
      level(.226,.224,.682,.808,10,.041)
      mast(.76)
      break
    case 2: // A three-stage signal room, narrowest tier above the light.
      level(.939,.922,0,.266,47)
      level(.78,.788,.266,.452,48)
      level(.523,.562,.452,.637,49,.977)
      level(.419,.462,.637,.721,10,.762)
      level(.318,.281,.721,.896,10,.137,iron)
      mast(.878)
      break
    case 3: // The two parallel ridges of a long press hall.
      level(.932,.939,0,.281,48)
      for(const a of [-1,1]){
        const mark=a===side?.871:.633
        head(a*.23,0,.372,.718,.281,mark,46)
        head(a*.23,0,.366,.701,mark,mark+.129,49,.643)
      }
      break
    case 4: // Offset switch house with the stair light running up beside it.
      level(.934,.951,0,.304,46)
      head(-side*.104,.012,.654,.661,.304,.651,48)
      head(-side*.104,.012,.566,.561,.651,.712,10,1,iron)
      head(side*.267,0,.184,.382,.304,.94,47)
      head(side*.267,0,.173,.371,.94,1,11,.973,gilded)
      break
    case 5: // A stepped campanile with a last trace of copper in the cornice.
      level(.976,.993,0,.152,50,.891,cap,.07,1.127)
      level(.796,.838,.152,.331,10,.874,iron)
      level(.638,.687,.331,.532,47,.894)
      level(.552,.574,.532,.709,50,.389,iron,0,.761)
      level(.221,.216,.709,.816,10,.238)
      mast(.79,0,grand)
      break
    case 6: // Twin lift blades emerging from the rim of a dark cornice.
      level(.891,.867,0,.411,48)
      level(.841,.811,.411,.448,10,1,nickel)
      for(const a of [-1,1])head(a*.137,0,.24,.572,.448,a===1?1:.797,a===1?46:10,.924,iron)
      break
    case 7: // Fluted octagonal drum and its little dark copper cap.
      level(.951,.932,0,.127,10,.973,slate,.173)
      level(.871,.862,.127,.417,50,.924,iron,.244,1.453)
      level(.814,.794,.417,.656,10,.473,slate,.267)
      level(.314,.309,.656,.807,49,.721)
      mast(.807)
      break
    case 8: // Slab office with a glass top and a very long lightning rod.
      level(.928,.986,0,.218,49,1,iron)
      level(.872,.893,.218,.459,10,.621)
      level(.542,.532,.459,.576,46)
      mast(.576,.128,grand)
      break
    case 9: // Flat crown interrupted by a single projecting maintenance block.
      level(.97,.925,0,.371,47)
      level(.986,.944,.371,.462,10)
      head(.172*side,-.044,.491,.774,.462,.865,48)
      head(.182*side,-.044,.436,.656,.865,1,10,.69)
      break
    case 10: // Slender dark fin, balanced on a collar of lit windows.
      level(.996,.998,0,.108,49)
      level(.844,.869,.108,.317,10,.843)
      level(.628,.689,.317,.687,10,.367,iron)
      level(.181,.216,.687,.787,50,.689)
      mast(.787)
      break
    case 11: // Three ribs around the recessed amber drum.
      level(.98,.953,0,.242,46,.982)
      level(.763,.75,.242,.478,50,.842,returnWall,.137)
      level(.658,.599,.478,.646,10,.792)
      for(const a of [-1,0,1])head(.179*a,0,.148,.317,.646,a===0?1:.869,10,.53,a?slate:iron)
      break
  }
  // The eastern theatre district rises directly behind the river. Extend
  // some of the short workshops into distinct stepped wings so that the
  // avenue and Observatory see a broken slope below the tallest lanterns.
  if(x>378&&x<630&&Math.abs(z)<265&&h>146&&(grand||kind%2===1)){
    const end=shoulder+(.279+.529*(key%1))*(top-shoulder)
    const a=u-w*.077,e=Math.sign(v||1)*.323*d
    const A=w*(N===1?.469:.334),B=d*.307
    make(a,e,foot-.271,A,B,end-foot+.271,kind%2?46:47,returnWall,1,0,1.917,false)
    make(a,e,end,A+.345,B+.336,.894,21,slate,1,0,.517)
    if(N===0){
      make(a,e,end+.894,A*.913,B*.92,4.183,49,iron,1,0,1.281)
      make(a,e,end+5.077,A*.747,B*.758,3.821,10,cap,.667)
    }else if(N===1){
      make(a,e,end+.894,A*.84,B*.82,6.173,8,iron,.529,0,1.347)
      make(a,e,end+7.067,A*.451,B*.438,1.619,10,slate)
    }else{
      make(a,e,end+.894,A*.871,B*.663,5.831,25,iron)
      make(a,e,end+6.725,A*.903,B*.715,1.197,21,nickel)
    }
  }
}
