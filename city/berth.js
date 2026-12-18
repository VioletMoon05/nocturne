import * as THREE from 'three'
import { Draft, BLACK, BLUE, BRONZE, BRASS, HALF, TAU, sin, cos, tint, random } from './draft.js'
import { lamp, rose, diffuser, balustrade, fluted } from './ornament.js'
import { label } from './finishes.js'
import { ROOF } from './navigation.js'
import { companionway, beaconGuard, cleat, latch } from './opalMooring.js'
import { opalPolish } from './opalPolish.js'

const z=-11.68, tip=-19.55, beam=0x24345e, gold=0xe6ac61, enamel=0x622030

function deck(ctx,d) {
  const r=random(290)
  d.block(-16.062,-.464,0,6.976,.426,3.843,BLUE,'marble',.084)
  d.block(-16.051,-.568,0,6.989,.105,3.861,BRONZE,'metal',.103)
  d.block(-16.064,-.675,0,6.952,.108,3.717,beam,'metal',.101)
  for(let i=0;i<28;i++) {
    const x=tip+(i+.5)*.2479
    d.block(x,-.043,0,.245,.046,3.811,tint(0x63404a,.61+.28*r()),'metal')
    for(const s of [-1,1]) d.disc(x,.006,s*1.541,.017,.017,BRONZE,'metal',7)
  }
  for(const s of [-1,1]) {
    const h=1.815*s
    balustrade(d,-16.071,0,h,6.695,false,true)
    ctx.nav.wall(-16.071,ROOF,z+h,6.79,1.071,.145)
    d.block(-16.073,.007,s*1.419,6.801,.009,.047,BRASS,'metal')
    d.block(-16.073,.007,s*1.314,6.807,.009,.019,gold,'metal')
    // Compression struts terminate on the hotel façade a storey below.
    const truss=[[-19.364,-.534,h],[-18.221,-.799,h],[-16.932,-1.313,h],
      [-15.89,-2.045,h],[-14.763,-3.214,h],[-13.969,-4.514,h],[-12.74,-6.994,h]]
    d.chain(truss,.147,beam,'metal',6)
    for(let j=1;j<truss.length;j++){
      const point=truss[j]
      d.rod(point,[point[0],-.379,h],.054,BRONZE,'metal',4)
      d.rod(point,[truss[j-1][0],-.366,h],.046,beam,'metal',4)
    }
    d.block(-12.783,-7.197,h,.462,6.91,.491,0x1b2747,'metal',.042)
    for(const u of [.218,.973]){
      d.rod([-12.711,u,s*1.098],[-12.711,u,h],.034,BRONZE,'metal',6)
    }
    for(let i=0;i<3;i++) {
      const x=-14.601-i*1.49
      d.column(x,.017,h,.087,1.035,BLACK,'metal',.065,8)
      d.column(x,1.042,h,.117,.091,BRONZE,'metal',.072,8)
      diffuser(d,x,1.118,h,.07,.203,.104,8,0xffda9e)
      d.column(x,1.318,h,.121,.046,BRONZE,'metal',.062,8)
      d.column(x,1.364,h,.061,.067,gold,'metal',.009,8)
      for(let j=0;j<8;j++) {
        const a=j*TAU/8
        d.rod([x+.071*cos(a),1.118,h+.071*sin(a)],[x+.105*cos(a),1.323,h+.105*sin(a)],.006,BRONZE,'metal',4)
      }
      lamp(ctx,...d.world(x,1.179,h),0xffae5d,1.261,.39,i===1?3.32:0,.863)
    }
  }
  d.disc(-15.907,.008,0,1.214,1.214,0x132444,'marble',44)
  rose(d,-15.907,.013,0,1.096,.279,16,BRASS)
  d.ring(-15.907,.021,0,.31,.019,gold,'metal',28)
  d.disc(-15.907,.025,0,.199,.199,enamel,'metal',20)
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    d.disc(-15.907+cos(a)*.787,.025,sin(a)*.787,.028,.028,0xffcc7b,'lamp',8)
  }
  for(const x of [-18.324,-18.486,-18.647]){
    for(const s of [-1,1]) d.rod([x,.018,.316*s],[x-.224,.018,0],.018,BRASS,'metal',4)
  }
  ctx.nav.air(-16.116,89.008,z,6.884,7.092,3.86)
}

