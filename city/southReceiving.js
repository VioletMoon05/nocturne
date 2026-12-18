import { HALF, TAU, cos, sin, tint } from './draft.js'
import { patch, spot } from './pigment.js'

const pair=[-1,1]
const ink=0x10162a,iron=0x202d3b,verdigris=0x164648,teal=0x147377
const gold=0xffbf6b,bronze=0x8b4a31,linen=0xffdfaa,celadon=0x95ffe7
const red=0xe7452f,wine=0x691733

function finish(ctx,d,x,y,z,c,w,intensity,spread=0){
  const [X,Y,Z]=d.world(x,y,z)
  ctx.glow(X,Y,Z,c,w,intensity,'plate')
  if(spread)ctx.lights.push({x:X,y:Y,z:Z,color:c,radius:spread,strength:1.36})
}

function ring(d,x,y,z,r,thickness,c,kind='metal',segments=20){
  const p=[]
  for(let j=0;j<=segments;j++){
    const a=TAU*j/segments
    p.push([x+cos(a)*r,y+sin(a)*r,z])
  }
  d.chain(p,thickness,c,kind,5)
}

// Bespoke pressed-steel service gates. Wide copper ribs replace the
// distant, subpixel goods-yard lattice. The glass follows the real arch.
export function gate(ctx,d,air=false){
  const span=7.966
  const top=x=>1.699+4.832*Math.sqrt(1-(x/8.366)**2)
  const lit=tint(air?0x8ce8fa:0xff9143,1.36)
  for(const s of pair){
    for(let i=0;i<8;i++){
      const A=s*i*span/8,B=s*(i+1)*span/8
      const a=top(A),b=top(B)
      const edge=air?(i%4===1?0x5975b0:0x87cbd5):i%3===1?0xc3643f:0xffad64
      const shadow=air?(i%4===1?0x172744:0x45375f):i%3===1?0x302641:0x603844
      const coord=(x,y)=>[x,y,.158]
      patch(d,[coord(A,2.926),coord(B,2.926),coord(B,b),coord(A,a)],
        [shadow,shadow,tint(edge,1.204),edge],'shade')
      for(let j=1;j<4;j++){
        const x=A+(B-A)*j*.25
        d.panel(x,2.974,.175,.041,top(x)-3.058,ink,'metal')
      }
      const x=A+(B-A)*.5
      if(i||s===1)d.block(i?A-.03*s:0,2.981,.19,i?.104:.164,a-2.945,.106,iron,'metal')
      for(let j=1;j<=4;j++){
        const y=3.054+.716*j
        if(y>=a-.053)break
        const u=y<b?B:s*8.366*Math.sqrt(1-((y-1.699)/4.832)**2)
        d.rod([A,y,.205],[u,y,.205],.038,iron,'metal',4)
      }
      d.block(x,.189,.133,.979,2.804,.137,i%2?iron:verdigris,'metal')
      if(i||s===1)d.block(A,.16,.205,.109,2.893,.141,iron,'metal')
      d.block(x,.529,.233,.867,1.563,.094,ink,'metal',.041)
      if(air){
        // Bevelled, diamond-patterned inspection panels at the air quay.
        const T=[x,1.989,.351],B=[x,.622,.351]
        const G=[x,1.315,.438]
        for(const k of pair){
          const A=[x+.348*k,1.315,.306]
          patch(d,[A,B,G],[ink,bronze,teal],'shade')
          patch(d,[A,G,T],[teal,iron,gold],'shade')
          d.chain([B,A,T],.027,bronze,'metal',5)
        }
        d.rod([x,1.315,.413],[x,1.315,.499],.076,gold,'metal',6,.051,true)
      }else for(let j=0;j<8;j++){
        const y=.688+.164*j
        patch(d,[[x-.391,y,.317],[x+.391,y,.317],[x+.391,y+.119,.277],[x-.391,y+.119,.277]],
          [iron,teal,verdigris,ink],'shade')
        d.panel(x,y,.321,.783,.016,bronze,'metal')
      }
      d.panel(x,2.169,.221,.881,.579,teal,'metal')
      if(air){
        for(let j=-1;j<=1;j++){
          const dx=x+j*.268
          const c=j===0?linen:i%2?red:teal
          const p=(u,v)=>[dx+u+s*v*.249,2.425+v,.254]
          patch(d,[p(-.105,-.218),p(.105,-.218),p(.105,.218),p(-.105,.218)],
            [tint(c,.281),tint(c,.384),tint(c,.727),c],'shade')
        }
      }else for(const j of pair){
        d.rod([A+.066*s,2.445,.264],[B-.061*s,2.445+j*.26,.264],.033,bronze,'metal',5)
        d.rod([A+.068*s,2.464,.283],[B-.056*s,2.464+j*.26,.283],.014,gold,'shade',4)
      }
      for(const u of [.352,2.887]){
        d.rod([x,u,.312],[x,u,.369],.058,bronze,'metal',7,.041,true)
      }
    }
    if(air)for(let j=1;j<6;j++){
      const a=.318+j*HALF/7
      const p=[7.514*s*cos(a),1.758+4.353*sin(a),.291]
      const u=[s*(7.793-j*1.384),3.096,.297]
      d.chain([u,p,[s*0.11,3.058,.307]],.052,iron,'metal',5)
      d.ball(...p,.085,.085,.083,gold,'shade',6)
    }else for(let j=0;j<7;j++) {
      const a=.318+j*HALF/9
      d.rod([.208*s,3.088,.296],[8.284*s*cos(a),1.7+4.776*sin(a),.269],.062,iron,'metal',5)
      if(j%2)continue
      d.rod([.229*s,3.138,.351],[8.203*s*cos(a),1.729+4.747*sin(a),.322],.019,gold,'shade',4)
    }
    d.block(.125*s,.213,.274,.178,2.826,.157,bronze,'metal',.026)
    for(const h of [.432,2.786])d.rod([.22*s,h,.361],[.22*s,h+.171,.361],.052,iron,'metal',6)
    // A threaded handle and keeper on each moving leaf.
    const x=.359*s
    d.chain([[x,1.139,.266],[x,1.17,.478],[x,1.593,.478],[x,1.624,.266]],.037,gold,'metal',7)
    for(const y of [1.131,1.633]){
      d.block(x,y-.107,.324,.152,.215,.084,bronze,'metal',.021)
      d.rod([x,y,.353],[x,y,.38],.039,gold,'metal',6,.032,true)
    }
    finish(ctx,d,4.537*s,4.039,.47,air?0x72b8ff:0xff8444,5.41,.207,6.443)
  }
  for(const h of [.252,.459,2.134,2.811,3.027]){
    d.block(0,h-.049,.228,16.17,.098,.193,bronze,'metal')
    d.panel(0,h-.012,.331,16.133,.019,gold,'shade')
  }
  const arch=(p,j)=>[8.391*cos(p),1.7+4.879*sin(p),j]
  const curve=Array.from({length:49},(_,j)=>arch(j*Math.PI/48,.416))
  d.chain(curve,.047,lit,'shade',6)
  for(let j=0;j<28;j++){
    const point=(i,w,h)=>[w*cos(i*Math.PI/28),1.694+h*sin(i*Math.PI/28),.376]
    patch(d,[point(j,8.54,4.959),point(j+1,8.54,4.959),point(j+1,8.757,5.171),point(j,8.757,5.171)],
      j%2?[bronze,linen,gold,bronze]:[iron,verdigris,teal,iron],'shade')
  }
  for(let j=0;j<41;j++){
    const a=(j+2)*Math.PI/44
    if(Math.abs(cos(a))<.386)continue
    d.ball(8.912*cos(a),1.738+5.319*sin(a),.439,.046,.046,.045,lit,'lamp',5)
  }
}

