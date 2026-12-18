import { Draft, HALF, TAU, sin, cos, tint, random } from './draft.js'
import { patch, spot } from './pigment.js'
import { practice, shellac } from './madisonSound.js'

const sides=[-1,1]
const brass=0xf4b061,bronze=0x985335,ebony=0x231927,wine=0x862535
const ivory=0xffe3ae
const drapes=[0x195456,0x8a2441,0x254975,0x7a263d,0x673c68,0x114e48,0x8c3632]
const paper=[0xc67d50,0xd68552,0x436774,0xb87b57,0xcc8c61,0xeaa369,0xbd7958]

// Carry the position and angle of the actual chair through to the cast.
// The wall behind the bay stays solid and seats have no pavement body.
export function seat(ctx,d,role,x,y,z,yaw=0,side=1){
  const company=ctx.scene.userData.madison??=[]
  const resident={role,position:d.world(x,y,z),yaw:yaw+Math.atan2(d.s,d.c),side}
  if(role==='pianist')resident.practice=practice(ctx,d.world(x,y+.86,z+.621))
  company.push(resident)
}

function drapery(d,x,side,id,z,width){
  // A gathered curtain. Pleats bunch and curve around the cord, then
  // fall to the sill again with their original spacing.
  const silk=drapes[id],seams=16
  const point=(k,t)=>{
    const i=k/seams
    const fold=sin(i*8*Math.PI)
    const tie=Math.abs(t-.363)
    const fan=t>.363?Math.pow(tie*1.57,.577):Math.pow(tie*2.7,.95)*.69
    const u=x+side*(width*(i-.5)*(.348+.68*fan)-.16*fan)
    return [u,1.025+t*2.011+.018*fold*(1-t),z+.054*fold*(.667+.34*fan)-.041*cos(i*Math.PI)]
  }
  const levels=[0,.035,.319,.363,.427,.861,.984,1]
  for(let k=0;k<seams;k++){
    const shade=.732+.396*sin(TAU*k/4+.745)+.137*cos(TAU*k/4)
    for(let j=1;j<levels.length;j++){
      const s=levels[j-1],t=levels[j]
      const c=j===1||j===7?0xb37b50:j===3?brass:silk
      const p=[point(k,s),point(k+1,s),point(k+1,t),point(k,t)]
      d.face(side<0?p.reverse():p,tint(c,shade+.127),'lamp')
    }
    d.rod(point(k,.984),point(k+1,.984),.008,brass,'lamp',4)
  }
  const end=point(0,.362)
  d.rod([x,1.756,z+.142],[end[0]+side*.027,1.592,z+.158],.014,brass,'metal',5)
  d.column(end[0]+side*.027,1.451,z+.158,.048,.155,0xd18b4d,'lamp',.012,8)
  d.ball(end[0]+side*.027,1.596,z+.158,.031,.034,.031,ivory,'lamp',6)
}

function bookcase(d,x,z,n,seed){
  const rnd=random(seed)
  const width=.164+n*.058
  d.block(x,1.384,z,width,1.294,.109,0x47212a,'lamp')
  for(const sign of sides)d.block(x+sign*(width*.5-.016),1.362,z+.098,.038,1.334,.16,0x774235,'lamp')
  const palette=[0xac553c,0x363a4c,0x525044,0x622639,0x764431,0x0a3338]
  for(let j=0;j<=4;j++){
    const y=1.381+j*.326
    d.block(x,y,z+.102,width+.059,.042,.22,0x633035,'lamp')
    d.panel(x,y+.022,z+.215,width+.046,.008,brass,'lamp')
    if(j===4)continue
    let u=x-width*.5+.052
    while(u<x+width*.5-.11){
      const w=.027+rnd()*.052,h=.146+rnd()*.127
      const X=u+w/2
      const col=palette[Math.floor(6*rnd())],depth=z+.167+.027*rnd()
      // Rounded raised spines. Only the two facets and a strip of
      // pages on top are visible through the angled panes.
      const v=y+.042,a=X-w*.5+.001,b=X+w*.5-.001
      for(const [lo,hi,z0,z1,k] of [[a,X,depth-.024,depth,.79],[X,b,depth,depth-.024,1.07]]){
        patch(d,[[lo,v,z0],[hi,v,z1],[hi,v+h,z1],[lo,v+h,z0]],
          [tint(col,.493),tint(col,.547),tint(col,k+.218),tint(col,k)],'lamp')
      }
      d.face([[a,v+h,depth-.047],[a,v+h,depth-.024],[X,v+h,depth],
        [b,v+h,depth-.024],[b,v+h,depth-.047]],0x956943,'lamp')
      if(rnd()>.31){
        for(const [offset,band] of [[.712,.009],[.614,.004]]){
          const y0=y+.057+h*offset
          for(const [lo,hi,z0,z1] of [[a,X,depth-.023,depth+.001],[X,b,depth+.001,depth-.023]])
            d.face([[lo,y0,z0],[hi,y0,z1],[hi,y0+band,z1],[lo,y0+band,z0]],0xe69a62,'lamp')
        }
      }
      u+=w
    }
  }
}

