import { HALF, TAU, sin, cos, tint } from './draft.js'
import { lamp } from './ornament.js'
import { notice } from './winterInk.js'
import { paint } from './lapidary.js'
import { arch, mitre, sweep } from './quarterMould.js'

const ink=0x0b1523,iron=0x14313b,jade=0x15413e,copper=0x694d41,bronze=0x936542
const stone=0x48515a,brass=0xbd8550,warm=0xf4af63,honey=0xffca74,cream=0xffe4ac
const blue=0x305778,mint=0x58c4b3
const pair=[-1,1],D=12.887,R=7.023,Y=6.44,H=4.681,B=11.121

export function wall(ctx,d,x,z,w,l,h=6.4,y=0,circle=false){
  const a=Math.abs(d.c),b=Math.abs(d.s)
  const xyz=d.world(x,y,z),span=circle?w:w*a+b*l,len=circle?l:w*b+l*a
  if(xyz[1]<.4)d.shadows.push([xyz[0]+96,xyz[2]+144,span,len,circle])
  ctx.nav.wall(...xyz,span,h,len,circle)
}
function rosette(d,x,y,z,r,col=brass) {
  if(r>.3){
    // The gates are seen from both sides on the garden walk. Carry a
    // pierced double-faced flower on their bars, with no blank back cap.
    for(const s of pair)d.at(x,y,z*.062,s===1?0:Math.PI,()=>{
      arch(d,0,0,.049,r,r,20,.031,col,'metal',5,true)
      arch(d,0,0,.051,r*.753,r*.753,16,.018,bronze,'metal',5,true)
      for(let i=0;i<8;i++){
        const a=i*TAU/8
        const p=(t,b,h)=>[t*r*cos(a+b),t*r*sin(a+b),h]
        for(const j of pair)
          paint(d,[p(.461,j*.284,.054),p(.908,0,.074),p(.473,0,.117),p(.166,0,.077)],
            [bronze,i%2?cream:mint,i%2?brass:blue,jade],'opal')
      }
      d.ball(0,0,.084,r*.189,r*.176,.043,cream,'diffuser',8)
    })
    return
  }
  d.rod([x,y,z],[x,y,z+.073],r,col,'metal',12,r*.82,true)
  d.rod([x,y,z+.076],[x,y,z+.091],r*.636,ink,'metal',12,r*.639,true)
  d.rod([x,y-r*.485,z+.103],[x,y+r*.485,z+.103],.017,warm,'lamp',4)
  d.rod([x-r*.406,y,z+.103],[x+r*.406,y,z+.103],.014,warm,'lamp',4)
}

function pilaster(d,x,z,h,w,kind=0){
  d.block(x,0,z,w,h,w,iron,'metal',w*.118)
  for(const y of [0,.288,.893,h-.346,h-.108]){
    const v=y===0?.273:y===.288?.11:.093
    d.block(x,y,z,w+.179,v,w+.179,y===0||y===h-.346?stone:bronze,'metal',w*.19)
  }
  if(kind)for(const s of pair){
    d.block(x+s*w*.277,.878,z+w*.491,.038,h-1.141,.061,brass,'metal')
    d.block(x+s*w*.277,1.071,z-w*.491,.037,h-1.413,.059,bronze,'metal')
  }
}

function base(d,x,w,h=1.238){
  d.block(x,0,0,w,h,.382,iron,'metal')
  for(const [y,j,k,col]of [[.034,.184,.556,ink],[.195,.119,.512,stone],[h-.1,.137,.497,bronze],[h+.039,.085,.594,stone]])
    d.block(x,y,0,w,j,k,col,'metal')
  const count=Math.ceil(w/1.609),span=w/count
  for(let i=0;i<count;i++){
    const u=x+(i+.5)*span-w*.5
    d.panel(u,.423,.201,span-.124,h-.624,ink,'metal')
    d.panel(u,.476,.218,span-.198,h-.733,jade,'metal')
    if(i%2===0)rosette(d,u,.789,.216,.123)
  }
}

