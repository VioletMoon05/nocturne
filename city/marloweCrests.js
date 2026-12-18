import { TAU, cos, sin } from './draft.js'
import { patch } from './pigment.js'
import { hoop, wheel } from './movement.js'

const pair=[-1,1],blue=0x121933,jet=0x0b1021,copper=0x9e5837,gold=0xfba55e
const shell=0xffd593,ivory=0xffe6b2,cyan=0x7ad7ec,rose=0xe93849,red=0x751933
const teal=0x116071,leaf=0x29a088,violet=0x652458

// One larger finger bow, two knife edges and a shared pin. A blue
// enamel return catches oblique views below the brass cutting bevel.
function shears(d){
  wheel(d,0,0,.044,1.614,.321,jet,'metal',40)
  hoop(d,0,0,.061,1.581,.074,copper,'metal',48)
  hoop(d,0,0,.078,1.482,.031,shell,'shade',48)
  for(let j=0;j<24;j++){
    const pt=(r,t,z)=>[r*cos((j+t)*TAU/24),r*sin((j+t)*TAU/24),z]
    patch(d,[pt(.226,.147,.072),pt(1.37,0,.07),pt(1.171,.436,.126),pt(1.362,1,.073)],
      [jet,teal,j%2?0x163450:0x28466c,blue],'shade')
    d.rod(pt(1.421,.062,.088),pt(j%3?1.36:1.241,.062,.102),.019,j%3?copper:gold,'shade',4)
  }
  for(const s of pair){
    const z=s>0?.286:.182
    const v=(u,y,t=0)=>[s*u,y,z+t]
    const pin=v(.112,.032,.063),base=v(-.121,.045,.034),tip=v(.697,1.179,.013)
    const edge=v(.522,1.014,.057)
    patch(d,[base,pin,tip,edge],[copper,shell,ivory,gold],'shade')
    d.rod(pin,tip,.031,ivory,'lamp',5,.009)
    d.rod(base,tip,.044,copper,'metal',6,.006)
    d.rod(v(-.303,-.486,.042),v(0,.016,.048),.066,shell,'shade',8,.099)
    const w=s>0?.262:.339,h=s>0?.308:.406
    const p=(i,dz=0,dr=0)=>{
      const a=TAU*i/18,u=(w+dr)*cos(a),y=(h+dr)*sin(a)
      return v(-.502+u*.884+y*.471,-.721-u*.471+y*.884,.035+dz)
    }
    for(let j=0;j<18;j++){
      d.rod(p(j),p(j+1),.064,copper,'metal',6)
      patch(d,[p(j,.074,-.036),p(j,.083,.032),p(j+1,.083,.032),p(j+1,.074,-.036)],
        [gold,ivory,ivory,gold],'shade')
    }
  }
  wheel(d,0,0,.421,.172,.294,copper,'metal',16)
  hoop(d,0,0,.434,.157,.044,ivory,'shade',16)
  d.ball(0,0,.433,.079,.079,.06,cyan,'lamp',8)
}

// The florist's petals are folded glass. Their blades are cut separately
// so each catches a different colour at the edge of the window.
function iris(d){
  wheel(d,0,0,.016,1.139,.253,red,'metal',24)
  hoop(d,0,0,.041,1.104,.054,shell,'shade',32)
  for(const s of pair){
    for(let j=0;j<4;j++){
      const k=j*.089
      const p=(x,y,z)=>[s*x,y,z+k]
      const c=j%2?leaf:teal
      const a=p(.237,-.862,.067),b=p(1.694+j*.443,.96-.417*j,-.288-j*.194)
      const tip=p(1.249+j*.269,.159-.299*j,.24)
      const joint=p(.738+j*.162,-.088-.289*j,.204)
      patch(d,[a,joint,b,tip],[jet,c,cyan,leaf],'shade')
      patch(d,[a,b,p(1.024+j*.218,-.463-.188*j,-.081)],[teal,c,jet],'shade')
      d.rod(a,b,.022,gold,'shade',5,.015)
    }
  }
  for(let j=-3;j<=3;j++){
    const angle=j*.692,h=1.978-.173*Math.abs(j),z=.273-.073*Math.abs(j)
    const p=(u,y,k)=>[y*sin(angle)+u*cos(angle),y*cos(angle)-u*sin(angle)-.285,z+k]
    const tip=p(0,h,.139),root=p(0,0,.127)
    for(const s of pair){
      const u=p(s*.506,h*.696,.181),v=p(s*.304,h*.854,.222)
      const ridge=p(0,h*.578,.48)
      patch(d,[u,v,tip,ridge],[violet,rose,shell,s===1?rose:0xff7846],'shade')
      patch(d,[root,u,ridge],[red,0xb4224f,s===1?rose:gold],'shade')
      d.chain([root,u,v,tip],.019,s===1?gold:copper,'shade',5)
    }
  }
  for(let i=0;i<9;i++){
    const a=TAU*i/9
    const v=[cos(a)*.339,sin(a)*.339-.282,.768]
    d.rod([cos(a)*.084,sin(a)*.084-.331,.454],v,.023,shell,'shade',5)
    d.ball(...v,.059,.099,.053,ivory,'lamp',6)
  }
  d.ball(0,-.326,.724,.254,.259,.124,gold,'shade',10)
}

