import { TAU, sin, cos, tint } from './draft.js'
import { print } from './lanewaysInk.js'

const both=[-1,1]
const oak=0x481f27,walnut=0x221522,iron=0x172135,dusk=0x090d19
const brass=0xbf8050,gilt=0xffca84,copper=0x785041,teal=0x205057

// Obscure leaded panes above the clear plate. A little natural variation
// across the opal wedges leaves a deep shadow behind each came.
function fan(d,r,hue){
  const count=24
  const p=(i,k,z)=>[r*k*cos(i*Math.PI/count),.61*r*k*sin(i*Math.PI/count),z]
  function field(i,k,v,z,color,kind='lamp'){
    const pts=[p(i,k,z),p(i,v,z),p(i+1,v,z)]
    if(k>0)pts.push(p(i+1,k,z))
    d.face(pts,color,kind)
  }
  for(let i=0;i<count;i++){
    const l=.91+.056*cos(i*7.34)+.08*sin(i*.842)
    const sector=i>>2
    field(i,0,.32,.196,tint(0xffc578,.54*l))
    field(i,.32,.83,.196,tint(hue,l*(sector%2?.31:.46)))
    field(i,.83,1,.196,tint(sector%2?hue:0xffcc8a,.164*l))
    field(i,1,1.098,.313,iron,'metal')
    d.face([p(i,1,.196),p(i+1,1,.196),p(i+1,1,.313),p(i,1,.313)],copper,'metal')
    for(const [a,b,z,color] of [[.298,.34,.232,iron],[.811,.846,.238,iron],[.817,.825,.243,brass],[.989,1.005,.325,brass],[1.06,1.069,.319,copper]]){
      field(i,a,b,z,color,'metal')
    }
    if(i%4===0&&i>0){
      d.rod(p(i,.089,.254),p(i,1,.254),.017,dusk,'metal',5)
      d.rod(p(i,.342,.275),p(i,.802,.275),.005,brass,'metal',4)
    }
    if(i%4===2){
      const top=p(i,.731,.246),foot=p(i,.398,.246)
      const left=p(i-.694,.533,.246),right=p(i+.694,.533,.246)
      d.face([foot,left,top,right],tint(0xffda91,.474),'lamp')
      d.chain([foot,left,top,right,foot],.006,iron,'metal',4)
    }
  }
  d.rod([0,.012,.241],[0,.012,.312],.094,brass,'metal',12,.085,true)
  d.rod([0,.012,.312],[0,.012,.326],.067,iron,'metal',12,.062,true)
  d.rod([0,.012,.327],[0,.012,.335],.029,gilt,'metal',8,.017,true)
}

function shade(d,x,length){
  const y=1.772-length
  d.column(x,y,.183,.008,length,dusk,'metal',.008,5)
  d.column(x,y-.041,.183,.034,.056,brass,'metal',.023,9)
  d.column(x,y-.128,.183,.136,.089,teal,'metal',.047,12)
  d.column(x,y-.147,.183,.14,.023,brass,'metal',.137,12)
  d.ball(x,y-.148,.183,.072,.058,.072,0xffd694,'lamp',8)
  d.column(x,y-.182,.183,.078,.011,copper,'metal',.084,10)
}

// Pair of soft folded cuffs. Keep the rounded front fold independent of
// the flat stack, with its edge still a few centimetres behind the plate.
function parcel(d,u,j,index){
  const layers=2+(j*2+index)%3
  const w=.291+.043*sin(6.11+index+j*2.8),h=.062
  const cloth=[0xf6e6c5,0xb9bdc7,0xd4c7a3,0x8592a4]
  d.at(u,.251,.19,.103*sin(.7+j*4.3+index),()=>{
    for(let m=0;m<layers;m++){
      const y=m*h,L=w-.007*m,shade=cloth[(j+m+index)%4]
      d.block(0,y,0,L,h-.003,.146,shade,'velvet',.013)
      const p=(s,a)=>[s*(L*.5-.006),y+.029+.029*sin(a),.069+.043*cos(a)]
      for(let k=-3;k<3;k++){
        const a=k*Math.PI/6,b=a+Math.PI/6
        d.face([p(-1,a),p(1,a),p(1,b),p(-1,b)],tint(shade,.793+.142*sin(a)),'velvet')
      }
    }
    if((j+index)%2===0){
      const top=layers*h
      d.block(.029,top,-.002,.029,.003,.155,oak,'velvet')
      d.panel(.029,.003,.114,.029,top-.012,oak,'velvet')
      d.panel(.029,top*.5-.031,.118,.079,.049,0xe2c7a7,'velvet')
      d.panel(.027,top*.5-.009,.119,.062,.007,iron,'metal')
    }
  })
}