function panes(d,u,w,y,h,count=3,color=0x639d96){
  const n=Math.max(1,Math.round(h/1.74))
  for(let i=0;i<count;i++){
    const x=u+w*((i+.5)/count-.5)
    const c=tint(color,.733+.26*sin(i*17+u*28))
    d.panel(x,y,0,w/count,h,c,'glasshouse')
    if(i)d.block(x-w/(2*count),y,0,.064,h,.112,iron,'metal')
  }
  for(let j=0;j<=n;j++)d.block(u,y+h*j/n,0,w,.068,.119,iron,'metal')
}

function fan(d,x,y,z,w,h,n,lit=false) {
  const point=(a,k=1,v=0)=>[x+w*cos(a)*k,y+h*sin(a)*k,z+v]
  for(const r of lit?[.414,.854,1]:[1])
    arch(d,x,y,z+.046,w*r,h*r,n,r<1?.036:.067,r<1?brass:iron,'metal',5)
  for(let j=0;j<n;j++){
    const a=j*Math.PI/n,c=(j+1)*Math.PI/n
    d.face([point(a,0),point(a),point(c)],lit?j%2?0xa37341:0xd8ac6a:j%2?0x4f9279:0x4d7284,'glasshouse')
    if(j)d.rod(point(a,.01,.021),point(a,1,.021),lit?.051:.031,iron,'metal',4)
    if(lit&&j%2===0){
      d.rod(point(a,.849,.097),point(c,1,.106),.027,brass,'metal',4)
      d.rod(point(c,1,.106),point(c+Math.PI/n,.849,.097),.027,brass,'metal',4)
      d.ball(...point(c,.883,.121),.061,.061,.064,honey,'lamp',6)
    }
  }
  d.block(x,y-.061,z,w*2+.132,.129,.212,iron,'metal')
}

function aisles(ctx,d){
  // Terrace glazing follows both the street and the side aisles.
  for(const side of pair){
    d.at(D*side,0,0,side*HALF,()=>{
      for(let k=-3;k<=3;k++){
        const x=k*3.2192
        pilaster(d,x,0,6.303,.31,1)
      }
      for(let j=0;j<8;j++){
        const x=(j-3.5)*3.2192
        base(d,x,3.214)
        panes(d,x,3.198,1.29,3.569,3,j%3?0x83a98a:0xc79554)
        fan(d,x,4.821,0,1.505,1.213,7)
        d.panel(x,4.819,-.028,3.202,1.399,0x425a6e,'glasshouse')
      }
      for(const [y,w,col,depth]of [[6.017,.21,iron,.459],[6.219,.077,brass,.536],[6.284,.153,ink,.428],[6.429,.041,warm,.479]])
        d.block(0,y,0,D*2.01-(col===warm?.052:0),w,depth,col,col===warm?'lamp':'metal')
      wall(ctx,d,0,0,D*2.02,.627)
    })
    // Pitch the side panes up to the clerestory. The narrow rail along
    // each crest doubles as a rain gutter for the glass barrel above.
    for(let k=0;k<16;k++){
      const a=D*(k/8-1),b=D*((k+1)/8-1)
      const at=(t,z)=>[side*(D-(D-R)*t),6.461+t*1.749,z]
      d.face([at(0,a),at(1,a),at(1,b),at(0,b)],k%2?0x719189:0x547689,'glasshouse')
      d.rod(at(0,a),at(1,a),k%2?.049:.081,iron,'metal',5)
      for(const t of [.32,.69])d.rod(at(t,a),at(t,b),.039,iron,'metal',4)
    }
    d.at(R*side,0,0,side*HALF,()=>{
      for(let i=0;i<8;i++){
        const x=(i-3.5)*D/4
        panes(d,x,D/4,6.593,(i<2||i>5)?1.726:4.57,3,0x648f92)
      }
      for(const y of [6.226,6.489,8.16])d.block(0,y,0,2*D-.026,.167,.274,y===6.489?brass:iron,'metal')
      for(const z of [-9.619,-6.437,-3.217,0,3.217,6.437,9.619]){
        pilaster(d,z,0,Math.abs(z)>7?8.296:B,.291,1)
        wall(ctx,d,z,0,.546,.546)
        for(const s of pair){
          const p=[]
          for(let i=0;i<=7;i++){
            const a=i*HALF/7
            p.push([z+s*(1.37-1.29*cos(a)),4.581+1.644*sin(a),0])
          }
          sweep(d,p,.066,bronze,'metal',5)
        }
      }
    })
  }
}

