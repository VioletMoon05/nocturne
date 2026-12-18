import { HALF, TAU, sin, cos, tint } from './draft.js'
import { lamp } from './ornament.js'
import { label } from './finishes.js'
import { fore, aft } from './opalWings.js'
import { enamel, blend, glassDrop, cabochon, aureole } from './opalGlass.js'

const gold=0xe0a256,pearl=0xffdfa5,tea=0x72402e,onyx=0x101726
const jade=0x88ebdf,lagoon=0x245766,claret=0xdd3653,rose=0xff9761
const sides=[-1,1]

// At night the hotel's luna moth is lit through the back of a pleated
// bronze casting. The veins radiate out from the hinge of each wing.
// Both wings have a separate tail, raised margins and an opal eyespot.
function mothWing(d,s,hind) {
  const points=(hind?aft:fore).map(([x,y,z])=>[s*x,y,z])
  const eye=hind?[s*1.48,-.503,.724]:[s*1.839,1.42,.882]
  for(let j=0;j<points.length-1;j++){
    const a=points[j],b=points[j+1],m=blend(a,b,.5,.08)
    const p=blend(eye,a,.768,.016),q=blend(eye,b,.768,.016)
    const l=blend(eye,a,.539,-.036),r=blend(eye,b,.539,-.036)
    const dark=hind?0x6b1932:0x17354d
    const medium=hind?0xf44365:0x2ccac5
    const light=hind?0xffb469:0xc4f9dc
    enamel(d,[eye,l,r],[light,medium,dark])
    enamel(d,[p,l,r,q],[dark,tint(medium,.71),light,tint(medium,1.42)])
    enamel(d,[a,p,m],[tea,0xf0804b,pearl])
    enamel(d,[m,p,q],[pearl,gold,0x813328])
    enamel(d,[m,b,q],[0xd87a4b,0x4e2031,0xe75a48])
    d.rod(a,b,.053,tea,'metal',6)
    d.rod(blend(a,a,0,.041),blend(b,b,0,.041),.022,pearl,'shade',5)
    d.rod(p,q,.022,onyx,'metal',4)
    d.rod(eye,l,.025,tea,'metal',5)
    d.rod(l,p,.026,j%2?gold:tea,'metal',4)
    if(j>0&&j<points.length-2) {
      const k=blend(p,q,.52,.098)
      d.rod(k,m,.022,pearl,'shade',4,.002)
      d.ball(...k,.032,.032,.037,j%2?pearl:jade,'lamp',5)
    }
  }
  const [x,y,z]=eye,r=hind?.412:.48
  for(let j=0;j<24;j++){
    const p=(k,l,a)=>[x+s*l*r*sin(TAU*k/24),y+l*r*cos(TAU*k/24),z+.117+a]
    const inner=p(j,.698,.013),q=p(j+1,.698,.013),a=p(j,1,0),b=p(j+1,1,0)
    enamel(d,[inner,q,b,a],[0x792734,0x151d37,0x102230,j%2?gold:0x5b372c])
    d.rod(a,b,.017,pearl,'shade',4)
    if(j%3===0)d.rod(inner,p(j,1.257,.028),.031,gold,'shade',4,.004)
  }
  cabochon(d,x,y,z+.153,r*.679,r*.691,gold,hind?jade:0xff7258,hind?lagoon:0x6a1938)
  if(!hind)return
  // Swept tails narrow toward the sill. A pin and bead terminate each.
  const row=[[1.393,-.924,.566,.251],[1.61,-1.302,.598,.177],[1.663,-1.685,.569,.102],
    [1.517,-2.02,.612,.064],[1.28,-2.216,.67,.01]]
  let prev
  for(const [x,y,z,w] of row) {
    const a=[s*(x-w),y,z],b=[s*(x+w),y,z],k=[x*s,y,z+.121]
    if(prev) {
      enamel(d,[prev.a,a,k,prev.k],[gold,tea,rose,claret])
      enamel(d,[prev.k,k,b,prev.b],[rose,pearl,tea,0x742231])
      d.rod(prev.a,a,.032,gold,'metal',5)
      d.rod(prev.b,b,.024,pearl,'shade',4)
    }
    prev={a,b,k}
  }
  glassDrop(d,1.28*s,-2.381,.7,.141,.39,jade,lagoon)
}

