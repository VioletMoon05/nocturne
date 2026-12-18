import { TAU, HALF, sin, cos } from './draft.js'
import { crop } from './argentPrint.js'
import { backOffice, lustre } from './argentOffice.js'
import { engrave } from './argentAtlas.js'

const gilt=0xefaf64,brass=0xb57241,rust=0x794328,ivory=0xffe7b3
const green=0x133534,steel=0x263246,basalt=0x091425
const sides=[-1,1]

function glow(ctx,d,x,y,z,color,radius,strength) {
  const [a,b,c]=d.world(x,y,z)
  ctx.lights.push({x:a,y:b,z:c,color,radius,strength})
}

function booth(d,i){
  d.block(0,0,-2.593,5.954,6.66,.666,green,'marble')
  d.block(0,.019,-1.41,5.927,.117,1.983,basalt,'marble')
  d.block(0,.12,-.285,5.99,.944,.521,basalt,'marble')
  for(const [u,h,col] of [[.124,.169,brass],[.304,.551,green],[.859,.047,brass],[.906,.129,steel],[1.04,.047,gilt],[1.088,.062,rust]]) d.block(0,u,-.235,5.989,h,.611,col,'metal')
  for(const s of sides){
    d.block(s*2.816,.12,-.575,.331,6.41,1.386,green,'marble',.072)
    for(const y of [.184,1.14,3.37,4.65,5.57]) d.block(s*2.816,y,-.481,.368,.119,1.365,gilt,'metal',.044)
    d.panel(s*2.648,1.326,-.043,.047,4.59,gilt,'metal')
  }
  d.panel(0,.727,-2.22,5.86,2.644,0xebae65,'diffuser')
  for(let j=0;j<3;j++){
    const u=(j-1)*1.58
    d.panel(u,.958,-2.157,1.579,2.327,0xebc893,'argent',crop(((i+j)%4)*512,1280,512,768))
    if(j)d.block(u-.79,.919,-2.136,.039,2.437,.043,brass,'metal')
  }
  d.panel(0,2.414,-.161,5.365,.977,0x9adcca,'crystal')
  for(const s of sides) {
    d.panel(s*1.659,1.151,-.161,2.066,1.272,0xa4bdb7,'crystal')
    d.block(s*.627,1.147,-.198,.053,1.276,.115,brass,'metal')
    d.block(s*.627,1.138,-.198,.095,.122,.155,gilt,'metal')
    d.block(s*1.592,1.153,-.212,1.696,.073,.366,brass,'metal',.019)
    for(let k=0;k<5;k++) {
      const x=s*(.976+.316*k)
      d.panel(x,.377,.076,.255,.361,0xffce8a,'argent',crop(1024,0,1024,1024))
    }
    d.block(s*2.853,.103,-1.373,.163,4.403,2.126,rust,'metal')
  }
  d.block(0,2.405,-.207,5.543,.068,.072,gilt,'metal')
  for(let j=-12;j<=12;j++){
    const y=Math.abs(j)<3?2.426:1.163
    d.column(j*.214,y,-.201,.029,3.433-y,j%3?brass:gilt,'metal',.029,6)
  }
  d.block(0,3.381,-.524,5.521,1.023,1.216,steel,'metal',.056)
  d.panel(0,3.408,.097,4.529,.976,0xffffff,'argent',crop(512+i*512,1152,512,128))
  for(const h of [3.338,4.414])d.block(0,h,-.39,5.622,.075,1.027,gilt,'metal')
  for(let j=-5;j<=5;j++){
    const h=1.712-.196*Math.abs(j)
    d.block(j*.436,4.568,-.683,.319,h,1.023,j%2?brass:rust,'metal',.106)
    d.panel(j*.436,4.611,-.161,.062,h-.116,ivory,'shade')
  }
}