function frontage(ctx,d,side) {
  d.at(0,0,D*side,side===1?0:Math.PI,()=>{
    for(const s of pair){
      const L=(D+R)*.5,u=(R+2.833)*.5
      pilaster(d,D*s,0,6.864,.647,1)
      pilaster(d,R*s,0,8.571,.601,1)
      pilaster(d,s*2.993,0,6.593,.431,1)
      const x=s*L,w=D-R
      base(d,x,w-.028,1.217)
      panes(d,x,w-.082,1.295,4.779,5,side===s?0x85ac78:0x7e9b83)
      d.block(x,6.097,0,w,.232,.383,stone,'metal')
      d.block(x,6.333,0,w,.086,.432,brass,'metal')
      const a=[s*D,6.462,0],b=[s*R,8.227,0]
      d.face([a,b,[s*R,6.412,0],[s*D,6.412,0]],0x7bac98,'glasshouse')
      d.rod(a,b,.132,iron,'metal',6)
      d.rod([a[0],a[1]+.127,0],[b[0],b[1]+.127,0],.044,brass,'metal',5)
      for(let k=1;k<=5;k++){
        const t=k/6
        d.block((D-(D-R)*t)*s,6.393,0,.063,1.745*t,.089,iron,'metal')
      }
      base(d,s*u,R-2.833)
      panes(d,s*u,R-2.833,1.24,5.143,4,0x90a78e)
      wall(ctx,d,s*(2.784+D)*.5,0,D-2.784,.594)
      wall(ctx,d,s*2.973,.091,.677,.672)
      wall(ctx,d,s*D,0,.849,.849)
      wall(ctx,d,s*R,0,.823,.823)
      // The Stardust alley blade hangs under the northern barrel lip.
      if(side===-1&&s>0){
        pilaster(d,5.84,0,9.271,.244)
        d.block(5.84,8.862,0,.746,.294,.283,iron,'metal')
      }
    }
    d.block(0,4.414,0,5.847,2.043,.178,iron,'metal')
    d.block(0,4.393,.157,6.913,.199,.528,brass,'metal',.077)
    d.block(0,6.164,.136,R*2.06,.315,.558,iron,'metal')
    d.block(0,6.478,.191,R*2.07,.073,.637,brass,'metal')
    wall(ctx,d,0,.079,6.056,.678,2.215,4.314)
    for(const facing of pair)d.at(0,0,0,facing===1?0:Math.PI,()=>{
      d.block(0,4.589,.199,7.958,1.521,.225,ink,'metal',.094)
      notice(d,facing>0?'main':side>0?'vander':'gate',0,4.713,.321,7.731,1.277)
      for(const s of pair)d.block(0,5.316+s*.746,.23,8.032,.053,.271,goldTone(facing),'metal')
    })
    fan(d,0,Y+.098,0,R,H-.101,32,true)
    ctx.glow(...d.world(0,5.383,.406),0xffb356,6.731,.161,'plate')
    for(const s of pair){
      // A 4 cm brass return inside the jamb. These runs are visible from
      // the far sidewalk at grazing incidence across the entrance.
      d.block(s*2.841,.009,0,.207,4.41,.711,brass,'metal',.034)
      lamp(ctx,...d.world(s*2.884,3.431,.719),0xffaf53,2.314,.394,5.087,1.588,'sconce')
    }
  })
}
const goldTone=f=>f>0?brass:bronze

