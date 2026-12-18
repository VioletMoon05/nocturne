import {beat} from './score.js'

// Fourteen bars on the same pulse as the orchestra. Positions are in
// the city, including the sweep to the left over the balloon mooring.
const gold=[1,.412,.071], honey=[1,.592,.16], citrine=[1,.78,.406]
const pearl=[.81,.902,1], jade=[.129,.81,.739], ice=[.315,.53,1]
const cherry=[1,.075,.088], rose=[1,.23,.33], violet=[.63,.236,1]
const coral=[1,.219,.066], blue=[.157,.379,1]
const A=[-133,188,-78], L=[-144,168,22], R=[-163,176,-179]
const W=[-130,158,-41], E=[-167,175,-119]
const arc=Math.PI*2, sin=Math.sin,cos=Math.cos

// Pulse, centre, diameter in metres, shape, edge and centre light.
export const celebration=[
  [10,[-134,158,-76],92,'fan',gold,citrine],
  [12,A,98,'sun',gold,pearl],
  [13.5,L,53,'pearl',jade,citrine],
  [14.5,R,58,'pearl',rose,gold],
  [16,[-126,164,-40],64,'palm',citrine,rose],
  [16.75,[-140,172,-83],75,'palm',honey,pearl],
  [17.5,[-141,172,-129],65,'palm',citrine,jade],
  [19,[-168,185,-155],70,'rosette',ice,citrine],
  [20,[-122,178,-26],75,'rosette',coral,gold],
  [22,[-135,157,-81],96,'fan',citrine,gold],
  [24,[-114,196,-40],86,'cascade',honey,citrine],
  [24.45,[-144,163,25],32,'pearl',rose,gold],
  [24.73,[-171,226,-145],36,'pearl',rose,gold],
  [25.01,[-170,204,-163],41,'pearl',[.625,1,.37],honey],
  [25.23,[-153,144,43],19,'pearl',citrine,honey],
  [25.39,[-170,172,-180],25,'pearl',ice,pearl],
  [28,[-147,163,-171],62,'palm',ice,pearl],
  [28.5,[-134,169,-124],61,'palm',jade,pearl],
  [29,[-139,170,-76],69,'palm',honey,citrine],
  [29.5,[-121,162,-38],62,'palm',rose,pearl],
  [30,[-152,157,22],68,'palm',cherry,citrine],
  [31.33,[-155,182,-7],58,'rosette',cherry,gold],
  [32,[-182,202,-84],82,'rosette',violet,pearl],
  [32.66,[-161,181,-165],59,'rosette',blue,honey],
  [35,W,52,'fan',gold,pearl],
  [35,E,64,'fan',gold,pearl],
  [36,A,87,'crown',jade,citrine],
  [38,[-173,163,35],57,'pearl',ice,citrine],
  [38,R,62,'pearl',rose,citrine],
  [40,[-154,179,-43],81,'willow',gold,citrine],
  [40.66,[-163,187,-129],83,'willow',gold,citrine],
  [43,[-121,158,-76],109,'fan',rose,citrine],
  [44,[-129,164,-75],59,'rosette',pearl,rose],
  [45,L,66,'crown',jade,citrine],
  [45.67,R,67,'crown',cherry,pearl],
  [46.5,[-150,164,-96],108,'fan',gold,citrine],
  [48,A,105,'sun',honey,pearl],
  [48.42,[-165,163,28],67,'willow',gold,rose],
  [48.42,[-155,168,-193],66,'willow',gold,ice],
  [49,[-154,191,-74],126,'willow',citrine,honey],
  // A distant echo over the west avenue, framed by the ballroom arch.
  [12.74,[-239,159,-42],31,'pearl',ice,citrine],
  [27.3,[-238,158,-53],22,'pearl',rose,honey],
  [36.28,[-243,164,-58],29,'pearl',jade,citrine],
  [48.22,[-246,159,-44],29,'pearl',gold,honey]
].map(([pulse,point,diameter,shape,color,core])=>({
  at:pulse*beat, point, r:diameter*.5, shape,color,core,pulse
}))

