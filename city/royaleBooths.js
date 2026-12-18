import { canopyTrim, sunrise } from './royaleStone.js'
import { HALF, LIGHT, BRONZE, cos, sin } from './draft.js'
import { label } from './finishes.js'
import { enamel, cameo, uv } from './royalePrint.js'

const brass=0xcd8b59,edge=0xe9af63,copper=0x855337,ink=0x131321,wood=0x371724

// Bevels, lock and hinge pins are let into the 62 mm rims of the
// original display cases. Keep the artwork and the view through the
// glass clear, including the side facing the box office.
function bronzeMount(d,x,y,z,w,h){
  const radius=w*.5
  for(const s of [-1,1]){
    const u=x+s*(radius+.029)
    // The right and left frames hinge on opposite sides of the entrance.
    const hinged=x*s>0
    d.block(u+s*.014,y+.019,z+.065,.024,h-.038,.056,ink,'metal',.006)
    d.block(u+s*.019,y+.009,z+.096,.008,h-.017,.014,edge,'metal')
    for(const v of [y+.224,y+h-.261]){
      if(hinged){
        d.column(u,v-.058,z+.096,.022,.118,copper,'metal',.023,8)
        for(const k of [-1,0,1])d.column(u,v+k*.059,z+.096,.024,.013,k?edge:ink,'metal',.021,8)
      }else{
        d.rod([u,v,z+.094],[u,v,z+.116],.013,brass,'metal',7,.009,true)
      }
    }
    if(!hinged){
      const v=y+.396*h
      d.block(u,v-.071,z+.098,.039,.147,.019,copper,'metal',.007)
      d.rod([u,v+.029,z+.106],[u,v+.029,z+.118],.024,edge,'metal',12,.018,true)
      d.panel(u,v+.018,z+.119,.006,.017,ink,'metal')
      d.chain([[u,v+.014,z+.11],[u,v+.006,z+.124],[u,v-.038,z+.124],[u,v-.05,z+.11]],.006,brass,'metal',5)
    }
    for(const t of [-1,1]){
      // Folded corner ferrules and a black enamel rivet under the glass.
      const v=t>0?y:y+h
      const p=(a,b,o=.092)=>[x+s*(radius-a),v+t*b,z+o]
      const face=(points,c)=>d.face(s===t?points:points.reverse(),c,'metal')
      face([p(-.048,-.032,.107),p(-.048,.071,.107),p(.074,-.032,.107)],brass)
      face([p(.074,-.033,.108),p(.009,.017,.116),p(-.048,.074,.108),p(.014,.029,.109)],edge)
      d.rod(p(-.021,.003,.097),p(-.021,.003,.12),.015,ink,'metal',8,.012,true)
      d.rod(p(-.021,.003,.118),p(-.021,.003,.122),.008,edge,'metal',6,.006,true)
    }
  }
  // Vertical mitres culminate in a single gently projected sill.
  d.block(x,y-.049,z+.069,w+.102,.016,.071,brass,'metal',.013)
  d.block(x,y+h+.024,z+.074,w+.103,.028,.081,ink,'metal',.011)
  d.block(x,y+h+.023,z+.104,w+.117,.011,.037,edge,'metal',.011)
}

// Little brass cases sit just behind the existing street collision planes.
// A sliver of reflecting glass protects the printed sheet inside each case.
export function casework(d,x,y,z,w,h) {
  const r=w*.5,v=z+.076
  if(z>13)bronzeMount(d,x,y,z,w,h)
  for(const s of [-1,1]){
    const u=x+s*(r+.023)
    d.block(u,y-.013,v,.039,h+.026,.044,copper,'metal')
    d.block(u-s*.022,y,v+.023,.007,h,.008,brass,'metal')
    for(const b of [y+.085,y+h-.154])d.block(u,b,v+.021,.063,.063,.018,brass,'metal')
  }
  for(const b of [y-.04,y+h])d.block(x,b,v,w+.111,.04,.046,copper,'metal')
  d.panel(x,y,v-.004,w,h,0xa8b5c7,'glass')
}

