import { TAU, sin, cos } from './draft.js'
import { clockFace, winder } from './larkDial.js'
import { geometry } from './lark.js'
import { iron, gunmetal, edge, slate, brass, rim, black, ivory, pine, red, arch, badge, stencil } from './larkBrass.js'
import { imprint, transfer } from './larkFoundry.js'

const {first,turn,low,half,high}=geometry
const pair=[-1,1],silver=0x8295a3,verdigris=0x376461,sepia=0x76402f,gilt=0xd69953
const opal=[2.308,1.36,.572]
const trim=(d,x,y,z,w,h,c=brass,t=.037)=>d.block(x,y,z,w,h,t,c,'metal')
const framed=(d,x,y,z,w,h,color,r=.018)=>{
  for(const s of pair){
    trim(d,x+s*w*.5,y,z,r,h,color,r)
    trim(d,x,y+h*(1+s)*.5,z,w,r,color,r)
  }
}
function stud(d,x,y,z,r=.026){
  d.rod([x,y,z],[x,y,z+r*.461],r,gilt,'metal',6,r*.751,true)
}
function bulb(ctx,d,x,y,z,size,power,reach){
  const [u,h,v]=d.world(x,y,z)
  ctx.glow(u,h,v,0xffb560,size,power,'railway')
  if(reach)ctx.lights.push({x:u,y:h,z:v,radius:reach,color:0xffbc71,strength:.96})
}
function pane(d,x,y,z,r,c,n=14,kind='metal'){
  d.face(Array.from({length:n},(_,k)=>[x+cos(TAU*k/n)*r,y+sin(TAU*k/n)*r,z]),c,kind)
}

// The lamp's ribbed green shade throws a warm line onto the ticket rack.
function lamp(d,x,y,z) {
  d.column(x,y,z,.081,.028,brass,'metal',.064,9)
  d.column(x,y+.014,z,.032,.096,gunmetal,'metal',.038,7)
  d.column(x,y+.105,z,.021,.166,rim,'metal',.014,7)
  for(const s of pair)d.chain([[x,y+.241,z],[x+.108*s,y+.281,z],[x+.108*s,y+.346,z]],.006,gilt,'metal',4)
  d.rod([x-.119,y+.348,z],[x+.119,y+.348,z],.058,0x289b77,'lamp',10,.058,true)
  d.block(x,y+.299,z+.03,.206,.043,.076,opal,'lamp',.019)
  for(const s of pair)d.rod([x+.114*s,y+.348,z],[x+.125*s,y+.348,z],.064,brass,'metal',8,.055,true)
}

// The clock on the grille follows the city clock. The two repeater
// lenses are set by the same local which opens at this platform.
function officeClock(d,mechanism) {
  const y=2.014,z=.088
  d.rod([0,y,z-.124],[0,y,z],.204,brass,'metal',24,.215,true)
  mechanism.dial=clockFace(d,y,z)
  pane(d,0,y,z+.026,.014,brass,9)
}
function repeater(d,mechanism,x,y,z) {
  pane(d,x,y,z,.057,brass)
  pane(d,x,y,z+.003,.047,iron)
  mechanism.lenses.push(d.batch('lamp').p.length/3)
  pane(d,x,y,z+.007,.035,pine,10,'lamp')
}

export function windOffice(ctx,group,index,mechanism) {
  const wind=winder(ctx,group,mechanism.dial)
  const find=material=>group.children.find(m=>m.material===ctx.materials[material]).geometry
  const bulbs=find('lamp').attributes.color
  const panel=find('casting').attributes.uv
  let open
  ctx.updates.push(()=>{
    const train=ctx.elevated
    const state=train.stop===index&&train.open>.25
    if(open!==state) {
      open=state
      const c=open?[.36,2.91,1.43]:[.009,.032,.047]
      bulbs.clearUpdateRanges()
      for(const first of mechanism.lenses){
        for(let i=first;i<first+10;i++)bulbs.setXYZ(i,...c)
        bulbs.addUpdateRange(first*3,30)
      }
      bulbs.needsUpdate=true
      for(let j=0;j<4;j++)panel.setX(mechanism.plate+j,mechanism.uv[j]-(open?0:.25))
      panel.clearUpdateRanges()
      panel.addUpdateRange(mechanism.plate*2,8)
      panel.needsUpdate=true
    }
    wind()
  })
}