function randomSource(seed) {
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

// One record per illuminated point. The renderer samples the continuous
// path for each point and for the stream of dying embers behind it.
export function writeLights() {
  const rand=randomSource(19371231)
  const stars=[], mist=[], flashes=[]
  const range=(a,b)=>a+(b-a)*rand()
  const scaled=(rgb,s)=>rgb.map(v=>v*s)
  function mark(p,t,v,k,gravity,life,color,gain,w,trail,kind=0,roll=0) {
    stars.push([...p,t,...v,k,...scaled(color,gain),w,gravity,life,trail,rand(),kind,roll,rand(),0])
  }
  function smoke(p,t,r,strength,leaf=0) {
    mist.push([...p,t,r,strength,rand(),leaf])
  }
  function flash(p,t,r,gain,color) {
    flashes.push([...p,t,r,gain,rand(),0,...color,1])
  }
  for(const {at,point:p,r,shape,color,core} of celebration) {
    const large=shape==='sun'||shape==='willow'||shape==='cascade'
    const willow=shape==='willow'
    const plume=shape==='fan'||shape==='palm'
    // The vertical face of the rosette is angled gently towards the city.
    // Viewed from a different roof it becomes elliptical, and the stars
    // of the spherical flowers pass in front of one another.
    const az=Math.atan2(-p[2]-.42*48,75-p[0])
    const pitch=Math.atan2(99-p[1],Math.hypot(p[0]-66,p[2]+17))
    function polar(a,d=0) {
      const f=Math.sqrt(Math.max(0,1-d*d))
      const x=sin(a)*f,y=cos(a)*f
      const b=d*cos(pitch)-y*sin(pitch)
      return [b*cos(az)+x*sin(az),d*sin(pitch)+y*cos(pitch),b*sin(az)-x*cos(az)]
    }
    function offset(src,dir,d) {return src.map((v,i)=>v+dir[i]*d)}
    function star(src,t,dir,radius,hue,width,life,length,gain,kind=0,roll=0) {
      const drag=range(.926,1.036)
      const speed=radius*drag/(1-Math.exp(-drag*1.61))
      mark(src,t,scaled(dir,speed),drag,range(8,11.2),life,hue,gain,width,length,kind,roll)
    }
    function ring(n,size,hue,width,life,trail,strength,offsetTime=0,lobes=0,kind=0) {
      const spin=range(-.023,.023)
      for(let i=0;i<n;i++){
        const angle=arc*i/n+spin
        const lobe=lobes?Math.cos(angle*lobes):0
        const dir=polar(angle,range(-.042,.042))
        const distance=r*size*range(.978,1.019)*(1+.104*lobe)
        const mark=lobes&&i%(n/lobes)===0
        star(p,at+offsetTime+range(0,.072),dir,distance,mark?citrine:hue,
          width*range(.83,1.24),life*range(.88,1.14),trail*range(.71,1.19),
          strength*range(.73,1.17),kind)
      }
    }
    function globe(n,scale,tint,power,size,life,trail,kind=0) {
      const phase=rand()*arc
      for(let j=0;j<n;j++) {
        const dir=polar(phase+j*2.399963,2*(j+rand())/n-1)
        const c=typeof tint==='function'?tint(j):tint
        star(p,at+range(.0,.086),dir,r*scale*range(.88,1.067),
          c,size*range(.76,1.27),life*range(.78,1.156),trail*range(.65,1.14),
          power*range(.62,1.21),kind,range(-.54,.54))
      }
    }
    if(!plume) {
      const rise=large?1.85:1.21
      const start=[p[0]-range(-2,2),98+rand()*12,p[2]+range(-7.1,7.1)]
      const drag=.76
      const ease=(1-Math.exp(-drag*rise))/drag
      const v=start.map((a,j)=>(p[j]-a+(j===1?9.81*(rise-ease)/drag:0))/ease)
      mark(start,at-rise,v,drag,9.81,rise,citrine,1.53,.345,.78,2)
      for(let j=0;j<13;j++){
        const t=rise*(j+.173)/13
        const q=(1-Math.exp(-drag*t))/drag
        const spot=offset(start,v,q)
        spot[1]-=9.81*(t-q)/drag
        smoke(spot,at-rise+t,range(2.83,5.21),.084,1)
      }
    }
    const small=r<21
    flash(p,at,r,p[0]<-220?.083:plume?.22:large?1:small?.316:.54,
       core.map((c,i)=>.27*c+.73*color[i]))
    const count=large?13:plume?4:8
    for(let i=0;i<count;i++){
      const dir=polar(arc*i/count+rand()*.31,range(-.68,.68))
      const d=range(.13,.91)*r
      const pos=offset(p,dir,d)
      smoke(pos,at+d*.021,range(.39,.99)*r,range(.117,.314))
    }
    smoke(p,at,r*.83,.38)
    if(shape==='cascade') {
      // A bouquet of overlapping arcs. The low streamers pass their
      // crests first, then the highest, lightest strands fold over.
      for(let j=0;j<94;j++) {
        const tier=j<39?.96:j<69?.698:.403
        const angle=j*2.399963+range(-.103,.103)
        const dir=polar(angle,range(-.39,.33))
        const t=range(1.558,1.78), drag=range(1.53,2.04)
        const ease=(1-Math.exp(-drag*t))/drag
        const g=range(31,58)*(1-.32*dir[1])
        const speed=tier*r*range(.86,1.08)/ease
        const velocity=scaled(dir,speed)
        if(velocity[1]>0)velocity[1]*=.787
        velocity[1]+=g*(t-ease)/drag/ease
        const markTime=at+rand()*.094
        const c=j%3===0?citrine:honey
        mark(p,markTime,velocity,drag,g,range(2.84,4.37),c,range(.91,1.74),range(.24,.388),range(1.94,2.36),1)
        if(j%3!==0) {
          mark(p,markTime,scaled(velocity,range(.91,.979)),drag,g,range(2.33,3.51),
               gold,.49,.145,range(1.15,2.11),1,range(-.8,.8))
        }
      }
      globe(36,.25,citrine,.84,.164,2.94,1.143,3)
      flash(p,at+1.31,13,.48,citrine)
    } else if(small) {
      ring(36,.91,color,.239,1.96,.95,1.39)
      globe(34,.775,color,1.32,.186,2.261,1.149)
      globe(16,.271,core,.945,.125,1.591,.954)
    } else if(plume) {
      const fan=shape==='fan'
      const rays=fan?13:8
      for(let i=0;i<rays;i++){
        const x=i/(rays-1)*2-1
        const angle=x*(fan?1.19:.871)
        const h=fan?r*.856:r*1.14
        const dir=polar(angle,range(-.13,.13))
        const size=h*(1.-.16*x*x)*(i%2===0?1:.71)
        const t=at+.128*Math.abs(x)+range(.0,.029)
        const src=offset(p,polar(Math.PI*.5),x*r*.128)
        for(let j=0;j<5;j++) {
          const a=angle+range(-.039,.039)
          const c=j===0?core:color
          star(src,t+rand()*.05,polar(a,range(-.101,.083)),size*range(.84,1.08),c,
             j===0?.341:.175,range(1.18,2.36),range(.88,1.66),j===0?.956:.439,1)
        }
        if(fan&&i%2===0) {
          const tip=offset(src,dir,size*.811)
          tip[1]-=3.64
          for(let j=0;j<14;j++)
            star(tip,t+.979+rand()*.072,polar(j*arc/14,rand()-.5),range(3,6.1),core,
               .141,range(.5,1.03),.318,.852,3)
        }
      }
    } else if(willow) {
      globe(108,1,i=>i%3===0?gold:color,.875,.279,4.88,1.83,1)
      globe(61,.788,honey,.677,.218,4.19,1.618,1)
      globe(83,.41,core,.93,.208,1.571,.569,3)
      ring(42,.589,core,.273,1.713,.726,1.18,.163,7)
    } else if(shape==='sun') {
      ring(96,.985,color,.28,2.588,1.117,1.36,.0,12,1)
      ring(64,.723,citrine,.268,2.13,.916,.964,.044)
      ring(40,.488,rose,.295,2.01,.552,1.44,.112,8,3)
      ring(26,.316,core,.295,1.72,.878,1.47,.194)
      globe(63,.735,color,.43,.22,3.64,1.216,1)
      globe(36,.251,core,1.016,.271,1.341,.91)
    } else if(shape==='crown') {
      ring(80,.95,color,.297,2.29,.758,1.026,.01,10)
      ring(30,.523,core,.284,1.872,.706,.957,.31,5)
      for(let j=0;j<10;j++) {
        const u=j*arc/10
        const tip=offset(p,polar(u),r*.942)
        tip[1]-=4.9
        for(let k=0;k<16;k++)
          star(tip,at+1.093+rand()*.086,polar(k*arc/16,range(-.53,.53)),range(4.5,9.7),
              k%3===0?core:color,.173,range(.761,1.76),.466,.851,1)
      }
    } else if(shape==='rosette') {
      ring(72,.906,color,.243,2.445,.671,1.213,0,9,3)
      ring(36,.616,core,.273,2.169,1.13,1.248,.132)
      globe(64,.89,color,.461,.216,2.741,.97,1)
      globe(27,.3,core,.882,.315,1.71,.656)
    } else {
      globe(113,.972,color,1.075,.207,2.408,.577,3)
      ring(33,.52,core,.247,2.164,.798,1.23,.196)
    }
  }
  // Brief golden answers from the actual three nearest crowns.
  for(const p of [[-192,171.18,-96],[-141.02,131.42,-96],[-144,139.32,-144]]) {
    for(const moment of [8,16,25,36,48]) {
      const t=moment*beat+rand()*.19
      flash(p,t,12,.129,gold)
      for(let i=-3;i<=3;i++) {
        const a=i*.152
        const height=range(22.5,32.)
        const speed=height*(1-.093*Math.abs(i))
        mark(p,t+rand()*.095,[speed*sin(a)*.34,speed*cos(a),-speed*sin(a)*.94],
             1.,8.,1.73,honey,.92,.178,1.238,1)
      }
    }
  }
  // A sparse cloud of spinning flecks. Each ember leaves its parent
  // ribbon at a fixed point and time. Compute these only once.
  const dust=[]
  for(const star of stars) {
    const [x,y,z,t0,dx,dy,dz,k,r,g,b,,gravity,life,,,kind,curve]=star
    const cascade=gravity>18
    const n=kind===2?27:cascade?16:kind===1?6:rand()<.34?2:0
    for(let j=0;j<n;j++) {
      const t=(j+rand())/n*Math.min(life,2.97)
      const ease=(1-Math.exp(-k*t))/k
      const spread=cascade&&j%5===1?1.33:1
      const point=[x+dx*ease*spread,y+(dy*ease-gravity*(t-ease)/k)*spread,
        z+dz*ease*spread+curve*t*t*(kind===1?1.2:.45)]
      const intensity=range(.16,1.74)
      dust.push([...point,t0+t,r*intensity,g*intensity,b*intensity,
        range(.51,1.31),range(-2,2),range(-2.1,1.65),range(-2.9,2.1),rand()])
    }
  }
  for(const series of [stars,mist,flashes,dust])series.sort((a,b)=>a[3]-b[3])
  return {stars,mist,flashes,dust}
}