function linen(d,color,long,offset){
  const neck=.056
  const h=long?.692:.557+.041*sin(offset)
  const shape=(t,v)=>{
    const q=(t-.5)*2
    const u=sin(Math.PI*t)
    const r=.1+.068*smooth(v)+.028*Math.sin(v*3.65)-.018*v
    const y=-.009-(1-u)*.082-v*(h-(1-u)*.074)+.021*cos(9*t-offset)*v**3
    const z=.03+.017*u+(.006+.017*v)*sin((14+offset)*t+.931*v)+.008*cos(10*v-9*t)
    return [q*r,y,z]
  }
  function smooth(v){return 1-Math.max(0,1-v*3)**2}
  for(let row=0;row<5;row++)for(let j=0;j<14;j++){
    const a=j/14,b=(j+1)/14,l=row/5,r=(row+1)/5
    const light=(.917+.122*sin(j*1.217+offset))*(1-.138*r)
    d.face([shape(a,r),shape(b,r),shape(b,l),shape(a,l)],tint(color,light),'velvet')
  }
  for(const s of both){
    const collar=[[s*.041,-.005,.081],[s*.091,-.048,.061],[s*.042,-.139,.082],[0,-.071,.089]]
    d.face(s===1?collar.reverse():collar,tint(color,1.47),'velvet')
    // One sleeve surface from the hanger to the cuff. Tuck the small
    // return under the wrist and let the elbow hang away from the chest.
    const wrist=long?h-.091:h-.131
    const sleeve=[
      [.078,.024,.024,.018],[.118,.051,.031,.048],[.136,.097,.037,.063],
      [.154,.166,.035,.058],[.165,.26,.041,.048],[.158,.29,.056,.054],
      [.153,.311,.066,.049],[.143,wrist-.058,.078,.042],
      [.134,wrist-.023,.088,.046],[.132,wrist,.091,.039],
      [.132,wrist+.004,.092,.041],[.121,wrist+.057,.103,.038],
      [.121,wrist+.057,.103,.001]
    ]
    function section(i,j){
      const [x,y,z,r]=sleeve[i],a=j*TAU/8
      return [s*x+r*cos(a),-y-.004*sin(a),z+r*.834*sin(a)]
    }
    for(let i=0;i<12;i++)for(let j=0;j<8;j++){
      const c=tint(color,i>=10?1.204:i===9?.582:.978+.062*cos(j*2.388))
      d.face([section(i,j),section(i,j+1),section(i+1,j+1),section(i+1,j)],c,'velvet')
    }
    d.rod([s*neck,-.028,.066],[s*.118,-.057,.063],.003,tint(color,.761),'velvet',5)
    d.ball(s*.113,-wrist-.039,.133,.006,.006,.003,gilt,'metal',5)
  }
  const placket=long?oak:tint(color,.94)
  const seam=(i,s)=>{
    const [,y,z]=shape(.5,.133+i*.083)
    return [s*(long?.012:.007),y,z+.008]
  }
  for(let j=0;j<10;j++){
    d.face([seam(j+1,-1),seam(j+1,1),seam(j,1),seam(j,-1)],placket,'velvet')
    if(j%2){
      const [,y,z]=seam(j,0)
      d.ball(0,y,z+.003,.005,.005,.004,gilt,'metal',5)
    }
  }
}

