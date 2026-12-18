import { TAU, HALF, tint, cos, sin } from './draft.js'
import { patch,spot } from './pigment.js'
import { pendant,cascade } from './southGarden.js'
import { lettering } from './southInk.js'

const sides=[-1,1]
const brass=0xebad62,gold=0xffc274,ivory=0xffe8b6,bronze=0x915036,iron=0x19192d
const amber=0xfa9343,teal=0x153d55,blue=0x6dd8ff,cherry=0xff4945,cassis=0x782243

function glow(ctx,d,x,y,z,color,w,power,r=0){
  const [X,Y,Z]=d.world(x,y,z)
  ctx.glow(X,Y,Z,color,w,power,'plate')
  if(r)ctx.lights.push({x:X,y:Y,z:Z,color,radius:r,strength:1.316})
}

function lines(d,points,r,c){
  d.chain(points,r*1.936,iron,'metal',5)
  d.chain(points.map(([x,y,z])=>[x,y,z+r*1.637]),r,c,'shade',5)
}

function casework(ctx,d,id,y,z,w,h,c) {
  d.block(0,y-.147,z*.5,w+.326,h+.297,z,iron,'metal',.113)
  for(const k of [-1,1]){
    const Y=y+h*.5+k*(h*.5+.066)
    d.block(0,Y-.041,z+.021,w+.436,.082,.182,brass,'metal',.043)
    d.block(0,Y-.021,z+.118,w+.223,.042,.051,amber,'lamp')
    if(id<2){
      const n=Math.floor((w+.089)/.244)
      for(let j=0;j<n;j++){
        const x=w*((j+.5)/n-.5)
        d.ball(x,Y+.149*k,z+.072,.046,.045,.039,tint(creamLamp,1.649),'shade',5)
      }
      d.block(0,Y+.149*k-.067,z-.086,w+.396,.134,.217,bronze,'metal')
    }
  }
  lettering(d,id,0,y,z+.038,w,h)
  glow(ctx,d,0,y+h*.45,z+.221,c,w*.731,.138,4.89)
}
const creamLamp=0xffdea8

// The grille is an enlarged ribbon microphone. The silver bows start
// on the axis, continue down the sides and terminate at one bronze yoke.
function microphone(ctx,d){
  const y=7.319,z=1.072
  const chrome=0xe9b488,black=0x0f1629
  const hood=(a,r=1,dz=0)=>[r*.953*cos(a),y+1.681+.824*r*sin(a),z+dz]
  d.block(0,y,z,1.896,1.694,.671,black,'metal',.247)
  const cap=[]
  for(let i=0;i<=20;i++){
    const a=Math.PI*i/20
    cap.push(hood(a,1,.346))
    if(i){
      const b=Math.PI*(i-1)/20
      d.face([hood(a,1,.341),hood(a,1,-.291),hood(b,1,-.291),hood(b,1,.341)],teal,'metal')
    }
  }
  d.face(cap,black,'lamp')
  d.chain(cap,.069,brass,'metal',7)
  for(let i=0;i<12;i++){
    const u=i*.191+.083
    const x=.881*Math.sqrt(Math.max(0,1-(Math.max(0,u-1.674)/.819)**2))
    for(const s of sides) {
      const A=[s*.129,y+u,z+.387],B=[s*x*.692,y+u,z+.386],C=[s*x,y+u,z+.228]
      d.chain([A,B,C],.054,chrome,'metal',6)
      d.rod([A[0],A[1]+.033,A[2]+.038],[B[0],B[1]+.033,B[2]+.038],.018,gold,'lamp',4)
    }
  }
  d.block(0,y-.143,z+.362,.217,2.581,.187,bronze,'metal',.071)
  d.block(0,y-.049,z+.457,.072,2.441,.041,blue,'shade')
  for(const s of sides){
    const a=s*1.209
    const t=p=>[s*(.128+1.078*sin(p*HALF)),y+.471-.944*cos(p*HALF),z+.111]
    const chain=[]
    for(let i=0;i<=8;i++)chain.push(t(i/8))
    chain.push([a,y+1.432,z+.111])
    d.chain(chain,.091,brass,'metal',6)
    d.rod([s*.716,y+1.279,z+.111],[a,y+1.279,z+.111],.126,bronze,'metal',7)
    d.ball(a,y+1.279,z+.115,.164,.164,.151,amber,'shade',8)
    d.rod([0,y-.477,z+.111],[s*1.126,y-.796,z+.091],.074,brass,'metal',6)
  }
  d.column(0,y-1.213,z+.117,.378,.781,iron,'metal',.231,9)
  d.column(0,y-1.084,z+.117,.341,.126,brass,'metal',.329,9)
  glow(ctx,d,0,y+1.083,z+1.19,0xffbe77,3.319,.204)
}

