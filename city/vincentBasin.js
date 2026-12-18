import { TAU, sin, cos, rounded, tint } from './draft.js'
import { bottle } from './royaleVincent.js'

const sides=[-1,1],brass=0xcc9254,bronze=0x855133,nickel=0xc5b7a8
const teal=0x125054,black=0x131424,claret=0x521b27,tan=0x8d4f3a
const bone=0xe8d3b7,milk=0xf8edcc
const metal='metal',china='enamel',timber='walnut',linen='velvet'

// A shallow, hollow vitreous basin with a raised lip and real drain.
// Each cross-section runs up the outside, over the rolled edge and
// down to the plug. Keep its opening clear of the counter underneath.
function porcelain(d,t){
  const section=[
    [.287,.143,1.008,bone],[.332,.165,1.049,bone],[.397,.209,1.131,milk],
    [.399,.213,1.154,brass],[.396,.209,1.163,milk],[.364,.186,1.171,milk],
    [.346,.17,1.162,bone],[.279,.143,1.089,bone],[.133,.082,1.036,0xb9a994],
    [.044,.041,1.022,nickel],[.032,.032,1.022,black]
  ]
  const p=(i,j)=>[section[j][0]*cos(i*TAU/24),section[j][2],.029+section[j][1]*sin(i*TAU/24)]
  for(let i=0;i<24;i++)for(let j=0;j<section.length-1;j++)
    d.face([p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)],section[j][3],j===3||j===9?metal:china)
  d.column(0,1.013,.029,.032,.011,black,metal,.034,10)
  for(let i=-2;i<=2;i++)t.block(i*.011,1.025,.029,.006,.003,.061-.008*Math.abs(i),nickel,metal)
  // Swan neck. The spout is swept around the bend in short sections,
  // never two disjoint rods. A knurled sleeve captures the aerator.
  d.column(0,1.011,-.207,.056,.108,bronze,metal,.044,12)
  d.column(0,1.106,-.207,.046,.019,nickel,metal,.046,12)
  const hood=[]
  for(let i=0;i<=9;i++)hood.push([0,1.364+.127*sin(i*Math.PI/9),-.079-.128*cos(i*Math.PI/9)])
  d.rod([0,1.117,-.207],hood[0],.023,brass,metal,10)
  for(let i=0;i<9;i++){
    d.rod(hood[i],hood[i+1],.023,brass,metal,9)
    d.ball(...hood[i],.022,.023,.023,brass,metal,7)
  }
  d.column(0,1.331,.049,.028,.044,nickel,metal,.031,11)
  t.column(0,1.329,.049,.022,.01,black,metal,.022,9)
  for(const s of sides){
    const x=s*.199
    d.column(x,1.013,-.179,.036,.166,bronze,metal,.033,10)
    d.column(x,1.174,-.179,.046,.027,bone,china,.041,9)
    t.column(x,1.193,-.179,.016,.061,nickel,metal,.017,8)
    for(let j=0;j<4;j++){
      const a=TAU*(j+.224)/4
      const end=[x+.057*cos(a),1.247,-.179+.057*sin(a)]
      t.rod([x,1.247,-.179],end,.009,nickel,metal,6,.013)
      t.ball(...end,.014,.014,.014,bone,china,6)
    }
    t.column(x,1.238,-.179,.022,.022,brass,metal,.023,8)
    t.column(x,1.259,-.179,.016,.006,s>0?teal:0xc13f31,china,.016,8)
  }
}

function roll(d,t,x,y,z,r,c){
  const p=[x,y,z]
  d.rod([x,y,z-.32],p,r,c,linen,14,r,true)
  for(const h of [.039,.061,.072,.286])t.rod([x,y,z-h-.007],[x,y,z-h],r+.001,teal,linen,14)
  const point=i=>{
    const a=i*.527,w=r*(.076+.024*i)
    return [x+w*cos(a),y+w*sin(a),z+.001]
  }
  for(let j=0;j<37;j++){
    const A=point(j),B=point(j+1)
    const inner=p=>[x+(p[0]-x)*.881,y+(p[1]-y)*.881,z+.004]
    t.face([A,B,inner(B),inner(A)],tint(c,.435),linen)
  }
}

