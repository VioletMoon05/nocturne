import { Draft, HALF, TAU, cos, sin, tint } from './draft.js'

// The cinema tower springs from a flared, eight-sided corbel. Its sloping
// face is the only part of the tower visible between the fan and the
// elevated railway. A lantern set into that slope shines straight down.
const sides=[-1,1]
const navy=0x121629,soot=0x110d1e,iron=0x2a263c,patina=0x28545b
const copper=0x8b4b38,bronze=0xbf7d4a,gold=0xf0b46c,nickel=0x8a9dbe
const red=0xa13a34,pale=0xfcd79b,ochre=0xffaf5c
const alloy='metal',lit='shade'
const at=(x,h,d)=>[x,18.759+.8*h-.6*d,2.704+.6*h+.8*d]
const breadth=v=>1.071+.354*v

// A faceted, reeded glass lozenge with its own rim, retaining screws,
// stepped sill and recess. All the reveal faces have actual depth.
function lamphouse(d){
  const v=1.548,n=16
  const ring=(w,h,z)=>Array.from({length:n},(_,i)=>{
    const a=TAU*i/n
    return at(w*cos(a),v+h*sin(a),z)
  })
  const joint=(a,b,x,y,m=alloy)=>{
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      d.face([a[i],a[j],b[j],b[i]],i%2?x:y,m)
    }
  }
  const sill=ring(.782,1.159,.213),rise=ring(.723,1.129,.394)
  const lip=ring(.652,1.042,.438),bead=ring(.593,.977,.414)
  const voids=ring(.573,.957,.272),bowl=ring(.48,.863,.325)
  const crown=ring(.323,.654,.483),lens=ring(.189,.472,.517)
  joint(sill,rise,bronze,patina)
  joint(rise,lip,copper,gold)
  joint(lip,bead,bronze,gold)
  joint(bead,voids,navy,iron)
  joint(voids,bowl,bronze,copper)
  joint(bowl,crown,0xb55934,0xec863b,lit)
  joint(crown,lens,ochre,pale,lit)
  d.face(lens,pale,lit)
  for(let i=0;i<n;i+=2){
    d.rod(bead[i],crown[i],.019,gold,alloy,5,.012)
    d.rod(crown[i],lens[i],.012,bronze,alloy,4,.009)
    d.rod(lip[i],at(lip[i][0],v+1.042*sin(TAU*i/n),.469),.031,bronze,alloy,6,.018,true)
  }
  for(const s of sides){
    const h=v+s*.399
    d.rod(at(0,h,.551),at(0,v+s*.213,.573),.015,bronze,alloy,5,.048)
    d.rod(at(0,v+s*.213,.573),at(0,v,.585),.048,bronze,alloy,5,.015)
    d.rod(at(0,h,.551),at(0,v+s*.649,.47),.022,bronze,alloy,5)
  }
}

// Three-dimensional vanes shield the warm backlight from horizontal
// sight lines. The inner faces read in the low-angle walking camera.
function vents(d,s){
  const plate=(points,c,m=alloy)=>d.face(s>0?points:points.reverse(),c,m)
  const x=(h,a=.246)=>at(s*(breadth(h)-.18),h,a)
  const y=(h,a=.246)=>at(s*(.686+.088*h),h,a)
  plate([y(.281),x(.281),x(2.813),y(2.813)],tint(red,.61),lit)
  for(let j=0;j<9;j++){
    const h=.318+j*.283
    plate([y(h,.306),x(h,.306),x(h+.137,.423),y(h+.137,.423)],j%3?patina:navy)
    plate([y(h+.137,.423),x(h+.137,.423),x(h+.17,.409),y(h+.17,.409)],j%3?copper:gold)
    plate([y(h+.17,.409),x(h+.17,.409),x(h+.181,.284),y(h+.181,.284)],soot)
  }
  for(const edge of [x,y]){
    d.rod(edge(.255,.351),edge(2.835,.351),.084,bronze,alloy,6,.121)
    d.rod(edge(.243,.436),edge(2.858,.468),.014,pale,alloy,5,.019)
  }
}

