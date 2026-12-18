import { cos, sin, TAU, tint } from './draft.js'
import { enamel, glassDrop } from './opalGlass.js'

const bronze=0x6f392d,brass=0xbc7b4c,peach=0xfaab65,pearl=0xffde9c
const lake=0x285265,moss=0x305151,claret=0x663045,onyx=0x191929
const pair=[-1,1]

// The five transoms are one continuous lunar cycle. Temper the warm
// panes so that the strip of light on the bottles stays the brightest line.
function moon(d,x,w,phase){
  const y=3.332+w*.125,r=.024+w*.158
  const point=(a,k=1,z=0)=>[x+r*cos(a)*k,y+r*sin(a)*k,.093+z]
  const q=(s,z)=>[x+r*s[0],y+r*s[1],.093+z]
  const wax=cos(phase*1.16)
  const side=phase<0?-1:1
  const n=18
  for(let i=0;i<n;i++){
    const semicircle=t=>[cos(t*Math.PI/n-Math.PI*.5),sin(t*Math.PI/n-Math.PI*.5)]
    const a=semicircle(i),b=semicircle(i+1)
    const p=(u,l)=>q([side*l*u[0],u[1]],.048-.014*u[1]*u[1])
    // Stop at the pole exactly once. At each end the cut becomes a triangle.
    const strip=(m,t,lit)=>{
      if(Math.abs(t-m)<.0001)return
      const left=p(a,m),right=p(a,t),top=p(b,m),end=p(b,t)
      const c=lit?[peach,pearl,peach,brass]:[lake,onyx,moss,claret]
      if(i!==0)enamel(d,[left,right,end],[c[0],c[1],c[2]])
      if(i!==n-1)enamel(d,[left,end,top],[c[0],c[2],c[3]])
    }
    strip(-1,-wax,false)
    strip(-wax,1,true)
  }
  const turns=24
  const rim=(j,k,h)=>point(j*TAU/turns,k,h)
  for(let j=0;j<turns;j++){
    const a=rim(j,.981,.043),b=rim(j+1,.981,.043)
    const c=rim(j+1,1.134,-.003),e=rim(j,1.134,-.003)
    enamel(d,[a,b,c,e],[brass,peach,j%3?bronze:claret,onyx])
    d.rod(a,b,.008,bronze,'metal',4)
    if(j%2)continue
    const tip=rim(j+.5,1.244,.009)
    enamel(d,[e,c,tip],[bronze,lake,peach])
  }
  for(const s of pair){
    const end=x+.37*w*s
    for(let j=0;j<3;j++){
      const o=rim((s<0?12:0)+s*(j-1)*1.096,1.141,.009)
      const h=y+(1-j)*r*.463
      const v=[end-(j%2?0:.032*s),h,.088]
      d.rod(o,v,.009,brass,'metal',5)
    }
  }
  d.rod([x,y+1.116*r,.085],[x,3.498+.314*w,.063],.012,bronze,'metal',5)
}

export function lunarCabinet(d,openings) {
  for(const [j,[x,w]] of openings.entries()){
    moon(d,x,w,j-2)
    const h=3.721+.34*w
    const top=4.99+.31*cos((j-2)*1.51)
    const width=w*.429
    // Dark half-oval spandrels return to the onyx surface behind the
    // arches. Only the narrow ribs catch light at the top of each bay.
    for(const s of pair){
      const t=(i,k=0)=>[x+s*width*i,h+.206-.346*i*i+k,.388]
      const p=(i,k=0)=>[x+s*width*i,top-.479*i+k,.417]
      for(let i=0;i<5;i++){
        const a=i/5,b=(i+1)/5
        enamel(d,[t(a),t(b),p(b),p(a)],[onyx,moss,onyx,i%2?0x2f283c:0x33233a])
        d.rod(t(a),t(b),.013,bronze,'metal',4)
        d.rod(p(a),p(b),.018,brass,'metal',5)
        const v=.146+i*.184
        d.rod(t(v),p(v),.01,i%2?moss:bronze,'metal',4)
      }
      d.rod(t(1),p(1),.013,bronze,'metal',5)
    }
    glassDrop(d,x,top-.122,.449,.118,.34,brass,onyx)
  }
  for(const x of [1.747,3.924,4.993,7.562,9.487,11.656]){
    for(const s of pair){
      d.rod([x+.046*s,1.184,.415],[x+.046*s,5.806,.415],.013,bronze,'metal',6)
      const p=(u,h)=>[x+u*s,h,.446]
      d.chain([p(.052,4.102),p(.151,4.624),p(.07,5.34)],.015,brass,'metal',5)
      enamel(d,[p(.057,4.403),p(.135,4.624),p(.07,4.982)],[onyx,bronze,brass])
    }
    for(const h of [1.952,2.671,5.357,5.447])d.block(x,h,.421,.123,.03,.069,brass,'metal',.013)
  }
  for(const [y,h,depth,color] of [[5.489,.022,.429,bronze],[5.552,.076,.451,onyx],[5.628,.04,.463,brass]]){
    d.block(6.711,y,(depth-.092)*.5,10.079,h,depth+.092,color,'metal',.019)
  }
}

// An opaline moth clasp sits above the rear velvet, in the same palette
// as the larger moth on the hotel. The rest of the arch stays in shadow.
export function clasp(d){
  const crown=4.363
  const head=(a,t=0)=>[cos(a)*(1.508+t),crown+sin(a)*(1.556+t),.157]
  for(let i=0;i<28;i++){
    const a=i*Math.PI/28,b=(i+1)*Math.PI/28
    d.rod(head(a),head(b),.022,bronze,'metal',5)
    if(i%2===0){
      const p=head(a,.09),q=head(b,.09),u=head((a+b)*.5,.037)
      enamel(d,[p,q,u],[bronze,claret,brass])
    }
  }
  for(const s of pair){
    const x=s*1.508
    d.column(x,.218,.158,.023,4.143,bronze,'metal',.026,6)
    for(const y of [.377,1.164,3.986,4.292])d.column(x,y,.158,.039,.067,brass,'metal',.036,8)
    const p=(u,v,k=0)=>[s*u,v+6.145,.204+k]
    const hue=tint(lake,1.473)
    const o=p(.032,0,.04)
    const outline=[[.041,.038],[.338,.209],[.614,.253],[.533,.028],[.421,-.094],[.248,-.127],[.121,-.213],[.097,-.061]]
    for(let i=1;i<outline.length;i++){
      const a=p(...outline[i-1]),b=p(...outline[i])
      enamel(d,[o,a,b],[bronze,i%2?hue:claret,i%2?brass:moss])
      d.rod(a,b,.017,brass,'metal',5)
      d.rod(o,b,.008,bronze,'metal',4)
    }
    const eye=p(.418,.119,.024)
    glassDrop(d,...eye,.089,.133,peach,claret)
    d.rod(p(.029,.047,.056),p(.098,.218,.014),.009,brass,'metal',4)
  }
  glassDrop(d,0,6.157,.237,.147,.38,peach,claret)
}
