import { HALF, cos, sin, random, tint } from './draft.js'
import { plaque } from './cellarPrint.js'

const ash=0x68505c,lime=0xbd9075,blue=0x293148,iron=0x2e2534,tar=0x171021,elm=0x824330
const teal=0x246464,bronze=0xa8643c,brass=0xffbf64,white=0xffdd97
const sides=[-1,1]

// All the work is inside the old bank. x = 324 m marks the water-side
// arris of the granite quay. Loading bays go into the wall, never out
// into the navigable reach. The lower jambs continue below the tide.
export const eastOpening=z=>z>=-169&&z<179

function vault(d,id,r) {
  const arch=(i,p=0,v=0)=>{
    const a=i*Math.PI/12
    return [-(1.535+p)*cos(a),1.39+(1.235+p)*sin(a),v]
  }
  for(let j=0;j<12;j++){
    const tinting=tint(ash,.821+.39*r())
    d.face([arch(j),arch(j+1),[-1.535*cos((j+1)*Math.PI/12),3.374,0],[-1.535*cos(j*Math.PI/12),3.374,0]],tinting,'ashlar')
    d.face([arch(j,0,-1.477),arch(j+1,0,-1.477),arch(j+1),arch(j)],tint(ash,.424+.33*r()),'ashlar')
    const a=j+.019,b=j+.981
    d.face([arch(a,.003,.025),arch(b,.003,.025),arch(b,.207,.021),arch(a,.207,.021)],tint(lime,.521+.317*r()),'ashlar')
    d.face([arch(a,.003,.025),arch(b,.003,.025),arch(b,.003,-.193),arch(a,.003,-.193)],tinting,'ashlar')
  }
  d.block(0,2.559,-.054,.289,.403,.212,lime,'ashlar',.031)
  for(const s of sides) {
    const x=s*1.533
    d.panel(s*1.767,-.594,-.007,.464,3.966,ash,'ashlar')
    for(let i=0;i<6;i++) {
      const y=-.573+i*.327
      d.panel(s*1.66,y,.022,.251,.319,tint(lime,.401+r()*.285),'ashlar')
      d.face([[x,y,.022],[x,y,-1.519],[x,y+.321,-1.519],[x,y+.321,.022]],tint(ash,.479+.523*r()),'ashlar')
    }
    for(const y of [.053,1.309])d.block(s*1.761,y,-.084,.448,.094,.271,lime,'ashlar',.043)
    // Forward faces of the cut stones alternate slightly in tone.
    for(let j=0;j<6;j++)d.panel(s*1.882,1.411+j*.324,.014,.224,.317,tint(ash,.638+.611*r()),'ashlar')
  }
  d.block(0,3.357,-.447,3.989,.297,.949,ash,'ashlar',.047)
  d.panel(0,3.389,.031,3.989,.043,lime,'ashlar')
  d.panel(0,3.596,.034,3.994,.051,bronze,'brass')
  d.panel(0,3.638,.061,3.993,.055,lime,'ashlar')
  d.block(0,-.72,-.781,3.151,.774,1.528,blue,'ashlar')
  for(let j=0;j<3;j++)d.block(0,.059+j*.103,-.781-.103*j,3.111,.102,1.451-.201*j,j===2?lime:ash,'ashlar')
  d.panel(0,-.582,-1.472,3.124,3.413,tar,'iron')
  if(id%2)plaque(d,16+Math.floor(id/2),0,2.799,.062,.45,.45)
  else {
    d.block(0,2.949,.004,.509,.274,.094,iron,'iron',.017)
    d.panel(0,3.015,.055,.419,.123,white,'milk')
    d.panel(0,3.071,.062,.427,.017,bronze,'brass')
    for(const i of [-1,1])d.panel(i*.103,3.003,.065,.016,.157,iron,'iron')
  }
}

