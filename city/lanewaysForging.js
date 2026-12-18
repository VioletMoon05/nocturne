import { sin, cos, TAU } from './draft.js'

const bronze=0x985741, iron=0x202638, gold=0xeaac67, rim=0x785155

// Cantilevered balconies above the laundry and the record shop. Leave the
// projecting signs and the delivery doors clear. The counterbalanced flight
// hangs retracted, with daylight through both the tread and the upper deck.
export function fireEscape(ctx,d,s,r,w,obstacle) {
  const length=w-1.8, half=length*.5
  if(length<4)return
  d.at(s*(r+1.42+half),4.16,0,0,()=>{
    const rail=(a,b,r,c=iron)=>d.rod(a,b,r,c,'metal',5)
    const bar=(x,y,z,w,h,t,c=iron)=>d.block(x,y,z,w,h,t,c,'metal')
    for(let i=0;i<10;i++)bar(0,0,.33+.094*i,length,.04,.052,i%3?iron:rim)
    for(const z of [.3,1.22]){
      bar(0,-.146,z,length,.163,.072)
      for(const y of [-.149,.016])bar(0,y,z,length+.05,.026,.11,bronze)
    }
    const bays=Math.ceil(length/1.7)
    for(let j=0;j<=bays;j++){
      const x=length*(j/bays-.5)
      bar(x,-.129,.68,.075,.129,1.196)
      bar(x,-.8,.13,.124,.82,.21)
      rail([x,-.782,.208],[x,-.118,1.163],.049,rim)
      bar(x,-.079,1.22,.053,1.093,.084,rim)
      for(const y of [-.064,.873])d.ball(x,y,1.27,.031,.031,.017,gold,'metal',5)
      if(j===bays)continue
      const pitch=length/bays
      for(let k=1;k<8;k++){
        const u=x+pitch*k/8
        bar(u,.032,1.22,.021,.934,.029)
        if(k%2===0)bar(u,.622,1.22,.048,.066,.053,bronze)
      }
      for(const a of [-1,1]){
        const mid=x+pitch*.5
        rail([mid,.221,1.251],[mid+a*pitch*.244,.527,1.251],.014,bronze)
        rail([mid,.803,1.251],[mid+a*pitch*.244,.527,1.251],.014,bronze)
      }
    }
    for(const y of [.172,.848,.996])bar(0,y,1.22,length+.054,.043,.07,y>.95?bronze:iron)
    for(const x of [-half,half]){
      for(const y of [.172,.996])bar(x,y,.737,.062,.039,1.012,bronze)
      for(let j=0;j<5;j++)bar(x,.02,.36+j*.165,.032,.99,.031)
    }
    const span=Math.min(length-.45,3.5),pivot=s*(half-.24)
    const p=(u,v,h)=>[pivot-s*u*span,-.049-.877*u+h,1.35+v*.628]
    for(const v of [0,1]){
      rail(p(0,v,0),p(1,v,0),.055,rim)
      rail(p(0,v,.683),p(1,v,.683),.029,bronze)
      for(let j=0;j<=4;j++)rail(p(j/4,v,0),p(j/4,v,.683),.021)
      rail(p(.623,v,0),[pivot,1.397,1.35+.628*v],.014)
      rail(p(0,v,0),p(0,v,1.472),.038)
    }
    for(let j=0;j<12;j++)rail(p(j/12,0,0),p(j/12,1,0),.032,bronze)
    for(const y of [0,1.397])rail(p(0,-.26,y),p(0,1.1,y),.051)
    d.rod(p(0,.983,1.397),p(0,1.11,1.397),.168,bronze,'metal',14,.168,true)
    d.rod(p(0,1.11,1.397),p(0,1.14,1.397),.116,iron,'metal',14,.116,true)
    bar(pivot,.288,2.058,.191,.481,.136,rim)
    rail([pivot,1.46,2.058],[pivot,.633,2.058],.022)
    obstacle(ctx,d,0,.666,length,1.312,1.882,-.81)
    obstacle(ctx,d,pivot-s*span/2,1.708,span+.25,.845,2.53,-.992)
  })
}

// Enamel and beaten copper, with the red cut stone echoing the painted
// diamond below. Face each facet separately to keep a hard glint at night.
export function rubyCrown(ctx,d,obstacle) {
  const rail=(a,b,r,c,finish='metal')=>d.rod(a,b,r,c,finish,6)
  for(const s of [-1,1]){
    const ribs=[[0,5.974],[.564,5.329],[2.157,5.329],[2.455,5.027],[2.455,3.627],[2.198,3.331],[0,3.331]]
    for(let i=1;i<ribs.length;i++){
      const at=(j,z)=>[s*ribs[j][0],ribs[j][1],z]
      rail(at(i-1,.616),at(i,.616),.064,bronze)
      rail(at(i-1,.677),at(i,.677),.016,0xff9047,'lamp')
    }
    for(let j=0;j<9;j++){
      const x=s*(.274+.194*j),y=5.385+.522*(1-j/9)**2
      d.block(x,5.191,.373,.151,y-5.191,.409,iron,'metal',.022)
      d.block(x,5.289,.589,.037,y-5.289,.038,gold,'metal')
      rail([x,y,.581],[x,y-.013,.641],.038,0xffb66e,'lamp')
    }
    for(let j=0;j<8;j++){
      const y=3.676+j*.189
      d.ball(2.37*s,y,.667,.029,.029,.029,j%2?0xff7239:0xffd599,'lamp',6)
    }
  }
  const point=(i,r,z)=>[r*cos(TAU*i/8),5.538+1.29*r*sin(TAU*i/8),z]
  const cuts=[0xef2334,0xff784b,0xcf123a,0xf54356,0x8c0c2b,0xe3213a,0xa01425,0xff442e]
  for(let i=0;i<8;i++){
    const r=i%2?.257:.361,t=i%2?.361:.257
    const a=point(i,r,.719),b=point(i+1,t,.719),c=point(i+1,t*.466,.857),e=point(i,r*.466,.857)
    rail(a,b,.026,gold)
    d.face([a,b,c],cuts[i],'lamp')
    d.face([a,c,e],cuts[(i+3)%8],'lamp')
    d.face([e,c,point(0,0,.915)],cuts[(i+1)%8],'lamp')
  }
  ctx.glow(...d.world(0,5.54,.984),0xff2839,1.57,.247,'sconce')
  obstacle(ctx,d,0,.49,4.96,.45,2.01,3.31)
}
