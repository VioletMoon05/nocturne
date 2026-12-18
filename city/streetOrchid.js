import {HALF,cos,sin} from './draft.js'

const oxblood=0x65243b,garnet=0xa33542,prune=0x291726
const deep=0x12182b,slate=0x24344e,bronze=0x8d4936,gilt=0xdc9960
const honey=0xffad65,pearl=0xffde9e,coral=0xff735b
const sides=[-1,1]

// A private box faces the north side of the theatre. The curtains are
// folded in the well, far behind a curved lip and cast bronze proscenium.
const r=2.143, spring=11.252, low=8.695
function proscenium({face,line,panel,show,block}){
  const curve=(i,w,z)=>{
    const a=HALF*(i/10-1)
    return [sin(a)*(r+w),spring+cos(a)*(r+w),z]
  }
  for(let i=0;i<20;i++){
    const band=(w,z,v,u=z)=>[curve(i,w,z),curve(i+1,w,z),curve(i+1,v,u),curve(i,v,u)]
    face(band(-.016,1.304,-.016,2.408),prune)
    panel(i%2?13:38,band(-.023,1.463,-.023,2.369),i%2?.452:.736,coral)
    face(band(-.019,2.39,.097,2.54),gilt)
    face(band(.097,2.54,.141,2.527),bronze)
    panel(-1,band(.046,2.496,.084,2.547),1.779,pearl)
    face(band(.141,2.527,.141,2.339),prune)
    face(band(.141,2.339,.502,2.339),oxblood)
    panel(i%2===0?30:21,band(.161,2.355,.474),.982)
    face(band(.502,2.339,.532,2.46),gilt)
    face(band(.532,2.46,.61,2.457),bronze)
    face(band(.61,2.457,.61,.083),slate)
    if(i%2===0){
      line(curve(i,.116,2.549),curve(i,.543,2.483),.039,gilt)
      line(curve(i,.609,2.448),curve(i,.609,.361),.049,bronze)
    }
  }
  for(const s of sides) {
    const x=s*(r+.31)
    block(x,low,1.291,.62,spring-low,2.408,oxblood)
    show(29,x,low+.047,2.513,.548,spring-low-.057,.999)
    block(x,spring-.239,1.293,.842,.238,2.61,slate)
    show(21,x,spring-.213,2.609,.735,.179,1.111)
    for(let j=-1;j<=1;j++){
      const shift=j*.219
      const h=4.013-j*.323
      const u=x+shift*s
      block(u,low,2.532,.103,h,.223,bronze)
      show(-1,u,low+.331,2.664,.044,h-.435,1.241,j?coral:pearl)
    }
    block(s*2.809,low,1.065,.187,spring+.924-low,2.051,deep)
    block(s*2.782,spring+.824,1.216,.314,.282,2.354,bronze)
  }
}

function curtains(d,{block,face,line,panel,show,glow}){
  // A lit wall, side returns and swags pulled clear of the central lamp.
  block(0,low,1.131,4.31,spring-low,.282,prune)
  for(let j=-1;j<=1;j++){
    show(33,j*1.423,low,1.286,1.427,spring-low,j?.751:1.554,0xff9981,j<0)
  }
  for(let j=0;j<16;j++){
    const here=i=>[r*cos(i*HALF/8),spring+r*sin(i*HALF/8),1.286]
    face([[0,spring,1.286],here(j),here(j+1)],j%2?garnet:oxblood)
  }
  show(5,-.493,low+.063,1.428,1.93,2.32,.706,0xffffff,true)
  show(6,1.026,low+.013,1.415,1.64,2.217,.745)
  for(const s of sides){
    const fold=(j,y,x,k)=>[s*(2.147-x*k),y,1.734+(j%2===0?.08:.297)]
    const edge=(j,k)=>{
      const high=spring+Math.sqrt(Math.max(0,r*r-(r-r*k)**2))
      return [fold(j,9.069,1.034,k),fold(j,10.272,.571,k),
        fold(j,Math.min(high-.083,11.61),.941,k),fold(j,high,2.147,k)]
    }
    for(let j=0;j<8;j++){
      const a=edge(j,j/8),b=edge(j+1,(j+1)/8)
      for(let q=0;q<3;q++){
        const strip=[a[q],b[q],b[q+1],a[q+1]]
        face(s>0?strip.reverse():strip,j%2?garnet:oxblood)
      }
      line(a[1],b[1],.039,gilt)
      if(j===7)d.chain(b,.034,bronze,'metal',4)
    }
  }
  // Small glass drops on their own plane of light, inside the vault.
  line([0,12.373,2.118],[0,13.492,2.118],.043,bronze)
  for(let j=-4;j<=4;j++){
    const x=.139*j,y=11.749+.071*Math.abs(j)
    line([x,12.329,2.12],[0,12.624,2.12],.029,gilt)
    const point=(u,v)=>[x+u,y+v,2.143]
    panel(-1,[point(0,0),point(.056,.173),point(.037,12.338-y),point(-.071,.162)],2.45,pearl)
  }
  line([-.679,12.329,2.117],[.679,12.329,2.117],.057,gilt)
  glow(0,12.068,2.223,honey,2.178,.264)
}

