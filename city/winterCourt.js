import { HALF, TAU, sin, cos, tint, random } from './draft.js'
import { lamp } from './ornament.js'
import { wall } from './winterIron.js'
import { sweep } from './quarterMould.js'
import { notice } from './winterInk.js'
import { teaTray, specimenDrawers, layTable, seatDetails, westWindows } from './winterService.js'

const ink=0x0a1622,jade=0x163b39,copper=0x704d34,bronze=0x986348,slate=0x364754
const ivory=0xf4c083,cream=0xffebba,gold=0xc99054,wine=0x651f2c
const pair=[-1,1]
const rise=.134,run=.307,top=6*rise
const terraceX=-9.916,terraceZ=-5.4,stair=5.081
const clamp=t=>Math.max(0,Math.min(1,t))

// Two flights share one landing. Slight overlap at each nosing lets
// the player cross the stairs diagonally with a continuous foot height.
export function teaHeight(x,z){
  if(Math.abs(x-terraceX)>2.222)return 0
  const u=stair-Math.abs(z-terraceZ)
  if(u<-.091)return 0
  let height=0
  for(let j=0;j<6;j++)height+=rise*clamp((u-run*j+.088)/.176)
  return height
}

function ovalTile(d,x,z,r){
  d.disc(x,.029,z,r,r,ink,'paving',36)
  for(const k of [.586,.916,.987])d.ring(x,.038,z,r*k,.014,bronze,'metal',36)
  for(let i=0;i<12;i++){
    const a=i*TAU/12
    const p=(t,s)=>[x+r*t*cos(a+s),.033,z+r*t*sin(a+s)]
    d.face([p(.173,0),p(.429,.161),p(.881,0),p(.429,-.161)],i%2?gold:slate,'metal')
  }
  d.disc(x,.04,z,r*.148,r*.148,gold,'metal',16)
}
export function paving(ctx,d){
  const rng=random(18761)
  d.block(0,-.08,0,25.83,.092,25.83,ink,'dark')
  for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){
    const x=i*1.22,z=j*1.22,r=.601
    const t=clamp(1-Math.hypot(x,z)*.112),main=Math.abs(i)<3
    const c=tint((i+j)%2===0?0x455256:0x23363f,(.419+rng()*.317)*(main?1:.8))
    c[1]+=t*t*.035;c[2]+=t*t*.033
    d.face([[x-r,.019,z+r],[x+r,.019,z+r],[x+r,.019,z-r],[x-r,.019,z-r]],c,'paving')
    if(Math.abs(x)<7&&Math.abs(z)<12){
      const q=i%2?.093:.055
      d.face([[x+r-q,.023,z+r],[x+r,.023,z+r],[x+r,.023,z+r-q]],bronze,'metal')
    }
  }
  for(const s of pair){
    for(const k of [2.862,3.096,6.682])d.block(s*k,.021,0,k===3.096?.094:.033,.006,25.736,k===3.096?jade:bronze,'metal')
    for(const x of [-.673,.673])d.block(x,.022,s*12.712,.017,.014,.521,brassTone(s),'metal')
    ovalTile(d,0,s*8.664,1.622)
    ovalTile(d,s*5.181,0,1.132)
    for(let j=0;j<10;j++)d.block(0,.028,s*(11.84+.059*j),4.25,.012,.031,j%4?ink:bronze,'metal')
  }
  d.disc(0,.043,0,4.119,4.119,jade,'paving',56)
  for(const k of [3.823,3.887,4.11])d.ring(0,.049,0,k,.023,gold,'metal',48)
  for(let j=0;j<40;j++){
    const a=j*TAU/40,p=(n,r)=>[r*cos(a+n*TAU/40),.052,r*sin(a+n*TAU/40)]
    d.face([p(0,3.741),p(.5,3.594),p(0,3.451),p(-.5,3.594)],j%2?0x3c7669:bronze,'shade')
  }
}
const brassTone=s=>s<0?bronze:gold