// A backlit folded glass fan on both sides of the boarding portal.
function sunburst(ctx,d){
  for(const s of [-1,1])d.at(0,3.493,0,s<0?Math.PI:0,()=>{
    const p=(u,r,z)=>[sin(u)*r,cos(u)*r*.81,z]
    for(let j=-9;j<9;j++){
      const a=j*Math.PI/18,b=(j+1)*Math.PI/18,m=(a+b)/2
      const r=1.14-.049*Math.abs(j+.5)
      const peak=p(m,r+.087,.076)
      const left=p(a,r,.056),right=p(b,r,.056)
      const base=p(m,.135,.095)
      d.face([base,peak,left],j%2?0x9a4934:0x2b7999,'lamp')
      d.face([base,right,peak],j%2?0xfba063:0x7adadf,'lamp')
      d.chain([base,left,peak,right,base],.012,BRONZE,'metal',5)
      d.rod(p(m,r*.576,.096),peak,.006,gold,'metal',4)
      d.ball(...p(m,r-.033,.089),.018,.018,.011,0xffedb6,'lamp',6)
    }
    for(const r of [.17,.226,.436,.47,.617]){
      const arc=Array.from({length:33},(_,j)=>p(j*Math.PI/32-HALF,r,.113))
      d.chain(arc,.011,r===.47?0xffb772:gold,r===.47?'lamp':'metal',5)
    }
    d.ball(0,.034,.116,.171,.147,.051,0xffc877,'lamp',12)
    for(const y of [-.552,-.063]){
      d.block(0,y,.177,2.607,.013,.022,gold,'metal')
      for(let j=-14;j<=14;j++)d.ball(j*.089,y+.006,.198,.011,.011,.008,0xffcd85,'lamp',6)
    }
    for(const h of [-1,1])for(let j=0;j<3;j++){
      const x=h*(1.37+j*.048)
      d.block(x,-.521+j*.057,.101,.039,.65-.078*j,.062,BRONZE,'metal',.009)
      d.block(x,-.498+j*.057,.134,.009,.591-.078*j,.005,0xffc071,'lamp')
    }
    lamp(ctx,...d.world(0,.06,.157),0xffb258,1.63,.32)
  })
}
function marquee(ctx,d) {
  d.at(-12.675,0,0,HALF,()=>{
    for(const s of [-1,1]) {
      fluted(d,s*1.151,0,0,2.963,.142,0x253b61,12)
      const [x,y,w]=d.world(s*1.151,0,0)
      ctx.nav.wall(x,y,w,.369,3.514,.371,true)
      d.block(s*1.151,.557,.136,.022,1.706,.013,BRASS,'metal')
      d.column(s*1.151,3.373,0,.086,.219,BRONZE,'metal',.041,8)
      d.ball(s*1.151,3.636,0,.107,.126,.107,0xff9752,'lamp',8)
      lamp(ctx,...d.world(s*1.151,3.651,0),0xff7751,1.838,.476)
    }
    d.block(0,2.911,0,2.779,.539,.342,0x14223b,'marble',.066)
    for(const y of [2.881,3.438])d.block(0,y,0,2.878,.053,.39,BRONZE,'metal',.084)
    for(const s of [-1,1]) d.at(0,0,0,s===1?0:Math.PI,()=>{
      label(d,s===1?63:1,0,2.967,.178,2.498,.439,0xffce79)
      for(const t of [-1,1]) d.ball(t*1.26,3.163,.19,.039,.039,.033,0xffca72,'lamp',8)
    })
    sunburst(ctx,d)
    ctx.nav.air(-12.675,ROOF+2.88,z,.39,1.148,2.88)
  })
}