function undercroft(d){
  const pair=(h,d)=>[-1,1].map(s=>at(s*breadth(h),h,d))
  const [a,b]=pair(.05,.205),[c,e]=pair(3.083,.205)
  d.face([a,b,e,c],soot,alloy)
  for(const s of sides){
    const p=(v,h=.23)=>at(s*breadth(v),v,h)
    d.rod(p(.029),p(3.083),.062,nickel,alloy,6,.086)
    d.rod(p(.032,.299),p(3.067,.306),.02,gold,alloy,5)
    vents(d,s)
  }
  for(const h of [.081,.173,2.881,2.992]){
    d.rod(...pair(h,.284),.053,h<.1||h>2.9?gold:bronze,alloy,6)
  }
  lamphouse(d)
}

// Continuing the very same flutes up either jamb leaves the arched
// office windows above the theatre visible and warms the cold setbacks.
function piers(d){
  for(const side of sides) {
    for(let j=0;j<3;j++){
      const x=side*(1.763+.149*j),y=21.327+.213*j,h=7.727-.412*j
      d.block(x,y,4.521,.139,h,.342,j%2?iron:navy,alloy,.026)
      d.block(x,y+.083,4.687,.031,h-.162,.057,j%2?copper:bronze,alloy,.012)
      d.block(x,y+h-.916-.264*j,4.711,.041,.937+.262*j,.041,j%2?bronze:0xca7c40,j%2?alloy:lit)
      d.block(x,y+h,4.54,.143,.303,.378,copper,alloy,.031)
      d.block(x,y+h+.292,4.543,.173,.124,.408,bronze,alloy,.028)
    }
    d.block(side*1.944,21.169,4.552,.603,.477,.495,navy,alloy,.065)
    d.block(side*1.944,21.59,4.554,.657,.079,.523,bronze,alloy,.05)
    for(let j=0;j<4;j++) {
      const y=21.157+j*.173
      d.block(side*(1.071+j*.191),y,4.696,1.185-.348*j,.073,.096,j%2?gold:bronze,alloy,.024)
    }
  }
  for(const [y,z,w] of [[21.234,4.754,4.272],[21.887,4.873,4.393],[29.744,4.624,4.371],[34.252,3.947,3.126]]){
    d.block(0,y,z,w,.071,.128,bronze,alloy,.029)
    d.panel(0,y+.009,z+.068,w*.983,.016,0xbf7e48,lit)
  }
}

// Angled stock and cable ties behind the live lamp bank. Above the lower
// marquee the view along the return used to see an unconnected slab.
function behind(d){
  for(const s of sides){
    const a=s*1.207
    for(let j=0;j<3;j++){
      const low=7.11+2.276*j,high=low+2.276
      d.rod([a,low,.492],[a,high,.492],.088,bronze,alloy,6)
      for(const k of [0,1]){
        const c=k?s*2.607:a,b=k?a:s*2.607
        d.rod([c,low,.417],[b,high,.417],.041,k?copper:iron,alloy,5)
      }
      d.block(a,low,.36,.391,.157,.468,iron,alloy,.019)
      d.block(a,low+.033,.572,.254,.091,.134,gold,alloy,.017)
    }
    const wire=[]
    for(let j=0;j<=8;j++){
      const u=j*.125
      wire.push([a+s*.036*sin(u*4.3),13.844-6.51*u,.614+.151*sin(3.14*u)])
    }
    d.chain(wire,.016,soot,alloy,4)
  }
}

export function projection(ctx){
  const d=new Draft(ctx.materials,'Royale • arc lantern')
  d.at(36.313,0,36.313,-1.5*HALF,()=>{
    undercroft(d)
    piers(d)
  })
  d.at(48,0,48,-1.5*HALF,()=>d.at(0,0,17.693,0,()=>behind(d)))
  const group=d.finish(ctx.scene)
  ctx.reflectionLimits.push({mesh:group,x:35,z:35,range:58})
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    group.visible=p.y<85&&(p.x-35)**2+(p.z-35)**2<115**2
  })
}