function readingLight(ctx,d,x,y,z,id){
  d.column(x,y-.006,z,.112,.045,bronze,'metal',.071,10)
  d.column(x,y+.031,z,.048,.288,brass,'metal',.016,8)
  d.ball(x,y+.168,z,.065,.089,.065,id%3?0x3c706c:0x653744,'lamp',8)
  d.column(x,y+.293,z,.081,.137,brass,'metal',.038,9)
  const n=20
  const pleat=(j,t)=>{
    const a=j*TAU/n,r=(.243-.133*t)*(j%2?.922:1)
    return [x+r*cos(a),y+.37+.257*t,z+r*sin(a)]
  }
  for(let i=0;i<n;i++){
    const A=pleat(i,0),B=pleat(i+1,0)
    const C=pleat(i+1,1),D=pleat(i,1)
    patch(d,[A,D,C,B],[0xffc581,0xffd595,0xffdda6,0xffc681].map(c=>tint(c,i%2?2.18:1.671)),'shade')
    d.rod(A,B,.008,brass,'lamp',4)
    if(!(i%4))d.rod(A,D,.006,0xc58757,'lamp',4)
  }
  d.column(x,y+.626,z,.103,.018,brass,'lamp',.106,10)
  d.column(x,y+.645,z,.039,.047,bronze,'metal',.008,6)
  ctx.glow(...d.world(x,y+.479,z+.14),0xffb451,1.123,.163,'porch')
  spot(d,x,y+.457,.082,.642,.693,0xa76d41,true,16)
}

function wall(d,a,id){
  const w=2*a-.031
  const plinth=1.656
  const c=paper[id]
  patch(d,[[-w/2,plinth,.014],[w/2,plinth,.014],[w/2,3.035,.014],[-w/2,3.035,.014]],
    [tint(c,.71),tint(c,.82),tint(c,.357),tint(c,.263)],'lamp')
  // Fine alternating repeats make the interior read as a room at night,
  // even from the opposite pavement between passing motor cars.
  for(let i=-8;i<=8;i++){
    const x=i*a/8.2
    d.panel(x,plinth,.019,.014,1.34,tint(c,.525),'lamp')
    for(const j of [0,1,2]){
      const y=plinth+.241+j*.411
      const color=tint(c,(j===2?.394:.725)-(i%2)*.048)
      for(const s of sides){
        d.face([[x,y-.052,.023],[x+.041*s,y+.018,.023],[x+.043*s,y+.078,.023],[x,y+.053,.023]],
          color,'shade')
      }
      d.panel(x,y-.071,.026,.005,.169,tint(brass,.536),'lamp')
    }
  }
  d.panel(0,1,.016,w,.657,0x441e26,'lamp')
  d.block(0,1.586,.035,w,.092,.067,0x7f3f31,'lamp')
  d.panel(0,1.664,.073,w,.015,0xc78951,'lamp')
  d.block(0,2.924,.071,w,.093,.137,0x643135,'lamp')
  d.panel(0,2.937,.144,w,.022,brass,'lamp')
  d.block(0,.986,.363,w,.035,.674,0x43202b,'lamp')
  d.block(0,1.007,.604,w*.743,.021,1.103,drapes[id],'runner',.061)
  for(const s of sides){
    d.at(s*(a-.041),0,.292,-s*HALF,()=>{
      d.panel(0,1.014,.019,.541,2.013,tint(c,.258),'lamp')
      d.panel(0,2.931,.028,.541,.026,brass,'lamp')
    })
  }
  // Valance over the long front of the window. The curtain is behind
  // the angled returns so a player on the steps can see around it.
  d.column(0,2.933,.503,.052,.114,brass,'metal',.047,8)
  d.rod([-a+.03,2.942,.372],[a-.03,2.942,.372],.028,0x462937,'metal',8)
  for(const s of sides)drapery(d,s*(a-.293),s,id,.398,Math.min(.74,.285*w))
}