function luna(ctx,d) {
  d.at(5.52,12.139,14.634,0,()=>{
    d.block(0,-1,-.853,.359,4.694,.851,onyx,'metal',.05)
    for(const s of sides){
      for(const [x,y,z] of [[1.48,-.503,.66],[2.49,1.878,.416],[2.876,2.934,.581]]){
        d.rod([0,.193,-.384],[s*x,y,z],.084,tea,'metal',7,.051)
        d.rod([s*x,y,-1.28],[s*x,y,z],.052,onyx,'metal',6)
      }
      mothWing(d,s,true)
      mothWing(d,s,false)
      const antenna=[]
      for(let j=0;j<=10;j++){
        const t=j/10
        antenna.push([s*(.067+.149*t+.502*t*t),.445+1.43*t-.173*t*t,.815+.201*t])
      }
      d.chain(antenna,.029,gold,'shade')
      d.rod(antenna[6],antenna[10],.021,pearl,'shade',5,.062)
      d.ball(...antenna[10],.071,.079,.071,pearl,'lamp',7)
    }
    const rhomb=(y,w,h,z,c)=>glassDrop(d,0,y,z,w,h,c,tea)
    d.rod([0,-.982,.668],[0,.594,.789],.047,tea,'metal',9,.189)
    cabochon(d,0,.123,.886,.274,.433,gold,pearl,0xa1422b)
    for(let i=0;i<4;i++)rhomb(-.356-i*.179,.334-i*.057,.197,.861-i*.029,i%2?gold:pearl)
    rhomb(.581,.246,.319,.909,jade)
    lamp(ctx,...d.world(0,.364,1.083),0xff8e48,2.716,.211)
    aureole(d,0,.853,1.42,8.22,7.11,0xf68752,.065)
  })
}

// Fits the existing bowed hoods. The z coordinate is the actual sag of the
// hood, so the ruby bezel touches its rim all the way to the two consoles.
function portico(ctx,d) {
  const p=(j,r=2.36,k=0)=>{
    const t=HALF*j/24
    return [r*sin(t),r*cos(t),.277+1.068*(1.42+.661*cos(t))+k]
  }
  for(let j=-24;j<24;j++){
    const a=p(j,2.374),b=p(j+1,2.374),l=p(j,2.537,-.014),r=p(j+1,2.537,-.014)
    enamel(d,[a,b,r,l],[j%2?0xd02a3e:claret,0xff8065,0x54202c,0x942132])
    d.rod(a,b,.018,tint(0xffba69,1.49),'shade',4)
    d.rod(l,r,.039,gold,'metal',5)
    d.rod(p(j,2.28,.021),p(j+1,2.28,.021),.013,gold,'shade',4)
    const m=p(j+.5,2.443,.034)
    d.ball(...m,.034,.034,.038,tint(pearl,2.174),'lamp',5)
    if(j%4===0&&j!==-24) {
      const a=p(j,2.514,.021),b=p(j,2.768,.008)
      d.rod(a,b,.062,tea,'metal',6,.015)
      d.rod(p(j,2.535,.071),p(j,2.747,.021),.022,j%8?gold:jade,'shade',4,.008)
    }
  }
  for(const s of sides){
    const x=s*2.262
    const contour=[]
    for(let i=0;i<=9;i++){
      const t=i/9
      contour.push([x,-.128-.552*(1-t)**2,.485+1.453*t])
    }
    d.chain(contour,.041,gold,'metal')
    cabochon(d,x,-.063,2.069,.177,.198,gold,jade,lagoon,12)
    for(let j=-1;j<=1;j++){
      const w=x+j*.089,h=.362-Math.abs(j)*.107
      d.rod([w,-.141,2.071],[w,-h,2.071],.013,gold,'metal',4)
      glassDrop(d,w,-h-.068,2.075,.053,.186,pearl)
    }
    lamp(ctx,...d.world(x,-.146,2.224),0xff8755,1.562,.223)
  }
  for(const s of sides){
    for(let i=0;i<4;i++){
      const a=[s*.067,2.328,2.612],x=s*(.303+i*.152),h=2.957-.106*i
      const b=[x,h,2.502],c=[x+s*.159,h-.137,2.516]
      enamel(d,[a,b,c],[0x54302c,i%2?jade:pearl,i%2?lagoon:0x9a4636])
      d.rod(a,b,.021,gold,'metal',4)
      d.rod(b,c,.019,gold,'shade',4)
    }
  }
  cabochon(d,0,2.46,2.618,.249,.344,gold,jade,lagoon)
  lamp(ctx,...d.world(0,2.519,2.847),0xff8852,1.898,.238)
}