function ledger(d,x,y,z) {
  d.at(x,y,z,.209,()=>{
    d.block(0,0,0,.281,.024,.181,red,'metal',.011)
    d.block(0,.022,0,.274,.023,.168,0xeac08c)
    for(const s of pair){
      const u=s*.07
      d.block(u,.039,0,.136,.011,.172,ivory)
      for(let j=-2;j<=2;j++)d.block(u,.051,.027*j,.089,.001,.003,sepia)
    }
  })
}
function windowDress(d,index) {
  // A rack at arm's reach, a pneumatic tube and a tilted tray of punched
  // stock make the room read in parallax at walking speed.
  for(const x of [-.563,.556]) {
    d.column(x,1.124,-.648,.044,1.382,brass,'metal',.043,7)
    for(const y of [1.18,1.291,2.128,2.356])d.column(x,y,-.648,.056,.047,gunmetal,'metal',.061,7)
  }
  ledger(d,.043,1.096,-.321)
  for(let j=0;j<4;j++){
    const x=.351+j*.047
    trim(d,x,1.094,-.374,.045,.224+.033*(j%2),j%2?red:pine,.212)
    trim(d,x,1.239,-.265,.038,.024,gilt,.013)
  }
  // The date press, lever and inking pad sit at the right of the wicket.
  d.at(-.115,0,0,0,()=>{
    trim(d,.329,1.096,-.126,.161,.041,iron,.163)
    d.column(.345,1.123,-.175,.025,.199,brass,'metal',.032,8)
    trim(d,.345,1.284,-.123,.062,.036,edge,.151)
    d.column(.345,1.198,-.081,.035,.091,iron,'metal',.021,6)
    d.rod([.345,1.298,-.081],[.278,1.429,-.084],.012,gilt,'metal',6)
    d.ball(.273,1.437,-.084,.023,.029,.026,red,'metal',7)
  })
  for(const i of [-1,1])d.at(-.016+i*.014,1.107+i*.002,.056,i*.119,()=>{
    imprint(d,'stub',[[-.085,0,.032],[.085,0,.032],[.085,0,-.032],[-.085,0,-.032]])
  })
  // Each office clips its card to a different half of the grille.
  const handed=index?-1:1
  d.at(.472*handed,1.269,.049,handed*-.032,()=>{
    trim(d,0,-.019,-.007,.303,.378,brass,.016)
    transfer(d,'card',0,0,.004,.281,.347,[1.411,1.284,1.096])
    for(const x of [-.088,.088])stud(d,x,.331,.006,.009)
  })
  for(const sign of pair){
    const x=sign*.461
    trim(d,x,1.853,-.072,.252,.277,0x84492b,.078)
    transfer(d,'drawers',x,1.873,-.029,.239,.239)
  }
}

