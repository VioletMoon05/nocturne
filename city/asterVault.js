import { TAU, sin, cos, BRASS, LIGHT } from './draft.js'
import { paint, stroke } from './lapidary.js'
import { entrances, terrace, apron } from './asterPlan.js'
import { coffer } from './asterLights.js'

const both=[-1,1]
const gilt=0xebbd79, bronze=0x84462c, copper=0xcd6845, blue=0x11394a
const navy=0x0c1628, shadow=0x090f1b, jade=0x287079, turquoise=0x83d9d5

// A leading cage follows the taper of the hanging glass. At its widest
// it is still well inside the circle swept out by the moving wings.
export function pendant(d,x,z){
  const point=(j,r,y)=>[x+cos(j*TAU/8)*r,y,z+sin(j*TAU/8)*r]
  for(let i=0;i<8;i++){
    const foot=point(i,.222,4.116),top=point(i,.289,4.851)
    const knee=point(i+.5,.252,4.308)
    d.rod(foot,top,.013,bronze,'metal',5)
    d.chain([foot,knee,point(i+1,.222,4.116)],.012,bronze,'metal',4)
    const tip=point(i,.057,3.709),rim=point(i,.263,4.087)
    d.chain([tip,rim,foot],.012,gilt,'metal',4)
    const facet=point(i+.5,.164,3.912)
    for(const s of [0,1]){
      const p=point(i+s,.238,4.077)
      paint(d,[facet,point(i+.5,.244,4.091),p],[copper,s?bronze:jade,blue])
    }
    const cap=point(i,.063,5.207)
    paint(d,[top,cap,point(i+1,.289,4.851)],[bronze,blue,i%2?gilt:copper],'metal')
    d.rod(top,cap,.018,gilt,'metal',5)
  }
  d.column(x,3.687,z,.031,.055,gilt,'metal',.084,8)
  d.column(x,5.162,z,.112,.067,bronze,'metal',.067,8)
}

// Three shallow barrel vaults, each fitted between its street lintel
// and the elliptical window. The central petals echo the rotating birds.
function vault(d,half,depth,bays){
  const radius=half-.19, start=-.532, step=(depth+start)/bays
  const arch=(s,z,offset=0)=>[radius*s,6.466-.964*Math.abs(s)**3+offset,z]
  for(let i=0;i<=bays;i++){
    const z=start-i*step
    for(let j=-4;j<4;j++){
      const a=j*.25,b=a+.25
      d.rod(arch(a,z),arch(b,z),.068,bronze,'metal',6)
      d.rod(arch(a,z,-.067),arch(b,z,-.067),.017,gilt,'metal',4)
      if(!i)continue
      const k=j<0?-1-j:j,c=k===2?0x224c58:0x112330
      const s=z+step*.5
      const p=(t,u,h=0)=>arch(a+.25*t,s+u*step,.051+h)
      // Celadon glass at the shoulder runs up to a darker blue crown.
      paint(d,[p(0,-.5),p(1,-.5),p(1,.5),p(0,.5)],
        j<0?[c,navy,navy,c]:[navy,c,c,navy])
      if(k===0)continue
      const point=(t,u)=>p(t,u,-.069)
      const l=point(.135,0),r=point(.865,0),front=point(.5,.405),back=point(.5,-.405)
      paint(d,[l,front,r,back],k===2?[blue,0x53aeae,blue,0x2e797a]:[shadow,0x643d36,shadow,0x3b3845])
      d.chain([l,front,r,back,l],.013,BRASS,'metal',4)
      if(k===2)d.rod(point(.5,-.233),point(.5,.233),.021,turquoise,'lamp',5)
    }
    if(i)coffer(d,0,6.432,z+step*.5,1.748,step-.136,true)
  }
  const length=depth+start
  for(const s of both){
    for(const k of [1,2,3,4]){
      const a=k*.25*s
      d.rod(arch(a,start),arch(a,-depth),k===4?.091:.036,bronze,'metal',5)
      if(k===3)d.rod(arch(a,start,-.043),arch(a,-depth,-.043),.018,0x52948f,'lamp',4)
    }
    d.block(s*radius,5.398,start-length*.5,.19,.15,length,bronze,'metal')
  }
}

