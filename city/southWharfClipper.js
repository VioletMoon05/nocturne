import { sin, cos, HALF, TAU, tint } from './draft.js'
import { bronze, brass, copper, iron, navy, coal, verdigris, amber, ice, pearl, red, sides } from './southWharfAlloy.js'

// A square topsail has a slightly raked yard, a full belly and a slack
// foot. Use the curved net itself for the cut glass and brass leadwork.
function squareSail(d,x,y,z,w,h,j){
  const p=(u,v)=>{
    const a=sin(Math.PI*u),b=sin(Math.PI*v)
    return [x+w*(u-.5)*(.841+.159*v)+.148*b-.117*v,
      y-h*v+.097*u-.057*a-.166*a*v,z+.337*a*(.62+.38*b)+.051*b]
  }
  const stops=[0,.17,.47,.73,1],color=j===2?0xffbd65:j===1?0xffda8a:0xffefbd
  for(let k=0;k<4;k++){
    const a=stops[k],b=stops[k+1]
    for(let n=0;n<3;n++){
      const r=n/3,t=(n+1)/3
      d.face([p(a,r),p(a,t),p(b,t),p(b,r)],tint(color,[.611,1.147,.918,.534][k]*(1.-.074*n)),'sail')
      d.rod(p(a,r),p(a,t),k?.013:.026,k?0xd58b46:iron,'bronze',4)
      if(k===3)d.rod(p(b,r),p(b,t),.026,iron,'bronze',4)
    }
    d.rod(p(a,0),p(b,0),.041,bronze,'bronze',5)
    d.rod(p(a,1),p(b,1),.029,iron,'plate',4)
  }
}

function cutter(d) {
  const z=1.062
  d.rod([-5.08,11.155,z],[6.536,11.893,z],.047,iron,'plate',5)
  // Stays and flying jibs above the bowsprit.
  for(const [x,h] of [[-4.993,11.251],[6.519,11.893]])d.rod([.114,17.795,z],[x,h,z],.023,amber,'bronze',4)
  for(const [i,m] of [[0,-2.84],[1,-.51],[2,2.034]]) {
    const h=[15.628,17.792,16.145][i],foot=11.068
    const a=[m,foot,z],b=[m+.61,h,z]
    d.rod(a,b,.069,navy,'plate',7,.036)
    d.rod(b,[m+.657,h+.54,z],.039,brass,'bronze',5)
    for(const s of sides)d.rod([m+1.298*s,foot,z],[m+.562,h-.233,z],.019,coal,'plate',4)
    const pennant=[m+.637,h+.469,z]
    d.face([pennant,[m+.616,h+.088,z],[m-.857,h+.247,z],[m-.918,h+.549,z]],red,'bulb')
    d.face([[m-.85,h+.247,z],[m-.921,h+.549,z],[m-1.654,h+.366,z]],0xff8132,'sail')
    const n=i===1?4:3,step=(h-foot-.386)/n
    for(let j=0;j<n;j++){
      const ax=m+.663-(j+.5)*.61/n
      const wide=(i===1?2.047:1.729)+.202*j
      squareSail(d,ax,h-.164-step*j,z+.041+.041*i,wide,step*.937,j===0?0:j===n-1?2:1)
      d.rod([ax-wide*.557,h-.254-step*j,z],[ax+wide*.557,h-.109-step*j,z],.031,brass,'bronze',4)
    }
  }
  for(let j=0;j<2;j++){
    const x=3.589+j*.878,y=15.643-j*1.312
    const p=[x,y,z+.113],q=[x-.407,11.389,z+.163],r=[5.6+.629*j,11.926,z+.168]
    d.face([p,q,r],j?0xff883e:0xffd781,'sail')
    d.chain([q,p,r,q],.024,bronze,'bronze',4)
  }
  const horn=t=>.551*t*t+.186*t
  for(let j=0;j<24;j++){
    const a=(j-12)/12,b=(j-11)/12
    const f=(t,k,v)=>[t*(4.497+.934*k),10.248+k*.776+horn(t),1.281+.119*k+v]
    for(const [y,h,c] of [[0,.256,0xb62f25],[.257,.883,navy],[.884,1,brass]]) {
      d.face([f(a,y,0),f(b,y,0),f(b,h,0),f(a,h,0)],c,y>.88?'sail':'plate')
    }
    d.rod(f(a,1,.031),f(b,1,.031),.038,amber,'bulb',4)
    if(j>0&&j<23)d.boss(...f((a+b)/2,.646,.031),.047,pearl,'bulb',6)
  }
  d.rod([4.971,11.592,1.451],[6.643,11.997,1.454],.048,brass,'bronze',5)
}