function notices(d,x) {
  const z=13.074,y=.591,w=1.013,h=1.515
  d.block(x,y-.054,z,w+.121,h+.105,.126,wood,'marble',.019)
  casework(d,x,y,z,w,h)
  enamel(d,'handbill',x,y,z+.066,w,h,0xffedca)
  d.at(x,0,z,Math.PI,()=>enamel(d,'handbill',0,y,.071,w,h,0xd28864))
  for(const s of [-1,1]){
    d.block(x+s*.418,.312,z,.058,.232,.107,copper,'metal')
    d.block(x+s*.421,y+h+.041,z,.032,.44,.051,brass,'metal')
  }
  d.block(x,2.502,z,1.112,.067,.169,ink,'metal')
  d.block(x,2.478,z+.016,.914,.028,.148,0xe3a15d,'shade')
}

function front(d,bulb) {
  for(const s of [-1,1]){
    notices(d,s*7.331)
    d.at(s*10.101,0,0,0,()=>sunrise(d))
    for(const x of [1.476,5.006,8.614,11.83]){
      const w=x<2?.259:.328
      enamel(d,'pilaster',x*s,1.433,13.239,w,1.355,0xc48d6b)
      enamel(d,'rose',x*s,.341,13.23,w,.451,0xb58b77)
      for(const t of [-1,1])d.block(x*s+t*w*.5,1.423,13.265,.022,1.377,.019,brass,'metal')
      d.block(x*s,2.771,13.231,w+.128,.131,.145,ink,'metal')
      d.block(x*s,2.776,13.307,w+.12,.021,.018,copper,'metal')
      for(const j of [-1,0,1])bulb(d,x*s+j*.096,2.846,13.305,.031,-1,.694)
    }
    for(const x of [3.194,10.101]) {
      d.block(x*s,3.224,13.146,1.681,.081,.296,ink,'metal')
      d.block(x*s,3.201,13.196,1.473,.023,.216,0xe5b671,'shade')
      for(const t of [-1,1])d.block(x*s+t*.471,.296,13.161,.085,.107,.214,brass,'metal')
    }
    const u=s*6.811
    for(const x of [-1.052,1.052])d.block(u+x,.421,13.083,.021,2.513,.035,brass,'metal')
    for(let i=-4;i<=4;i++) {
      const a=i*.345
      d.rod([u,3.008,13.117],[u+1.395*sin(a),3.006+1.159*cos(a),13.117],.014,brass,'metal',4)
    }
    const arc=[]
    for(let j=-10;j<=10;j++){
      const a=j*.138
      arc.push([u+1.395*sin(a),3.006+1.159*cos(a),13.117])
    }
    d.chain(arc,.016,copper,'metal',4)
    cameo(d,'rose',u,3.076,13.14,.436,.441)
  }
  for(const y of [2.976,3.182])d.block(0,y,13.19,2.452,.022,.074,copper,'metal')
  for(let i=-6;i<=6;i++)bulb(d,i*.184,3.087,13.162,.039,i<0?-i:i,.776)
}

// Register keyboard faces the cashier. The right brass boss is struck by
// the till hand. The total windows face the arriving patron.
function register(d) {
  const x=.832,z=6.67
  d.block(x,1.113,z,.523,.079,.427,ink,'metal',.023)
  d.block(x,1.189,z,.533,.021,.426,brass,'metal',.022)
  d.block(x,1.207,z+.071,.49,.121,.246,0x213330,'metal',.038)
  d.block(x,1.321,z+.116,.494,.126,.159,0x203332,'metal',.033)
  d.block(x,1.441,z+.117,.489,.028,.172,brass,'metal')
  d.block(x,1.462,z+.105,.198,.073,.057,ink,'metal')
  d.block(x,1.523,z+.105,.312,.117,.082,copper,'metal')
  enamel(d,'dial',x,1.536,z+.148,.287,.086)
  for(let i=-3;i<=3;i++){
    d.block(x+i*.057,1.231,z+.198,.012,.187,.014,brass,'metal')
    for(let j=0;j<2;j++){
      const u=.623+(i+3)*.068,v=6.532+j*.044
      d.column(u,1.214,v,.009,.03,copper,'metal',.014,5)
      d.column(u,1.241,v,.019,.013,i===-3&&j===0?edge:0xba9464,'metal',.019,6)
    }
  }
  d.rod([x+.271,1.291,z+.04],[x+.327,1.197,z+.18],.012,brass,'metal')
  d.ball(x+.327,1.197,z+.18,.03,.031,.03,wood,'marble',6)
}

