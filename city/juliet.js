import {oriel} from './oriel.js'
import { HALF, TAU, cos, sin, tint } from './draft.js'
import { lamp } from './ornament.js'
import { patch, spot, wash } from './pigment.js'

const iron=0x040914, weathered=0x111526, patina=0x341727

function craneneck(ctx,d) {
  const x=-3.533,z=-15.117
  d.at(x,2.455,z,0,()=>{
    const brass=0x25181d
    const arm=[[-.222,-.247,-.214],[-.221,.163,-.214]]
    for(let i=0;i<=20;i++){
      const a=Math.PI-i*Math.PI/20, r=.5-.5*cos(a)
      arm.push([-.221*r,.162+.055*sin(a),-.214*r])
    }
    arm.push([0,.116,0])
    d.chain(arm,.0063,brass,'paint',7)
    d.chain(arm.map(([x,y,z])=>[x+.002,y,z+.0056]),.00154,0x704139,'paint',4)
    const ext=[[-.257,-.185,-.239],[-.218,-.185,-.213]]
    for(let i=0;i<=12;i++) {
      const a=i*Math.PI/24, r=1-sin(a)
      ext.push([-.218*r,-.138-.047*cos(a),-.213*r])
    }
    ext.push([0,-.105,0])
    d.chain(ext,.0059,0x482420,'paint',7)
    d.block(-.259,-.243,-.234,.049,.089,.028,brass,'paint',.005)
    d.block(-.259,-.131,-.234,.049,.328,.024,brass,'paint',.006)
    d.block(-.259,.184,-.234,.049,.033,.031,0x402727,'paint',.004)
    for(const [r,h,y] of [[.009,.031,.11],[.016,.007,.108],[.021,.009,.099],[.019,.012,-.108],[.036,.009,-.098]])d.column(0,y,0,r,h,brass,'paint',r,16)
    d.column(0,-.093,0,.038,.009,0x181318,'paint',.044,8)
    d.column(0,-.084,0,.041,.123,tint(0xffe3ae,1.19),'paint',.062,8)
    for(let i=0;i<8;i++) {
      const a=i*TAU/8
      d.rod([.0415*cos(a),-.087,.0415*sin(a)],[.063*cos(a),.043,.063*sin(a)],.00364,brass,'paint',5)
    }
    for(const [y,r,h,rt] of [[.031,.07,.008,.065],[.039,.066,.051,.034],[.09,.034,.009,.018]]) {
      d.column(0,y,0,r,h,0x151113,'paint',rt,20)
      for(const [a,b,color] of [[-.245,.165,0x391e25],[.164,.32,0x5d3d59],[.319,.385,0xd36e3d],[.384,.91,0x2a1c23],[2.18,2.51,0x493330]]) {
        const pt=(u,v,w)=>[cos(u)*(v+.001),w,sin(u)*(v+.001)]
        d.face([pt(a,r,y),pt(a,rt,y+h),pt(b,rt,y+h),pt(b,r,y)],color,'paint')
      }
    }
    d.ball(.024,0,.055,.023,.022,.016,tint(0xfff8e8,2.25),'paint',10)
    lamp(ctx,...d.world(0,0,.026),0xffbb63,.674,.38,1.97,1.14)
  })
}