function rail(ctx,d) {
  d.at(tip+.094,0,0,HALF,()=>{
    for(const s of [-1,1]) {
      d.block(1.172*s,.013,0,1.267,.123,.131,BLUE,'metal')
      d.block(1.172*s,.929,0,1.267,.069,.131,BLACK,'metal')
      d.block(1.172*s,1.001,0,1.267,.019,.141,BRASS,'metal')
      for(let j=0;j<=6;j++)d.block((.594+j*.203)*s,.118,0,.031,.857,.042,BLUE,'metal')
      d.block(.577*s,.004,0,.132,1.13,.147,0x21192b,'metal',.024)
      d.ball(.577*s,1.136,0,.073,.059,.072,gold,'metal',8)
      d.column(1.791*s,.004,0,.113,1.328,0x16182e,'metal',.083,10)
      d.column(1.791*s,1.277,0,.173,.093,BRONZE,'metal',.171,10)
      d.column(1.791*s,1.369,0,.124,.227,s===1?0xfa5036:0x7ed4c4,'lamp',.119,10)
      d.column(1.791*s,1.596,0,.15,.141,BRONZE,'metal',.053,10)
      lamp(ctx,...d.world(1.791*s,1.494,0),s===1?0xfb4c36:0x52d2dc,1.661,.46)
      if(ctx.art)beaconGuard(d,s)
      const [x,y,w]=d.world(1.175*s,0,0)
      ctx.nav.wall(x,y,w,.146,1.131,1.303)
      const u=1.332*s
      // Coiled lines wound around the two mooring bitts.
      d.column(u,.017,.446,.169,.077,BRONZE,'metal',.157,10)
      d.column(u,.092,.446,.093,.238,0x291f26,'metal',.097,10)
      d.column(u,.324,.446,.153,.057,gold,'metal',.142,10)
      if(ctx.art)cleat(d,u,.446)
      else for(let j=0;j<4;j++)d.ring(u,.127+j*.044,.446,.115,.021,0x9c6953,'metal',14)
      const at=d.world(u,0,.446)
      ctx.nav.wall(...at,.33,.48,.33,true)
      d.block(.538*s,.012,-.083,1.061,.019,.089,BLUE,'metal')
      d.block(.515*s,.03,-.112,.861,.012,.024,BRONZE,'metal')
      for(const c of [.131,.357]){
        d.block(c*s,.031,-.038,.021,.012,.16,BRASS,'metal')
      }
    }
    d.block(0,.003,.043,1.031,.022,.208,BRONZE,'metal')
    for(let j=-5;j<=5;j++)d.block(j*.083,.023,.034,.018,.006,.122,gold,'metal')
  })
}

function doors(ctx) {
  const halves=[]
  for(const side of [-1,1]) {
    const d=new Draft(opalPolish(ctx),'Berth • sliding gate')
    d.block(0,.071,.244*side,.042,.046,.486,BRONZE,'metal')
    d.block(0,.491,.244*side,.033,.017,.469,BRONZE,'metal')
    d.block(0,.966,.244*side,.042,.063,.486,BRASS,'metal',.008)
    d.block(0,.951,.244*side,.039,.016,.478,BLUE,'metal')
    for(const u of [.022,.244,.466]){
      d.block(0,.084,side*u,.031,.896,.031,BLUE,'metal')
      d.block(0,.437,side*u,.038,.054,.034,BRONZE,'metal')
      d.block(0,.442,side*u,.041,.009,.041,gold,'metal')
    }
    for(const s of [-1,1])d.rod([0,.501,.244*side],[0,.099,s<0?.019*side:.469*side],.018,BRONZE,'metal',4)
    for(const u of [.131,.357]){
      const p=(v,t)=>[0,t,(u+v)*side]
      d.block(0,.041,u*side,.034,.043,.038,BRONZE,'metal')
      d.rod(p(0,.91),p(0,.96),.011,BRONZE,'metal',5)
      d.chain([p(0,.918),p(.102,.705),p(0,.501),p(-.102,.705),p(0,.918)],.009,gold,'metal',5)
      if(ctx.art)d.at(...p(0,.705),HALF,()=>latch(d))
      else d.ball(...p(0,.705),.021,.066,.041,0xffbc6b,'lamp',8)
      for(const t of [-1,1])d.rod(p(.103*t,.921),p(0,.705),.007,BRASS,'metal',5)
    }
    const group=d.finish(ctx.scene)
    group.position.set(tip+.127,ROOF,z)
    halves.push({side,group})
  }
  let target=0,amount=0
  ctx.updates.push(dt=>{
    if(amount===target)return
    amount=THREE.MathUtils.clamp(amount+Math.sign(target-amount)*dt*2.427,0,1)
    // The carriage steps out behind the jamb before sliding aside.
    // When parked, each leaf fits between the basket and the outer rail.
    const back=.145*THREE.MathUtils.smoothstep(amount,0,.291)
    const opening=THREE.MathUtils.smoothstep(amount,.291,1)
    for(const {side,group} of halves){
      group.position.x=tip+.127-back
      group.position.z=z+.543*side*opening
    }
  })
  return open=>{target=open?1:0}
}

export function buildBerth(ctx) {
  const d=new Draft(opalPolish(ctx),'Westbound • aerial landing')
  d.at(0,ROOF,z,0,()=>{
    deck(ctx,d)
    if(ctx.art)companionway(d)
    marquee(ctx,d)
    rail(ctx,d)
  })
  d.finish(ctx.scene)
  return doors(ctx)
}