// Each sound ray is a folded wedge. The top and the chamfer catch
// separate colours and the exposed ends carry the vertical lamps.
function wings(ctx,d,s){
  for(let j=0;j<6;j++){
    const w=4.753-.23*j
    const h=6.877+.329*j
    const H=7.191+j*.784
    const p=(t,v,dz)=>[s*(.616+w*t),h+(H-h)*t+v,.978-.6*t+.194*sin(t*Math.PI)+dz]
    const col=j%2?0x477da5:0x34486c
    const end=j%2?blue:amber
    for(let i=0;i<5;i++){
      const t=i/5,u=t+.2
      const h=t=>.139+.13*t
      for(const k of sides){
        const A=p(t,0,.143),B=p(u,0,.143),C=p(u,k*h(u),0),D=p(t,k*h(t),0)
        patch(d,[A,B,C,D],k<0?[teal,col,iron,iron]:[tint(col,1.317),end,col,teal],'shade')
      }
      d.rod(p(t,h(t),.026),p(u,h(u),.026),.032,brass,'metal',4)
    }
    d.rod(p(1,-.249,.02),p(1,.257,.02),.051,end,'shade',6)
    d.rod(p(1,0,.05),p(1,0,-.449),.081,brass,'metal',5)
  }
  for(let k=0;k<3;k++){
    const r=1.847+.637*k
    const q=[]
    for(let j=0;j<=23;j++){
      const a=-.447+2.102*j/23
      q.push([s*r*cos(a),8.451+r*sin(a),1.091-.019*k])
    }
    lines(d,q,.061,k===1?ivory:blue)
  }
  glow(ctx,d,2.021*s,9.577,1.323,0x4abbff,5.203,.254,6.852)
  // Supports behind the glass rays and a finial above the high bow.
  d.block(2.278*s,7.367,.437,.193,4.017,.879,iron,'metal')
  d.rod([s*2.006,8.56,.951],[s*1.107,11.279,.929],.055,bronze,'metal',5)
}

export function radio(ctx,d){
  for(const [y,w,h,col] of [[6.343,10.951,.084,teal],[6.431,10.993,.143,brass],
      [6.58,10.554,.092,iron],[6.696,10.051,.044,amber]])d.block(0,y,.427,w,h,.977,col,'metal')
  for(let j=-4;j<=4;j++){
    const top=13.419-.61*Math.abs(j)
    const x=j*.621
    d.block(x,6.622,.157,.564,top-6.615,.457,j%2?iron:teal,'metal',.068)
    d.block(x,top-.314,.167,.581,.201,.549,brass,'metal',.068)
    d.block(x,top-.094,.167,.485,.069,.442,blue,'lamp')
    d.panel(x,top-1.971,.398,.084,1.432,j%2?amber:blue,'lamp')
  }
  for(const s of sides)wings(ctx,d,s)
  microphone(ctx,d)
  casework(ctx,d,0,4.59,1.244,8.803,1.206,0x55c2ff)
  casework(ctx,d,2,6.313,1.697,4.329,.754,0xff413c)
  for(const s of sides){
    for(let j=0;j<3;j++){
      const y=5.039+j*.187,x=4.494+s*.008
      const line=[[s*x,y,1.292],[s*5.262,y,.797],[s*6.201,y+.204,.586],
        [s*(7.119+j*.684),y+.204,.581]]
      lines(d,line,.023,j===0?blue:gold)
    }
    for(let j=0;j<4;j++){
      const u=s*(9.403+j*.461)
      const h=(3-Math.abs(2-j))*.593
      const rise=1.131+h
      d.block(u,5.123-rise/2,.297,.381,rise,.664,iron,'metal',.049)
      d.block(u,5.227-rise/2,.646,.227,rise-.191,.086,j%2===0?blue:ivory,'shade')
      d.block(u,5.176-rise/2,.704,.061,rise-.092,.065,brass,'metal')
    }
    glow(ctx,d,s*10.173,5.364,1.123,0x58ccff,4.713,.219,5.743)
    spot(d,9.411*s,.022,1.443,1.618,1.591,0x23406a)
  }
}