export function ticketOffice(ctx,d,index,mechanism) {
  const tone=index?red:pine
  d.at(first,0,turn-.016,Math.PI,()=>{
    const back=turn-low-.016
    // Remove the solid front of the old stair plinth. The recessed
    // counter and the two side cheeks stay within its pavement outline.
    d.block(0,.101,(back-.816)*.5,half*2-.041,6.124,-.816-back,iron)
    d.block(0,2.462,-.41,half*2-.041,3.757,.813,iron)
    d.block(0,.101,-.407,half*2-.062,.98,.829,iron)
    for(const s of pair){
      d.block(s*.796,.104,-.409,.126,2.537,.821,tone)
      trim(d,s*.717,.134,.044,.159,2.527,gunmetal,.147)
      trim(d,s*.752,.193,.124,.032,2.403,brass)
      trim(d,s*.684,.201,.122,.014,2.362,edge)
      trim(d,s*.714,.182,.132,.199,.221,slate)
    }
    transfer(d,'plate',0,.164,.017,1.36,.878)
    trim(d,0,.267,.032,1.195,.687,tone)
    framed(d,0,.297,.056,1.108,.601,brass)
    transfer(d,index?'south':'north',0,.439,.062,.873,.293,[1.811,1.559,1.343])
    for(const y of [.184,.944])trim(d,0,y,.077,1.609,.066,brass,.103)
    trim(d,0,1.049,.039,1.612,.052,gilt,.211)
    trim(d,0,1.035,.126,1.614,.024,gunmetal,.051)
    transfer(d,'drawers',0,1.209,-.804,1.491,1.077,[1.667,1.426,1.25])
    trim(d,0,1.039,-.378,1.502,.056,sepia,.881)
    lamp(d,-.291,1.096,-.344)
    bulb(ctx,d,-.294,1.402,-.241,1.264,.461)
    officeClock(d,mechanism)
    // The speaking grille has a low unobstructed opening at the tray.
    for(const s of pair){
      for(let j=0;j<4;j++){
        const x=s*(.279+.098*j)
        d.rod([x,1.097,.019],[x,2.359,.019],.011,gunmetal,'metal',5)
      }
      for(const y of [1.178,1.647,1.706,2.169])trim(d,s*.467,y,.02,.374,.019,brass,.024)
      trim(d,s*.272,1.111,.018,.023,.366,rim)
    }
    arch(d,0,1.458,.023,.272,.259,.018,gilt,12)
    arch(d,0,1.458,.018,.307,.297,.012,gunmetal,12)
    for(let k=-2;k<=2;k++)trim(d,k*.098,1.669-.028*k*k,.013,.012,.663+.028*k*k,gunmetal,.017)
    // A curved transom, convex cover strip and single outside ticket light.
    arch(d,0,2.001,.037,.65,.372,.031,brass,16)
    for(let k=1;k<10;k++){
      const a=k*Math.PI/10
      d.rod([0,2.001,.026],[.649*cos(a),2.001+.367*sin(a),.026],.009,brass,'metal',4)
    }
    for(const s of pair){
      d.column(s*.677,1.527,.098,.05,.661,opal,'lamp',.049,8)
      for(const y of [1.474,2.189])d.column(s*.677,y,.096,.063,.061,brass,'metal',.066,7)
      for(const y of [1.671,2.017])d.column(s*.677,y,.096,.054,.019,gunmetal,'metal',.056,8)
      bulb(ctx,d,.695*s,1.904,.195,1.316,.333)
    }
    d.block(0,2.289,-.169,1.321,.28,.516,tone)
    trim(d,0,2.311,.102,1.21,.23,black)
    stencil(d,'TICKETS',0,2.329,.124,.947,.195)
    for(const x of [-.564,.564])stud(d,x,2.426,.115,.027)
    d.block(0,2.547,.064,1.666,.087,.161,brass,'metal',.037)
    d.block(0,2.621,.021,1.652,.763,.159,tone,'stone',.046)
    framed(d,0,2.692,.107,1.503,.594,rim)
    stencil(d,'THE LARK',0,2.859,.115,1.423,.307)
    trim(d,0,3.357,.045,1.71,.079,edge,.192)
    badge(d,0,3.699,.103,.461,true)
    arch(d,0,3.431,.021,.738,.688,.042,brass,16)
    transfer(d,'grate',0,4.214,.017,1.52,.741)
    for(const s of pair){
      const x=s*.694
      trim(d,x,4.902,.035,.131,1.313,gunmetal,.138)
      d.rod([x,5.211,.051],[0,6.129,.051],.053,brass,'metal',4)
    }
    bulb(ctx,d,.013,2.294,.287,2.251,.232,3.73)
  })
}

