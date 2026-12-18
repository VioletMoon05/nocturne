import { TAU, sin, cos, tint } from './draft.js'
import { enamel, cabochon } from './opalGlass.js'

const copper=0xaa683e, amber=0xefa955, brass=0xd49a5f, ink=0x12192e
const mist=0x70c9cf, green=0x2e8d94, jade=0x115666, ocean=0x202e47, charcoal=0x141933

// The shades of the glass follow the curved surface itself. One bay per
// pair of ribs, with a crown of staggered fanlights and a star insert at
// each spring. Outward and inward faces share a single sheet of glass.
export function stardustDome(d) {
  const at=(a,t=0,r=0)=>{
    const angle=a*TAU/14,arc=t*.15707963268
    const radius=(3.821+r)*cos(arc)
    return [radius*sin(angle),4.067+(1.967+r)*sin(arc),radius*cos(angle)]
  }
  const trace=(a,b,steps,fn,size,c,kind='metal')=>{
    d.chain(Array.from({length:steps+1},(_,i)=>fn(a+(b-a)*(i/steps))),size,c,kind,5)
  }
  for(let bay=0;bay<14;bay++){
    const t=(u,y,r=0)=>at(bay+u-.5,y,r)
    const arch=u=>1.12+4.85*cos(u*Math.PI)+.253*cos(u*3*Math.PI)
    const dark=bay%2?0x183550:0x0d3849, rim=bay%2?0x8bcec9:0xd3d5a0
    const n=10
    for(let j=0;j<n;j++) {
      const a=j/n-.5,b=(j+1)/n-.5
      const edgeColor=j%2?0x9b5728:0x784330
      enamel(d,[t(a,0),t(b,0),t(b,.976),t(a,.976)],[ink,edgeColor,copper,edgeColor])
      const hot=j%2?tint(green,1.41):tint(jade,1.43)
      const blue=j%2?charcoal:ocean
      // Horizontal cuts keep radial strips flush with the curvature of
      // the dome, even at the shoulders where the two arches meet.
      const point=(u,k)=>t(u,.984+(arch(u)-.948)*k)
      const upper=(u,k)=>t(u,(arch(u)+.036)*(1-k)+9*k)
      for(let i=0;i<5;i++){
        const from=i/5,to=(i+1)/5
        const l=i===0?dark:i<3?hot:jade,r=i===4?rim:i<2?green:jade
        enamel(d,[point(a,from),point(b,from),point(b,to),point(a,to)],[l,i<2?jade:dark,r,i===4?rim:green])
        enamel(d,[upper(a,from),upper(b,from),upper(b,to),upper(a,to)],[i===0?dark:blue,i===0?green:dark,blue,dark])
      }
      if(j!==0&&j%2===1){
        trace(0,1,5,k=>{const h=.984+(arch(a)-.948)*k;return t(a,h,.024)},.012,copper)
      }
      const rad=.408
      const p=at(bay+a-.5,.52,.039),q=at(bay+b-.5,.52,.039)
      const high=t((a+b)*.5,.52+rad,.038),low=t((a+b)*.5,.52-rad,.034)
      const m=t((a+b)*.5,.52,.081)
      enamel(d,[p,m,high],[copper,0xffe2b0,brass])
      enamel(d,[q,m,high],[0x76463c,j%2?amber:copper,copper])
      enamel(d,[p,m,low],[0x623827,j%2?brass:copper,0x794128])
      enamel(d,[q,m,low],[brass,amber,j%2?brass:0x6d3539])
    }
    for(const [v,c,h] of [[0,brass,.043],[.981,copper,.027],[8.99,brass,.025]]){
      trace(-.5,.5,n,u=>t(u,v,.019),h,c)
    }
    for(const [r,c,w] of [[.012,copper,.045],[.061,0xffc073,.018]]){
      trace(-.5,.5,n,u=>t(u,arch(u)+.036,r),w,c,r>.04?'lamp':'metal')
    }
    trace(0,9,11,h=>t(-.5,h,.023),.056,copper)
    trace(0,9,11,h=>t(-.5,h,.068),.012,brass)
    // A stylised star with a split spear at the zenith of every bay.
    const y=2.43
    for(let j=0;j<12;j++){
      const p=(k,f,s)=>t(.459*f*sin(TAU*k/12),y+1.355*f*cos(TAU*k/12),s)
      const point=p(j,j===0?2.364:j%3?.538:.946,.065)
      enamel(d,[point,p(j+.5,.235,.084),t(0,y,.18)],[j%3?0x3e747c:brass,rim,0xffdc98])
      enamel(d,[point,p(j-.5,.235,.084),t(0,y,.18)],[j%3?0x23535e:copper,0x794135,j%2?amber:brass])
    }
    const x=bay*TAU/14
    d.at(0,0,0,x,()=>{
      cabochon(d,0,4.811,3.741,.104,.113,brass,0xffefd0,0x9f4732,12)
    })
    const h=bay*TAU/14
    for(let j=0;j<4;j++){
      const a=(j*.25-.5)*TAU/14+h,b=((j+1)*.25-.5)*TAU/14+h
      const p=(angle,rise,r)=>[sin(angle)*r,rise,cos(angle)*r]
      d.face([p(a,3.866,3.786),p(a,4.157,3.556),p(b,4.157,3.556),p(b,3.866,3.786)],0x241b26,'metal')
    }
  }
}

// The bar sign has very little depth to spare under the arch. A folded
// brass casting sits on each end of the existing stone face.
export function stardustCartouche(d) {
  for(const s of [-1,1]) {
    for(let k=0;k<3;k++){
      const w=.073,h=.51-.116*k,x=s*(1.139+.088*k)
      d.block(x,3.561-h*.5,0,w,h,.146,0x643b2b,'metal',.021)
      d.block(x,3.566-h*.47,.082,.026,h*.89,.022,brass,'metal')
    }
    d.block(s*1.332,3.517,0,.318,.079,.106,copper,'metal',.02)
    cabochon(d,s*1.41,3.556,.059,.079,.097,brass,mist,jade,12)
    for(let j=0;j<5;j++){
      const x=.253+j*.151
      d.block(x*s,3.836,.041,.109,.053,.164,copper,'metal',.022)
      d.block(x*s,3.852,.126,.031,.024,.019,0xffca71,'lamp')
    }
  }
  cabochon(d,0,3.862,.138,.13,.085,brass,mist,ink,14)
}
