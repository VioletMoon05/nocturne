import { BLUE, BLACK, BRONZE, BRASS, HALF, TAU, sin, cos, tint } from './draft.js'
import { balustrade, lamp } from './ornament.js'
import { ROOF } from './navigation.js'

const ink=0x070d20,stone=0x1d2d4d,granite=0x32496c,gilt=0x845043

// A hexagonal wall sconce. Crossing braces hold the two sections of glass.
function sconce(ctx,d) {
  const x=4.819,z=-12.447,y=3.414
  d.block(x,y-.26,z-.198,.13,.52,.258,BRONZE,'metal',.022)
  d.column(x,y-.392,z,.016,.427,0xffba58,'lamp',.123,6)
  d.column(x,y+.035,z,.123,.279,0xffca78,'lamp',.027,6)
  d.column(x,y-.006,z,.123,.061,ink,'metal',.133,6)
  d.column(x,y+.288,z,.053,.106,ink,'metal',.016,6)
  const ring=(i,r,h)=>[x+cos(i*TAU/6)*r,y+h,z+sin(i*TAU/6)*r]
  for(let i=0;i<6;i++){
    d.rod(ring(i,.019,-.392),ring(i,.126,.032),.01,ink,'metal',4)
    d.rod(ring(i,.126,.046),ring(i,.032,.302),.01,ink,'metal',4)
    d.rod(ring(i,.124,.052),ring(i+1,.061,.219),.006,ink,'metal',4)
    d.rod(ring(i,.124,.052),ring(i-1,.061,.219),.006,ink,'metal',4)
  }
  lamp(ctx,...d.world(x,y,z),0xffa046,1.88,.388,2.25,.631)
}

function leadedWindow(d) {
  // Facing the terrace. Dark pink glass sits back from the architrave.
  d.block(0,0,0,1.772,4.731,.322,ink,'marble',.086)
  d.block(0,.113,.174,1.313,2.219,.056,0x471326,'shade')
  const r=.656,cy=2.322
  for(let i=0;i<16;i++) {
    const a=i*Math.PI/16,b=(i+1)*Math.PI/16
    d.face([[0,cy,.203],[r*cos(a),cy+r*sin(a),.203],[r*cos(b),cy+r*sin(b),.203]],tint(0x702444,.47+.12*(i%2)),'shade')
  }
  for(let i=-4;i<=4;i++) {
    const q=i*.146
    d.block(q,.123,.205,.083,2.209,.014,i%2===0?0x611831:0x552239,'shade')
    d.block(q+.068,.129,.231,.033,2.205,.041,ink,'metal')
    const a=i*HALF/5
    d.rod([0,cy,.231],[sin(a)*r,cy+cos(a)*r,.231],.019,ink,'metal',5)
  }
  for(const h of [.147,.663,1.277,1.891,2.32,3.272,4.498])
    d.block(0,h,.245,1.382,.061,.068,ink,'metal')
  for(const [radius,depth,color] of [[.659,.225,ink],[.716,.213,gilt],[.797,.167,stone]]) {
    const points=[]
    for(let i=0;i<=24;i++)points.push([radius*cos(Math.PI*i/24),cy+radius*sin(Math.PI*i/24),depth])
    d.chain(points,.037,color,'metal',5)
    for(const s of [-1,1])d.block(s*radius,0,depth,.074,cy,.072,color,'metal')
  }
  for(let i=-3;i<=3;i++) {
    d.block(i*.171,3.347,.17,.113,.991,.019,0x501526,'shade')
    d.block(i*.171,3.625,.193,.122,.047,.027,ink,'metal')
    d.block(i*.171,4.068,.193,.122,.027,.027,ink,'metal')
  }
}