// The corner fans carry the square lantern into its circular drum. Then
// two springing curves, a short upright neck and a tapered lantern on top.
export const domeProfile=[[7.037,B],[7.031,12.094],[6.883,13.238],[6.473,14.487],[5.643,15.912],[4.372,17.197],[3.311,17.881],[1.476,18.639]]
function dome(d,far=false){
  const n=far?16:36
  const at=(k,r,y)=>[r*cos(k*TAU/n),y,r*sin(k*TAU/n)]
  const transition=k=>{
    const p=at(k,1,B)
    return at(k,R/Math.max(Math.abs(p[0]),Math.abs(p[2])),B)
  }
  const profile=far?[[7.041,B],[6.707,14.071],[4.081,17.527],[1.429,18.693]]:domeProfile
  const material=far?'dark':'glasshouse'
  for(let i=0;i<n;i++){
    if(!far){
      d.face([transition(i),transition(i+1),at(i+1,7.012,B),at(i,7.012,B)],iron,'shade')
      d.rod(transition(i),at(i,7.02,B),.061,bronze,'metal',5)
      sweep(d,profile.map(([r,y])=>at(i,r,y)),i%3?.053:.129,i%3?iron:bronze)
    }
    for(let j=1;j<profile.length;j++){
      const a=at(i,...profile[j-1]),z=at(i+1,...profile[j-1])
      const b=at(i,...profile[j]),c=at(i+1,...profile[j])
      const hue=far?i%2?0x477472:0x6c8d7a:j<3?i%3?0xd9a968:0x9a734d:i%3?0x5ba398:0x79ada2
      d.face([a,b,c,z],hue,material)
      if(!far)d.rod(b,c,j===2?.097:.052,j===2?brass:iron,'metal',5)
    }
  }
  for(const [y,r,h,s,c]of [[10.966,7.278,.201,7.312,iron],[11.209,7.167,.108,7.162,warm],
    [18.539,1.621,.263,1.641,brass],[18.791,far?1.24:1.104,1.73,far?1.241:1.116,honey],[20.49,1.513,.194,1.519,iron],
    [20.671,far?1.547:1.348,1.091,.468,jade],[21.742,.361,1.382,.013,brass]]){
    d.column(0,y,0,r,h,c,far?'dark':c===honey||c===warm?'lamp':'metal',s,r>5?n:12,0,y>18.7)
  }
  if(!far)for(let i=0;i<12;i++){
    const a=i*TAU/12
    d.column(1.248*cos(a),18.681,1.248*sin(a),.083,1.842,iron,'metal',.083,6)
  }
  d.ball(0,22.222,0,.186,.243,.186,honey,far?'dark':'lamp',8)
}

function gallery(d,side,far=false) {
  const n=far?10:24
  const roof=(i,z)=>[R*cos(i*Math.PI/n),Y+H*sin(i*Math.PI/n),side*z]
  if(!far)for(const z of [R,8.951,10.916,D])
    arch(d,0,Y,side*z,R,H,n,z===D?.161:.083,z===D?bronze:iron)
  for(let j=0;j<n;j++) {
    const a=roof(j,D),b=roof(j+1,D),c=roof(j+1,R),u=roof(j,R)
    d.face(side>0?[u,c,b,a]:[a,b,c,u],far?j%2?0x517777:0x416164:j%3?0x75a494:0x56898a,far?'dark':'glasshouse')
    if(!far){
      d.rod(a,u,j%4?.041:.101,iron,'metal',5)
      const t=roof(j,R),q=roof(j+1,R)
      d.face([t,q,[q[0],B,q[2]],[t[0],B,t[2]]],0x5c8173,'glasshouse')
    }
  }
}