function laundry(d,width,index){
  // A brass hanging rail and pressed collars in front of a frosted inner
  // light. The stacks in the bottom drawer sit forward of the shirts.
  const span=width*.45
  const row=index+(d.ox>0?1:0)
  print(d,row%2?'loft':'shutters',0,.082,.014,width,1.694,0xe0b08b)
  d.rod([-span,1.49,.155],[span,1.49,.155],.014,brass,'metal',7)
  for(let j=0;j<3+row;j++){
    const y=1.74-j*.054
    d.block(0,y,.234,width,.029,.081,j%2?walnut:oak,'metal')
    d.panel(0,y+.019,.277,width,.007,copper,'metal')
  }
  for(const s of both)d.rod([span*.831*s,1.747,.289],[span*.831*s,1.441,.289],.006,copper,'metal',4)
  const n=3+row%2
  for(let j=0;j<n;j++){
    const k=row*3+j,v=k*1.287+.547
    const u=span*2*((j+.5)/n-.5)+.064*cos(v)
    const color=[0xf4e1be,0x425875,0xaba18d,0x9caeb2,0x6b3942,0xd3ae85,0x293449][k%7]
    d.at(u,1.347,.127,.221*cos(v),()=>{
      d.chain([[-.152,-.071,0],[0,.011,0],[.152,-.071,0],[-.152,-.071,0]],.009,oak,'metal',4)
      d.chain([[0,0,0],[0,.095,0],[.025,.121,0],[.018,.163,0],[-.019,.165,0],[-.023,.136,0]],.006,brass,'metal',4)
      linen(d,color,k%3!==0,v)
    })
  }
  for(let j=-2;j<=2;j++)parcel(d,j*span*.366,j+2,row)
}

function stage(d,width,index){
  print(d,'velvet',0,.043,.014,width,1.744,index?0xbf715a:0xeb9a74)
  const w=.762
  d.block(0,.312,.144,w+.058,1.197,.081,oak,'metal')
  print(d,index?'keys':'singer',0,.338,.186,w,1.142,0xf8d6ae)
  for(const s of both){
    d.block(s*(w*.5+.016),.304,.187,.032,1.216,.041,brass,'metal')
    for(let j=0;j<9;j++){
      const x=s*(w*.5+.106)
      d.ball(x,.386+j*.131,.16,.014,.014,.014,0xffad58,'lamp',5)
    }
    shade(d,s*(.314+width*.186),.451)
  }
  for(const y of [.308,1.477])d.block(0,y,.19,.859,.031,.048,brass,'metal')
}

function shellac(d,width,index){
  print(d,'velvet',0,.062,.014,width,1.731,index?0xedb080:0xfbc386)
  const w=width-.197
  for(const s of both){
    d.block(s*w*.5,.233,.034,.065,1.494,.04,walnut,'metal')
    for(let i=0;i<3;i++)d.panel(s*(w*.5+.018*(i-1)),.283,.057,.009,1.391,brass,'metal')
    shade(d,.497*s,.246)
  }
  if(index===0)print(d,'record',0,1.415,.053,.617,.166,0xfac892)
}