function stock(d,t,i){
  d.solid(-.938,1.011,.011,rounded(.817,.282,.056,2),.021,bronze,metal)
  for(let j=0;j<4;j++){
    const x=-.669-j*.183,h=[.221,.289,.183,.249][(j+i+2)%4]
    const c=[teal,claret,black,tan][j]
    d.at(x,1.032-1.385,.024,(j-2)*.116,()=>bottle(d,0,0,h,c,(i+j+3)%6))
  }
  const x=.993+i*.037
  d.solid(x,1.011,-.011,rounded(.513,.388,.03,2),.023,teal,china)
  for(const s of sides)roll(d,t,x+s*.106,1.139,.157,.101,bone)
  roll(d,t,x,1.309,.142,.094,milk)
  // Shaving soap and bristle brush on the other side of the sink.
  const u=.568
  d.column(u,1.009,.029,.068,.084,teal,china,.089,13)
  t.column(u,1.091,.029,.088,.009,brass,metal,.088,13)
  t.column(u,1.1,.029,.073,.003,milk,china,.072,12)
  t.column(u,1.095,.029,.028,.084,claret,timber,.041,12)
  t.column(u,1.165,.029,.04,.039,brass,metal,.034,12)
  t.column(u,1.205,.029,.034,.056,0xa18573,linen,.055,11)
  t.column(u,1.259,.029,.056,.028,bone,linen,.043,11)
  for(let j=0;j<8;j++){
    const c=cos(j*TAU/8),s=sin(j*TAU/8)
    t.rod([u+.032*c,1.215,.029+.032*s],[u+.049*c,1.282,.029+.049*s],.004,bone,linen,4,.003)
  }
}

function cabinet(d,t){
  d.block(0,.162,-.284,2.708,.624,.637,tan,timber,.042)
  for(const y of [.213,.707,.768])d.block(0,y,-.261,2.714,.028,.667,bronze,metal,.033)
  for(let j=-1;j<=1;j++){
    const x=j*.869
    d.block(x,.246,.053,.828,.427,.052,black,timber,.014)
    d.block(x,.272,.071,.773,.384,.039,tan,timber,.016)
    for(const r of sides){
      t.block(x+r*.342,.305,.093,.014,.31,.011,bronze,metal)
      t.block(x,.458+r*.157,.093,.688,.014,.011,bronze,metal)
      t.rod([x+.116*r,.493,.089],[x+.116*r,.493,.137],.021,brass,metal,7,.012)
    }
    t.rod([x-.136,.493,.136],[x+.136,.493,.136],.014,brass,metal,7,.014,true)
    t.rod([x,.386,.092],[x,.386,.105],.023,bronze,metal,7,.021,true)
  }
}

export function washStand(d,t,i){
  cabinet(d,t)
  porcelain(d,t)
  stock(d,t,i)
  // Keep every existing globe and its centre. Fit a nickel collar
  // behind each one, connected to the carved moulding.
  for(const s of sides){
    const x=s*1.428
    d.block(x,1.091,-.373,.078,2.696,.036,bronze,metal,.009)
    for(let j=0;j<7;j++){
      const y=1.27+j*.379
      t.rod([x,y,-.369],[x,y,-.358],.083,bronze,metal,12,.082)
      t.rod([x,y,-.359],[x,y,-.337],.079,nickel,metal,12,.061)
    }
  }
  for(let j=-8;j<=8;j++){
    const x=j*.148,h=.063+.151*(1-Math.abs(j)/9)
    d.block(x,3.813,-.38,.093,h,.062,j%2?bronze:brass,metal,.016)
  }
}