// Pink enamel petals have separate, curved outer lips. They fold over
// one another like a milliner's rose at the crown of the Mayfair doors.
function camellia(ctx,d){
  const y=8.032
  for(let layer=0;layer<4;layer++){
    const [n,r,z]=[[9,2.921,.722],[7,2.146,1.301],[5,1.501,1.917],[4,.817,2.284]][layer]
    const light=[0xf29065,0xed4266,0xff9390,0xffbc72][layer]
    const shade=[0x943755,0xa52347,0xc13c57,0xae4a48][layer]
    const core=[0x421f3b,0x611430,0x7d1927,0x9c3927][layer]
    for(let j=0;j<n;j++){
      const a=j*TAU/n+.831*layer
      const p=(u,v)=>{
        const k=a+(u-.5)*TAU/n*(.481+.648*v)+.469*v
        const f=Math.sin(u*Math.PI)
        const length=r*(.171+v*(.634+f*.195))
        return [length*cos(k),y+length*sin(k),z+.462*v-.377*f+.083*cos(k)]
      }
      const edge=[]
      for(let k=0;k<6;k++){
        const u=k/6,v=(k+1)/6,f=.517+.588*sin(u*Math.PI)
        patch(d,[p(u,0),p(v,0),p(v,.73),p(u,.73)],[core,core,tint(shade,f+.227),tint(light,f)],'shade')
        patch(d,[p(u,.73),p(v,.73),p(v,1),p(u,1)],[tint(light,f),shade,light,tint(light,1.472)],'shade')
        edge.push(p(u,1))
        if(k===5)edge.push(p(1,1))
      }
      d.chain(edge,layer<2?.034:.023,gold,'metal',5)
      d.rod(p(1,.067),p(1,1),.024,brass,'metal',5)
    }
  }
  for(let i=0;i<17;i++){
    const u=TAU*i/17
    d.ball(.313*cos(u),y+.313*sin(u),2.729,.069,.071,.066,ivory,'shade',5)
  }
  d.ball(0,y,2.733,.268,.234,.202,tint(amber,2.053),'diffuser',13)
  glow(ctx,d,0,y,2.943,0xff745b,5.329,.28,7)
}

function acanthus(d,s) {
  // Hammered brass stem, pierced in six places. The leaf margins
  // and arteries are folded in opposite directions along its length.
  const point=(t,r=0,h=0)=>[s*(.118+t*10.944),
    6.496+r+2.262*sin(.12+4.471*t)*sin(Math.PI*.793*t),
    .763+.417*cos(8.3*t)+h]
  const branch=[]
  for(let j=0;j<=24;j++)branch.push(point(j/24))
  lines(d,branch,.049,gold)
  for(let j=0;j<7;j++){
    const [x,y,z]=point(.284+j*.1)
    const flip=j%2?1:-1
    const tip=(t,k=0,h=0)=>[x+s*(1.791*t-.377*k),y+flip*(.934*t+k+.401*sin(Math.PI*t)),z+.196*t+h]
    for(let i=0;i<6;i++){
      const u=i/6,v=(i+1)/6
      const w=t=>.41*sin(Math.PI*t)
      for(const n of sides){
        const a=tip(u,0,i?.126:0),b=tip(v,0,i===5?0:.126),c=tip(v,w(v)*n),e=tip(u,w(u)*n)
        const tone=n<0?[0x205959,0x456366,0x0a2532,0x2a4348]:[0x71a794,0xc79960,0x397966,0x508b75]
        if(!i)patch(d,[a,b,c],tone,'shade')
        else if(i===5)patch(d,[a,b,e],[tone[0],tone[1],tone[3]],'shade')
        else patch(d,[a,b,c,e],tone,'shade')
        d.rod(e,c,.021,brass,'metal',4)
      }
    }
    d.rod(tip(0),tip(0,0,-z-.09),.053,iron,'metal',5)
    if(j%2===0)d.ball(...tip(1),.125,.172,.125,ivory,'shade',8)
  }
}

