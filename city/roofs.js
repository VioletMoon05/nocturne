import { BLACK, BLUE, BRONZE, LIGHT, HALF, TAU, sin, cos, tint, rectangle } from './draft.js'
import { label } from './finishes.js'
import { lamp } from './ornament.js'
import { opalNocturne } from './opalNocturne.js'
import { lanternLight, wingPrism } from './opalLantern.js'

const steel=0x203359, slate=0x1b2847, shadow=0x0c1124, granite=0x31426a
const gold=0xc18a53, bronze=0x714e44

function roofLight(d,x,y,z,width,depth,c,leaded=false) {
  d.at(x,y,z,0,()=>{
    d.block(0,0,0,width+.244,.311,depth+.244,shadow,'metal',.143)
    d.block(0,.29,0,width+.317,.059,depth+.317,bronze,'metal',.149)
    if(leaded)wingPrism(d,width,depth)
    for(const s of [-1,1]){
      const side=s*width*.5
      if(!leaded){
        d.face([[0,1.051,-depth*.5],[side,.346,-depth*.5],[side,.346,depth*.5],[0,1.051,depth*.5]],c,'shade')
        d.face([[-width*.5,.348,s*depth*.5],[width*.5,.348,s*depth*.5],[0,1.05,s*depth*.5]],tint(c,.77),'shade')
        d.block(side*.542,.669,0,.079,.031,depth,slate,'metal')
      }
      const divisions=leaded?14:Math.round(depth/.581)
      for(let j=0;j<=divisions;j++) {
        const u=depth*(j/divisions-.5)
        d.rod([0,1.06,u],[side,.357,u],.044,shadow,'metal',4)
      }
    }
    d.block(0,1.021,0,.157,.119,depth+.146,steel,'metal')
    d.block(0,1.136,0,.071,.014,depth+.144,gold,'metal')
  })
}