function rollers(d){
  // Four staggered lines of breaking water. Small moving highlights on
  // the leaded crests follow the direction of the bow.
  for(let j=0;j<5;j++){
    const row=j*.418+8.732
    const p=t=>[t*9.191,row+.296*sin(11*t-j*.757)+.786*t*t+.174*sin(5*t+.214*j),1.948-.112*j]
    const N=39
    for(let i=0;i<N;i++){
      const a=p(i*2/N-1),b=p((i+1)*2/N-1)
      d.face([[a[0],a[1]-.899,a[2]],[b[0],b[1]-.899,b[2]],b,a],j%2?0x095371:0x158485,'glass')
      d.rod(a,b,.046,j===2?0xbcfcf1:ice,'wake',5)
      if(i%6===4)d.rod([a[0],a[1]-.181,a[2]+.022],[b[0],b[1]-.164,b[2]+.022],.021,pearl,'bulb',4)
    }
  }
}

function crest(d){
  // The coloured facets round the ship form a sector of sky. The sun
  // behind the masts is offset to leave the canvas clearly silhouetted.
  const f=(a,r,z)=>[r*10.128*cos(a),8.631+10.784*sin(a)*r,z]
  for(let i=0;i<37;i++){
    const a=i*Math.PI/37,b=a+Math.PI/37
    for(const [r,t,c] of [[.018,.721,0x244279],[.722,.836,0x29688e],[.837,.959,0x177787],[.959,1.013,iron]]){
      const col=tint(c,(i%2?.842:.487)*(.59+.41*sin(a)))
      d.face([f(a,r,.165),f(a,t,.165),f(b,t,.165),f(b,r,.165)],col,'glass')
    }
    d.rod(f(a,.21,.203),f(a,1,.203),i%3?.022:.051,i%3?bronze:brass,'bronze',5)
    const m=(a+b)*.5
    if(i%2===0)d.rod(f(m,.833,.217),f(m,.963,.217),.023,ice,'bulb',4)
    d.rod(f(a,.859,.242),f(b,.859,.242),.066,copper,'bronze',5)
    d.rod(f(a,.976,.298),f(b,.976,.298),.072,ice,'bulb',6)
    d.rod(f(a,1,.041),f(b,1,.041),.235,bronze,'bronze',7)
    d.boss(...f(m,.929,.328),.071,pearl,'bulb',6)
  }
  const sun=[-2.443,13.369]
  d.boss(...sun,.371,3.191,0xea4931,'glass',48,.057)
  d.bezel(...sun,.464,3.017,.061,0xff8660,'sail',39)
  for(let j=-8;j<=8;j++){
    const x=Math.sqrt(2.882**2-(j*.318)**2)
    d.panel(sun[0],sun[1]+.318*j,.517,x*2,.069,0xff9850,'bulb')
  }
  cutter(d)
  rollers(d)
  for(const s of sides){
    for(let j=0;j<6;j++){
      const x=(9.362-j*.576)*s,y=11.311+.596*j
      const p=[x,y,.928],q=[x-.42*s,y+.102,.928]
      d.face([[x-s*.146,10.617,.87],p,q,[x-s*.555,10.214,.873]],j%2?0x203445:0x5b6c78,'plate')
      d.rod(p,[x-s*.289,10.517,.962],.043,brass,'bronze',4)
      d.rod(p,q,.034,amber,'bulb',4)
    }
    for(let k=0;k<4;k++){
      const x=s*(9.157+.43*k),h=5.279-.567*k
      d.block(x,6.459,.661,.448,h,.682,k===0?bronze:iron,'plate',.061)
      d.panel(x,6.861,1.017,.129,h-.453,k%2?copper:amber,k%2?'bronze':'bulb')
      d.boss(x,6.688,1.003,.108,brass,'bronze',8,.077)
    }
  }
  // Project the name board in front of the crests. The lowest swell
  // passes behind the brass cornice even from directly underneath.
  d.at(0,0,.476,0,()=>{
    d.block(0,6.861,1.054,18.804,1.344,1.286,navy,'plate',.118)
    d.print(0,0,6.958,1.712,9.427,1.158,tint(pearl,1.562))
    for(const s of sides){
      for(let k=0;k<3;k++){
        d.bar((6.571+k*.171)*s,7.294+k*.292,1.763,3.309-k*.309,.089,.095,k===1?ice:brass,k===1?'bulb':'bronze')
      }
    }
    for(const y of [6.791,8.173])d.bar(0,y,1.671,19.247,.142,.184,copper,'bronze')
    for(let i=-26;i<=26;i++)d.boss(i*.342,6.754,1.744,.059,amber,'bulb',6,.062)
  })
}