function door(ctx,d) {
  // The glazed leaf faces east. A second light on the return is the little
  // double reflection on the bevel, offset from the light airing on the crane.
  d.at(-3.82,0,-14.2,HALF,()=>{
    const wood=0x180d1c
    d.block(.066,-.368,-.137,3.19,4.602,.252,0x151b32,'paint')
    d.block(-.554,-.017,.014,1.863,4.278,.081,[1.52,1.33,1.67],'slate')
    d.block(.716,2.696,.016,.704,1.566,.079,[1.33,1.19,1.65],'slate')
    d.block(1.295,-.017,.017,.509,4.277,.073,[1.47,1.37,1.76],'slate')
    d.block(1.601,-.017,-.028,.081,4.277,.164,0x080d1d,'paint')
    d.block(1.564,-.017,.029,.026,4.277,.054,0x121931,'paint')
    d.block(1.521,.019,.056,.012,4.217,.006,0x141d32,'paint')
    d.block(1.059,-.015,.057,.047,4.273,.03,0x070d1a,'paint')
    d.block(1.035,.043,.073,.009,4.215,.007,0x463349,'paint')
    for(const h of [.509,1.566,2.743,3.856]) {
      d.panel(-.527,h,.0552,1.804,.0037,0x546790,'paint')
      d.panel(-.527,h+.004,.0553,1.804,.0066,weathered,'paint')
    }
    // Recessed stone courses and the raised return beside the glass.
    // A few narrow glints catch the lamp on the folded edges.
    for(const [x,w,s] of [[-.649,.071,.68],[-.563,.063,1.13],[-.481,.053,.73],[.251,.062,.862]]){
      d.block(x,.131,.066,w,3.841,.036,[.941*s,1.087*s,1.653*s],'slate',.006)
      d.panel(x-w*.461,.166,.085,.008,3.751,0x303858,'paint')
      d.panel(x+w*.464,.166,.086,.008,3.751,0x0a0d1b,'paint')
      d.block(x,.416,.063,w+.023,.059,.081,0x201828,'paint',.006)
      d.block(x,3.643,.077,w+.019,.042,.074,0x37202a,'paint',.006)
    }
    for(const [x,w,y,k]of [[-.104,.518,.256,.51],[-.106,.552,2.948,.623],[.721,.689,2.931,.679],[1.293,.286,.387,.367]]){
      d.block(x,y,.061,w,k,.051,0x0d1424,'paint',.012)
      d.block(x,y+.033,.087,w-.051,k-.064,.012,[.693,.812,1.433],'slate',.007)
      d.panel(x,y+.023,.099,w-.031,.009,0x45313a,'paint')
      for(let j=-2;j<=2;j++){
        const u=x+j*w/7,offset=(k-.213)*.11*Math.abs(j)
        d.block(u,y+.079+offset,.098,w/16,k-.159-offset*2,.017,0x10182b,'paint',.003)
        d.panel(u+.008,y+.089+offset,.107,.004,k-.188-offset*2,0x24395d,'paint')
      }
    }
    for(const [x,w,h] of [[-.102,.623,.873],[.43,1.332,2.866],[.435,1.329,3.742]]){
      d.block(x,h,.051,w,.041,.113,0x101727,'paint',.004)
      d.panel(x,h+.036,.108,w,.004,0x624237,'paint')
      d.panel(x,h+.011,.108,w,.01,0x20192b,'paint')
    }
    for(let k=0;k<4;k++){
      d.block(-.693*k/4-.621,3.936+k*.061,.041,
        1.692+k*.22,.068,.136+.027*k,k%2?iron:0x121c32,'paint',.013)
    }
    d.block(.696,.009,.008,.669,.299,.107,wood,'paint')
    for(const x of [.51,.835]){
      d.panel(x,.04,.064,.248,.199,0x361829,'paint')
      d.panel(x,.05,.065,.229,.174,0x271221,'paint')
      d.panel(x,.05,.0657,.224,.01,0x6e3340,'paint')
    }
    const cuts=[[.296,0x722943],[.628,0x9f3943],[1.482,0xaf5341],[2.111,0xc36747],[2.361,0xd98751],[2.691,0xeb9459]]
    for(let i=1;i<cuts.length;i++) {
      const [y,a]=cuts[i-1],[h,b]=cuts[i]
      wash(d,.705,y,.006,.725,h-y,a,b)
    }
    for(let i=0;i<16;i++){
      const x=.373+i*.03975, t=.5+.5*cos(i*1.21)
      wash(d,x,.294,.011,.040,1.901,tint(0xaf4c49,.206+.283*t),tint(0xee9565,.283+.386*t))
      d.panel(x-.018,.293,.012,.003,1.9,0xa14d4a,'paint')
    }
    d.panel(.696,2.183,.013,.672,.017,0xc76342,'paint')
    d.panel(.693,.301,.017,.683,2.389,0xcc3949,'frost')
    for(const [x,w,depth] of [[.342,.064,.051],[.561,.043,.048],[.814,.116,.065],[.977,.161,.078]]) {
      d.block(x,.008,.025,w,2.682,depth,wood,'paint')
      d.panel(x,.009,.026+depth*.5,w*.632,2.671,0x331526,'paint')
      d.panel(x-w*.39,.02,.027+depth*.5,.004,2.651,0x662632,'paint')
    }
    for(const y of [.277,1.128,1.659,2.269,2.673]) {
      d.block(.662,y,.024,.652,.043,.045,0x1c0e1c,'paint')
      d.panel(.676,y+.008,.048,.646,.026,0x321425,'paint')
      d.panel(.682,y+.039,.048,.633,.004,0x863932,'paint')
    }
    d.block(.919,.001,.046,.179,2.717,.044,0x090b15,'paint')
    d.block(.72,2.663,.041,.647,.107,.057,0x1c111d,'paint')
    d.block(.705,2.705,.043,.656,.033,.078,0x0d0c15,'paint')
    d.block(.699,2.75,.055,.686,.078,.031,0x311427,'paint')
    d.block(.689,2.835,.056,.667,.009,.005,0x111727,'paint')
    for(const [u,y,z,r] of [[.598,2.367,.058,.027],[1.128,2.498,.056,.036]]){
      d.ball(u,y,z,r*.81,r*.7,.006,tint(0xffedb1,1.65),'paint',14)
      spot(d,u,y,z+.01,.16,.165,0xd17543,true)
    }
    spot(d,1.224,2.475,.059,.231,.262,0x7b353d,true)
    // A low, translucent splash of lamplight grazes the stone along the frame.
    wash(d,1.099,1.876,.06,.136,.544,0,tint(0xb84c41,.53),'gleam')
    wash(d,1.099,2.42,.06,.136,.189,tint(0xb84c41,.53),0,'gleam')
    d.block(1.62,-.157,-.126,.218,4.491,.342,0x040912,'paint')
    d.block(1.65,.004,-.109,.206,4.282,.076,0x171b32,'paint')
    // Stepped return behind the outside stile, kept inside its old outline.
    d.block(1.6675,.006,-.215,.032,4.274,.071,0x121a2f,'paint')
    d.block(1.724,.002,-.215,.113,4.282,.086,0x263254,'paint')
  })
  ctx.nav.wall(-3.932,96,-14.269,.375,4.351,3.378)
  craneneck(ctx,d)
}