// The headboard is a streamline engine emerging from the facade, with
// a folded ruby nose, a row of radiator blades and a polished headlamp.
function prow(ctx,d){
  const base=8.952
  const y=base+2.536
  const z=2.154
  d.block(0,base-.132,.273,5.288,5.964,1.886,iron,'metal',.077)
  // Carve an arched crown as short tapered courses over the cab.
  for(let i=0;i<8;i++){
    const breadth=5.344*Math.sqrt(1-((i+.5)/8)**2)
    d.block(0,base+5.763+.227*i,.219,breadth,.241,1.88,teal,'metal',.084)
  }
  for(const s of pair){
    const nose=(x,h,t=0)=>[s*x,base+h,z+t-.38*x]
    // Windscreen, stanchions, eaves and the polished edge of the roof.
    patch(d,[nose(.186,3.589),nose(2.263,3.571),nose(2.041,5.461),nose(.184,5.858)],
      [teal,iron,0xff843f,0xfac16d],'shade')
    d.chain([nose(.197,3.532,.07),nose(2.267,3.523,.07),nose(2.029,5.473,.07),
      nose(.184,5.893,.07),nose(.197,3.532,.07)],.073,bronze,'metal',6)
    d.rod(nose(1.393,3.651,.053),nose(1.224,5.623,.053),.031,ink,'metal',5)
    const roof=[]
    for(let j=0;j<=12;j++)roof.push(nose(2.77*sin(HALF*j/12),5.749+1.819*cos(HALF*j/12),.049))
    d.chain(roof,.131,bronze,'metal',6)
    d.chain(roof.map(([x,y,z])=>[x,y+.038,z+.112]),.059,tint(gold,1.42),'shade',5)
    d.rod(nose(.038,4.083,.012),nose(.038,7.594,.021),.095,gold,'metal',6)
    for(let j=0;j<8;j++){
      const x=j*.297
      const paint=j===0?0xff7650:j<3?red:j<6?0xb31b33:wine
      const a=nose(x,0),b=nose(x+.297,0)
      const c=nose(x+.297,3.547),e=nose(x,3.547)
      patch(d,[a,b,c,e],[tint(paint,.212),tint(paint,.334),tint(paint,.8),paint],'shade')
      if(j||s===1){
        d.rod(nose(x,.161,.081),nose(x,.723+.211*j,.081),.052,bronze,'metal',6)
        d.rod(nose(x,.196,.125),nose(x,.657+.211*j,.125),.018,linen,'shade',4)
      }
    }
    for(let j=0;j<3;j++){
      const h=1.518+.261*j
      d.rod(nose(.052,h-.41,.059),nose(2.382,h+.793,.059),.078,iron,'metal',6)
      d.rod(nose(.052,h-.365,.137),nose(2.382,h+.829,.137),.048,j===1?gold:linen,'shade',6)
    }
    // Waist-level heat vents, repeated as long two-colour streaks.
    for(let k=0;k<4;k++){
      const lx=2.302,rx=10.673-.654*k
      const h=base+.42+.966*k,depth=1.019-.067*k
      const p=(u,v,t=0)=>[s*(lx+(rx-lx)*u),h+v*(.391-.068*u)+u*(.494+.324*k),depth+.281*(1-u)+t]
      const A=p(0,0,.176),B=p(.917,0,.176),C=p(1,.964,.024),D=p(0,1,.024)
      patch(d,[A,B,C,D],[teal,tint(celadon,.696),linen,celadon],'shade')
      patch(d,[A,B,p(.81,-1),p(0,-1)],[teal,tint(teal,1.271),iron,ink],'shade')
      d.chain([p(0,1,.042),p(1,.964,.042),p(.92,0,.199),p(.81,-1,.042),p(0,-1,.042)],.055,bronze,'metal',5)
      d.rod(A,B,.047,k%2?celadon:linen,'shade',6)
      d.rod(p(.565,0),p(.565,0,-3.986),.152,iron,'metal',6)
    }
    // Small locomotive marker lights and fixed vertical pier lanterns.
    const x=s*1.948
    d.rod([x,y+.497,1.224],[x,y+.497,1.717],.291,bronze,'metal',12,.329,true)
    ring(d,x,y+.497,1.718,.263,.043,linen,'shade',12)
    d.ball(x,y+.497,1.736,.202,.198,.129,celadon,'shade',9)
    finish(ctx,d,x,y+.497,1.902,celadon,1.552,.327)
    d.block(s*10.261,5.847,.173,.739,9.217,.778,iron,'metal',.115)
    for(let j=-1;j<=1;j++){
      const X=(10.267+j*.268)*s,H=14.617-.769*j
      d.column(X,5.426,.628,.103,H-5.426,bronze,'metal',.087,6)
      d.panel(X,5.897+.11*j,.742,.078,H-6.126-j*.11,j?gold:celadon,'shade')
      d.column(X,H-.063,.627,.172,.782,bronze,'metal',.018,6)
    }
    d.block(s*10.261,5.557,.446,1.027,.267,.712,bronze,'metal',.123)
    finish(ctx,d,s*9.913,8.262,1.066,celadon,4.262,.203,5.201)
  }
  d.rod([0,y,1.751],[0,y,2.687],1.126,brassMetal,'metal',20,.963,true)
  for(const [dz,r,w,c,b] of [[2.258,1.106,.068,bronze],[2.426,1.055,.063,gold],[2.621,.963,.071,bronze],[2.692,.856,.039,linen,1]]){
    ring(d,0,y,dz,r,w,c,b?'shade':'metal',22)
  }
  d.ball(0,y,2.676,.726,.726,.247,tint(linen,2.181),'shade',16)
  finish(ctx,d,0,y,2.976,0xffbb64,7.439,.49,8.77)
}
const brassMetal=0xba784f