function table(d,x,z,w,h=.729){
  d.block(x,1+h-.065,z,w,.069,.416,0x5a2c2c,'lamp',.041)
  d.block(x,1+h-.087,z,w-.043,.019,.386,brass,'metal',.029)
  d.block(x,1+h-.202,z,w-.055,.121,.377,ebony,'lamp')
  for(const s of sides){
    const u=x+s*(w*.5-.109)
    d.column(u,1.022,z+.115,.031,h-.219,0x45232f,'lamp',.058,7)
    d.column(u,1.043,z+.115,.049,.052,brass,'metal',.024,7)
    d.ball(x+w*.193*s,1+h-.144,z+.184,.023,.023,.021,brass,'lamp',6)
  }
}

function piano(ctx,d,x){
  const key=.0276
  // Turn the instrument across the bay. From the street it is now
  // possible to see the fingertips and the two pedals under the knees.
  d.at(x,1.022,.612,-HALF,()=>{
    seat(ctx,d,'pianist',0,0,0)
    d.block(0,.447,0,.689,.064,.289,0x643244,'velvet',.064)
    d.block(0,.686,.571,1.137,.14,.277,ebony,'lamp',.022)
    d.block(0,.692,.845,1.164,.265,.31,0x23151e,'lamp',.036)
    d.block(0,.959,.83,1.184,.037,.351,0x171725,'metal',.028)
    for(const h of [.72,.931,.962])d.block(0,h,.845,1.167,.008,.312,0xd69a51,'lamp',.036)
    d.block(0,.115,.666,.087,.643,.076,bronze,'metal')
    d.block(0,.058,.642,.322,.068,.111,ebony,'lamp')
    for(const s of sides){
      d.block(s*.261,0,0,.064,.472,.211,ebony,'lamp')
      d.column(s*.497,.014,.816,.038,.681,ebony,'lamp',.068,7)
      d.column(s*.497,.009,.816,.044,.081,brass,'metal',.038,7)
      d.column(s*.497,.59,.816,.074,.034,brass,'metal',.075,7)
      d.block(s*.549,.807,.586,.051,.073,.331,0x2b212c,'metal',.021)
      d.rod([s*.121,.079,.647],[s*.121,.054,.468],.021,brass,'metal',8)
      d.ball(s*.121,.056,.458,.037,.023,.054,brass,'metal',8)
    }
    for(let i=7;i<45;i++){
      const u=(i-25.5)*key
      d.block(u,.825,.572,.025,.033,.218,tint(ivory,.812),'diffuser')
      if(i<44&&i%7!==1&&i%7!==5)d.block(u+.0138,.853,.627,.014,.026,.128,0x141127,'lamp')
    }
    // A folded score sits on the rack above the action. Its binding
    // faces the pavement, with two dog-eared pages beyond the leather.
    for(const s of sides){
      const u=.176*s
      d.face([[0,.98,.797],[u,.988,.736],[u,1.184,.799],[0,1.197,.853]],ivory,'shade')
      d.face([[0,.97,.812],[u*1.08,.979,.747],[u*1.05,1.178,.813],[0,1.19,.864]],wine,'shade')
    }
    d.rod([0,.97,.812],[0,1.19,.864],.008,brass,'lamp',5)
  })
}