// A punched enamel plate below the station name carries a small green
// lens at either end. Both go dark when the boarding doors close.
export function gate(ctx,d,index,mechanism) {
  d.at(first,0,high+.084,0,()=>{
    const tone=index?red:pine
    trim(d,0,3.714,0,1.967,.082,edge,.313)
    trim(d,0,3.782,.011,1.673,.026,gilt,.316)
    trim(d,0,2.947,.014,1.835,.041,brass,.29)
    arch(d,0,3.732,.078,.794,.465,.027,brass,16)
    trim(d,0,2.974,.065,1.32,.221,gunmetal,.138)
    const plate=d.batch('casting')
    mechanism.plate=plate.uv.length/2
    transfer(d,'arrival',0,2.985,.141,.814,.201,[2.141,1.861,1.686])
    mechanism.uv=Array.from({length:4},(_,i)=>plate.uv.view()[2*(mechanism.plate+i)])
    for(const s of pair){
      repeater(d,mechanism,s*.518,3.086,.143)
      const x=(half-.065)*s
      trim(d,x,.184,.143,.206,.534,tone,.016)
      trim(d,x,1.031,.119,.135,.999,tone,.015)
      for(const offset of [-.077,.077]){
        trim(d,x+offset,.977,.136,.021,1.156,brass,.018)
        trim(d,x+offset,.259,.158,.011,.389,silver,.012)
      }
      for(const y of [.215,.689,.973,1.953,2.057])stud(d,x,y,.141,.024)
      for(const y of [1.003,2.074,2.176])trim(d,x,y,0,.242,.048,brass,.293)
      for(const y of [2.377,2.687])d.column(x,y,0,.149,.021,gunmetal,'metal',.16,8)
      for(const h of [3.174,3.581])stud(d,s*.86,h,.122,.021)
      for(let k=0;k<4;k++){
        const u=s*(.288+.139*k)
        trim(d,u,3.791,.067,.019,.247-k*.036,verdigris)
      }
      bulb(ctx,d,x,2.527,.193,1.496,.315)
    }
    d.at(0,0,-.151,Math.PI,()=>{
      stencil(d,index+2,0,3.239,0,1.653,.299)
      trim(d,0,2.979,-.036,1.091,.186,tone,.053)
      stencil(d,'ELEVATED',0,3.001,-.004,.943,.146)
    })
  })
}

export function ticketDetails(d,index) {
  d.at(first,0,turn-.016,Math.PI,()=>{
    windowDress(d,index)
    for(const s of pair){
      for(let j=0;j<4;j++){
        const x=s*(.279+.098*j)
        for(const y of [1.108,1.634,2.122])d.column(x,y,.019,.019,.042,brass,'metal',.015,5)
      }
      for(let j=0;j<3;j++)trim(d,s*.137,1.105+j*.018,-.061,.088,.012,0xd9af6c,.101)
      for(let i=0;i<11;i++)if(i<6||i===10)stud(d,s*.721,.451+i*.19,.121,.018)
      for(const y of [2.745,3.228])stud(d,s*.697,y,.104,.022)
      for(let i=0;i<8;i++)stud(d,s*.695,4.268+i*.089,.026,.017)
      const x=.612*s
      trim(d,x,.108,.041,.271,.132,gunmetal,.18)
      trim(d,x,.234,.045,.223,.039,brass,.162)
    }
    for(let i=0;i<12;i++){
      const a=(i+.5)*Math.PI/12
      const x=.304*cos(a),y=1.458+.304*sin(a)
      d.rod([.271*cos(a),1.458+.244*sin(a),.02],[x,y,.02],.007,brass,'metal',4)
    }
    for(let j=0;j<7;j++){
      const x=(j-3)*.05
      d.rod([x,1.098,-.087],[x,1.098,.113],.005,edge,'metal',4)
    }
  })
}
