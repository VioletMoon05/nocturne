import { TAU, cos, sin, tint } from './draft.js'

const ebony=0x152738,oxide=0x347274,honey=0xffbf63,brass=0xe3964c,copper=0x9a5838,seal=0x311d29
const sides=[-1,1]

// Short hexagonal lanterns on the two end returns. The original perch
// height and optical centre are retained, so the chart stays visible when
// the player steps right up to the stone. Each prism has its own glass UV.
export function beaconLamp(d,x) {
  d.at(x,0,0,0,()=>{
    for(const [y,h,r,t,col] of [
      [.184,.029,.252,.251,ebony],[.212,.062,.246,.231,copper],
      [.273,.021,.234,.227,brass],[1.203,.04,.222,.237,copper],
      [1.241,.011,.237,.24,brass],[1.251,.076,.239,.235,ebony],
      [1.325,.035,.234,.251,copper],[1.357,.037,.251,.256,brass],
      [1.393,.028,.235,.214,ebony],[1.421,.029,.213,.179,copper],
      [1.447,.011,.182,.177,brass],[1.458,.022,.178,.17,seal],
      [1.478,.012,.172,.176,honey],[1.737,.014,.202,.203,brass],
      [1.749,.018,.208,.212,seal],[1.767,.011,.214,.219,honey],
      [1.777,.025,.231,.232,copper],[1.802,.014,.23,.229,brass],
      [1.816,.036,.228,.168,oxide],[1.849,.023,.17,.097,copper],
      [1.872,.023,.096,.074,ebony],[1.895,.008,.081,.078,brass],
      [1.902,.026,.078,.052,copper],[1.927,.017,.056,.034,brass],
      [1.944,.025,.026,.026,ebony],[1.968,.053,.048,.009,honey]
    ])d.column(0,y,0,r,h,col,col===ebony||col===oxide?'enamel':'brass',t,12,TAU/24)
    for(let j=0;j<8;j++){
      const a=j*TAU/8,b=(j+1)*TAU/8
      const p=(k,y,offset=0)=>{
        const r=.169+.025*(y-1.483)/.257+offset
        return [r*sin(k),y,r*cos(k)]
      }
      const side=(u,v,o=.007)=>{
        const A=p(a,v,o),B=p(b,v,o)
        return [A[0]+u*(B[0]-A[0]),v,A[2]+u*(B[2]-A[2])]
      }
      d.face([p(a,1.485),p(b,1.485),p(b,1.739),p(a,1.739)],0xffffff,'globe',
        [[0,0],[1,0],[1,1],[0,1]])
      // A folded tulip motif clips the shade into the main cage.
      d.rod(p(a,1.478,.004),p(a,1.748,.007),.0085,copper,'brass',6,.0112)
      d.rod(p(a,1.474,.011),p(a,1.742,.014),.0026,honey,'brass',5)
      for(const s of sides){
        const q=s>0?1:0
        d.rod(side(q,1.717),side(.5,1.631),.0043,ebony,'iron',4)
        d.rod(side(q,1.706,.012),side(.5,1.627,.012),.0027,brass,'brass',4)
        d.rod(side(q,1.491),side(.5,1.536),.0053,copper,'brass',4)
        d.rod(side(.5,1.535),side(.5+.178*s,1.483),.0035,brass,'brass',4)
      }
      d.rod(side(.5,1.632),side(.5,1.741),.0037,copper,'brass',4)
      d.rod(side(.5,1.659),side(.5,1.661,.018),.012,oxide,'enamel',8,.008,true)
      d.rod([.218*sin(a),1.817,.218*cos(a)],[.086*sin(a),1.879,.086*cos(a)],.0048,brass,'brass',5)
      const pin=h=>[.224*sin(a),h,.224*cos(a)]
      d.rod(pin(1.389),pin(1.408),.008,seal,'iron',6,.009,true)
    }
    for(let i=0;i<4;i++)d.at(0,0,0,i*TAU/4,()=>{
      const front=i%2?.232:.207
      const span=i%2?.269:.32
      d.panel(0,.284,front+.001,span,.913,ebony,'enamel')
      for(const h of [.307,1.171])d.block(0,h,front+.004,span-.012,.012,.011,brass,'brass')
      for(const s of sides) {
        d.block(s*(span*.5-.018),.311,front+.004,.011,.869,.012,brass,'brass')
        d.button(s*(span*.5-.041),1.147,front+.008,.0077,brass)
      }
      const emblem=(w,h,z,c)=>d.face([[-w,.699,z],[0,.699-h,z],[w,.699,z],[0,.699+h,z]],c,'brass')
      emblem(.093,.309,front+.009,copper)
      emblem(.077,.285,front+.012,brass)
      emblem(.065,.257,front+.014,ebony)
      const tip=[0,.702,front+.046]
      for(const s of sides)for(const k of sides)d.face([[.054*s,.7,front+.018],[0,.7+k*.216,front+.018],tip],s*k>0?brass:copper,'brass')
      for(let j=-3;j<=3;j++)d.block(.031*j,1.267,.221-.0041*j*j*.5,.009,.043,.015,copper,'brass')
    })
  })
}

// Hand-hung shipping prints. Small ripples in the wheat paste are enough
// to catch a raking light but keep all four corners seated in the frame.
export function dispatch(d,x,u) {
  const w=1.261,h=2.377
  const p=(i,j)=>{
    const s=i/10,v=j/16
    const r=.0041*sin(6.19*s+2.4*v)+.0017*sin(48.11*s-7.65*v)+.0021*cos(s*14+6*v)
    return [x+w*(s-.5),.889+h*v,-.334+r*sin(s*Math.PI)*sin(v*Math.PI)]
  }
  const ink=(i,j)=>[(u+.012+.976*i/10)/3,.008+.984*j/16]
  for(let i=0;i<10;i++)for(let j=0;j<16;j++)
    d.face([p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],0xffffff,'bill',
      [ink(i,j),ink(i+1,j),ink(i+1,j+1),ink(i,j+1)])
  d.block(x,.814,-.389,1.374,2.492,.082,seal,'oak',.027)
  for(const s of sides) {
    const a=x+s*.662
    d.block(a,.832,-.328,.032,2.464,.092,copper,'brass',.009)
    d.block(a,.846,-.281,.011,2.416,.011,honey,'brass',.003)
    for(const y of [.923,1.496,2.072,2.664,3.212]){
      const k=x+s*.638
      d.button(k,y,-.289,.012,seal,'iron',10)
      d.button(k,y,-.281,.008,brass,'brass',8)
      d.rod([k-.004,y-.002,-.275],[k+.004,y+.002,-.275],.0014,seal,'iron',4)
    }
    d.rod([x+s*.568,3.294,-.319],[x+s*.568,3.319,-.234],.017,copper,'brass',6)
    for(const y of [.907,3.249]){
      const k=x+s*.569,t=y<1?1:-1
      d.face([[k-s*.058,y,-.319],[k+s*.062,y,-.319],[k+s*.062,y+t*.121,-.319]],t>0?copper:brass,'brass')
      d.button(k+s*.037,y+t*.023,-.318,.008,honey,'brass',8)
    }
  }
  for(let i=0;i<2;i++)d.block(x,.867+i*2.397,-.306,1.259,.014,.032,tint(honey,i?.573:.839),'brass')
}