function threshold(ctx,d) {
  // A low ribbed opal lamp helps the player read the step into the bay
  // from the promenade. Its bracket is clear of the performer's hands.
  d.at(-3.751,0,-13.318,HALF,()=>{
    const bronze=0x362127, warm=0xb9713f
    for(const s of [-1,1]){
      d.block(s*.236,0,-.007,.115,4.216,.079,[.611,.735,1.182],'slate',.013)
      d.block(s*.182,.036,.039,.029,4.16,.026,0x050912,'paint')
      d.panel(s*.177,.273,.053,.009,3.451,0x28334b,'paint')
      for(let i=0;i<3;i++)d.block(s*.238,.677+i*.062,.026,.134,.027,.054,0x0d1426,'paint')
    }
    d.block(0,.124,.015,.368,.486,.043,0x0a1021,'paint',.012)
    d.block(0,.167,.04,.299,.394,.013,[.829,.849,1.341],'slate',.004)
    d.block(0,.771,.017,.277,1.293,.071,0x0d1021,'paint',.034)
    d.block(0,.948,.052,.237,.969,.055,0x070c19,'paint',.018)
    for(const s of [-1,1]) {
      d.block(s*.098,1.037,.081,.009,.767,.012,bronze,'paint')
      d.rod([s*.098,1.804,.079],[0,1.891,.079],.005,bronze,'paint',5)
    }
    d.rod([0,1.891,.078],[0,2.451,.021],.006,0x162440,'paint',5)
    d.block(0,1.096,.104,.061,.399,.137,bronze,'paint')
    const at=(r,y,t)=>[r*cos(t),y,.157+r*sin(t)]
    for(const [h,r,k,t,c] of [[1.042,.008,.094,.037,bronze],[1.136,.041,.062,.09,iron],
      [1.198,.09,.018,.089,warm],[1.216,.075,.226,.071,0xffca85],
      [1.442,.076,.021,.081,bronze],[1.463,.086,.044,.036,iron],[1.507,.036,.039,.01,bronze]]) {
      d.column(0,h,.157,r,k,c,'paint',t,12)
    }
    for(let i=0;i<12;i++){
      const a=i*TAU/12
      d.rod(at(.076,1.211,a),at(.073,1.451,a),.005,bronze,'paint',6,.004)
      if(i%3===0)d.rod(at(.081,1.211,a),at(.078,1.446,a),.0014,warm,'paint',5)
    }
    spot(d,0,1.335,.086,.328,.578,0xae4b34,true)
    spot(d,0,.024,.213,.532,.587,0x752e29)
    lamp(ctx,...d.world(0,1.328,.212),0xffad5a,.893,.271,1.683,.632)
  })
  ctx.nav.wall(-3.672,96.95,-13.318,.339,.741,.218)
}

