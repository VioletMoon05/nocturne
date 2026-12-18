import { HALF, TAU, cos, sin, tint } from './draft.js'
import { patch, spot } from './pigment.js'
import { lettering } from './southInk.js'
import { cartouche } from './southGarden.js'

const pair=[-1,1]
const brass=0xde975b,gold=0xffce81,cream=0xfff0cd
const ink=0x151c31,navy=0x1f3754,marine=0x245c76,jade=0x2c9590
const mint=0x96f6cf,sky=0x78d6f4,rose=0xf2887b,flame=0xf96456

function fanlight(ctx,d,palm){
  const pin=(a,r,z)=>[10.934*r*sin(a),8.946+5.616*r*cos(a),z]
  for(let j=0;j<36;j++){
    const a=-HALF+j*Math.PI/36,b=a+Math.PI/36
    const color=palm?(j%2?0xab3d52:0x933849):(j%2?teal:marine)
    const c=palm?flame:sky
    patch(d,[pin(a,.003,.114),pin(a,.943,.144),pin(b,.943,.144),pin(b,.003,.114)],
      [c,tint(color,.482),tint(color,.736),c],'shade')
    patch(d,[pin(a,.943,.172),pin(a,.989,.243),pin(b,.989,.243),pin(b,.943,.172)],
      j%2?[teal,jade,mint,brass]:[ink,brass,gold,teal],'shade')
    d.rod(pin(a,.941,.247),pin(b,.941,.247),.044,brass,'metal',5)
    d.rod(pin(a,.995,.277),pin(b,.995,.277),.044,palm?gold:mint,'shade',6)
    d.rod(pin(a,.04,.212),pin(a,.946,.212),.026,ink,'metal',4)
  }
  // The same fluted brass-and-enamel rail joins the two elevations.
  for(const y of [6.691,8.739]){
    d.block(0,y,.219,21.568,.204,.557,teal,'metal',.084)
    d.panel(0,y+.059,.513,21.493,.037,palm?gold:mint,'shade')
    d.block(0,y+.159,.319,21.579,.044,.447,brass,'metal',.018)
  }
  if(palm){
    d.block(0,6.973,.369,13.123,1.584,.149,ink,'metal',.042)
    lettering(d,10,0,7.019,.457,12.417,1.517)
  }
  for(const s of pair){
    for(let j=0;j<6;j++){
      const x=s*(6.731+j*.566),h=.33+.291*sin(j*.716)
      const p=(u,v,r)=>[x+u,7.799+v*h,r]
      const c=j%2?gold:mint
      patch(d,[p(0,-1,.398),p(.25,0,.381),p(0,0,.562),p(-.25,0,.381)],[teal,brass,c,ink],'shade')
      patch(d,[p(0,1,.398),p(-.25,0,.381),p(0,0,.562),p(.25,0,.381)],[c,teal,cream,c],'shade')
    }
  }
  ctx.glow(...d.world(0,10.842,1.715),palm?rose:mint,8.516,.191,'plate')
}
const teal=0x133745