export function receiving(ctx,d){
  gate(ctx,d)
  prow(ctx,d)
  for(const s of pair){
    const x=s*9.519
    for(const t of pair)d.block(x+t*.926,.743,.302,.143,5.444,.327,iron,'metal',.042)
    for(const y of [1.421,5.866])d.block(x,y,.328,1.931,.113,.497,bronze,'metal',.052)
    // Window guards, brass stiles and floor wash from the office light.
    for(let j=0;j<8;j++)d.block(x,1.654+.246*j,.346,1.698,.054,.143,verdigris,'metal')
    spot(d,x,.019,.699,1.863,1.723,0x673521)
    finish(ctx,d,x,2.718,.58,0xfc8c47,3.449,.239,3.981)
    for(let j=0;j<3;j++){
      const h=7.12+j*.577
      d.chain([[5.746*s,h,.558],[6.983*s,h,.558],[7.418*s,h-.268,.567],[9.419*s,h-.246,.567]],.041,j===1?celadon:gold,'shade',6)
    }
  }
  for(const y of [6.672,8.773]){
    d.block(0,y,.38,11.339,.074,.444,bronze,'metal',.029)
    d.panel(0,y+.036,.615,11.162,.049,gold,'shade')
  }
  for(let j=-15;j<=15;j++)d.ball(j*.353,8.511,.434,.043,.043,.037,linen,'shade',5)
  finish(ctx,d,0,7.723,.897,0xff965a,9.503,.161)
}