// The elevated lounge has a lantern roof over its central chandelier. Two
// ribbed skylights make the wings legible as the balloon turns home.
export function hotelCrown(ctx,d) {
  d.at(0,104.482,5.496,0,()=>{
    d.block(0,0,0,25.868,.268,15.932,0x182440,'marble',.267)
    d.block(0,.271,0,25.697,.039,15.739,0x0f1831,'stone')
    for(const side of [-1,1]) {
      const u=side*12.764,v=side*7.748
      d.block(u,.296,0,.263,.477,15.608,steel,'metal')
      d.block(u,.766,0,.287,.052,15.704,BRONZE,'metal')
      d.block(0,.296,v,25.648,.477,.264,steel,'metal')
      d.block(0,.765,v,25.678,.052,.284,BRONZE,'metal')
      for(const x of [-11.561,-7.784,-4.832,4.832,7.784,11.561]){
        d.block(x,.308,side*6.462,.097,.383,1.715,slate,'metal')
      }
      for(const h of [-.183,.152]) {
        d.block(u,.002+h,0,.274,.042,15.643,0xe09b5f,'lamp')
        d.block(0,.002+h,v,25.667,.042,.271,0xe09b5f,'lamp')
      }
      for(const z of [-7.655,7.655]){
        d.block(side*12.601,.293,z,.594,.955,.608,0x213258,'marble',.063)
        d.block(side*12.601,1.231,z,.649,.117,.659,bronze,'metal',.069)
        d.column(side*12.601,1.352,z,.139,.548,gold,'metal',.056,8)
        d.ball(side*12.601,1.902,z,.092,.119,.092,LIGHT,'lamp',8)
        lamp(ctx,...d.world(side*12.603,1.902,z),0xffaa65,1.878,.436)
      }
      roofLight(d,side*8.472,.311,0,4.327,8.252,0x9e674b,ctx.art)
      for(const v of [-5.764,5.764]){
        d.block(side*8.459,.315,v,4.811,.241,1.039,slate,'metal')
        for(let j=-5;j<=5;j++)d.block(side*8.459+j*.374,.558,v,.063,.111,.965,steel,'metal')
      }
    }
    for(const [y,r,h,c] of [[.31,5.66,.23,slate],[.54,5.031,.128,bronze],[.67,4.932,.39,steel],[1.06,4.981,.126,bronze]]) {
      d.column(0,y,0,r,h,c,'metal',r,16,TAU/32)
    }
    d.column(0,1.183,0,4.76,1.271,0x8d5844,'shade',4.76,16,TAU/32)
    for(let j=0;j<16;j++) d.at(0,0,0,TAU*j/16,()=>{
      for(const t of [-1,1])d.block(t*.611,1.174,4.688,.048,1.289,.038,BLACK,'metal')
      d.block(0,2.077,4.688,1.873,.047,.062,BLUE,'metal')
      d.block(0,1.19,4.686,.033,1.261,.081,BLUE,'metal')
      if(ctx.art){
        d.block(.928,1.131,4.682,.219,1.38,.242,steel,'metal',.037)
        d.block(.928,1.209,4.801,.098,1.206,.047,bronze,'metal',.019)
        d.block(.928,1.239,4.824,.035,1.149,.023,gold,'metal')
      }else d.block(.928,1.131,4.682,.184,1.38,.227,steel,'metal')
    })
    d.column(0,2.455,0,4.992,.189,slate,'metal',4.992,16,TAU/32)
    d.column(0,2.643,0,5.025,.071,bronze,'metal',4.997,16,TAU/32)
    // The gilded rings close the dome at the seams. Only build the
    // sloping sides between them, clear of the overlapping end plates.
    const tiers=[[2.709,4.972],[3.406,4.124],[4.151,2.943],[4.736,1.712],[4.912,.682]]
    if(ctx.art)lanternLight(d,tiers)
    for(let i=1;i<tiers.length;i++) {
      const [y,r]=tiers[i-1],[h,q]=tiers[i]
      d.column(0,y,0,r,h-y,tint(0x34476f,.691+i*.083),'metal',q,16,TAU/32,false)
      for(let j=0;j<16;j++) {
        const a=(j+.5)*TAU/16
        d.rod([r*cos(a),y+.029,r*sin(a)],[q*cos(a),h+.029,q*sin(a)],.066,bronze,'metal',5)
      }
      d.column(0,h,0,q+.031,.033,gold,'metal',q+.03,16,TAU/32)
    }
    d.column(0,4.925,0,.677,.224,slate,'metal',.519,12)
    d.column(0,5.137,0,.281,1.829,BRONZE,'metal',.039,8)
    d.ball(0,6.931,0,.083,.104,.083,0xff473f,'lamp',8)
    lamp(ctx,...d.world(0,6.941,0),0xff2840,2.8,.518)
  })
  // Brass and granite relief on the solid east wall behind the bar.
  d.at(12.67,96,5.5,HALF,()=>{
    d.block(0,-.012,0,15.41,8.481,.186,0x162445,'marble')
    for(const s of [-1,1]) {
      for(let i=0;i<5;i++) {
        const x=s*(5.03+i*.588)
        d.block(x,.113,.126,.416,8.243,.373,steel,'marble',.052)
        d.block(x,.44,.315,.081,5.179+i*.563,.042,0xa76a4b,'lamp')
        d.block(x,7.884,.316,.495,.186,.134,gold,'metal')
      }
      for(let j=0;j<4;j++)d.block(s*(3.87-j*.487),1.814,.112,1.259,.068,.082,BRONZE,'metal')
      d.block(0,4.295+s*1.193,.344,9.583,.083,.188,gold,'metal')
    }
    d.block(0,3.171,.186,9.443,2.265,.332,shadow,'metal',.113)
    label(d,0,0,3.283,.363,9.13,2.061,0xffc478)
    for(let i=-21;i<=21;i++) {
      const x=i*.207
      d.block(x,.661,.14,.048,1.173+.547*cos(i*.276),.093,steel,'metal')
      d.block(x,6.266+.617*cos(i*.262),.14,.043,1.029,.079,steel,'metal')
    }
    for(const y of [.35,7.762,7.913])d.block(0,y,.198,15.01,.062,.122,bronze,'metal')
    if(ctx.art)opalNocturne(ctx,d)
  })
  ctx.nav.air(0,104.46,5.5,25.9,1.21,15.92)
  ctx.nav.air(0,105.63,5.5,10.1,3.98,10.1)
  ctx.nav.air(0,109.61,5.5,1.43,1.933,1.43)
}