// A leaded laylight seen looking up. Each spoke has a gilded and a
// shadowed face, alternating long and short points round the compass.
function rose(d,x,center){
  const p=(a,w,y)=>[x+w*cos(a),y,w*sin(a)]
  d.column(x,6.294,0,1.236,.247,navy,'plate',1.357,24)
  d.column(x,6.226,0,1.174,.077,copper,'bronze',1.219,24)
  d.column(x,6.183,0,1.106,.066,center?verdigris:iron,'plate',1.146,24)
  for(let j=0;j<16;j++){
    const a=j*TAU/16,r=j%2?.737:1.086
    const peak=p(a,r,6.159),tail=p(a,.236,6.017)
    for(const s of sides){
      const q=p(a+s*.196,.455,6.148)
      d.face([q,peak,tail],s>0?brass:bronze,'bronze')
      d.face([q,p(a+s*.196,.352,6.295),peak],copper,'bronze')
    }
    if(j%2===1)d.column(...p(a,.941,6.113),.061,.092,center?ice:amber,'glass',.073,6)
  }
  d.column(x,5.973,0,.278,.156,bronze,'bronze',.461,12)
  d.column(x,5.948,0,.256,.053,brass,'bronze',.286,12)
  d.column(x,5.816,0,.139,.14,center?0xc3fff3:pearl,'sail',.261,12)
  d.column(x,5.788,0,.103,.041,copper,'bronze',.156,12)
  for(let k=0;k<6;k++){
    const a=k*TAU/6
    d.rod(p(a,.126,5.791),p(a,.273,5.971),.017,bronze,'bronze',4)
  }
}

function soffit(d){
  for(const s of sides){
    // Retaining flanges return under both illuminated fascias.
    d.block(0,6.463,1.708*s,19.484,.286,.942,bronze,'bronze',.069)
    d.bar(0,6.499,s*2.119,19.167,.088,.157,brass,'bronze')
    d.bar(0,6.422,s*1.743,18.917,.101,.394,navy,'plate')
    d.bar(0,6.358,s*1.838,18.893,.047,.092,ice,'glass')
    for(let i=-8;i<=8;i++){
      const x=i*1.116
      d.bar(x,6.371,s*1.699,.106,.092,.773,copper,'bronze')
      d.column(x,6.293,s*1.933,.071,.086,brass,'bronze',.066,6)
    }
    // Bent gusset and two inspection caps below the masonry corbel.
    const rib=(u,v)=>[s*(10.793-2.458*u),4.997+.984*Math.sin(u*HALF),v]
    for(const z of [-1.148,1.148]){
      const pts=Array.from({length:10},(_,i)=>rib(i/9,z))
      for(let i=0;i<9;i++){
        const a=pts[i],b=pts[i+1]
        d.face([a,b,[b[0],6.52,z],[a[0],6.52,z]],iron,'plate')
        d.rod(a,b,.127,brass,'bronze',6)
      }
      for(let j=0;j<4;j++)d.column(s*(10.422-j*.412),5.117+.183*j,z,.173,.158,copper,'bronze',.204,8)
    }
  }
  for(let i=-2;i<=2;i++){
    const x=i*3.276
    for(const s of sides){
      d.bar(x+s*1.568,6.313,0,.114,.427,3.649,iron,'plate')
      d.bar(x+s*1.559,6.112,0,.074,.056,3.714,brass,'bronze')
      for(const t of sides){
        d.face([[x+s*.364,6.407,t*1.39],[x+s*1.453,6.407,t*.297],[x+s*1.453,6.407,t*1.39]],tint(i?amber:ice,.438),'glass')
        d.rod([x+s*.289,6.394,t*1.409],[x+s*1.469,6.394,t*.226],.045,brass,'bronze',5)
      }
    }
    rose(d,x,i===0)
  }
}

export function wharfClipper(ctx,d){
  const X=147.527,Z=120
  d.at(X,0,Z,-HALF,()=>{
    // The street is 22 m wide. The truss ends pass through the masonry
    // corbels on both houses. Nothing projects onto the footway below.
    d.block(0,6.497,0,22.36,1.69,2.977,iron,'plate')
    for(const s of sides){
      const x=s*10.379
      for(let j=0;j<4;j++){
        const u=x-s*j*.355,y=4.971+j*.477
        d.block(u,y,0,1.533,.529,2.696,bronze,'bronze',.098)
        d.block(u,y+.278,0,1.577,.093,2.749,brass,'bronze',.101)
      }
      d.block(x,6.34,0,1.283,5.762,2.246,iron,'plate')
      d.block(x,12.007,0,1.454,.29,2.418,copper,'bronze')
      d.at(0,0,0,s<0?Math.PI:0,()=>crest(d))
    }
    soffit(d)
  })
  ctx.nav.air(X,5.773,Z,4.672,13.94,22.1)
}