function pond(ctx,d){
  for(const [y,r,h,t,c]of [[.035,3.27,.121,3.298,ink],[.154,3.319,.071,3.312,bronze],[.218,3.254,.31,3.201,jade],[.509,3.212,.061,3.23,gold]])
    d.column(0,y,0,r,h,c,'metal',t,48)
  for(let i=0;i<48;i++){
    const a=TAU*i/48,b=TAU*(i+1)/48
    const p=(t,r,y)=>[r*cos(t),y,r*sin(t)]
    for(const [r,y,r2,h,col]of [[3.213,.541,3.237,.671,slate],[3.237,.671,3.049,.684,bronze],[3.049,.684,2.942,.608,gold]]){
      d.face([p(a,r,y),p(a,r2,h),p(b,r2,h),p(b,r,y)],col,'metal')
    }
    if(i%2===0){
      d.rod(p(a,3.268,.199),p(a,3.22,.523),.029,bronze,'metal',5)
      d.ball(...p(a,3.211,.514),.057,.061,.057,ivory,'lamp',6)
    }
  }
  d.disc(0,.607,0,3.071,3.071,cream,'mirror',64)
  wall(ctx,d,0,0,6.691,6.691,7.006,0,true)
  const rng=random(6017)
  for(let i=0;i<19;i++){
    const a=i*TAU/19,r=2.317+.43*rng(),b=.163+.181*rng()
    d.at(cos(a)*r,.628+rng()*.013,sin(a)*r,a,()=>{
      d.disc(0,0,0,b,b*.928,i%3?0x236456:0x367951,'metal',11)
      for(let k=0;k<5;k++){
        const az=k*1.078
        d.rod([0,.003,0],[.774*b*cos(az),.003,.714*b*sin(az)],.005,0x98ac68,'metal',3)
      }
      if(i%3===0){
        for(let j=0;j<7;j++){
          const t=TAU*j/7
          d.ball(.073*cos(t),.069,.073*sin(t),.045,.073,.045,0xff8971,'lamp',6)
        }
        d.ball(0,.117,0,.061,.039,.061,honeyTone(i),'lamp',6)
      }
    })
  }
  lamp(ctx,...d.world(0,1.147,.177),0x52fce7,4.6,.174,7.711,1.912,'plate')
  lamp(ctx,...d.world(.194,4.632,.731),0xffae53,6.456,.233,7.146,1.392,'plate')
}
const honeyTone=i=>i%2?cream:ivory

function bollard(ctx,d,x,z,h=2.269){
  d.at(x,0,z,0,()=>{
    wall(ctx,d,0,0,.478,.478,h+.351,0,true)
    d.column(0,.022,0,.186,.318,ink,'metal',.149,9)
    d.column(0,.294,0,.115,h-.603,jade,'metal',.078,8)
    d.column(0,h-.39,0,.101,.175,bronze,'metal',.241,8)
    d.ball(0,h,0,.167,.246,.167,cream,'lamp',9)
    d.column(0,h+.148,0,.207,.173,bronze,'metal',.055,8)
    d.ball(0,h+.339,0,.061,.062,.061,gold,'metal',7)
    for(let j=0;j<4;j++){
      const a=j*HALF+.414
      d.rod([.152*cos(a),h-.233,.152*sin(a)],[.178*cos(a),h+.157,.178*sin(a)],.015,ink,'metal',4)
    }
    lamp(ctx,...d.world(0,h,0),0xffb865,2.572,.319,4.895,1.283,'sconce')
  })
}

function tea(ctx,d){
  d.at(terraceX,0,terraceZ,0,()=>{
    const w=4.444
    for(let k=0;k<6;k++){
      const span=(stair-k*run)*2
      d.block(0,k*rise,0,w,rise,span,k===5?0x2b4249:slate,'metal',.032)
      for(const s of pair){
        d.block(0,k*rise+.112,s*(span*.5-.027),w-.034,.021,.064,gold,'metal')
        d.block(0,k*rise+.028,s*(span*.5-.004),1.173,.063,.021,ink,'metal')
      }
    }
    for(const s of pair){
      const x=s*2.116
      wall(ctx,d,x,0,.237,10.218,2.064)
      for(let i=-5;i<=5;i++){
        const z=i*.982,h=teaHeight(x+terraceX,z+terraceZ)
        d.column(x,h,z,.039,1.073,ink,'metal',.039,6)
        d.ball(x,h+1.109,z,.068,.067,.068,gold,'metal',7)
      }
      for(const h of [.464,1.012])sweep(d,[[x,h+.144,-5],[x,h+top,-3.459],[x,h+top,3.459],[x,h+.144,5]],.038,bronze,'metal',5)
      for(let i=-17;i<=17;i++)d.column(x,.814,i*.193,.015,1.007,bronze,'metal',.017,4)
    }
    d.at(-1.714,top,0,HALF,()=>{
      d.block(0,0,.138,3.586,1.021,.831,jade,'metal',.129)
      d.block(0,.976,.148,3.72,.099,.931,bronze,'metal',.098)
      d.block(0,1.071,.146,3.718,.027,.923,0xfed29d,'slab',.086)
      notice(d,'cafe',0,.333,.566,1.36,.517)
      for(const s of pair)d.column(1.677*s,1.11,-.113,.047,1.684,copper,'metal',.05,6)
      d.block(0,2.772,.079,3.827,.116,.978,ink,'metal',.127)
      d.block(0,2.747,.399,2.817,.032,.093,ivory,'lamp')
      d.block(0,1.632,.016,2.721,.662,.138,ink,'metal',.041)
      for(const s of pair)d.column(s*1.099,2.283,.031,.011,.492,bronze,'metal',.011,4)
      notice(d,'tea',0,1.698,.089,2.601,.513,cream)
      teaTray(d)
      wall(ctx,d,0,.197,3.829,1.046,3.832,-top)
      lamp(ctx,...d.world(0,2.634,.418),0xffae57,3.003,.299,4.934,1.274,'sconce')
    })
    for(const s of pair){
      d.at(1.238,top,1.993*s,0,()=>{
        d.column(0,.003,0,.229,.093,bronze,'metal',.103,12)
        d.column(0,.092,0,.057,.571,ink,'metal',.058,8)
        d.column(0,.64,0,.447,.071,brassTone(s),'metal',.451,21)
        d.disc(0,.714,0,.427,.427,0xffc696,'slab',21)
        layTable(d,s)
        wall(ctx,d,0,0,.931,.931,1.961,-top,true)
      })
    }
  })
}