export function shell(ctx,d){
  aisles(ctx,d)
  for(const side of pair){
    frontage(ctx,d,side)
    gallery(d,side)
    for(const yaw of [0,HALF])d.at(0,0,0,side<0?yaw+Math.PI:yaw,()=>{
      // Lap the beam into the last 27 mm of the pilaster collar.
      mitre(d,R,B-.135,.238,.371,iron)
      mitre(d,R,B+.071,.047,.436,brass)
    })
  }
  dome(d)
  ctx.glow(...d.world(0,19.581,0),0xffb154,8.617,.389,'plate')
}
export function lanternRoof(ctx,d){
  d.block(0,-.12,0,25.87,6.591,25.87,0x203245,'dark',.591)
  for(let k=0;k<4;k++)d.at(0,0,0,k*HALF,()=>{
    for(let j=-6;j<=6;j++)d.panel(j*1.897,1.013,12.947,1.637,4.857,j%2?0x836248:0x57766e,'dark')
  })
  d.block(0,6.41,0,14.07,4.703,14.07,0x3c5769,'dark')
  d.block(0,6.409,0,14.04,1.796,25.629,0x456568,'dark')
  for(const side of pair){
    gallery(d,side,true)
    d.at(0,0,D*side,side===1?0:Math.PI,()=>{
      d.panel(0,4.606,.127,7.98,1.378,0xe5a762,'dark')
      for(const s of pair)d.face(s>0?[[R,6.44,0],[D,6.44,0],[R,8.247,0]]:[[-R,6.44,0],[-R,8.247,0],[-D,6.44,0]],0x587875,'dark')
      for(let i=0;i<10;i++)d.face([[0,6.44,0],[7.03*cos(i*Math.PI/10),6.44+H*sin(i*Math.PI/10),0],[7.03*cos((i+1)*Math.PI/10),6.44+H*sin((i+1)*Math.PI/10),0]],0xca9152,'dark')
    })
    const a=[D*side,6.445,D],b=[R*side,8.25,D]
    const q=[a[0],a[1],-D],p=[b[0],b[1],-D]
    d.face(side>0?[a,q,p,b]:[b,p,q,a],0x406468,'dark')
  }
  dome(d,true)
}

function moon(d,x,y,z,r){
  const p=(a,s=1,v=0)=>[x+r*cos(a)*s,y+r*sin(a)*s,z+v]
  // Hammered metal seat, opal surround, raised cushion and one
  // asymmetric crescent. Split the cusp tips into their own triangles.
  arch(d,x,y,z,r*1.059,r*1.059,40,.056,brass,'metal',5,true)
  arch(d,x,y,z+.126,r*.896,r*.896,40,.022,cream,'shade',5,true)
  for(let j=0;j<40;j++){
    const a=j*TAU/40,b=(j+1)*TAU/40
    paint(d,[p(a,1.06),p(b,1.06),p(b,.882,.12),p(a,.882,.12)],
      [bronze,j%2?warm:blue,ink,j%2?jade:brass],'opal')
    paint(d,[[x,y,z+.167],p(a,.907,.122),p(b,.907,.122)],[0x3e2545,ink,ink],'opal')
    if(j%2)d.ball(...p((a+b)/2,.974,.089),.04,.04,.04,j%4===1?honey:mint,'diffuser',6)
  }
  const arc=(i,m)=>{
    const a=i*Math.PI/21
    return [x+r*(.073-(.844-.337*m)*sin(a)),y+r*.766*cos(a),z+.199+.131*sin(a)*sin(m*Math.PI)]
  }
  for(let j=0;j<21;j++){
    for(const [v,h]of [[0,honey],[1,brass]]){
      const quad=[arc(j,v),arc(j+1,v),arc(j+1,.5),arc(j,.5)]
      const cols=[h,h,cream,cream]
      if(j===0){quad.pop();cols.pop()}
      if(j===20){quad.splice(1,1);cols.splice(1,1)}
      paint(d,quad,cols,'opal')
      d.rod(arc(j,v),arc(j+1,v),.019,brass,'metal',4)
    }
  }
  const edge=n=>[x+.217*r+(n%2?.143:n%4?.315:.563)*r*cos(n*TAU/16),
    y+(n%2?.142:n%4?.329:.646)*r*sin(n*TAU/16),z+.228]
  for(let i=0;i<16;i++){
    const a=edge(i),b=edge(i+1)
    paint(d,[[x+.217*r,y,z+.391],a,b],[cream,i%2?warm:honey,i%2?cream:bronze],'opal')
    d.rod(a,b,.012,brass,'metal',4)
  }
  d.ball(x+.217*r,y,z+.384,.097,.117,.063,cream,'diffuser',9)
}