function victrola(d,x,y,z){
  d.at(x,y,z,0,()=>{
    d.block(0,0,0,.571,.073,.366,bronze,'lamp',.016)
    d.block(0,.069,0,.529,.147,.342,0x39182a,'lamp',.014)
    d.block(0,.209,0,.573,.031,.366,brass,'metal',.025)
    d.panel(0,.095,.176,.4,.091,0x8f4932,'lamp')
    d.panel(0,.105,.178,.362,.072,ebony,'lamp')
    d.panel(0,.114,.182,.183,.052,brass,'lamp')
    d.disc(.03,.246,0,.166,.166,ebony,'lamp')
    d.disc(.03,.248,0,.058,.058,wine,'lamp')
    d.chain([[-.19,.101,.138],[-.24,.496,.117],[-.139,.661,.086],[-.078,.643,.124]],.028,brass,'metal',7)
    d.chain([[-.219,.274,.11],[-.194,.31,.076],[-.076,.263,.053]],.009,ivory,'metal',6)
    // Shape the scalloped brass bell around its inclined axis. The
    // narrow throat darkens where the return curls back to the record.
    const knots=[[0,.027],[.088,.069],[.143,.125],[.207,.226],[.232,.289]]
    const n=24
    const point=(i,j)=>{
      const [h,w]=knots[j],a=i*TAU/n
      const r=w*(i%2?.96:1)
      const f=h+(i%2&&j===4?.024:0)
      return [-.077+.621*f+.783*r*cos(a),.646+.183*f+.983*r*sin(a),.108+.753*f-.598*r*cos(a)-.168*r*sin(a)]
    }
    for(let i=0;i<n;i++){
      for(let j=0;j<knots.length-1;j++){
        const A=point(i,j),B=point(i+1,j),C=point(i+1,j+1),D=point(i,j+1)
        const side=(i%2?.423:.768)*(.72+.35*sin(i*TAU/n-.971))
        const gold=j=>tint([0x230d13,0x4b1f1d,0xb56036,0xf2a956,0xffcb6c][j],side)
        patch(d,[A,D,C,B],[gold(j),gold(j+1),gold(j+1),gold(j)],'shade')
        if(j===3)d.rod(C,D,.009,brass,'lamp',4)
      }
    }
  })
}

function fireside(ctx,d){
  const x=.548,y=1.756,z=.773,c=0x201929
  const coat=0x433043
  d.disc(x+.02,y+.001,z,.184,.123,0x281821,'lamp',16)
  d.ball(x+.072,y+.104,z-.021,.142,.117,.105,coat,'velvet',16)
  d.ball(x+.079,y+.089,z+.034,.112,.101,.089,coat,'velvet',14)
  d.ball(x-.034,y+.174,z,.099,.161,.087,coat,'velvet',16)
  d.ball(x-.088,y+.251,z,.075,.087,.079,coat,'velvet',16)
  for(const s of sides){
    const u=z+.023+.041*s
    d.rod([x-.077,y+.168,u],[x-.103,y+.031,u+.023],.031,coat,'velvet',8,.018)
    d.ball(x-.119,y+.018,u+.025,.044,.019,.026,coat,'velvet',10)
  }
  d.column(x-.078,y+.25,z,.086,.019,0x8b2633,'lamp',.08,14)
  d.ball(x-.134,y+.243,z+.069,.014,.018,.009,brass,'lamp',9)
  // The gramophone winds up, then the cat looks through the glass
  // whenever a visitor lingers nearby. The tail hangs over the lip.
  const skull=new Draft(ctx.materials,'Madison • the listener')
  skull.ball(0,.039,0,.081,.072,.077,coat,'velvet',16)
  for(const s of sides){
    const u=.047*s
    skull.solid(u,.076,-.012,[[-.04,-.027],[.04,-.026],[.037,.033],[-.036,.033]],.088,coat,'velvet',.062)
    skull.face([[u-.026,.093,.018],[u+.026,.093,.018],[u,.154,-.008]],0x913d40,'velvet')
    skull.ball(.029*s,.045,.071,.012,.007,.006,0xd3b584,'lamp',8)
    skull.ball(.029*s,.045,.076,.004,.007,.002,c,'lamp',7)
    skull.ball(.012*s,.012,.068,.019,.016,.018,0x765862,'velvet',9)
    for(let j=0;j<3;j++){
      skull.rod([.012*s,.012,.086],[s*(.071+.017*j),.023-.012*j,.117],.0009,0x826766,'lamp',3)
    }
  }
  skull.ball(0,.022,.081,.011,.007,.006,0x92535d,'lamp',7)
  const trail=[[x+.137,y+.089,z-.015],[x+.206,y+.054,z+.005],[x+.239,y+.03,z+.064],
    [x+.198,y+.024,z+.119],[x+.118,y+.023,z+.153]]
  d.chain(trail,.023,coat,'velvet',8)
  const tuft=new Draft(ctx.materials,'Madison • a flick of the tail')
  tuft.chain([[0,0,0],[-.058,-.025,.022],[-.08,-.091,.032],[-.073,-.167,.041],
    [-.048,-.205,.029],[-.009,-.209,.012]],.022,coat,'velvet',8)
  tuft.ball(-.009,-.209,.012,.021,.022,.021,coat,'velvet',8)
  const head=skull.finish(ctx.scene),tail=tuft.finish(ctx.scene)
  const yaw=Math.atan2(d.s,d.c)
  head.position.set(...d.world(x-.092,y+.287,z+.012))
  tail.position.set(...d.world(...trail.at(-1)))
  for(const mesh of [head,tail])ctx.reflectionLimits.push({mesh})
  ctx.updates.push((dt,t)=>{
    const eye=ctx.camera.position
    const d2=head.position.distanceToSquared(eye)
    head.visible=tail.visible=d2<52*52
    if(!head.visible)return
    const target=Math.atan2(eye.x-head.position.x,eye.z-head.position.z)-yaw
    const near=Math.min(1,Math.max(0,(23-d2)/18))
    const look=Math.max(-1.24,Math.min(.41,target))
    const outward=(.37+.63*near)*(.5+.5*cos(.827*t))
    head.rotation.set(-.163+.112*sin(2.246*t),yaw-1.13+(1.13+look)*outward,.061*cos(1.643*t),'YXZ')
    tail.rotation.set(.067*sin(t*.736),yaw,.337*sin(2.835*t)*(.67+.33*sin(.971*t)),'YXZ')
  })
}