function shutters(d,id,r,lit,door) {
  const light=lit?0xff9b46:0x8c432a
  const base=[elm,teal,0x485a57,0x73373a,0x4c3641][id%5]
  // Segmented fan above a pair of heavy ledged doors. The glazing
  // extends behind the curved reveal and never sits on the masonry.
  d.panel(0,.284,-.776,3.081,2.433,base,'oak')
  for(let i=0;i<10;i++){
    const a=i*Math.PI/10,b=(i+1)*Math.PI/10
    const top=t=>[1.508*cos(t),1.504+1.158*sin(t),-.735]
    const basePt=t=>[.461*cos(t),1.504+.362*sin(t),-.735]
    d.face([basePt(a),top(a),top(b),basePt(b)],tint(light,.786+.266*r()),'pane')
    d.ridge(top(a),basePt(a),.032,iron,'iron')
    d.ridge(basePt(a),basePt(b),.039,bronze)
  }
  d.block(0,1.421,-.693,3.072,.134,.152,iron,'iron')
  d.block(0,1.543,-.649,3.077,.024,.137,bronze,'brass')
  for(let j=0;j<12;j++)d.panel((j-5.5)*.252,.348,-.746,.238,1.076,tint(base,.55+.509*r()),'oak')
  for(const s of sides){
    const x=s*.749
    d.block(s*.053,.356,-.709,.081,1.083,.128,iron,'iron')
    d.button(.14*s,.923,-.627,.039,brass)
    d.block(s*1.441,.354,-.632,.142,1.082,.256,iron,'iron')
    if(door)d.ridge([s*.163,.529,-.681],[s*1.427,1.267,-.681],.056,bronze,'oak')
    else {
      d.panel(x,.913,-.713,1.173,.401,light,'pane')
      for(let i=-2;i<=2;i++)d.panel(x+i*.284,.916,-.683,.029,.404,iron,'iron')
      d.panel(x,.86,-.679,1.28,.056,brass,'brass')
    }
    for(const y of [.424,1.332]){
      d.block(x,y,-.638,1.357,.078,.068,iron,'iron')
      for(const i of [-1,1])d.panel(x+i*.451,y+.015,-.591,.037,.04,brass,'brass')
    }
  }
}

function stores(d,id,r) {
  const shade=id%3===1?0x73252f:teal
  const warm=id%3===2?0xe7c278:0xff953e
  d.panel(0,.343,-1.465,3.059,2.383,tint(warm,.414),'milk')
  for(let j=0;j<4;j++) {
    const x=(j-1.5)*.752
    d.panel(x,.437,-1.442,.683,2.081,tint(warm,.581+r()*.278),'pane')
    for(const y of [.977,1.569,2.162])d.panel(x,y,-1.428,.728,.033,iron,'iron')
  }
  d.block(0,.338,-.896,3.061,.467,.757,shade,'oak')
  d.block(0,.791,-.882,3.074,.079,.842,bronze,'oak')
  d.block(0,.852,-.479,3.068,.041,.181,brass,'brass')
  d.block(0,.353,-.421,3.03,.081,.144,tar,'iron')
  for(let j=-4;j<=4;j++)d.panel(j*.336,.47,-.508,.297,.298,tint(shade,.633+r()*.367),'oak')
  const sign=[8,9,11,14,15][id%5]
  plaque(d,sign,0,.459,-.407,1.493,.306)
  for(const s of sides) {
    d.block(s*1.29,.87,-.593,.074,1.291,.126,bronze,'iron')
    d.block(s*1.313,1.489,-.996,.421,.056,.789,iron,'oak')
    const x0=.945*s
    if(id%2===0){
      // Luggage and packing cases on the sill.
      for(let k=0;k<2;k++){
        const x=x0-.077*k*s,w=.73-.181*k,y=.889+.246*k
        d.block(x,y,-.765,w,.239,.483,k%2?0xa86737:0x78422c,'oak',.021)
        d.panel(x,y+.164,-.516,w,.016,brass,'brass')
        for(const t of sides)d.block(x+t*w*.32,y-.009,-.763,.042,.256,.508,tar,'iron')
        d.block(x,y+.204,-.504,.107,.061,.051,brass,'brass')
      }
    }else {
      for(let i=0;i<5;i++){
        const x=s*(.607+.139*i),z=-.667+.061*sin(8*i),h=.227+.192*r()
        d.column(x,.878,z,.067,h,i%2?shade:elm,'enamel',.064,6)
        d.column(x,.868+h,z,.064,.067,bronze,'brass',.023,6)
        d.column(x,.931+h,z,.025,.097,shade,'enamel',.025,6)
        d.column(x,.976+h,z,.027,.051,brass,'brass',.029,6)
        d.panel(x,.957,z+.068,.087,.129,0xe0bd83,'plaster')
      }
    }
  }
  // Tulip pendant over the sales counter.
  d.rod([0,1.91,-.66],[0,2.716,-.66],.017,iron,'iron',4)
  d.column(0,1.709,-.66,.096,.202,0xffdb7f,'light',.176,10)
  d.column(0,1.899,-.66,.241,.091,bronze,'brass',.083,10)
  d.column(0,1.69,-.66,.124,.029,brass,'brass',.119,10)
}