function valance(ctx,d) {
  for(const s of sides){
    const u=s*2.683
    d.block(u,.062,.137,.509,3.729,.457,iron,'metal',.071)
    for(let j=-1;j<=1;j++)d.column(u+j*.133,.397,.34,.053,3.214,j===0?cherry:bronze,'metal',.057,6)
    for(const h of [.096,.431,3.148])d.block(u,h,.136,.627,.167,.561,brass,'metal',.083)
    for(let j=0;j<3;j++){
      const x=s*(4.3+j*2.729)
      d.rod([x,6.191,.281],[x,6.191,1.91],.057,brass,'metal',5)
      d.rod([x,6.817,.016],[x,6.191,1.789],.044,iron,'metal',5)
      pendant(ctx,d,x,6.187,1.719,1.043,ivory,j===1?.68:0)
      for(const k of sides)cascade(d,x+.251*k,6.221,1.62,.412+.187*j,21+s+2*j+k,false)
      glow(ctx,d,x,4.578,1.829,0xff516b,3.699,.143)
    }
    const front=z=>[s*3.464,3.668,z]
    d.rod(front(.301),front(2.347),.069,bronze,'metal',6)
    d.rod([s*2.692,3.238,.24],front(2.041),.06,brass,'metal',6)
    d.rod([s*3.592,5.031,.28],front(2.237),.036,iron,'metal',6)
  }
  const point=(i,h,z)=>{
    const t=i/12-1
    return [3.641*t,3.602+h,z+.743*(1-t*t)]
  }
  for(let i=0;i<24;i++){
    const color=i%2===0?0xa32148:0x721932
    const a=point(i,0,2.261),b=point(i+1,0,2.261)
    patch(d,[a,b,[b[0],3.931,.371],[a[0],3.931,.371]],[color,color,0x491627,0x38162d],'shade')
    const c=point(i,-.231,2.261),e=point(i+1,-.231,2.261)
    const f=point(i+.5,-.344,2.261)
    d.face([c,f,e,b,a],color,'shade')
    d.chain([c,f,e],.017,brass,'lamp',4)
    d.rod(a,b,.029,gold,'lamp',4)
    d.ball(...point(i+.5,-.116,2.284),.038,.044,.036,ivory,'lamp',5)
    if(i%4===0)d.rod(a,[a[0],3.927,.362],.028,brass,'metal',4)
  }
  spot(d,0,.023,1.792,3.721,1.655,0x852b34)
}

export function mayfair(ctx,d){
  valance(ctx,d)
  for(const s of sides){
    acanthus(d,s)
    for(const k of [-1,1]){
      const x=s*(7.019+2.417*k)
      d.block(x,6.23,.627,4.867,.089,1.583,0x772233,'metal')
      d.rod([x-2.429,6.232,1.399],[x+2.429,6.232,1.399],.039,brass,'lamp',4)
      d.rod([x-2.387,6.317,1.402],[x+2.374,6.317,1.402],.027,cherry,'lamp',4)
    }
    d.block(s*2.017,5.11,.297,.279,3.068,.647,cassis,'metal')
    d.block(s*.713,6.79,.531,.357,2.164,1.922,iron,'metal')
  }
  camellia(ctx,d)
  casework(ctx,d,1,4.003,1.712,7.111,1.297,0xff516b)
}

// Three staggered strings of jewel lamps. The lowest tassel hangs
// more than seven metres above the road. Never interrupt the lanes.
export function serenade(ctx,d){
  const colors=[0xffb475,0xf0526d,0xffcd78,0x7bdeed]
  const n=38
  for(let j=-1;j<=1;j++){
    const p=(t,k=0)=>[t*11.096,8.141+.796*j*j+2.317*t*t+.271*t*j-k,
      j*8.884+(j?-.628:2.884)*t]
    for(let i=0;i<n;i++){
      const u=2*i/n-1,v=2*(i+1)/n-1
      const k=.217+.094*cos(i*1.19+j)
      d.rod(p(u),p(v),.021,iron,'metal',4)
      if(i===0)continue
      d.rod(p(u),p(u,k),.011,bronze,'metal',4)
      const [x,y,z]=p(u,k)
      const shade=colors[(i+j+1)%4]
      d.column(x,y-.079,z,.069,.087,brass,'metal',.043,6)
      d.column(x,y-.253,z,.039,.182,tint(shade,1.952),'shade',.081,6)
      if(i%3===1)glow(ctx,d,x,y-.148,z,shade,1.231,.282)
    }
  }
}
