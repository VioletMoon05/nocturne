import { HALF, TAU, sin, cos } from './draft.js'
import { stroke } from './lapidary.js'
import { hoop, wheel } from './movement.js'
import { blade, floorPanel, frieze, notice, shellUV, title } from './nacreMosaic.js'

export const sides=[-1,1],night=0x0b1929,ink=0x142f37,jade=0x166255,lapis=0x143769
export const pearl=0xbde0bd,brass=0xc37c3e,gilt=0xffc274,opal=0xffe4a6,aqua=0x6edbba
const deep=0x10243b,ivory=0xd2c292

export function shell(d,x,y,z,r,n=24){
  const p=a=>[x+r*cos(a),y+r*sin(a),z]
  for(let j=0;j<n;j++){
    const a=TAU*j/n,b=TAU*(j+1)/n
    d.face([[x,y,z],p(a),p(b)],0xffffff,'nacre',[shellUV(0,0),shellUV(cos(a),sin(a)),shellUV(cos(b),sin(b))])
  }
  hoop(d,x,y,z+.011,r*1.041,r*.073,brass,'metal',n)
}

export function arch(d,x,y,z,r,thick,col,mat='metal',h=r,n=16){
  const p=(a,q)=>[x+(r+q)*cos(a),y+(h+q)*sin(a),z]
  for(let j=0;j<n;j++){
    const a=Math.PI*j/n,b=Math.PI*(j+1)/n
    d.face([p(a,0),p(a,thick),p(b,thick),p(b,0)],col,mat)
  }
}

// One deep, shaded reveal per opening, with the glazed top of the arch
// kept proud of the brass that separates the little panes below.
function casement(ctx,d,door){
  const r=door?1.721:1.987,y=3.016
  const p=(a,z)=>[r*cos(a),y+r*sin(a),z]
  // Meeting rails land in the flutes of the next post, leaving a
  // narrow clearance between the two adjacent casement returns.
  const sideSpace=2.341-r
  for(let j=0;j<18;j++){
    const a=Math.PI*j/18,b=Math.PI*(j+1)/18
    const u=p(a,.157),v=p(b,.157)
    d.face([u,v,p(b,-.35),p(a,-.35)],deep,'tile')
    d.face([u,[u[0],5.51,.157],[v[0],5.51,.157],v],j%2?0x2b665d:0x2a555b,'tile')
    d.face([u,v,[v[0],5.495,-.351],[u[0],5.495,-.351]],deep,'tile')
  }
  arch(d,0,y,.211,r-.024,.222,lapis,'tile')
  arch(d,0,y,.239,r+.143,.046,gilt,'shade')
  arch(d,0,y,.242,r-.009,.048,brass,'shade')
  arch(d,0,y,-.111,r-.033,.064,gilt,'metal')
  for(const a of sides){
    d.block(a*(r+.5*sideSpace),-.016,-.103,sideSpace,y+.016,.512,ink,'tile')
    d.block(a*(r+.087),-.027,.187,.212,y+.061,.121,lapis,'tile')
    d.panel(a*(r+.029),0,.279,.033,y,brass,'shade')
    d.panel(a*(r+.166),0,.279,.038,y,gilt,'shade')
  }
  d.block(0,y-.029,.127,r*2+.013,.091,.24,night,'metal')
  d.panel(0,y-.011,.256,r*2,.039,gilt,'shade')
  const rise=r-.034
  for(let j=0;j<12;j++){
    const a=j*Math.PI/12,b=(j+1)*Math.PI/12
    d.face([[0,y,-.096],p(a,-.096),p(b,-.096)],0x93e6cd,'glass')
    if(j<1)continue
    const dx=cos(a),dy=sin(a)
    stroke(d,.384*dx,y+.384*dy,rise*dx,y+rise*dy,.074,j%3?.031:.063,j%3?brass:gilt,'metal')
    if(j%3===0)stroke(d,.411*dx,y+.411*dy,rise*dx,y+rise*dy,.085,.019,opal)
    const u=(j+.5)*Math.PI/12
    const px=(rise-.141)*cos(u),py=y+(rise-.141)*sin(u)
    d.face([[px-.061,py,.112],[px,py-.133,.112],[px+.061,py,.112],[px,py+.133,.112]],aqua,'shade')
  }
  for(const [v,t,c] of [[.437,.077,brass],[.542,.049,opal],[rise-.264,.046,brass]]){
    arch(d,0,y,.109,v,t,c,'shade',v,12)
  }
  d.face([[-.161,5.387,.311],[-.252,y+r-.168,.311],[0,y+r-.421,.329],[.252,y+r-.168,.311],[.161,5.387,.311]],ivory,'tile')
  d.ball(0,y+.139,.139,.243,.247,.179,opal,'shade',8)
  if(!door){
    d.block(0,-.043,-.026,r*2+.073,.465,.627,jade,'tile')
    d.block(0,.398,.011,r*2+.022,.099,.761,brass,'metal')
    d.panel(0,.082,.333,r*2,.269,0xffdead,'nacre',floorPanel)
    d.panel(0,.479,-.083,r*2,y-.479,0x60cdbd,'glass')
    for(const a of [-1,0,1]){
      d.block(a*1.277,.461,.013,.064,2.555,.157,ink,'metal')
      d.panel(a*1.277,.494,.098,.019,2.492,gilt,'metal')
    }
    for(const a of sides){
      stroke(d,a*1.815,.519,a*1.815,2.984,-.042,.031,0x286068)
      stroke(d,a*1.797,.663,a*1.482,.663,-.042,.027,0x347369)
    }
    return
  }
  for(const a of sides){
    d.block(a*1.679,-.023,-.044,.109,y+.041,.567,brass,'metal',.025)
    d.panel(a*2.01,1.343,.307,.359,.968,0x14423e,'tile')
    d.panel(a*2.01,1.47,.345,.059,.731,gilt,'shade')
    d.ball(a*2.01,2.146,.321,.121,.121,.093,opal,'shade',8)
  }
  // A floating clamshell marquee, stepping down on three gilded lips.
  for(const [h,w,l,t,c]of [[3.408,4.749,2.139,.13,night],[3.522,4.893,2.25,.09,brass],
    [3.608,4.772,2.18,.208,jade],[3.802,4.887,2.269,.111,night],[3.891,4.616,2.038,.126,brass]]){
    d.block(0,h,l*.5-.198*(h-3.408),w,t,l,c,'metal',.369)
  }
  d.block(0,3.391,1.154,4.286,.031,1.778,opal,'shade',.386)
  for(let j=-4;j<=4;j++){
    d.block(j*.447,3.369,1.13,.039,.061,1.779,brass,'metal')
    if(j%2===0)d.ball(j*.447,3.34,1.372,.091,.094,.091,opal,'shade',7)
  }
  for(const a of sides){
    d.rod([a*1.944,3.91,1.913],[a*2.296,5.393,.439],.033,brass,'metal',5)
    d.rod([a*1.944,3.936,1.414],[a*2.296,5.393,.437],.019,gilt,'metal',5)
  }
  d.block(0,3.393,2.241,2.112,.811,.169,night,'metal',.071)
  d.panel(0,3.438,2.365,1.997,.709,0xffffff,'nacre',notice(1))
  ctx.glow(...d.world(0,3.284,1.97),0xffc368,3.174,.237,'pendant')
}

