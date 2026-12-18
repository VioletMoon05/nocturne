import { HALF, cos, sin, random, tint } from './draft.js'
import { plaque } from './cellarPrint.js'
import { bridgeZ } from './river.js'

const rail=0x46323c,brass=0xd58a4d,gilt=0xffc974,dark=0x221c2a,
  warm=0xffb466,ice=0x86d7e2,shade=0x331f2a,indigo=0x1d4f60
const sides=[-1,1]

function fan(d,n,c){
  const p=(j,t,z=.239)=>{
    const a=Math.PI*j/12
    return [1.996*t*cos(a),3.133+1.478*t*sin(a),z]
  }
  for(let i=0;i<12;i++){
    const a=p(i,.37),b=p(i+1,.37)
    const q=p(i,1),s=p(i+1,1)
    const hot=tint(c,i%3===0?.243:.572)
    d.face([a,b,s,q],hot,'milk')
    d.face([[0,3.211,.239],a,b],tint(i%2?warm:c,1.197),'milk')
    d.ridge(a,q,.022,rail,'iron')
    d.ridge(a,b,.026,brass)
    if(n%3!==1) {
      const t=p(i+.5,.693,.257)
      d.face([a,t,b],i%2?brass:gilt,'brass')
    }
  }
  d.block(0,3.061,.246,4.077,.112,.166,dark,'iron')
  d.block(0,3.162,.294,4.061,.02,.109,gilt,'brass')
}

function shop(d,n,light){
  const r=random(82197+n)
  d.panel(0,.374,.139,4.073,2.699,tint(light,.74),'pane')
  for(let j=-3;j<=3;j++)d.panel(j*.577,.453,.153,.529,2.634,tint(light,.509+r()*.359),'pane')
  for(const s of sides){
    // Draped fabric gathered at a brass holdback and returned along
    // the wall. The folds alternate in value against the backlight.
    for(let i=0;i<5;i++){
      const x=t=>s*(1.985-.169*t)
      const y=t=>s*(1.989-.069*t)
      const k=(i%2===0?.302:.421)
      const hue=tint(n%2?indigo:0x682739,.613+.487*r())
      d.face([[x(i),3.081,.411],[x(i+1),3.081,.411],[y(i+1),1.613,k],[y(i),1.613,k]],hue,'cloth')
        d.face([[x(i)*1.016,.48,.397],[x(i+1)*1.016,.48,.397],[y(i+1),1.613,k],[y(i),1.613,k]],hue,'cloth')
    }
    d.block(1.799*s,1.571,.41,.379,.093,.09,brass,'brass')
    d.block(s*.773,.361,.224,.084,2.712,.134,rail,'oak')
    d.panel(s*.747,.344,.326,.023,2.729,brass,'brass')
    d.block(s*1.159,.693,.358,.733,.103,.207,rail,'oak')
    for(let j=-1;j<=1;j++){
      const x=s*1.155+.189*j,h=.27+.392*r()
      d.block(x,.792,.331,.114,h,.122,0x4d3442,'oak')
      d.panel(x,h+.581,.402,.093,.119,gilt,'brass')
    }
  }
  d.block(0,.369,.328,4.086,.291,.233,shade,'oak')
  d.block(0,.582,.446,4.113,.053,.117,brass,'brass')
  d.block(0,2.303,.261,4.063,.046,.133,dark,'iron')
  for(let j=-3;j<=3;j++)d.panel(j*.537,2.334,.251,.031,.742,dark,'iron')
  d.rod([0,2.626,.493],[0,3.242,.491],.018,rail,'brass',4)
  d.column(0,2.324,.495,.133,.32,tint(warm,1.293),'milk',.284,8)
  d.column(0,2.632,.495,.316,.082,brass,'brass',.081,8)
  d.column(0,2.297,.495,.141,.031,bronze(n),'brass',.127,8)
  if(n%2===1){
    d.block(0,.612,.397,1.377,.516,.331,bronze(n),'oak')
    d.block(0,1.108,.397,1.491,.083,.41,rail,'oak')
    for(let j=-2;j<=2;j++)d.panel(j*.272,.763,.568,.183,.248,brass,'brass')
    plaque(d,[11,15,10,6][n%4],0,1.302,.329,1.355,.334)
  }else{
    d.panel(0,.627,.287,.041,1.718,dark,'iron')
    for(const s of sides) {
      d.panel(s*.412,.628,.278,.626,.52,bronze(n),'oak')
      d.block(s*.077,1.231,.324,.051,.281,.072,gilt,'brass')
    }
  }
}

const bronze=n=>n%3===0?0x7e5040:n%3===1?0x174048:0x702333