// A scallop in folded rose nacre. The large pearl is shaded as a curved
// surface, with warm reflected light underneath the cool upper hemisphere.
function shell(d){
  const p=(a,r,z)=>[r*sin(a),9.334+r*cos(a),z]
  for(let k=-5;k<=5;k++){
    const a=.205*k
    const reach=4.451-.19*Math.abs(k)
    const point=(s,u)=>p(a+.1025*s,.383+reach*u-.293*s*s*u**3,.437+.341*(1-s*s)*sin(u*2.714))
    const pink=k%2?0xffb89c:0xf98078
    for(const s of pair){
      const col=s>0?pink:tint(pink,.628)
      const lip=[]
      for(let j=0;j<5;j++){
        const u=j/5,v=(j+1)/5
        const A=point(0,u),B=point(0,v),C=point(s,v),D=point(s,u)
        patch(d,[A,B,C,D],[tint(col,.81+u*.65),tint(col,1+v*.596),
          tint(col,.14+.316*v),tint(col,.173+.113*u)],'shade')
        if(s>0)d.rod(A,B,.029,brass,'metal',4)
      }
      for(let j=0;j<=4;j++)lip.push(point(s*j*.25,1))
      d.chain(lip,.042,k%2?cream:gold,'shade',5)
    }
  }
  const point=(i,j)=>{
    const a=i*TAU/28,b=j*HALF/10
    return [1.199*cos(a)*sin(b),10.384+1.193*sin(a)*sin(b),.847+1.16*cos(b)]
  }
  const lower=tint(0xffb099,1),upper=tint(0xe9ffff,1)
  const c=(i,j)=>{
    const x=cos(i*TAU/28),y=sin(i*TAU/28)
    const light=Math.max(0,.557+y*.513-x*.411)
    const rim=1-(j/10)**2
    const blue=(y*.5+.5)*(1-rim*.313)
    const sun=.497+.763*rim+.447*light
    return lower.map((u,k)=>sun*(u+(upper[k]-u)*blue))
  }
  for(let i=0;i<28;i++)for(let j=0;j<10;j++){
    const P=point(i,j),Q=point(i,j+1),R=point(i+1,j+1),S=point(i+1,j)
    if(!j)patch(d,[P,Q,R],[c(i,0),c(i,1),c(i+1,1)],'lamp')
    else patch(d,[P,Q,R,S],[c(i,j),c(i,j+1),c(i+1,j+1),c(i+1,j)],'lamp')
  }
  d.ball(-.442,10.951,1.808,.217,.162,.089,tint(cream,2.688),'lamp',10)
  d.ball(-.698,10.783,1.714,.067,.069,.07,tint(cream,1.842),'lamp',8)
  // Three folded arcs carry the jewel on the crest of the wave. The
  // backing returns into the transom so no dark slot shows from below.
  for(const s of pair){
    for(let k=0;k<3;k++){
      const p=(j,h=0)=>{
        const a=1.16*j/9
        return [s*(1.879-k*.137)*sin(a),8.752+k*.284+1.163*(1-cos(a))+h,1.714-k*.168-.196*sin(a)]
      }
      const rail=[]
      for(let j=0;j<9;j++){
        const col=k===1?marine:teal
        patch(d,[p(j),p(j+1),p(j+1,-.487),p(j,-.487)],[jade,col,ink,navy],'shade')
        rail.push(p(j))
      }
      rail.push(p(9))
      d.chain(rail,.037,k===2?cream:gold,'shade',5)
    }
  }
}

function ocean(d,palm){
  for(const s of pair){
    const layers=palm?4:6
    for(let k=0;k<layers;k++){
      const p=(j,h=0)=>{
        const t=j/24
        const swell=.173*sin(2.41*Math.PI*t+.5*k)-.088*sin(13*t)
        const y=9.102+k*(palm?.263:.311)+swell+h
        return [s*((palm?.006:1.026)+(palm?10.47:9.37)*t*(1-.035*k)),y,1.234-.073*k+.011*h]
      }
      const c=k%2?0x2d808d:navy
      for(let j=0;j<24;j++){
        const A=p(j),B=p(j+1)
        patch(d,[A,B,p(j+1,-.507),p(j,-.507)],
          [tint(c,1.351),c,teal,ink],'shade')
        d.rod(A,B,.026,k%3?mint:gold,'shade',4)
      }
    }
  }
}

// Palm Court is warmer. Silhouettes overlap a cut-glass sun and meet
// the same band of water that turns the corner from the baths.
function palms(d){
  const sun=(a,r,z)=>[2.097*r*cos(a),11.574+2.097*r*sin(a),z]
  for(let j=0;j<36;j++){
    const a=TAU*j/36,b=a+TAU/36
    const edge=sin(a)<0?0xff925e:0xffd280
    patch(d,[sun(a,0,.344),sun(a,1,.343),sun(b,1,.343)],[cream,edge,edge],'shade')
    d.rod(sun(a,1.073,.382),sun(b,1.073,.382),.04,cream,'shade',5)
    d.rod(sun(a,1.271,.364),sun(b,1.271,.364),.028,brass,'metal',4)
  }
  for(const s of pair){
    const P=t=>[s*(5.26-.822*t+.4*sin(Math.PI*t)),9.331+3.109*t,.725]
    for(let j=0;j<12;j++)d.rod(P(j/12),P((j+1)/12),.163-.008*j,teal,'shade',7,.149-.008*j)
    const [x,y,z]=P(1)
    for(let j=-3;j<=3;j++){
      const u=s*(j+.195)
      const a=-Math.PI*.5+u*.533
      const L=1.364+.409*Math.abs(j)
      const c=j%2?jade:0x1a5e66
      const p=(t,h,v)=>[x+L*(t*cos(a)-h*sin(a)),y+L*(h*cos(a)-t*sin(a)-t*t*.591),z+.037*j+.063*v]
      const spine=[]
      for(let i=0;i<9;i++){
        const t=i/9,q=(i+1)/9
        const w=.124*sin(Math.PI*(t+.056))+.037
        const A=p(t,0,1),B=p(q,0,1),C=p(q,w,0)
        spine.push(A)
        patch(d,[A,B,C,p(t,w*.63,0)],[teal,tint(c,.86),c,teal],'shade')
        patch(d,[A,B,p(q,-1.39*w,0),p(t,-.8*w,0)],[c,teal,navy,tint(c,.447)],'shade')
      }
      d.chain(spine,.016,brass,'metal',4)
    }
  }
}