function waterTank(d,x,y,z) {
  for(const u of [-1,1]) for(const v of [-1,1]){
    d.rod([x+u*1.25,y,z+v*1.25],[x+u*.927,y+2.776,z+v*.927],.097,slate,'metal',5)
    d.rod([x+u*1.17,y+.533,z+v*1.17],[x-u*.951,y+2.537,z+v*.958],.04,bronze,'metal',4)
  }
  d.column(x,y+2.599,z,1.818,.176,BLACK,'metal',1.81,12)
  d.column(x,y+2.779,z,1.591,3.122,0x4e3341,'stone',1.583,12)
  for(const h of [3.083,4.192,5.703])d.column(x,y+h,z,1.617,.057,0x775b5c,'metal',1.617,12)
  d.column(x,y+5.889,z,1.808,1.057,steel,'metal',.082,12)
  for(const s of [-1,1])d.rod([x+.28*s,y+.024,z+1.663],[x+.28*s,y+5.982,z+1.663],.033,BRONZE,'metal',4)
  for(let i=0;i<17;i++)d.block(x,y+.236+i*.347,z+1.663,.567,.052,.049,BRONZE,'metal')
}

export function serviceRoof(ctx,b,d,x,h,z,w,dep,seed,kind) {
  const cap=rectangle(w+.487,dep+.487,.796)
  b.band(x,h,z,cap,.58,granite,10)
  b.band(x,h+.581,z,rectangle(w*.98,dep*.976,.791),3.619,slate,3,seed,1.828,3.619)
  b.band(x,h+4.2,z,cap,.398,steel,10)
  b.band(x,h+4.598,z,rectangle(w,dep,.766),.138,0x39466c,10)
  d.at(x,h+4.736,z,0,()=>{
    for(const s of [-1,1]){
      d.block(0,0,s*(dep*.5-.261),w-1.421,.428,.256,steel,'metal')
      d.block(s*(w*.5-.261),0,0,.256,.428,dep-1.421,steel,'metal')
      d.block(0,.427,s*(dep*.5-.261),w-1.423,.057,.275,granite,'metal')
      d.block(s*(w*.5-.261),.427,0,.275,.057,dep-1.423,granite,'metal')
    }
    const x=w*.19
    d.block(-x,0,0,w*.397,1.764,dep*.542,0x19243d,'metal',.361)
    d.block(-x,1.761,0,w*.411,.185,dep*.566,granite,'metal',.38)
    d.block(-x,1.947,-dep*.083,w*.353,.279,dep*.316,shadow,'metal',.13)
    for(let j=-4;j<=4;j++){
      d.block(-x+j*w*.033,2.222,-dep*.083,.086,.092,dep*.294,slate,'metal')
    }
    for(let i=-2;i<=2;i++){
      d.block(-x+i*w*.066,.531,dep*.271,.364,.861,.059,i%3===0?0xd98f59:0x273753,i%3===0?'lamp':'metal')
    }
    if(kind===0) waterTank(d,w*.217,0,-dep*.097)
    if(kind===1) roofLight(d,w*.214,0,-dep*.073,w*.271,dep*.53,0x935f51)
    if(kind===2) {
      for(const s of [-1,1]){
        const u=w*.239,v=dep*.126*s
        d.block(u,0,v,1.541,2.86,1.431,slate,'metal',.104)
        d.block(u,2.861,v,1.671,.169,1.552,granite,'metal',.099)
        d.column(u,3.01,v,.56,3.683,0x2b2d48,'metal',.419,10)
        d.column(u,6.687,v,.479,.182,0x442b3b,'metal',.481,10)
      }
    }
  })
  ctx.nav.air(x,h+4.682,z,w,kind===1?2.61:7.21,dep)
}