export function metalwork(ctx,d){
  for(const side of pair)d.at(0,0,D*side,side>0?0:Math.PI,()=>{
    moon(d,0,7.779,.29,1.054)
    for(const s of pair){
      const x=s*2.897
      for(let j=0;j<3;j++){
        const u=x+(j-1)*.116
        d.column(u,2.917,.694,.057,1.033,j===1?cream:honey,'diffuser',.053,8)
        for(const y of [2.819,3.892])d.column(u,y,.694,.076,.114,brass,'metal',.084,7)
      }
      for(const a of pair){
        const p=[x+a*.188,3.391,.747]
        d.rod([x,2.931,.774],p,.018,bronze,'metal',6)
        d.rod(p,[x,3.916,.774],.018,bronze,'metal',6)
      }
      d.rod([x,2.937,.787],[x,3.928,.787],.021,brass,'metal',5)
      d.ball(x,3.384,.814,.086,.141,.049,brass,'metal',7)
      d.ball(x,3.384,.865,.056,.091,.033,mint,'shade',7)
      d.block(x,2.753,.472,.411,.079,.653,iron,'metal',.041)
      d.block(x,3.943,.472,.432,.083,.658,iron,'metal',.041)
      wall(ctx,d,x,.621,.488,.577,1.273,2.753)
      for(let j=0;j<4;j++){
        const bx=s*(4.137+j*.582),h=.532+j*.422
        d.block(bx,6.476,.18,.178,h,.117,ink,'metal')
        d.block(bx,6.471,.248,.047,h+.046,.054,brass,'metal')
      }
      const u=s*4.408
      d.block(u,.484,.241,1.578,2.508,.116,ink,'metal')
      notice(d,s>0?'orchid':'wings',u,.633,.309,1.461,2.247)
      d.block(u,2.937,.294,1.676,.073,.332,brass,'metal')
      d.block(u,2.931,.414,1.382,.017,.037,honey,'lamp')
      wall(ctx,d,u,.287,1.691,.353,3.118)
      for(const v of [-1,1])d.block(u+.763*v,.531,.302,.038,2.417,.033,brass,'metal')
      const sign=s*8.239
      d.block(sign,1.691,.207,2.036,.667,.11,ink,'metal')
      notice(d,s>0?'free':'moth',sign,1.737,.271,1.947,.569)
      d.at(s*2.738,0,-1.314,s*HALF,()=>{
        for(let j=-5;j<=5;j++){
          const v=2.783+.441*cos(j*.614)
          d.column(j*.211,.087,0,.023,v,iron,'metal',.023,6)
          d.column(j*.211,v+.092,0,.045,.141,brass,'metal',.004,6)
        }
        for(const y of [.223,.747,2.467])d.block(0,y,0,2.311,.064,.083,bronze,'metal')
        for(const x of [-.633,.633])rosette(d,x,1.724,.017,.397)
        wall(ctx,d,0,0,2.433,.211,3.641)
      })
    }
    for(let i=-10;i<=10;i++)d.ball(.363*i,4.396,.419,.034,.041,.034,honey,'lamp',6)
  })
}