function cuffs(d){
  for(const s of pair)for(let j=0;j<4;j++){
    const p=(x,y,z)=>[s*x,y,z]
    const x=2.921+.873*j,y=1.366-.179*j
    const a=p(.783,-1.167,-.108),b=p(x,y,-.342-j*.104)
    const edge=p(x-.451,y-.373,-.339-j*.099)
    const crease=p(1.674+j*.21,-.589-.097*j,.002)
    patch(d,[a,b,crease],[blue,j%2?cyan:shell,j%2?teal:copper],'shade')
    patch(d,[edge,b,crease],[jet,teal,blue],'shade')
    d.chain([a,b,edge],.029,j%2?gold:copper,'shade',5)
    d.rod(b,[b[0],b[1]+.439,-1.804],.056,copper,'metal',6)
  }
}

function molding(d,x,y,w,z,tailor){
  // These two commercial posters already have lamps, support struts and
  // printed fronts. Keep our new glass blades fully outside those edges.
  const h=w*1.375,c=tailor?cyan:rose
  d.at(x,y,z,0,()=>{
    for(const s of pair){
      for(let j=0;j<3;j++){
        const u=s*(w*.5+.193+j*.227),base=j*.349-.252
        const depth=-j*.112
        d.block(u,base,depth-.292,.231,h+.462-j*.747,.506,j%2?copper:blue,'metal',.052)
        d.block(u,base+.044,depth-.078,.141,h+.366-j*.747,.174,brassTint(j),'metal',.028)
        d.panel(u,base+.136,depth+.023,.044,h+.133-j*.747,j===0?gold:j===1?c:copper,'shade')
      }
      d.rod([s*(w*.5+.416),.539,-.217],[s*(w*.5+.409),.042,-2.19],.072,copper,'metal',6)
      for(let i=0;i<7;i++){
        const x=s*(w*.5+.262),floor=.397+i*(h-.635)/6
        d.block(x,floor,-.049,.393,.053,.227,copper,'metal',.022)
      }
    }
    for(const side of [0,1]){
      const y=side?h+.117:-.213
      d.block(0,y,-.172,w+.526,.129,.477,jet,'metal',.051)
      d.panel(0,y+.05,.079,w+.234,.046,c,'shade')
    }
    function brassTint(j){return j===0?copper:j===1?blue:0x815539}
  })
}

function atelierRail(d){
  // Raised iron loggia in front of the two existing oriel windows,
  // with access from inside the rooms rather than a sidewalk staircase.
  d.at(-5.924,8.322,1.911,0,()=>{
    for(const [y,x,t,w,h,c] of [[-.632,-.701,1.887,7.013,.191,blue],
      [-.456,-.631,2.021,7.213,.179,copper],[-.291,-.768,2.146,7.519,.241,jet],
      [-.052,-.639,2.119,7.282,.11,copper]]){
      d.block(0,y,x,w,h,t,c,'metal',.083)
    }
    d.panel(0,-.207,.321,7.164,.028,gold,'shade')
    d.block(0,.993,.297,7.237,.106,.166,copper,'metal',.056)
    d.panel(0,1.037,.394,7.116,.023,gold,'shade')
    for(let j=-6;j<=6;j++){
      const x=.532*j
      d.block(x,.052,.272,.061,.994,.181,copper,'metal')
      const p=(u,h,z)=>[x+u,h,z]
      for(const s of pair){
        const top=p(s*.238,.877,.329),mid=p(s*.246,.451,.331)
        d.chain([p(0,.087,.362),mid,top,p(0,.665,.377)],.018,copper,'metal',4)
        patch(d,[p(0,.321,.385),p(s*.109,.556,.364),p(0,.841,.385)],
          [jet,j%3?copper:gold,j%3?gold:ivory],'shade')
      }
      if(j%3)continue
      d.block(x,-.184,.183,.169,1.41,.311,blue,'metal',.041)
      d.column(x,1.194,.196,.134,.186,copper,'metal',.265,8)
      d.ball(x,1.458,.196,.168,.263,.168,0xffb267,'shade',8)
      d.column(x,1.632,.196,.214,.294,copper,'metal',.024,8)
      d.rod(p(0,-.18,.284),p(0,-1.664,-1.583),.041,copper,'metal',5,.079)
    }
    for(const s of pair){
      d.block(s*3.491,1.013,-.472,.161,.084,1.597,copper,'metal',.034)
      for(let i=0;i<8;i++)d.block(s*3.491,.038,.244-i*.216,.047,1.009,.041,copper,'metal')
    }
  })
}

export function marloweCrest(ctx,d,tailor){
  const raised=(x,y,w,h,t)=>{
    const p=[...d.world(x,y,t*.5),tailor?t:w,h,tailor?w:t]
    ctx.nav.air(...p)
    ctx.nav.tower(...p,.129)
  }
  const level=tailor?8.298:7.595,z=tailor?1.998:1.522
  d.at(0,level,z,0,()=>{
    for(const s of pair)for(const t of pair){
      d.rod([s*.793,t*.679,-.204],[s*.777,t*.914,-2.148],.087,blue,'metal',6)
    }
    if(tailor){cuffs(d);shears(d)}
    else iris(d)
  })
  raised(0,level-1.633,tailor?3.33:2.871,3.481,z+.54)
  if(tailor){
    atelierRail(d)
    raised(-5.924,7.56,7.613,2.654,2.448)
    molding(d,4.915,9.644,4.394,2.252,true)
    raised(4.915,9.3,5.961,6.83,2.398)
  }else{
    molding(d,4.635,9.174,5.116,2.395,false)
    raised(4.635,8.886,6.566,7.748,2.544)
  }
}