function services(d,id) {
  // Compact rope ladder pins and vertical fenders beside the delivery
  // doors. All of these are cut into the stone or suspended over steps.
  for(const s of sides){
    const x=s*1.351
    d.column(x,-1.031,-.135,.131,1.963,elm,'oak',.116,7)
    for(const y of [.138,.666,.812])d.column(x,y,-.135,.133,.069,bronze,'iron',.133,7)
    d.column(x,.912,-.135,.127,.028,brass,'brass',.119,7)
    if(id%4===3&&s===-1){
      for(let j=0;j<5;j++){
        const t=-.411+j*.283
        d.rod([-1.272,t,-.109],[-.781,t,-.109],.019,brass,'brass',5)
      }
      for(const x of [-1.276,-.784]){
        d.rod([x,.831,-.109],[x,-.721,-.109],.027,bronze,'brass',5)
        d.rod([x,.831,-.109],[x,.789,-.532],.027,bronze,'brass',5)
        d.rod([x,.788,-.532],[x,.366,-.532],.027,bronze,'brass',5)
      }
    }
  }
  if(id%3===2&&id%4!==3){
    // Lashing line hanging off one ring with a small sag.
    for(let i=0;i<6;i++){
      const point=j=>[1.341*(j-3)/3,.746-.252*sin(Math.PI*j/6),-.094]
      d.rod(point(i),point(i+1),.021,0xcf9558,'oak',4)
    }
  }
}

// Tide staff with decimetre marks, suited to reading from the launch.
function staff(d){
  const x=-1.871,z=.036
  d.panel(x,.135,z,.157,1.933,0xeee3b9,'plaster')
  for(let i=0;i<19;i++){
    const y=.159+i*.1,w=i%5===0?.128:i%2===0?.092:.061
    d.panel(x-.076+w*.5,y,z+.005,w,.029,i%5===0?0xae3a20:blue,'iron')
  }
  for(const h of [.118,2.041])d.block(x,h,.022,.214,.049,.066,bronze,'brass')
}

function buoy(d){
  const x=.855,y=.982,z=-.365
  d.block(x,.441,-.573,.114,1.045,.116,iron,'iron')
  d.rod([x,1.418,-.591],[x,1.434,z+.088],.032,brass,'brass',7)
  const pt=(i,r,front=0)=>[x+r*cos(i*Math.PI/16),y+r*sin(i*Math.PI/16),z+front]
  for(let i=0;i<32;i++){
    const life=i%8<2,band=i%8<2?.079:.074
    d.rod(pt(i,.362),pt(i+1,.362),band,life?0xe9c096:0xc64021,'cloth',7)
    // A rope led through four loops, bowed away from the cork.
    if(i%2===0){
      const rise=j=>.412+.064*sin(j*Math.PI/8)**2
      d.rod(pt(i,rise(i),.028),pt(i+2,rise(i+2),.028),.012,0xb39161,'oak',4)
    }
  }
}

function hoist(d){
  const z=-.293
  d.block(0,2.364,z,.184,.298,.287,iron,'iron',.05)
  d.rod([0,2.327,z-.087],[0,2.327,z+.064],.199,bronze,'brass',14,.199,true)
  d.button(0,2.327,z+.065,.151,iron,'iron',14)
  d.button(0,2.327,z+.163,.053,brass,'brass',8)
  const y=1.633
  d.rod([0,y,z-.098],[0,y,z+.083],.107,brass,'brass',12,.107,true)
  for(const s of sides){
    d.rod([.183*s,2.367,z],[s*.091,y,z],.014,0xd7b480,'oak',5)
    d.rod([.193*s,2.366,z-.05],[s*.427,2.545,z-.05],.024,iron,'iron',4)
  }
  d.block(0,y-.146,z+.076,.063,.273,.059,bronze,'brass')
  d.button(0,y,z+.129,.034,iron)
  const tip=i=>[.065-.065*cos(i*.317),y-.149-.078*sin(i*.317),z+.077]
  for(let i=0;i<11;i++)d.rod(tip(i),tip(i+1),.018,brass,'brass',5,i===10?.005:.018)
}

export function eastCellars(d,close){
  const r=random(87361)
  for(let z=-169,i=0;eastOpening(z);z+=4,i++){
    const shop=i%5===2||i%6===1||i===14
    d.at(324,0,z+2,-HALF,()=>{
      vault(d,i,r)
      if(shop)stores(d,i,r)
      else shutters(d,i,r,i%7===2||i%5===0||i===11,i%3===1||i%4===0)
    })
    close.at(324,0,z+2,-HALF,()=>{
      if(i%3||i===12)services(close,i)
      if(i%6===0)staff(close)
      if(!shop&&i%8===3)buoy(close)
      if(!shop&&(i%6===3||i===11))hoist(close)
    })
  }
}