function stock(d,side) {
  const ticket=(x,z,y,a,c)=>d.at(x,y,z,a,()=>{
    d.face([[-.088,0,.039],[.088,0,.039],[.088,0,-.039],[-.088,0,-.039]],c,'royaleInlay',uv('pass'))
  })
  d.block(-.85,1.113,6.786,.421,.066,.274,ink,'metal',.024)
  for(let i=0;i<3;i++){
    const x=-.989+i*.139,col=i===2?0xb57963:brass
    d.rod([x-.052,1.264,6.78],[x+.052,1.264,6.78],.104,col,'marble',14,.104,true)
    d.rod([x-.054,1.264,6.78],[x+.054,1.264,6.78],.046,ink,'metal',9,.046,true)
    d.block(x,1.182,6.917,.117,.065,.221,col,'marble')
    ticket(x,6.924,1.249,HALF,0xffdcab)
  }
  for(const k of [-1,1]) {
    d.block(-.851+.236*k,1.127,6.804,.023,.169,.19,brass,'metal')
    d.block(-.88+.196*k,1.802,7.113,.013,.632,.019,brass,'metal')
  }
  d.block(-.88,1.583,7.116,.532,.223,.038,brass,'metal')
  enamel(d,'stalls',-.88,1.607,7.141,.497,.176)
  // A pair of stubs caught under the lip of the mail slot.
  ticket(-.213,7.157,1.115,.067,0xe6bb9a)
  ticket(-.158,7.166,1.118,-.077,0xffe9d1)
  if(side>0)register(d)
  else {
    d.block(.856,1.113,6.728,.587,.114,.382,wood,'marble',.028)
    for(let i=0;i<3;i++){
      d.block(.856,1.182+.094*i,6.728,.529,.062,.333,brass,'marble')
      d.block(.856,1.244+.094*i,6.728,.549,.032,.357,i%2?ink:wood,'metal')
    }
  }
  for(let j=0;j<5;j++)d.column(.372+j*.041,1.114,7.161-.024*cos(j*8),.021,.005,j%2?brass:0xbdb8af,'metal',.021,9)
}

// The counter is built around the operator. Each U-shaped course splits
// into convex pieces at the two returns inside the service passage.
function housing(d) {
  const course=(y,h,w,depth,col,material='metal',cut=.412)=>{
    const front=6.217+depth*.5,back=6.217-depth*.5,right=w*.5
    // Rebate the counter under its brass bands, including along the
    // operator's inside shoulder. Preserve the clear service passage.
    const gap=material==='marble'?.51:.485+.135*(2.036-depth)
    const stop=6.784+(gap-.485)
    for(const s of [-1,1]){
      const p=[[gap,back],[right-cut,back],[right,back+cut],[right,front-cut],[right-cut,front],[gap,front]]
      d.solid(0,y,0,(s<0?p.reverse():p).map(([x,z])=>[s*x,z]),h,col,material)
    }
    d.block(0,y,(stop+front)*.5,gap*2,h,front-stop,col,material)
  }
  course(0,1.039,4.359,1.882,0x541829,'marble',.416)
  course(.019,.098,4.445,1.967,ink)
  course(.118,.027,4.43,1.941,brass)
  course(.952,.044,4.447,1.972,copper)
  course(1.02,.031,4.485,2.01,ink)
  course(1.041,.067,4.504,2.036,BRONZE,'metal',.427)
  d.block(0,.022,6.131,.954,.023,1.432,0x291327,'velvet')
  d.block(0,2.77,6.217,4.413,.051,2.015,brass,'metal',.412)
  d.block(0,2.808,6.217,4.391,.628,1.997,0x0c0e1d,'marble',.382)
  d.block(0,3.431,6.217,4.471,.054,2.016,copper,'metal',.412)
  label(d,43,0,2.833,7.239,3.696,.561,LIGHT)
  const glass=(x,z,u,v,h=1.113)=>d.face([[x,h,z],[u,h,v],[u,2.779,v],[x,2.779,z]],0xe9ae69,'glass')
  glass(-.308,7.083,.308,7.083,1.335)
  for(const s of [-1,1]){
    glass(.308*s,7.083,1.649*s,7.083)
    glass(1.649*s,7.083,2.022*s,6.71)
    glass(2.022*s,6.71,2.022*s,5.724)
    glass(2.022*s,5.724,1.649*s,5.351)
    for(const z of [6.934,5.493])d.block(1.782*s,1.054,z,.068,1.829,.055,brass,'metal')
    // A velvet screen on a rear rail behind the operator.
    for(let j=0;j<16;j++){
      const x=j*.102*s,u=x+.102*s
      const z=5.341+.044*(j%2),w=5.385-.044*(j%2)
      const corner=[[x,.026,z],[u,.026,w],[u,2.77,w],[x,2.77,z]]
      d.face(s<0?corner.reverse():corner,j%2?0x4a1726:0x291124,'velvet')
    }
  }
  d.block(0,.025,5.323,3.332,2.754,.024,wood,'velvet')
  d.block(0,2.516,5.397,3.32,.048,.059,brass,'metal')
}