// Drape the two return windows in claret velvet. The crown is grouped
// with the glass, so the glowing transom never detaches from its mullions.
function salon(ctx,d,side) {
  for(const s of sides) {
    let prev
    for(let j=0;j<=14;j++){
      const t=j/14
      const x=s*(1.339-.775*t),z=-.104+.049*cos(6*Math.PI*t)
      const row=[[x,5.224,z],[.166*s+.875*x,4,z-.044],[.949*s+.277*x,1.986,z-.016],[.636*s+.521*x,.537,z-.053]]
      if(prev)for(let k=1;k<4;k++){
        const pts=[prev[k-1],row[k-1],row[k],prev[k]]
        d.face(s>0?pts:pts.reverse(),tint(0x9b1e3b,.63+.357*sin(t*TAU*3)),'velvet')
      }
      prev=row
    }
    for(let j=0;j<7;j++){
      const x=s*(j*.173+.084)
      const b=4.365-.203*j
      d.rod([x,b,.22],[x,5.079,.22],.023,j%2?tea:gold,'metal',5)
      d.rod([x,5,.255],[x,b,.255],.01,rose,'shade',4)
      glassDrop(d,x,b-.066,.264,.121,.264,j%2?gold:jade)
    }
    d.rod([s*1.243,5.071,.251],[0,3.627,.251],.056,tea,'metal',6)
    d.rod([s*1.243,4.947,.288],[0,3.522,.288],.021,gold,'shade',4)
  }
  cabochon(d,0,3.609,.295,.193,.274,gold,pearl,tea)
  label(d,side>0?'HOTEL':'NOCTURNE',0,5.558,.201,side>0?1.917:2.477,.689,0xfbc77e)
  lamp(ctx,...d.world(0,3.431,.521),0xf69449,2.773,.165)
}

export function opalHotel(ctx,d,section=draw=>draw()) {
  section(()=>luna(ctx,d))
  for(const s of sides){
    section(()=>d.at(s*5.52,3.624,13.061,0,()=>portico(ctx,d)))
    section(()=>d.at(s*10.069,0,12.973,0,()=>salon(ctx,d,s)))
    section(()=>{
      const x=s*8.286
      for(let j=-2;j<=2;j++){
        const u=x+j*.119,b=4.188+.24*Math.abs(j),h=6.973-.44*Math.abs(j)
        d.block(u,b,13.97,.107,h,.296,tea,'metal',.023)
        const c=j?j%2?0x9f4f38:0xfcb360:jade
        enamel(d,[[u-.023,b,14.124],[u+.023,b,14.124],[u+.023,b+h,14.124],[u-.023,b+h,14.124]],
          [c,c,tint(c,.196),tint(c,.234)])
        glassDrop(d,u,b-.132,14.112,.088,.329,c)
      }
    })
  }
}