function fluted(d){
  d.block(0,.008,-.012,.41,5.411,.819,jade,'tile')
  for(const a of [-1,0,1]){
    const x=.124*a
    d.column(x,.519,.411,.072,3.611,ivory,'metal',.065,7,0,false)
    d.panel(x,.625,.489,.022,3.344,0x779d86,'shade')
  }
  for(const [y,w,h,l,c]of [[.013,.591,.177,.739,night],[.181,.531,.32,.668,lapis],[.49,.486,.133,.661,brass],
    [2.927,.438,.074,.619,brass],[3.008,.496,.083,.677,pearl],[4.106,.544,.092,.658,brass],[4.214,.584,1.131,.728,ink],
    [5.338,.719,.194,.794,ivory]]){
    d.block(0,y,.232,w,h,l,c,'metal',.065)
  }
  for(const a of sides){
    stroke(d,0,4.264,a*.237,4.842,.611,.047,gilt)
    stroke(d,0,4.264,a*.166,5.247,.612,.029,brass)
  }
  d.column(0,4.51,.632,.077,.577,opal,'shade',.119,6)
  d.column(0,5.063,.639,.143,.179,brass,'metal',.062,7)
  d.ball(0,4.487,.627,.079,.085,.079,gilt,'shade',6)
}

function facade(ctx,d,entry){
  for(let j=-2;j<=2;j++){
    d.at(4.718*j,0,0,0,()=>casement(ctx,d,entry&&j===0))
    ctx.glow(...d.world(4.718*j,3.173,.259),0xffbf71,2.35,.203,'plate')
  }
  for(let j=-2.5;j<=2.5;j++)d.at(j*4.718,0,0,0,()=>fluted(d))
  for(const [y,h,z,w,c]of [[5.449,.161,-.029,.838,ink],[5.601,.117,.043,.937,brass],[5.711,.764,.028,.895,lapis],
    [6.46,.102,.061,1.172,brass],[6.554,.121,.019,1.53,night]]){
    // Project the ends of the drip mouldings beyond the return wall.
    d.block(0,y,z,c===brass?24.317:24.244,h,w,c,'metal',.123)
  }
  for(const s of sides){
    d.panel(8.564*s,5.753,.491,6.114,.622,0xd7f6f0,'nacre',floorPanel)
    d.panel(8.564*s,5.688,.534,6.013,.021,gilt,'shade')
    d.panel(8.564*s,6.422,.534,6.013,.024,gilt,'shade')
    d.block(s*11.983,0,-.072,.403,5.465,.687,ink,'tile')
  }
  const w=entry?9.981:10.932
  d.block(0,5.21,.537,w+.462,1.7,.451,night,'metal',.112)
  d.block(0,5.263,.728,w+.282,1.571,.171,brass,'metal')
  for(const s of sides){
    d.block(s*(w*.5+.017),5.314,.821,.067,1.502,.119,lapis,'tile',.017)
    d.block(0,6.062+s*.717,.815,w+.041,.033,.123,ink,'metal',.013)
  }
  d.panel(0,5.348,.873,w,1.428,0xffffff,'nacre',entry?title:frieze)
  for(const a of sides)for(let j=a<0?1:0;j<=14;j++){
    d.panel(a*j*w/28,5.286,.862,.079,.056,opal,'shade')
    d.panel(a*j*w/28,6.791,.862,.079,.056,opal,'shade')
  }
  ctx.glow(...d.world(0,5.81,.917),entry?0x8bffdc:0xffd77b,7.31,.178,'plate')
  for(const x of [-7.043,0,7.043]){
    const [u,v,w]=d.world(x,3.244,.677)
    ctx.lights.push({x:u,y:v,z:w,radius:5.817,color:entry&&x===0?0xffc26b:0x64ffd5,strength:1.084})
  }
}