function boxWindow(d,side,bulb) {
  housing(d)
  canopyTrim(d)
  for(const s of [-1,1]){
    for(const x of [.512,1.612]){
      d.block(x*s,1.116,7.081,.062,1.653,.079,ink,'metal')
      d.block(x*s,1.127,7.126,.023,1.621,.018,brass,'metal')
    }
    for(const z of [5.714,6.726])d.block(2.029*s,1.113,z,.063,1.683,.062,copper,'metal')
    for(const x of [.68,1.536])enamel(d,'pilaster',x*s,.171,7.167,.273,.734,0xd4a07b)
    for(let i=0;i<6;i++) {
      const x=.134+i*.257
      d.rod([.006*s,2.133,7.105],[x*s,2.733,7.105],.012,brass,'metal',5)
      bulb(d,x*s,2.707,7.15,.031,-1,.681)
    }
    const a=[]
    for(let j=0;j<=10;j++)a.push([s*.493*sin(j*HALF/10),1.832+.34*cos(j*HALF/10),7.139])
    d.chain(a,.023,copper,'metal',5)
    d.block(.322*s,1.11,7.144,.037,.231,.047,brass,'metal')
    for(let i=0;i<5;i++)d.block(s*(.562+i*.141),2.411,7.112,.018,.293,.031,copper,'metal')
  }
  d.block(0,1.322,7.151,.664,.033,.068,brass,'metal')
  d.block(0,1.11,7.102,.625,.004,.233,ink,'metal')
  d.block(0,1.113,7.221,.664,.012,.019,copper,'metal')
  d.block(0,2.404,7.106,3.23,.036,.056,copper,'metal')
  d.rod([0,.552,7.155],[0,.552,7.181],.372,copper,'metal',20,.355,true)
  cameo(d,'rose',0,.552,7.184,.696,.696,.891)
  d.rod([0,2.378,7.091],[0,2.378,7.149],.221,brass,'metal',14,.205,true)
  cameo(d,'rose',0,2.378,7.154,.394,.394,.918)
  d.rod([.507,1.559,7.09],[.507,1.559,7.15],.127,copper,'metal',14,.126,true)
  cameo(d,'grille',.507,1.559,7.154,.248,.248)
  enamel(d,'handbill',1.224,1.57,7.106,.518,.775,0xd5af95)
  // Shaded green reading light, inside the booth.
  d.rod([-.968,2.798,6.671],[-.968,2.281,6.671],.012,brass,'metal')
  d.column(-.968,2.127,6.671,.181,.172,0x174537,'metal',.079,10)
  d.column(-.968,2.109,6.671,.183,.027,brass,'metal',.181,10)
  d.ball(-.968,2.11,6.671,.101,.089,.101,0xffd38d,'shade',8)
  for(const y of [2.841,3.397])d.block(0,y,7.227,3.62,.019,.021,copper,'metal')
  stock(d,side)
}

export function booths(d,bulb) {
  front(d,bulb)
  for(const s of [-1,1]){
    d.at(s*6.808,0,0,0,()=>boxWindow(d,s,bulb))
    const x=s*4.625
    d.block(x,3.53,2.323,1.048,.286,.098,ink,'metal')
    enamel(d,'stalls',x,3.558,2.38,.921,.233)
  }
}