function truss(d){
  d.block(0,6.71,.08,25.146,.261,25.88,basalt,'marble')
  for(const x of [-9,-3,3,9]){
    d.block(x,6.508,3.159,.331,.334,18.42,gilt,'metal')
    d.block(x,6.33,3.159,.131,.186,18.42,green,'marble')
    for(const z of [-3,3,9]){
      d.block(x,6.11,z,.867,.454,.867,brass,'metal',.239)
      d.column(x,5.968,z,.239,.291,steel,'metal',.414)
    }
  }
  for(const z of [-6,0,6,12]) {
    d.block(0,6.503,z,24.497,.331,.361,gilt,'metal')
    d.block(0,6.3,z,24.871,.212,.146,green,'metal')
  }
  for(const x of [-6,0,6])for(const z of [-3,3,9])d.at(x,6.175,z,0,()=>{
    d.column(0,.331,0,2.623,.133,steel,'metal',2.77,24)
    d.column(0,.27,0,2.416,.191,brass,'metal',2.575,24)
    d.column(0,.217,0,2.27,.137,0xcf9155,'diffuser',2.401,24)
    for(let j=0;j<16;j++){
      const u=j*TAU/16,c=cos(u),s=sin(u)
      d.rod([c*.12,.14,s*.12],[c*2.254,.161,s*2.254],.023,rust,'metal',5,.064)
    }
    d.column(0,.066,0,.991,.118,green,'metal',1.157,16)
    d.column(0,-.106,0,.612,.175,brass,'metal',.886,16)
    d.column(0,-.306,0,.267,.192,ivory,'diffuser',.571,16)
  })
}

function rings(d,x,y,z,r){
  for(const s of [-1,1]){
    const a=s*1.3
    const p=u=>[x+r*cos(u)*cos(a),y+r*sin(u),z+r*cos(u)*sin(a)]
    d.chain(Array.from({length:41},(_,j)=>p(j*TAU/40)),.048,gilt,'metal',6)
  }
}

function framework(ctx,d,draw) {
  const x=101.5,z=-89.4
  ctx.nav.wall(x,0,z,3.14,5.59,3.14,true)
  for(const [y,r,h,c,k=1] of [[.123,1.606,.216,green,.94],[.339,1.567,.099,gilt],[.437,1.462,.637,basalt,.926],[1.08,1.366,.133,brass,.946],[1.219,1.261,.102,gilt],[1.322,1.072,.562,steel,.49],[1.87,.56,.188,gilt]])d.column(0,y,0,r,h,c,'metal',r*k,20)
  d.column(0,2.023,0,.118,3.563,gilt,'metal',.108,10)
  rings(d,0,3.651,0,1.793)
  glow(ctx,d,0,3.411,.078,0x4ad1af,6.16,.92)
  const moon=draw('World clock')
  engrave(moon)
  for(let j=0;j<10;j++){
    const v=j*TAU/10
    const p=u=>[cos(v)*1.406*sin(u),1.406*cos(u),sin(v)*1.406*sin(u)]
    moon.chain(Array.from({length:25},(_,i)=>p(i*HALF/12)),.018,brass,'metal',5)
  }
  for(let j=-3;j<=3;j++){
    const v=j*TAU/15
    const p=u=>[cos(v)*1.414*cos(u),1.414*sin(v),cos(v)*1.414*sin(u)]
    moon.chain(Array.from({length:33},(_,i)=>p(i*TAU/32)),j?.012:.031,gilt,'metal',5)
  }
  const rotor=moon.finish(ctx.scene)
  rotor.position.set(x,3.651,z)
  rotor.rotation.order='ZYX'
  rotor.rotation.z=.41
  ctx.reflectionLimits.push({mesh:rotor,x,z,range:33})
  return (dt,t,active)=>{
    rotor.visible=active
    if(active)rotor.rotation.y=t*.114-2.16
  }
}

