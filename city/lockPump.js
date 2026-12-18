import { Draft, HALF, TAU, sin, cos, tint } from './draft.js'
import { wheel, hoop } from './movement.js'
import { glint } from './tidework.js'
import { passageZ } from './lockPlan.js'
import { coal,verdigris,pine,bronze,oldBrass,brass,glow,sea,side,lamp,joint } from './lockIron.js'
import { stamp } from './lockEtch.js'

const rust=0x863826

function flywheel(ctx,parent){
  const {materials:m}=ctx
  const rim=new Draft(m,'Blackwater • flywheel')
  const crank=.391,span=.912
  hoop(rim,0,0,.019,1.044,.173,rust,'metal',40)
  hoop(rim,0,0,.027,1.03,.029,brass,'metal',40)
  hoop(rim,0,0,.032,.926,.022,oldBrass,'metal',40)
  for(let j=0;j<10;j++){
    const a=j*TAU/10
    const point=(radius,yaw)=>[radius*sin(a+yaw),radius*cos(a+yaw),.021]
    rim.rod(point(.146,0),point(.894,.181),.089,rust,'metal',6,.054)
    rim.rod(point(.536,.117),point(.89,-.043),.041,oldBrass,'metal',4,.025)
    const [u,v]=point(.961,0)
    wheel(rim,u,v,.044,.026,.032,brass,'metal',7)
  }
  wheel(rim,0,0,.074,.207,.143,bronze,'metal',18)
  wheel(rim,0,0,.092,.163,.035,brass,'metal',16)
  wheel(rim,0,0,.113,.084,.036,coal,'metal',8)
  wheel(rim,0,crank,.173,.109,.126,oldBrass,'metal',12)
  const link=new Draft(m,'Blackwater • connecting rod')
  link.rod([0,0,.183],[0,span,.183],.054,brass,'metal',5,.032)
  for(const y of [0,span]){
    wheel(link,0,y,.247,.102,.094,bronze,'metal',8)
    wheel(link,0,y,.265,.057,.046,brass,'metal',9)
  }
  const head=new Draft(m,'Blackwater • piston')
  head.block(0,-.058,.142,.357,.148,.114,verdigris,'metal',.034)
  head.column(0,.057,.112,.049,1.158,brass,'metal',.047,7)
  const turn=rim.finish(parent),lever=link.finish(parent),slider=head.finish(parent)
  turn.rotation.y=lever.rotation.y=slider.rotation.y=Math.PI
  turn.position.set(217.35,1.43,-96.12)
  ctx.updates.push((dt,t)=>{
    if(!parent.visible)return
    const a=TAU*t/2.64,u=crank*sin(a),v=crank*cos(a)
    turn.rotation.z=-a
    lever.position.set(217.35-u,1.43+v,-96.12)
    lever.rotation.z=Math.asin(u/span)
    slider.position.set(217.35,1.43+v+Math.sqrt(span*span-u*u),-96.12)
  })
}

function engine(ctx,d,n,parent){
  flywheel(ctx,parent)
  joint(d,n,217.35,0,-96.12,Math.PI,()=>{
    d.block(0,.12,-.55,5.317,.181,1.587,coal,'metal')
    d.block(0,.21,-1.453,5.602,3.891,.316,0x928272,'lockStone')
    d.block(0,3.276,-.753,5.477,1.521,1.837,0x69615b,'lockStone')
    for(const s of side) {
      d.block(s*2.766,.12,-.591,.194,3.61,1.781,0xb1a387,'lockStone')
      d.panel(s*1.234,.364,-1.286,2.073,2.703,0x9e431f,'lamp')
      for(let i=-3;i<=3;i++)n.panel(s*1.234+i*.24,.29,-1.255,.063,2.817,coal)
      for(const y of [.773,1.741,2.663])n.panel(s*1.234,y,-1.236,2.111,.046,coal)
      d.column(s*.206,1.842,.094,.024,1.323,coal,'metal',.024,6)
      const x=s*2.087
      d.column(x,.254,-.686,.341,1.987,pine,'metal',.35,9)
      d.column(x,2.241,-.686,.344,.21,oldBrass,'metal',.188,9)
      d.column(x,2.392,-.686,.143,.971,bronze,'metal',.139,8)
      for(const h of [.281,.724,1.621,2.118,2.813])d.column(x,h,-.686,h<2.3?.38:.186,.069,oldBrass,'metal',h<2.3?.37:.198,9)
      d.rod([x,1.238,-.68],[x,1.238,-.121],.067,oldBrass,'metal',8)
      hoop(n,x,1.238,-.103,.275,.045,rust,'metal',18)
      for(let i=0;i<6;i++)n.rod([x,1.238,-.113],[x+.25*cos(i*TAU/6),1.238+.25*sin(i*TAU/6),-.111],.025,rust,'metal',4)
      wheel(n,x,1.238,-.088,.047,.073,brass,'metal',7)
      d.rod([x,2.687,-.686],[x-s*.715,2.687,-.687],.06,bronze,'metal',5)
      d.rod([x-s*.715,2.687,-.687],[x-s*.715,2.687,-.004],.076,oldBrass,'metal',6)
      d.block(.461*s,.308,-.104,.141,1.047,.167,coal,'metal',.036)
    }
    d.column(0,2.825,.125,.187,.61,verdigris,'metal',.197,10)
    d.column(0,2.806,.125,.217,.113,brass,'metal',.221,10)
    d.block(0,.291,-.066,.986,.158,.167,rust,'metal',.04)
    d.block(0,.432,.423,1.146,.35,.054,oldBrass,'metal',.02)
    stamp(d,'pump',0,.46,.452,1.096,.294)
    stamp(d,'gauge',-1.447,1.644,-.114,.624,.624,tint(0xffecd1,1.183))
    n.rod([-1.447,1.956,-.086],[-1.284,2.108,-.086],.017,rust,'metal',5)
    wheel(n,-1.447,1.956,-.071,.032,.024,coal,'metal',8)
    d.block(0,.209,.394,5.381,.201,.19,slate)
    d.block(0,.864,.391,5.43,.085,.095,oldBrass,'metal')
    for(let i=-10;i<=10;i++)d.column(i*.255,.389,.391,.016,.489,coal,'metal',.024,4,0,false)
    for(const k of [-1,1])d.column(k*1.364,.224,.403,.041,2.329,coal,'metal',.032,6)
    for(const s of side){
      lamp(ctx,d,s*2.481,2.297,.283,glow,.129)
      glint(ctx,d,s*1.383,1.327,-.32,0xf1692f,.33,1.984,.196)
    }
  })
}