// The covered shops follow the existing canopy line. Turn the edge
// over a small roll and hem each scallop with a separate silk binding.
function scallops(d,n){
  const count=n%4===1?19:23
  const stride=22.5*.907/count,col=n%4===1?0x7e2937:0x153f4f
  for(let i=0;i<count;i++){
    const x=(i+.5-count*.5)*stride
    const point=(t,k)=>{
      const a=sin(Math.PI*t),v=2.283+.041*a
      const bottom=2.959-.171*a
      return [x+(t-.5)*stride,k===2?3.017:bottom+.041*k,v+.012*k]
    }
    for(let j=0;j<4;j++){
      const a=j*.25,b=(j+1)*.25
      d.face([point(a,0),point(b,0),point(b,1),point(a,1)],0xb98e5e,'brass')
      d.face([point(a,1),point(b,1),point(b,2),point(a,2)],tint(col,j===3?.774:1),'cloth')
    }
    if(i%2===0){
      const u=stride*.423
      d.face([[x-u,3.207,2.245],[x+u,3.207,2.245],[x+u,4.291,.42],[x-u,4.291,.42]],
        tint(col,1.203),'cloth')
    }
  }
}
function parapet(d,c){
  // Bowed harp balustrade, separate from the shadow of the window.
  d.block(0,.024,2.738,4.497,.13,.183,rail,'iron')
  d.block(0,.871,2.733,4.497,.078,.121,brass,'brass')
  d.block(0,.941,2.736,4.478,.031,.134,gilt,'brass')
  for(let i=-2;i<=2;i++){
    const x=.891*i
    d.block(x,.147,2.713,.051,.753,.071,c,'iron')
    d.panel(x,.273,2.783,.097,.087,gilt,'brass')
    for(const s of sides) {
      const pt=[x+s*.42,.425,2.752]
      d.face([[x,.235,2.754],pt,[x,.67,2.749]],c,'enamel')
      d.ridge([x,.299,2.779],[x+s*.333,.851,2.776],.025,brass)
      d.ridge([x,.699,2.756],[x+s*.431,.418,2.761],.019,gilt)
    }
  }
}

function upper(d,n){
  const c=bronze(n),x=-11.25
  d.block(0,6.401,.293,22.497,.19,.452,c,'enamel')
  d.block(0,6.511,.477,22.463,.069,.18,brass,'brass')
  if(n%3===2){
    for(const s of sides) {
      d.block(s*6.563,6.529,.547,.217,1.166,.232,rail,'iron')
      d.block(s*5.267,6.529,.547,.188,1.166,.232,rail,'iron')
      for(let k=0;k<3;k++)d.block(s*(6.29-.366*k),6.871+.231*k,.511,4.078-.577*k,.103,.166,brass,'brass')
    }
    const id=n===2?4:n===8?6:n===11?13:n===14?2:1
    d.block(0,6.631,.427,8.571,1.858,.29,c,'oak')
    plaque(d,id,0,6.707,.581,8.394,1.687)
    for(const s of sides)d.block(4.239*s,6.592,.472,.098,1.868,.307,gilt,'brass')
    for(const h of [6.569,8.467])d.block(0,h,.473,8.581,.117,.319,gilt,'brass')
  }
  for(let i=0;i<5;i++) {
    const a=x+4.5*i
    d.block(a,.092,2.608,.212,.983,.367,c,'ashlar',.028)
    d.block(a,.962,2.582,.292,.097,.429,brass,'brass',.038)
    for(const s of sides)d.panel(a+s*.064,.196,2.817,.019,.596,brass,'brass')
    // Keep the balcony rail clear of the shipping office headers.
    const u=i*4.5-9
    const balcony=i%2===0&&(n%4!==0||n===0)
    if(balcony){
      d.block(u,4.593,.602,3.337,.067,.801,rail,'iron')
      d.block(u,5.031,.997,3.338,.059,.096,brass,'brass')
      for(let j=-4;j<=4;j++)d.panel(u+j*.391,4.655,.997,.058,.382,c,'iron')
    }
    if(balcony&&n%2===0){
      const z=1.173
      d.rod([u,4.649,.921],[u,4.737,z],.03,brass,'brass',5)
      d.rod([u,3.861,z],[u,4.749,z],.028,rail,'brass',5)
      d.column(u,3.589,z,.133,.292,gilt,'milk',.091,8)
      d.column(u,3.866,z,.17,.108,c,'iron',.026,8)
    }
  }
}

export function eastWindows(d,close){
  for(let i=0;i<15;i++){
    const z=-155+22.5*i
    d.at(327.043,3.693,z,-HALF,()=>{
      upper(d,i)
      if(i%2&&Math.abs(z-bridgeZ)>14)scallops(d,i)
      for(let j=0;j<5;j++){
        const n=i*5+j
        const c=[warm,0xf68956,0xffcc7b,0xe28447,0xf0b657,ice,0xff8951][(n+Math.floor(i/2))%7]
        const x=-9+4.5*j
        d.at(x,0,0,0,()=>{
          fan(d,n,c)
          shop(d,n,c)
        })
        // Fixed stonework on the bridge occupies the gallery at -86.
        if(Math.abs(z+x+86)>7)close.at(327.043,3.693,z+x,-HALF,()=>parapet(close,bronze(n)))
      }
    })
  }
}