function decanter(d,x,y,z,side){
  const glass=side>0?0x3c695c:0x995437
  d.column(x,y,z,.078,.176,glass,'lamp',.061,10)
  d.column(x,y+.169,z,.069,.052,glass,'lamp',.026,10)
  d.column(x,y+.215,z,.022,.086,glass,'lamp',.025,8)
  d.column(x,y+.288,z,.029,.021,brass,'lamp',.029,8)
  d.panel(x,y+.056,z+.074,.072,.074,0xe5bea1,'lamp')
  d.panel(x,y+.087,z+.076,.047,.014,bronze,'lamp')
}

// Fully furnished within the wall profile. The angled side panes and
// front sash now see different objects, with no panorama stretched over
// a corner, and a resident can turn or play as the camera goes past.
export function parlour(ctx,d,id,a){
  wall(d,a,id)
  const side=id%2===0?1:-1
  const lamp=id===2?-.845:side*(a*.643)
  const book=-side*(a*.551)
  if(id!==2)bookcase(d,book,.111,a>2?9:6,67+id*37)
  else bookcase(d,-.249,.097,6,131)
  if(id===2){
    piano(ctx,d,.629)
    table(d,lamp,.534,.467,.787)
    readingLight(ctx,d,lamp,1.791,.546,id)
  }else if(id===1||id===5){
    table(d,0,.706,2*a-.961,.746)
    const X=id===1?-.212:-.05
    victrola(d,X,1.756,.626)
    shellac(ctx,d.world(X+.117,2.422,.827),id===1)
    readingLight(ctx,d,lamp,1.758,.658,id)
    if(id===1)fireside(ctx,d)
    else{
      decanter(d,.711,1.757,.768,1)
      decanter(d,.917,1.757,.699,-1)
    }
  }else{
    const X=-side*(a>2?.62:.481)
    table(d,lamp,.566,.569)
    readingLight(ctx,d,lamp,1.749,.567,id)
    d.block(X,1.089,.383,.772,.441,.494,drapes[id],'velvet',.101)
    d.block(X,1.116,.209,.748,.866,.218,drapes[id],'velvet',.094)
    for(const s of sides)d.block(X+s*.307,1.398,.478,.175,.246,.491,drapes[id],'velvet',.069)
    if(id===3||id===4)seat(ctx,d,'reader',X,1.026,.466,-.146*side,side)
    else{
      table(d,X,.911,1.042,.538)
      for(let j=0;j<5;j++){
        const shade=[wine,0x314533,0x252137,0x622532,0x104a45][j],w=.284+j*.019
        d.at(X+sin(j*1.925)*.041,1.553+.049*j,.895,sin(j*1.449)*.32,()=>{
          d.block(0,0,0,w,.048,.207,shade,'lamp')
          d.panel(0,.007,.107,w-.028,.029,ivory,'lamp')
        })
      }
      decanter(d,X+.301*side,1.55,.887,side)
    }
  }
  const [x,y,z]=d.world(lamp,2.227,.721)
  ctx.lights.push({x,y,z,color:0xffb568,radius:2.938,strength:.84})
}
