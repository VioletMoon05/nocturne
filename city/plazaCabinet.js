import { sin, cos, tint, TAU } from './draft.js'
import { paint } from './lapidary.js'
import { flower } from './shopStock.js'

const pair=[-1,1],gold=0xffc17e,peach=0xff9985,ruby=0xd53c53,cream=0xffe2b7
const jade=0x235455,pine=0x172637,bronze=0x9e5841,leaf=0x648c57,bottle=0x175352

// The florist displays stay entirely behind the working glass. Each bloom
// uses the same folded petals as its smaller sister in the original vases.
function plinth(d,x,width,h,hue){
  d.block(x,0,0,width,h,.386,hue,'stone',.049)
  for(const y of [.019,h-.033]){
    d.block(x,y,0,width+.017,.015,.397,bronze,'metal',.053)
    d.panel(x,y+.004,.201,width-.111,.006,gold)
  }
  for(const s of pair)d.panel(x+s*(width*.5-.093),.038,.195,.009,h-.084,gold)
}

function urn(d,x,h,col){
  const profile=[[0,.163],[.046,.177],[.077,.122],[.146,.079],[.281,.179],[.397,.211],[.433,.214]]
  const at=(j,i)=>[x+profile[j][1]*cos(i*TAU/16),h+profile[j][0],profile[j][1]*sin(i*TAU/16)]
  for(let j=0;j<6;j++){
    for(let i=0;i<16;i++){
      const c=j===0||j===5?gold:j===2?bronze:col
      const reflected=.827+.431*cos(i*.974)+.631*cos(i*1.823)**6
      paint(d,[at(j,i),at(j,i+1),at(j+1,i+1),at(j+1,i)],
        [tint(c,.774*reflected),tint(c,.489*reflected),tint(c,.927*reflected),tint(c,1.391*reflected)],'metal')
    }
  }
  d.disc(x,h+.416,0,.202,.202,bottle,'stone',16)
  for(const s of pair){
    const eye=[[.153,.306],[.254,.433],[.286,.378],[.211,.286],[.119,.237]]
    d.chain(eye.map(([u,v])=>[x+s*u,h+v,0]),.012,gold,'metal',5)
  }
}

function frond(d,start,tip,bulge,w,col){
  const [x,y,z]=start,l=tip[0]-x,h=tip[1]-y,unit=w/Math.hypot(l,h)
  const p=(t,k)=>[x+l*t+k*h*unit,y+h*t-k*l*unit+bulge*sin(t*Math.PI),z+t*(tip[2]-z)+.021*sin(t*Math.PI)-.016*Math.abs(k)]
  const a=p(.337,0),b=p(.727,0)
  for(const s of pair){
    const c=p(.31,s),e=p(.66,s*.704)
    const tintA=tint(col,s>0?.66:1.137),shine=tint(col,2.031)
    paint(d,[start,a,c],[tint(col,.356),shine,tintA])
    paint(d,[a,b,e,c],[shine,shine,col,tintA])
    paint(d,[b,tip,e],[shine,tint(col,.659),col])
  }
}

function bouquet(d,x,h,width,drop,palette){
  const base=[x,h+.392,-.018]
  for(let j=0;j<9;j++){
    const t=j/4-1
    const tip=[x+width*t,h+.724+drop*(1-t*t)+.096*cos(7.2*j),-.032+.092*sin(j*3.43)]
    const c=palette[j%palette.length]
    d.rod(base,tip,.009,bottle,'stone',4)
    const [l,v,z]=tip,s=(j%2?1:-1)*Math.sign(t||1)
    frond(d,base,[l+.107*s,v+.091,z-.057],.066,.049,j%3?leaf:jade)
    flower(d,tip,1.041+.247*cos(2.9*j),.591*t,.083+.021*cos(j*2.31),tint(c,1.381))
  }
  for(const s of pair){
    frond(d,base,[x+(width+.043)*s,h+.517,.089],.063,.076,leaf)
    frond(d,base,[x+(width-.051)*s,h+.403,.118],.112,.059,jade)
  }
}

function easel(d,x,y,j){
  d.block(x,y+.012,.136,.172,.071,.062,bronze,'metal',.01)
  d.print(j,x,y+.018,.171,.167,.061,tint(cream,1.571))
}

function bridal(d){
  // Repeated line of the fan in the transom, seen here in gold wire
  // behind a large urn. The folding silk screen stops shy of the light.
  const glider=(i,y)=>[1.134*(i/14-1),y,-.184+.051*sin(i*1.703)]
  for(let i=0;i<28;i++){
    const f=(u,y)=>glider(u,y)
    const col=tint(0x801438,.756+.406*cos(i*1.703))
    paint(d,[f(i,0),f(i+1,0),f(i+1,2.638),f(i,2.638)],[tint(col,.61),tint(col,.43),tint(col,1.617),tint(col,2.032)])
  }
  const arc=(i,r)=>[r*cos(i*Math.PI/24),.927+r*sin(i*Math.PI/24),-.098]
  for(const r of [.942,.991]){
    const points=Array.from({length:25},(_,i)=>arc(i,r))
    d.chain(points,.012,r>.97?gold:bronze,'metal',5)
    for(const s of pair)d.rod([s*r,.026,-.098],[s*r,.927,-.098],.012,bronze,'metal',5)
  }
  for(let i=1;i<24;i++){
    const p=arc(i,.973)
    d.rod([0,.344,-.094],p,.006,bronze,'metal',4)
    if(i%2)d.ball(...p,.022,.022,.012,tint(cream,2.447),'metal',5)
  }
  plinth(d,0,.792,.348,jade)
  urn(d,0,.348,jade)
  bouquet(d,0,.348,.627,.477,[ruby,peach,cream])
  easel(d,.23,.348,2)
}

function byWire(d){
  // The stepped oxidised brass planters share one continuous ebony base.
  plinth(d,0,1.941,.167,pine)
  for(const s of pair){
    const x=s*.475,h=s>0?.501:.167
    if(s>0)d.at(x,.167,0,0,()=>plinth(d,0,.779,.334,jade))
    urn(d,x,h,s>0?bronze:jade)
    bouquet(d,x,h,.303,s>0?.254:.161,s>0?[cream,peach]:[ruby,peach])
    easel(d,x-.23,h,s>0?1:0)
  }
}

function orchids(d){
  plinth(d,0,1.325,.231,jade)
  urn(d,0,.231,bronze)
  const start=[0,.636,-.048]
  for(const s of pair){
    for(let j=0;j<7;j++){
      const a=j*.239
      frond(d,start,[s*(.211+.655*cos(a)),.493+.689*sin(a),.077*cos(j*2.19)],.191,.085,j%2?leaf:jade)
    }
    const stem=t=>[s*(.621*t+.267*t*t),.641+(s>0?1.192:.979)*sin(t*2.051),-.033+.093*sin(t*4.67)]
    const points=Array.from({length:13},(_,i)=>stem(i/12))
    d.chain(points,.012,tint(leaf,.734),'stone',5)
    for(let j=0;j<6;j++) {
      const a=.332+.126*j,off=s*(j%2?.079:-.056)
      const p=stem(a)
      const q=[p[0]+off,p[1]+(j%2?.136:-.109),p[2]+.043]
      d.rod(p,q,.008,leaf,'stone',4)
      flower(d,q,1.097+.247*cos(1.74*j),s*.234,.083+.014*sin(j*5),tint(j%3?cream:peach,1.448))
    }
  }
  easel(d,.452,.231,2)
}

export function plazaStock(d,subject){
  if(subject==='paper')byWire(d)
  else if(subject==='palm')orchids(d)
  else bridal(d)
}