export function canopy(d,x,z){
  for(const [i,g] of entrances.entries()){
    d.at(g.x,0,g.z,g.a,()=>vault(d,g.half,[3.809,6.271,2.477][i],[3,4,2][i]))
  }
  // Flared copper curb around the existing glass. The lamp chain clears
  // the swifts. The folded spandrels sit outside their suspension ring.
  const ray=(j,r,y)=>[x+6.724*r*cos(j*TAU/24),y,z+4.718*r*sin(j*TAU/24)]
  for(let i=0;i<24;i++){
    const a=ray(i,1.028,5.105),b=ray(i+1,1.028,5.105)
    const u=ray(i,1.178,6.069),v=ray(i+1,1.178,6.069)
    paint(d,[a,b,v,u],[jade,blue,shadow,navy])
    const p=ray(i+.5,1.024,5.113),q=ray(i+.5,1.141,5.894)
    for(const side of both){
      const leaf=ray(i+.5+side*.316,1.055,5.512)
      paint(d,[p,leaf,q],[side===1?copper:gilt,0x422a2d,0x173a47])
      d.rod(p,leaf,.014,BRASS,'metal',4)
    }
    d.rod(u,v,.053,bronze,'metal',5)
    d.rod(a,b,.021,gilt,'metal',4)
    d.rod(a,u,.018,BRASS,'metal',5)
    if(i%2)d.rod(p,ray(i+.5,1.057,5.47),.015,LIGHT,'lamp',4)
  }
}

export function fan(d,x,w){
  if(w<.57)return
  const r=Math.min(1.53,w*.488)
  const p=(j,k,z)=>[x+sin(j*.317)*r*k,5.574+cos(j*.317)*.615*k,z]
  for(let i=-4;i<4;i++){
    const a=p(i,1,.05),b=p(i+1,1,.05),heel=[x,5.574,.05]
    const tip=p(i+.5,.86,.068),l=p(i,.61,.066),u=p(i+1,.61,.066)
    paint(d,[heel,a,b],[0x925239,navy,0x153748])
    paint(d,[l,tip,u],[blue,i%2?0x679f9a:0xb5714d,blue])
    d.rod(a,b,.017,bronze,'metal',4)
  }
  d.block(x,5.523,.134,r*.206,.094,.151,bronze,'metal',.026)
  d.panel(x,5.55,.218,r*.136,.046,0xffb277,'lamp')
}

// Raised enamel and metal leaves on the fronts of the gallery risers.
// No surfaces are laid over the floor, treads or existing floor mosaic.
export function galleryFront(d){
  const {x,edge,span,tread,steps,riser,z}=terrace
  const base=span-tread*steps,t=apron+steps*riser
  for(let i=-8;i<=8;i++){
    const u=x+i*.556,h=.447,b=edge+.028
    d.block(u,.219,b,.344,.457,.022,navy,'metal',.009)
    for(const s of both){
      const mid=u+s*.126
      const tip=[u,h+.167,b+.027]
      paint(d,[[u,h-.174,b+.046],[mid,h-.024,b+.017],tip],[bronze,i%2?blue:jade,navy])
      d.rod([mid,h-.027,b+.012],tip,.01,gilt,'metal',4)
      stroke(d,u+s*.151,h-.204,u+s*.151,h+.196,b+.021,.013,bronze,'metal')
    }
  }
  for(let j=-7;j<=7;j++){
    const u=x+j*base/7
    d.column(u,t+.878,edge-.045,.076,.048,bronze,'metal',.079,8)
    d.column(u,t+.967,edge-.045,.067,.031,BRASS,'metal',.049,8)
    const m=u+base/14
    // A pair of pins ties each mitred panel into the cast stanchion.
    for(const h of [.522,.808]){
      d.rod([u,t+h,edge+.008],[u,t+h,edge+.032],.039,bronze,'metal',8,.021,true)
    }
    if(j===7)break
    for(const s of both){
      const a=m+s*.167
      d.chain([[m,t+.209,edge],[a,t+.549,edge],[m,t+.816,edge]],.011,bronze,'metal',4)
      const tip=[m,t+.524,edge+.035]
      const side=[m+s*.052,t+.519,edge]
      paint(d,[side,tip,[m,t+.669,edge]],[jade,turquoise,navy])
      paint(d,[side,tip,[m,t+.384,edge]],[blue,gilt,bronze])
      d.rod([m,t+.669,edge],side,.008,gilt,'metal',4)
      d.rod([m,t+.384,edge],side,.008,gilt,'metal',4)
    }
    d.rod([m,t+.213,edge],[m,t+.809,edge],.012,bronze,'metal',4)
  }
  for(const s of both){
    for(let j=0;j<steps;j++){
      const u=x+s*(span-j*tread+.006),h=apron+j*riser
      for(const v of [z-.872,z+.872]){
        d.block(u,h+.026,v,.018,.054,.218,bronze,'metal')
        d.block(u+s*.011,h+.038,v,.008,.029,.163,0xe4b36d,'lamp')
      }
    }
  }
}
