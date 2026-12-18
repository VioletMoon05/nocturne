import {cos,sin,TAU,tint} from './draft.js'
import {paint} from './lapidary.js'

const bronze=0x965738,copper=0xea9954,butter=0xffe1ac,umber=0x5f3030
const edge=0xffc689,iron=0x192535
const sides=[-1,1]

// Fabric on bent ribs. The warp bends over the edge, falls forward
// slightly between each rib and rolls back at the bound scalloped hem.
export function awning(d,x,z,c){
  const span=2.618
  const strip=span/7
  const base=3.651
  const sun=c.red?0xf1ac72:0xb8d6c5
  const shadow=c.red?0x510e1d:0x12343e
  const sag=t=>sin(Math.PI*t)
  const p=(j,t,k)=>{
    const f=k*1.571
    return [x+(j+t)*strip,4.201-.55*(.68*sin(f)+.32*k)-.027*sag(t)*sag(k)-.033*sag(k),
      .167+(z-.167)*(.42*(1-cos(f))+.58*k)+.037*sag(t)*sag(k)]
  }
  for(let j=-3.5;j<3;j++){
    const linen=(j+3.5)%2===1
    const cloth=linen?sun:c.shade
    // Each edge has a lap seam and the top of the sheet is shaded by
    // the projecting mass of the sill immediately above it.
    for(let i=0;i<4;i++){
      const l=i/4,r=l+.25
      const dye=(t,h)=>tint(cloth,(.876+.121*cos(t*TAU))*(.51+.786*h))
      for(let k=0;k<3;k++){
        const a=k/3,b=(k+1)/3
        paint(d,[p(j,l,b),p(j,r,b),p(j,r,a),p(j,l,a)],
          [dye(l,b),dye(r,b),dye(r,a),dye(l,a)],'canvas')
      }
      const lip=t=>[x+(j+t)*strip,base-.105-.079*sag(t),z+.025*sag(t)]
      const thread=t=>[x+(j+t)*strip,base-.094-.078*sag(t),z+.026*sag(t)]
      paint(d,[lip(l),lip(r),p(j,r,1),p(j,l,1)],[tint(cloth,.613),tint(cloth,.613),cloth,cloth],'canvas')
      d.rod(thread(l),thread(r),.01,c.trim,'inlay',4)
      if(l===0)d.rod(p(j,0,1),p(j,0,.667),.008,linen?shadow:sun,'canvas',4)
    }
  }
  d.rod([x-1.35,base-.043,z-.037],[x+1.35,base-.043,z-.037],.036,bronze,'metal',9)
  for(const s of sides){
    const a=x+s*1.303
    d.rod([a,3.381,.18],[a,base,z-.021],.035,bronze,'metal',8)
    d.rod([a,3.409,.241],[a,3.899,z*.613],.022,bronze,'metal')
    d.ball(a,base-.041,z-.034,.057,.061,.059,copper,'brass',9)
    for(const h of [3.41,4.146])d.block(a,h,.197,.081,.172,.056,bronze,'metal',.027)
  }
  // A frosted aperture on the underside grazes the shop glass.
  d.block(x,3.796,z*.496,2.522,.067,.148,iron,'metal')
  d.block(x,3.778,z*.496,2.406,.038,.102,edge,'diffuser')
}

export function fanlight(d,x,c){
  const h=4.591
  d.block(x,h-.084,.243,2.767,.145,.493,iron,'marble',.051)
  d.block(x,h-.055,.489,2.734,.039,.065,copper,'brass')
  d.block(x,5.927,.279,2.809,.212,.576,iron,'marble',.082)
  d.panel(x,5.962,.572,2.655,.051,bronze,'inlay')
  const y=h+.052
  // Pressed sunbursts, not bare bars. Each leaf has a fold and a lead
  // shadow, and the bulb has its own short luminous filament.
  const p=(i,r,z)=>{
    const a=i*.138
    return [x+sin(a)*r,y+cos(a)*r,z]
  }
  const light=c.red?0xff995e:0x9ceada
  for(let i=-10;i<=10;i++){
    const radius=Math.min(1.31/Math.max(.01,Math.abs(sin(i*.138))),1.259/Math.max(.01,cos(i*.138)))
    const tip=Math.min(1.451,radius)-.019
    const lo=p(i,.255,.332),hi=p(i,tip,.283)
    const u=p(i-.416,tip-.113,.246),v=p(i+.416,tip-.113,.246)
    const dark=i%2?c.case:umber
    paint(d,[lo,u,hi],[bronze,dark,i%2?copper:c.trim],'inlay')
    paint(d,[lo,hi,v],[iron,i%2?copper:c.trim,bronze],'shell')
    d.rod(p(i,.311,.336),p(i,tip-.108,.302),i%2?.019:.013,i%2?butter:light,i%2?'shade':'brass',6,.01)
  }
  for(const [r,z,col,k] of [[.329,.38,bronze,'brass'],[.272,.405,iron,'marble'],[.234,.421,light,'diffuser']]){
    const f=i=>[x+r*cos(Math.PI*i/14),y+r*sin(Math.PI*i/14),z]
    const points=[f(0)]
    for(let a=1;a<=14;a++)points.push(f(a))
    d.face(points,col,k)
    d.chain(points,.014,copper,'brass',4)
  }
  for(const t of sides){
    d.block(x+1.301*t,y,.327,.085,1.194,.192,bronze,'metal')
    d.rod([x+1.301*t,y+.171,.428],[x+1.301*t,5.72,.428],.024,copper,'inlay',6)
  }
}

export function jamb(d,x,c){
  const u=.414
  d.block(x,.162,.319,.461,3.979,.131,c.dark,'marble',.033)
  d.panel(x,.574,.388,.245,3.388,c.case,'shell')
  for(const t of sides){
    const a=x+t*.169
    d.rod([a,.487,.395],[a,4.049,.395],.032,bronze,'brass',7)
    d.panel(x+t*.118,.615,.396,.018,3.22,edge,'inlay')
  }
  for(const h of [.296,.446,.532,3.251,3.879,3.973,4.075]){
    d.block(x,h,.343,.479,.054,.166,bronze,'metal',.018)
    d.panel(x,h+.033,.429,.403,.009,edge,'inlay')
  }
  // A narrow metal escutcheon below the lamp bracket, with drawn
  // bronze scales separated by inset enamel and a screwed lower collar.
  for(let i=0;i<9;i++){
    const y=.724+.268*i
    const m=[x,y+.096,u+.012],a=[x-.103,y+.172,u-.015],b=[x+.103,y+.172,u-.015]
    paint(d,[[x,y-.033,u],b,m],[c.trim,bronze,copper],'inlay')
    paint(d,[[x,y-.033,u],m,a],[copper,umber,c.dark],'inlay')
    d.chain([a,[x,y+.231,u+.008],b],.008,bronze,'metal',4)
  }
  for(const s of sides)for(const h of [.647,3.175])d.ball(x+s*.061,h,u,.014,.014,.012,copper,'brass',5)
  d.block(x,3.292,.409,.258,.557,.158,bronze,'brass',.03)
  d.block(x,3.335,.496,.136,.481,.095,c.red?0xffb969:0xe2fff3,'diffuser',.03)
  for(const s of sides)d.rod([x+s*.046,3.327,.573],[x+s*.046,3.824,.573],.013,bronze,'metal')
}