// Recessed bronze frames and quarter-cylinders of ribbed glass on the
// room side. No fixtures protrude beyond the existing plinths.
function returnBays(ctx,d) {
  for(const s of sides){
    const x=s*7.354
    d.block(x,.099,12.177,9.279,6.571,.428,green,'marble')
    d.at(x,0,11.944,Math.PI,()=>{
      d.panel(0,1.353,.038,7.425,4.356,0xe8c986,'argent',crop(0,0,1024,1024,s<0))
      for(const [y,w,h,z,c] of [[.119,9.016,.257,.256,basalt],[.38,8.831,.038,.164,gilt],
      [.423,8.698,.719,.089,steel],[1.133,8.679,.107,.217,brass],[1.246,8.747,.091,.241,gilt],
      [5.708,8.151,.093,.228,gilt],[5.81,8.513,.214,.226,brass],[6.034,9.203,.183,.154,steel]]){
        d.block(0,y,z*.5,w,h,z,c,'metal',.029)
      }
      for(let i=-3;i<=3;i++){
        d.block(1.076*i,.478,.108,.991,.621,.073,green,'marble',.026)
        d.panel(1.076*i,.536,.159,.496,.496,0xb27544,'argent',crop(1024,0,1024,1024))
        d.block(1.076*i,1.337,.082,.061,4.371,.098,brass,'metal')
        d.rod([1.076*i-.46,1.376,.08],[1.076*i,1.937,.12],.013,gilt,'metal',5,.027)
        d.rod([1.076*i+.46,1.376,.08],[1.076*i,1.937,.12],.013,gilt,'metal',5,.027)
      }
      for(const u of sides){
        const p=u*4.057
        d.block(p,.09,.102,.73,6.298,.27,steel,'marble',.072)
        d.block(p,1.27,.19,.523,4.619,.098,brass,'metal')
        d.block(p,1.34,.217,.472,4.481,.074,green,'marble')
        for(let i=-2;i<=2;i++){
          const h=2.719-.37*Math.abs(i)
          d.block(p+.081*i,3.47-h*.5,.248,.067,h,.041,i%2?0xf3ad64:ivory,'diffuser',.013)
        }
        for(const y of [.317,1.169,2.631,4.306,5.743,6.036])d.block(p,y,.16,.756,.092,.32,gilt,'metal',.041)
        d.panel(p,1.71,.296,2.593,3.497,0x813318,'bloom',[[0,0],[1,0],[1,1],[0,1]])
        glow(ctx,d,p,3.263,.414,0xffac64,3.742,.818)
      }
      for(const h of [1.944,4.912,5.029])d.block(0,h,.062,7.498,.034,.076,rust,'metal')
    })
  }
  d.block(0,4.061,12.062,5.944,2.635,.448,green,'marble')
  d.at(0,0,11.832,Math.PI,()=>{
    d.panel(0,4.247,.041,1.955,1.955,0xffde87,'argent',crop(1024,0,1024,1024))
    for(const h of [4.025,4.137,6.233])d.block(0,h,.033,5.671,.069,.146,gilt,'metal',.023)
    for(const s of sides){
      const p=2.509*s
      for(let j=0;j<4;j++){
        const t=j*.134
        d.block(p+t*s,.13,.012,.105,3.917,.117,j?brass:ivory,j?'metal':'diffuser',.026)
      }
      for(let j=0;j<6;j++){
        const p=(1.004+.166*j)*s,y=5.542-j*.177
        d.rod([p,y,.082],[2.808*s,y+.384,.092],.017,j===0?ivory:gilt,j===0?'shade':'metal',4,.065)
      }
    }
    glow(ctx,d,0,3.812,.37,0xffbf76,4.914,.731)
  })
}

function board(ctx,d){
  d.block(0,.09,-.261,19.183,6.684,.361,green,'marble')
  d.panel(0,1.373,.079,15.281,4.282,0xffddb1,'argent',crop(0,1280,2048,768))
  for(let j=-2;j<=2;j++){
    const x=j*3.819
    d.block(x,.121,.114,.18,6.461,.301,gilt,'metal',.036)
    d.block(x,5.788,.186,.331,.434,.39,brass,'metal',.06)
  }
  for(const h of [.127,1.082,1.241,5.724,6.368])d.block(0,h,.077,16.238,.097,.301,gilt,'metal')
  for(const s of sides){
    d.panel(s*8.425,1.392,0,.99,4.286,0xc87d4c,'argent',crop(1024,0,1024,1024))
    glow(ctx,d,s*5.696,5.718,.932,0xffbe68,6.014,.59)
  }
}

export function tradingFloor(ctx,d,draw){
  let animate
  d.at(96,0,-96,0,()=>{
    const slab=(a,b,c,u)=>d.face([[a,.125,b],[a,.125,u],[c,.125,u],[c,.125,b]],0xffffff,'scagliola')
    slab(-12.42,-6.77,12.55,12.407)
    slab(-3.035,12.407,3.035,13.556)
    slab(-13.556,-3.134,-12.42,3.134)
    truss(d)
    d.at(0,0,3,0,()=>lustre(ctx,d))
    for(let i=0;i<3;i++)d.at(6.012*(i-1),0,-6.48,0,()=>{
      booth(d,i)
      backOffice(ctx,d,i)
      glow(ctx,d,0,2.106,.387,0xffc585,3.771,1.587)
    })
    for(const s of sides)d.block(s*10.61,.109,-6.719,3.267,6.603,.914,steel,'marble')
    d.at(11.894,0,2.829,-HALF,()=>board(ctx,d))
    d.at(5.5,0,6.6,0,()=>{animate=framework(ctx,d,draw)})
    for(const a of [0,-HALF])d.at(0,0,0,a,()=>returnBays(ctx,d))
    for(const x of [-6,0,6]) {
      glow(ctx,d,x,4.924,-4.271,0xffbc62,7.699,.998)
      glow(ctx,d,x,5.237,4.731,0xffbd78,7.823,.88)
    }
  })
  return animate
}