function curls(d,x,y,z,flip) {
  const path=[]
  for(let i=0;i<=25;i++) {
    const t=i/25,a=TAU*t*1.25,r=.079*(1-.83*t)
    path.push([x+flip*r*sin(a),y-r*cos(a),z])
  }
  d.chain(path,.008,iron,'paint',5)
}

export function buildJuliet(ctx,d) {
  oriel(ctx,d)
  door(ctx,d)
  threshold(ctx,d)
  const z0=-12.86, z1=-16.193
  const line=t=>[-2.029-.398*t,z0-t]
  const ends=Array.from({length:29},(_,i)=>line(3.333*i/28))
  const edge=[[-4.114,z0],...ends,[-4.114,z1]]
  d.solid(0,-.397,0,edge,.411,0x0e1834,'paint')
  for(let i=1;i<ends.length;i++) {
    const [x,z]=ends[i-1],[u,w]=ends[i]
    d.face([[-3.842,.017,z],[x,.017,z],[u,.017,w],[-3.842,.017,w]],tint(0x303c62,.78+.21*cos(i*1.807)),'paint')
    d.face([[-3.823,.019,z],[x,.019,z],[x,.019,z-.007],[-3.823,.019,z-.007]],iron,'paint')
    if(i%2===0){
      const a=Math.max(-3.81,x-1.41),b=Math.max(-3.81,x-1.29)
      d.face([[x,.021,z],[x,.021,z-.05],[b,.021,z+.506],[a,.021,z+.508]],0x080c1c,'paint')
    }
    for(const [y,r,c] of [[-.322,.046,0x1d2c50],[-.08,.021,0x392539],[.065,.011,iron],[.706,.007,iron],[.799,.017,iron],[.837,.035,iron]]) {
      d.rod([x,y,z],[u,y,w],r,c,'paint',6)
    }
    d.face([[x-.037,.866,z],[x+.037,.866,z],[u+.037,.866,w],[u-.037,.866,w]],0x321f36,'paint')
    d.rod([x-.031,.866,z],[u-.031,.866,w],.003,0x6e2b3e,'paint',4)
    const post=i%6===0
    d.block(u,.014,w,post?.033:.014,.823,post?.033:.014,iron,'paint')
    d.block(u-.009,.074,w+.006,.003,.702,.005,0x263665,'paint')
    if(i%2===0)ctx.nav.wall(x,96,z,.113,.872,.251)
  }
  d.face([[-3.812,.021,-14.587],[-3.701,.021,-14.388],[-3.638,.021,-15.128],[-3.826,.021,-15.344]],0x473253,'paint')
  const x=ends.at(-1)[0]
  d.block((x-3.984)/2,-.348,z1,3.984+x,.4,.065,0x0b1429,'paint')
  for(const h of [.067,.776,.837])d.block((x-3.823)/2,h,z1,3.823+x,.031,.049,iron,'paint')
  for(const u of [-3.819,-3.672,-3.485])d.block(u,.017,z1,.021,.832,.024,iron,'paint')
  for(const u of [-3.769,-3.595])curls(d,u,.165,z1,1)
  ctx.nav.wall(-3.694,96,z1,.698,1,.062)
  ctx.nav.air(-3.1,95.592,-14.5,2,.427,3.387)
}