// One continuous run of bronze divides the door's narrow side lights
// from its centre. The underside of the pull sits proud of the kick rail.
export function laneDoor(ctx,d,x,width){
  const w=width-.393
  const [px,py,pz]=d.world(x,1.23,0)
  const cases=ctx.arcadeCases??=[]
  cases.push({x:px,z:pz,a:Math.atan2(d.s,d.c),panes:[{u:0,w,y:py,z:.211,h:1.261}]})
  for(const y of [1.213,2.48]){
    d.block(x,y,.213,w+.074,.047,.051,iron,'metal')
    d.panel(x,y+.019,.241,w+.06,.008,brass,'metal')
  }
  for(const s of both){
    const outer=x+s*w*.5,inner=x+s*(w*.5-.169)
    d.block(outer,1.211,.214,.04,1.317,.039,copper,'metal')
    d.block(inner,1.23,.229,.024,1.261,.019,iron,'metal')
    d.panel(inner,1.244,.242,.007,1.234,gilt,'metal')
    for(let j=0;j<4;j++){
      const a=1.249+j*.303,b=a+.143,m=(inner+outer)*.5
      d.chain([[m,a,.219],[inner,b,.219],[m,a+.304,.219],[outer,b,.219],[m,a,.219]],.007,copper,'metal',4)
    }
    d.block(x+s*(width*.5-.162),.127,.202,.039,2.576,.046,iron,'metal')
    d.panel(x+s*(width*.5-.162),.152,.228,.009,2.523,gilt,'metal')
  }
  for(const y of [.85,1.279]){
    const u=x+.572*width-.302
    d.rod([u,y,.185],[u,y,.237],.073,copper,'metal',9,.058,true)
    d.rod([u,y,.237],[u,y,.298],.032,brass,'metal',8,.018,true)
  }
  d.block(x,.146,.201,width-.276,.148,.047,copper,'metal',.012)
  for(const s of both)for(const y of [.167,.27]){
    const u=x+s*(w*.5-.025)
    d.rod([u,y,.224],[u,y,.231],.012,gilt,'metal',6,.009,true)
  }
}

// All the new joinery is inside the old plinth's 429 mm collision envelope.
// Narrower cabinets share the main avenue stock and its reflected glass.
export function laneWindow(ctx,d,x,width,south,index){
  const record=south&&x>0
  const y=.679,w=width-.114,h=1.826
  d.at(x,y,0,0,()=>{
    const wood=record?oak:south?0x3a1024:0x132f32
    d.block(0,-.109,.182,width+.191,.19,.403,wood,'metal',.037)
    d.block(0,.049,.189,width+.138,.037,.418,brass,'metal',.026)
    d.block(0,.076,.17,w,.157,.33,wood,'metal')
    d.block(0,.209,.18,w,.042,.343,brass,'metal')
    for(let j=0;j<5;j++){
      const u=(j-2)*w*.196
      d.panel(u,.092,.339,w*.147,.099,copper,'metal')
      d.panel(u,.104,.341,w*.139,.071,dusk,'metal')
      d.panel(u,.136,.346,w*.057,.011,gilt,'metal')
    }
    for(const s of both){
      d.block(s*(w*.5+.034),.029,.186,.119,h,.367,iron,'metal',.019)
      d.block(s*(w*.5-.038),.063,.353,.028,h-.093,.052,brass,'metal')
      d.panel(s*(w*.5+.029),.068,.375,.024,h-.114,copper,'metal')
      for(const Y of [.079,h-.14])d.block(s*(w*.5+.013),Y,.225,.165,.089,.346,copper,'metal',.017)
    }
    if(record)shellac(d,w,index)
    else if(south)stage(d,w,index)
    else laundry(d,w,index)
    d.at(0,h,0,0,()=>fan(d,width*.514,south?(record?0xc88452:0xdc684c):0x829b80))
    d.block(0,h-.065,.185,width+.212,.105,.384,iron,'metal')
    d.panel(0,h-.052,.379,width+.184,.017,brass,'metal')
    d.panel(0,h+.008,.379,width+.191,.01,copper,'metal')
    for(const s of both){
      const u=s*(w*.5-.154)
      d.block(u,.084,.375,.014,h-.126,.017,copper,'metal')
      d.panel(u,.085,.385,.005,h-.147,gilt,'metal')
    }
    d.panel(0,h-.189,.377,w-.111,.012,copper,'metal')
    if(!ctx.art)return
    const [px,py,pz]=d.world(0,0,0)
    const cases=ctx.arcadeCases??=[]
    const pane={u:0,w:w-.06,y:py+.251,z:.367,h:h-.316}
    if(record)Object.assign(pane,{kind:2,id:index?5:3,depthScale:.658})
    cases.push({x:px,z:pz,a:Math.atan2(d.s,d.c),panes:[pane]})
  })
}