function seedExchange(ctx,d){
  d.at(-10.909,0,5.811,HALF,()=>{
    d.block(0,.028,-.108,4.814,3.681,1.999,ink,'metal',.174)
    d.block(0,.024,.976,4.783,1.084,.933,jade,'metal',.139)
    d.block(0,1.036,.968,4.918,.119,.979,bronze,'metal',.117)
    d.block(0,1.136,.991,4.992,.047,1.017,slate,'metal',.168)
    notice(d,'number',0,.348,1.459,1.538,.588)
    specimenDrawers(d)
    for(let j=-2;j<=2;j++){
      const x=.821*j
      d.block(x,1.203,.963,.741,1.62,.133,j%2?bronze:copper,'walnut')
      for(let k=0;k<4;k++)for(let n=-1;n<=1;n++){
        const y=1.274+.366*k,u=x+n*.232
        notice(d,['lily','palm','rose','iris'][(k+5*n+j+12)%4],u,y,1.037,.213,.303,0xf4cda8)
      }
      for(let i=0;i<4;i++)d.block(x,1.235+.366*i,1.069,.726,.033,.117,bronze,'metal')
    }
    for(const s of pair){
      d.block(2.242*s,.038,1.041,.152,3.341,.229,brassTone(s),'metal')
      d.rod([2.226*s,2.831,1.062],[2.229*s,3.263,1.997],.039,bronze,'metal',6)
    }
    d.block(0,2.901,1.073,4.77,.706,.136,jade,'metal')
    notice(d,'seed',0,2.97,1.158,3.39,.542,cream)
    d.block(0,3.623,.401,5.037,.172,3.121,copper,'metal',.134)
    for(let j=0;j<16;j++){
      const x=(j-7.5)*.322,col=j%2?0x286558:0xe9a76b
      d.face([[x-.161,3.27,2.194],[x+.161,3.27,2.194],[x+.161,3.99,.024],[x-.161,3.99,.024]],col,'brocade')
      d.block(x,3.072,2.197,.322,.231,.071,col,'metal',.029)
    }
    d.block(0,3.284,1.863,3.782,.058,.076,ivory,'lamp')
    lamp(ctx,...d.world(0,2.798,1.697),0xffae52,3.181,.306,5.425,1.741,'sconce')
    wall(ctx,d,0,.215,5.038,2.682,3.823)
    wall(ctx,d,0,1.791,5.151,.909,1.128,2.783)
  })
}

function bench(ctx,d,x,z){
  d.at(x,0,z,-HALF,()=>{
    wall(ctx,d,0,-.042,2.814,.973,1.149)
    for(const s of pair){
      d.block(1.112*s,.013,0,.08,.497,.601,ink,'metal')
      d.block(1.112*s,.457,-.316,.074,.598,.071,ink,'metal')
      d.block(1.158*s,.722,.013,.081,.074,.791,bronze,'metal',.026)
      d.column(1.159*s,.449,.317,.031,.301,bronze,'metal',.03,6)
    }
    for(let j=0;j<5;j++)d.block(0,.432,.136*(j-2),2.617,.063,.119,j%2?bronze:copper,'walnut',.017)
    for(let j=0;j<4;j++)d.block(0,.58+.131*j,-.367,2.679,.104,.058,j%2?copper:bronze,'walnut')
    seatDetails(d,Math.sign(z))
  })
}

export function furnishings(ctx,d){
  pond(ctx,d)
  tea(ctx,d)
  seedExchange(ctx,d)
  westWindows(d)
  for(const s of pair){
    bench(ctx,d,10.647,s*2.041)
    for(const v of pair){
      // Keep both four-metre meridians clear for a direct walk beside the pool.
      bollard(ctx,d,5.022*s,5.752*v)
      bollard(ctx,d,3.817*s,11.231*v,1.842)
    }
    d.at(0,0,4.207*s,0,()=>{
      for(const k of pair)d.column(k*.21,.046,0,.031,.83,bronze,'metal',.03,6)
      d.block(0,.779,0,.996,.379,.134,ink,'metal',.049)
      for(const k of pair)d.at(0,0,.076*k,k>0?0:Math.PI,()=>notice(d,'night',0,.814,0,.944,.312))
      wall(ctx,d,0,0,1.038,.212,1.14)
    })
    for(const x of [-5.08,5.08])d.at(x,0,s*10.831,0,()=>{
      d.column(0,0,0,.693,.226,slate,'metal',.511,12)
      d.column(0,.211,0,.48,.482,jade,'metal',.817,12)
      d.column(0,.687,0,.842,.104,bronze,'metal',.837,12,0,false)
      d.disc(0,.768,0,.804,.804,ink,'metal',12)
      d.ring(0,.782,0,.801,.048,bronze,'metal',12)
      wall(ctx,d,0,0,1.739,1.739,2.059,0,true)
    })
  }
}