function arcade(d,palm){
  for(let j=0;j<3;j++){
    const y=.012+.214*j
    d.block(0,y,.293-.072*j,3.849,.213,.634,teal,'metal',.042)
    d.panel(0,y+.162,.617-.072*j,3.751,.031,brass,'metal')
  }
  for(let j=-2;j<=2;j++){
    const x=j*4.117
    const arc=[]
    for(let k=0;k<=16;k++)arc.push([x+1.981*cos(k*Math.PI/16),4.393+2.13*sin(k*Math.PI/16),.268])
    d.chain(arc,.035,brass,'metal',4)
    if(!j)continue
    for(let k=1;k<=3;k++){
      const y=1.106+.161*k
      d.panel(x,y,.231,3.973,.034,k===3?mint:teal,'shade')
      for(const t of pair){
        const u=x+t*(1.393+.191*(k-1))
        d.block(u,.749,.126,.067,3.698,.158,brass,'metal')
      }
    }
    for(const t of pair){
      const x0=x+t*1.583
      for(let k=0;k<4;k++){
        const a=1.301+k*.209
        d.chain([[x0-.318*t,a,.297],[x0,a+.217,.297],[x0+.168*t,a+.217,.297]],.018,cream,'metal',4)
      }
    }
    const top=[x,4.342,.364]
    d.rod([x,6.529,.362],top,.029,brass,'metal',5)
    d.column(x,4.022,.362,.232,.321,brass,'metal',.029,6)
    d.column(x,3.653,.362,.114,.387,palm?gold:mint,'shade',.212,6)
    d.column(x,3.484,.362,.023,.174,brass,'metal',.129,6)
    spot(d,x,.013,.714,1.375,.848,palm?0x723c28:0x354144)
  }
  for(const s of pair){
    const x=s*2.062
    for(const y of [.311,.531,1.016,4.161,6.201]){
      d.block(x,y,.161,.659,.093,.524,brass,'metal',.046)
    }
    d.block(x,1.154,.296,.204,1.841,.093,teal,'metal')
    d.panel(x,1.192,.352,.047,1.766,palm?gold:mint,'shade')
    // Door plates and bent, paired glass handles at arm height.
    const a=s*.224
    d.block(a,1.073,.289,.203,1.143,.124,brass,'metal',.024)
    d.chain([[a,1.219,.344],[a,1.347,.556],[a,1.937,.556],[a,2.066,.344]],.041,palm?gold:mint,'shade',8)
  }
}

export function baths(palm=false){
  return (ctx,d)=>{
    fanlight(ctx,d,palm)
    if(palm)palms(d)
    else shell(d)
    ocean(d,palm)
    arcade(d,palm)
    // A fluted lantern hides the seam where the two arcades meet.
    if(palm)return
    const x=10.064,z=.724
    d.column(x,.019,z,.497,9.034,ink,'metal',.434,12)
    d.at(x,1.957,z,-HALF*.5,()=>d.at(0,0,.514,0,()=>{
      d.block(0,-.55,-.055,.594,1.098,.118,ink,'metal',.044)
      cartouche(d,true)
    }))
    for(let j=0;j<12;j++){
      const a=TAU*j/12
      d.column(x+.463*cos(a),1.103,z+.463*sin(a),.047,5.819,brass,'metal',.032,5)
    }
    for(const h of [.682,.956,6.652,6.921,8.946])d.column(x,h,z,.561,.148,brass,'metal',.561,12)
    d.column(x,7.101,z,.519,1.756,teal,'metal',.541,12)
    for(let j=0;j<8;j++){
      const a=TAU*j/8
      d.column(x+.537*cos(a),7.222,z+.537*sin(a),.066,1.398,mint,'shade',.051,5)
    }
  }
}