const slate=0x34333a
function ribs(d,n,x){
  joint(d,n,x,0,passageZ,HALF,()=>{
    const pt=(i,r,z)=>[-(1.756+r)*cos(i*Math.PI/16),2.481+(1.329+r)*sin(i*Math.PI/16),z]
    for(let j=0;j<16;j++){
      d.face([pt(j,0,-.112),pt(j+1,0,-.112),pt(j+1,0,.112),pt(j,0,.112)],0x4c4539,'metal')
      for(const s of side){
        const q=[pt(j,0,s*.112),pt(j+1,0,s*.112),pt(j+1,.224,s*.112),pt(j,.224,s*.112)]
        d.face(s>0?q:q.reverse(),j%2?slate:0x715744,'stone')
        n.rod(pt(j,.019,s*.113),pt(j+1,.019,s*.113),.021,bronze,'metal',4)
      }
    }
    for(const s of side){
      const u=1.824*s
      d.block(u,.119,0,.209,2.379,.214,pine,'metal',.044)
      d.block(u,.232,0,.279,.157,.258,bronze,'metal',.041)
      d.block(u,2.344,0,.365,.161,.257,oldBrass,'metal',.041)
    }
  })
}

export function portalWalk(ctx,d,n,parent){
  engine(ctx,d,n,parent)
  const a=211.822,b=221.737
  d.block((a+220.826)*.5,-1.592,passageZ,220.826-a,1.711,3.9,slate)
  d.block((a+b)*.5,.112,-100.938,b-a,5.082,1.471,0xbc9475,'lockStone')
  for(const [start,end] of [[a,214.623],[220.077,b]]){
    d.block((start+end)*.5,.118,-94.852,end-start,5.076,3.239,0xbd9b75,'lockStone')
  }
  joint(d,n,a,0,passageZ,HALF,()=>{
    const l=b-a
    const ceiling=(i,x)=>[-1.886*cos(i*Math.PI/24),2.481+1.488*sin(i*Math.PI/24),x]
    for(let j=0;j<24;j++){
      const u=j*.096,v=u+.096
      d.face([ceiling(j,0),ceiling(j+1,0),ceiling(j+1,l),ceiling(j,l)],
        tint(0xc3a48d,.731+.19*sin(j*.29)), 'lockStone',[[u,0],[v,0],[v,l*.48],[u,l*.48]])
    }
    for(const s of side){
      const x=1.787*s
      const v=s===1?l:2.8
      d.block(x,.135,v*.5,.141,.441,v,slate)
      d.block(x,.519,v*.5,.167,.074,v+.033,bronze,'metal')
      for(const y of [.617,.801,2.36])d.rod([x,y,.037],[x,y,v],y>1?.074:.058,bronze,'metal',7)
      for(let j=0;j<5;j++)if(j*1.804<v)for(const y of [.617,.801,2.36])
        n.rod([x,y,.266+1.804*j],[x,y,.339+1.804*j],.084,oldBrass,'metal',6)
    }
    for(let j=0;j<4;j++){
      const z=1.293+j*2.46
      n.block(1.804,.459,z,.135,1.824,.123,0x241c1e,'metal')
      if(j===0||j===3)lamp(ctx,d,1.454,2.131,z,sea,.109)
      else{
        const c=glow
        d.column(0,3.337,z,.03,.68,bronze,'metal',.03,6)
        lamp(ctx,d,0,3.022,z,c,.158)
      }
      if(j<3){
        const u=z+1.126
        n.rod([1.83,1.604,u],[1.583,1.604,u],.355,pine,'metal',16,.365,true)
        n.rod([1.578,1.604,u],[1.559,1.604,u],.302,j===1?0xff9142:0x2e8979,'lamp',16,.299,true)
        for(let k=-2;k<=2;k++){
          const t=.124*k,h=Math.sqrt(.302**2-t**2)
          n.rod([1.557,1.604-h,u+t],[1.557,1.604+h,u+t],.021,coal,'metal',4)
        }
      }
    }
    for(const s of side)for(let j=0;j<3;j++){
      const x=s*(.681+j*.189),y=3.725-j*.116
      d.rod([x,y,.073],[x,y,l-.075],.051,bronze,'metal',7)
      for(let k=0;k<6;k++)n.rod([x,y,.412+1.79*k],[x,y,.453+1.79*k],.082,oldBrass,'metal',6)
    }
  })
  for(const x of [211.918,214.453,220.22,221.628])ribs(d,n,x)
}