function beacon(ctx,d){
  // The original corner chamfer remains behind a projecting lantern tower.
  d.block(0,0,-.191,1.766,6.673,1.311,night,'metal',.245)
  for(const [y,w,h,c]of [[0,1.731,.289,brass],[.268,1.563,.341,lapis],[.594,1.347,2.453,jade],
    [3.036,1.811,.286,brass],[3.279,1.578,.235,night],[3.495,1.491,4.611,lapis],[8.071,1.637,.174,brass]]){
    // Each casting laps into its neighbour. The bright collars step
    // outward on the chamfer as well as the front of the pier.
    const depth=c===brass?1.163:c===night?1.099:c===jade?.971:1.023
    d.block(0,y,.31,w,h,depth,c,'metal',.179)
  }
  for(let j=-3;j<=3;j++){
    const x=.174*j
    d.block(x,.633,.844,.091,2.349,.116,brass,'metal',.018)
    d.panel(x,.691,.913,.038,2.236,j%2?aqua:ivory,'shade')
  }
  for(const s of sides){
    d.at(s*.858,0,.46,s*.646,()=>{
      d.block(0,3.326,0,.433,4.762,.536,ink,'metal',.097)
      d.column(0,3.45,.227,.161,4.458,aqua,'shade',.148,7)
      d.panel(0,3.491,.401,.069,4.326,opal,'shade')
      d.column(0,7.905,.227,.23,.371,brass,'metal',.047,7)
      for(const y of [3.589,3.729,7.513,7.666])d.column(0,y,.246,.228,.073,brass,'metal',.221,7)
    })
  }
  d.panel(0,3.57,.842,1.211,4.442,0xffffff,'nacre',blade)
  wheel(d,0,8.526,.583,1.282,.591,ink,'metal',36)
  shell(d,0,8.526,.601,1.183,36)
  for(let i=0;i<9;i++){
    const a=Math.PI*i/8
    d.ball(1.249*cos(a),8.526+1.249*sin(a),.641,.056,.056,.046,opal,'shade',6)
  }
  d.ball(0,8.163,.695,.165,.165,.129,opal,'shade',9)
  ctx.glow(...d.world(0,8.419,.87),0x93ffcc,4.768,.27,'plate')
  ctx.glow(...d.world(0,5.936,.981),0x75ffdf,5.44,.247,'plate')
}

export function facadeBaths(ctx,d){
  d.at(-13,0,0,-HALF,()=>facade(ctx,d,true))
  d.at(0,0,-13,Math.PI,()=>facade(ctx,d,false))
  d.at(-13.126,0,-13.126,-HALF*1.5,()=>beacon(ctx,d))
}