function boxRail({line,panel,face,glow}) {
  const n=9
  function rib(i){
    const u=2*i/n-1,x=2.941*u
    const z=3.588-1.011*u*u
    return (y,w=0,t=1)=>[x*t,y,z+w]
  }
  for(let j=0;j<n;j++){
    const a=rib(j),b=rib(j+1)
    const band=(y,z,h,u=z,v=1,k=v)=>[a(y,z,v),b(y,z,v),b(h,u,k),a(h,u,k)]
    const back=p=>[p[0],p[1],.016]
    const at=a(8.317,-.616,.817),bt=b(8.317,-.616,.817)
    face([back(at),back(bt),bt,at],deep)
    face(band(8.317,-.616,8.666,.008,.817,1),oxblood)
    panel(29,band(8.304,-.603,8.649,.033,.817,1),.816)
    face(band(8.666,.008,8.802,.053),bronze)
    panel(-1,band(8.718,.053,8.764,.078),1.65,honey)
    face(band(8.802,.053,8.897,-.132),deep)
    face([a(8.891,-.131),b(8.891,-.131),back(b(8.891)),back(a(8.891))],garnet)
    panel(10,band(8.831,-.059,9.696),1.162)
    line(a(9.717,-.074),b(9.717,-.074),.061,gilt)
    line(a(9.647,-.059),b(9.647,-.059),.037,bronze)
    line(a(8.739,.074),a(9.821,-.039),.059,bronze)
    if(j%2){
      line(a(8.346,-.583,.817),a(8.683,.029),.042,gilt)
      line(a(8.298,-.633,.818),back(a(7.315,0,.728)),.124,slate)
    }
  }
  for(const s of sides) {
    const u=s*2.938
    const end=rib(s<0?0:n)
    const edge=[end(8.317,-.616,.817),end(8.666,.008),end(8.802,.053),end(8.897,-.132)]
    for(let i=0;i<3;i++){
      const a=edge[i],b=edge[i+1]
      const side=[a,[a[0],a[1],.016],[b[0],b[1],.016],b]
      face(s>0?side:side.reverse(),i===1?bronze:oxblood)
    }
    line([u,9.717,2.503],[u,9.717,.134],.061,gilt)
    panel(10,[[u,8.857,.091],[u,8.857,2.501],[u,9.686,2.501],[u,9.686,.091]],1.093)
    line([u,8.739,2.607],[u,9.821,2.538],.065,bronze)
  }
  glow(0,8.619,3.778,honey,3.814,.17)
}

// A stepped bronze architrave seats the existing Orchid board between
// two projecting piers. The flanks are splayed towards the side streets.
function head({face,block,panel,show,line}){
  const span=4.841
  for(const s of sides){
    const x=s*span
    block(x,9.02,1.422,.176,3.881,2.939,deep)
    block(x,8.813,2.45,.297,4.417,.884,slate)
    show(29,x,8.941,2.904,.273,4.13,1.075)
    show(-1,x,9.087,2.91,.042,3.769,1.52,coral)
    for(let j=0;j<4;j++){
      const u=s*(span-.627*j),y=12.879+j*.194
      const v=s*(span-.627*(j+1))
      block((u+v)*.5,y,1.27,.641,.258,2.552,slate)
      show(31,(u+v)*.5,y+.027,2.557,.603,.221,.853)
      line([u,y,2.581],[v,y,2.581],.047,gilt)
    }
    line([x,12.937,2.456],[s*2.281,13.818,2.592],.063,bronze)
  }
  block(0,12.716,1.379,9.788,.206,2.892,slate)
  show(29,0,12.735,2.841,9.67,.148,.639)
  show(-1,0,12.773,2.865,9.341,.027,1.253,honey)
  block(0,12.922,1.214,4.874,.692,2.438,deep)
  for(let j=-4;j<=4;j++){
    const x=j*.497,h=1.744-.194*Math.abs(j),y=12.903
    block(x,y,1.343,.497,h,2.722,oxblood)
    show(29,x,y+.032,2.726,.417,h-.059,.721)
    const u=(x*.73)
    const root=[u,12.86,2.779]
    const peak=[x,y+h+.201,2.893]
    const p=[x+.169,y+h-.252,2.736],q=[x-.169,y+h-.252,2.736]
    face([root,p,peak],gilt)
    face([root,peak,q],bronze)
    panel(-1,[[u-.03,12.924,2.836],[u+.03,12.924,2.836],
      [x+.018,y+h+.069,2.923],[x-.018,y+h+.069,2.923]],1.269,j%2?honey:coral)
  }
}

export function streetOrchid(d,t){
  const theatre=t.bounds()
  d.at(43.652,0,35,Math.PI,()=>{
    proscenium(t)
    curtains(d,t)
    boxRail(t)
  })
  theatre()
  const sign=t.bounds()
  d.at(51.892,0,35,Math.PI,()=>head(t))
  sign()
}