function pier(ctx,d) {
  d.at(4.113,0,-12.934,0,()=>leadedWindow(d))
  ctx.nav.wall(4.104,ROOF,-12.85,1.786,4.769,.529)
  sconce(ctx,d)
  d.block(4.887,0,-14.751,.228,4.744,3.746,0x0e1930,'marble')
  d.block(4.944,0,-14.751,.297,1.098,3.746,0x182745,'marble')
  for(const [h,color] of [[.079,granite],[.173,ink],[.909,granite],[1.009,ink],[1.073,granite],[3.941,stone],[4.114,gilt],[4.21,stone]])
    d.block(4.928,h,-14.751,.372,.047,3.76,color,'metal')
  for(const z of [-12.958,-13.98,-15.09,-16.356]) {
    d.block(4.957,.191,z,.306,4.357,.237,ink,'marble',.017)
    d.block(5.086,1.163,z,.094,2.742,.161,granite,'metal',.023)
    d.block(5.109,1.171,z,.079,2.682,.037,stone,'metal')
    d.block(5.047,1.132,z,.263,.09,.318,stone,'metal')
    d.block(5.047,3.841,z,.267,.156,.317,BLUE,'metal')
  }
  d.block(4.911,4.574,-14.773,.596,.225,3.969,stone,'metal',.062)
  d.block(4.916,4.788,-14.78,.629,.056,4.009,BRONZE,'metal',.063)
  d.block(4.238,4.647,-12.926,2.131,.257,.927,ink,'metal',.072)
  // A curved burgundy valance catches the top of the portrait frame.
  d.column(4.403,4.711,-13.126,1.47,.212,0x3c1223,'velvet',1.338,20)
  d.ring(4.403,4.702,-13.126,1.399,.027,gilt,'metal',20)
  d.ring(4.403,4.698,-13.126,1.308,.029,ink,'metal',20)
  ctx.nav.wall(4.926,ROOF,-14.751,.446,4.84,3.763)
  ctx.nav.wall(4.403,ROOF+4.69,-13.126,2.876,.243,2.876,true)
}

function runner(d) {
  d.block(6.066,.007,-14.263,1.337,.012,3.727,0x490f24,'velvet',.102)
  for(const s of [-1,1]) {
    d.block(6.066+s*.588,.02,-14.269,.034,.01,3.597,0x884441,'metal')
    d.block(6.066+s*.534,.02,-14.269,.013,.01,3.58,BRONZE,'metal')
  }
  for(const z of [-12.568,-12.841,-12.923,-15.128,-15.228,-15.534])d.block(6.066,.019,z,1.203,.011,.048,0x8e4a4b,'metal')
  for(let i=0;i<6;i++){
    const z=-16.132+i*.582
    d.face([[6.86,.037,z],[5.27,.037,z+.734],[5.27,.037,z+.883],[6.86,.037,z+.159]],BLACK,'shadow')
  }
  for(let k=0;k<4;k++){
    const x=5.389+k*.439
    d.face([[x,.036,-16.382],[x-.423,.036,-15.199],[x-.31,.036,-15.199],[x+.138,.036,-16.382]],BLACK,'shadow')
  }
}

export function buildLoggia(ctx,d) {
  d.block(5.94,-.481,-14.762,2.842,.481,3.837,stone,'marble',.139)
  d.block(5.94,-.605,-14.753,2.911,.127,3.921,granite,'metal',.154)
  d.block(5.94,-.871,-14.687,2.728,.269,3.774,BLUE,'metal',.193)
  for(const x of [4.937,6.932]){
    d.block(x,-4.106,-12.731,.443,3.356,.613,stone,'marble')
    const braces=[[x,-4.043,-12.726],[x,-2.412,-13.783],[x,-1.399,-15.181],[x,-.811,-16.403]]
    d.chain(braces,.142,ink,'metal',6)
    for(const point of braces.slice(1,-1)) d.rod(point,[x,-.799,point[2]],.078,BRONZE,'metal',5)
  }
  pier(ctx,d)
  runner(d)
  d.at(7.04,0,-14.73,HALF,()=>balustrade(d,0,0,0,3.729,true))
  balustrade(d,6.012,0,-16.54,2.213,true)
  for(const z of [-12.934,-14.699,-16.493]){
    d.block(7.04,.016,z,.383,1.045,.368,BLUE,'marble',.022)
    d.block(7.04,.889,z,.396,.065,.381,granite,'metal')
    d.block(7.04,1.039,z,.469,.031,.409,BRONZE,'metal',.038)
    d.block(7.04,1.064,z,.453,.064,.396,stone,'marble',.031)
    d.block(7.04,1.123,z,.31,.024,.255,BRASS,'metal',.026)
    d.block(7.04,1.137,z,.261,.019,.2,ink,'metal',.019)
  }
  ctx.nav.wall(7.04,ROOF,-14.73,.443,1.141,3.775)
  ctx.nav.wall(6.012,ROOF,-16.54,2.219,1.113,.346)
  ctx.nav.air(5.94,ROOF-4.106,-14.75,2.937,4.129,3.921)
}
