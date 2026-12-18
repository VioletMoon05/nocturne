import { cos, sin, TAU } from './draft.js'
import { enamel } from './opalGlass.js'
import { ROOF, WALK } from './navigation.js'

const jade=0x25767b,ink=0x101728,umber=0x664337,gold=0xc38957
const numbers=[
 [[1,2],[1,8],[1.4,9.3],[2.8,10],[4.2,10],[5.6,9.3],[6,8],[6,2],[5.6,.7],[4.2,0],[2.8,0],[1.4,.7],[1,2]],
 [[1.9,8.38],[4,10],[4,0]],
 [[1,7.73],[1.5,9.12],[2.7,10],[4.3,10],[5.52,9.27],[6,8],[5.72,6.6],[.78,0],[6.39,0]],
 [[1,9.96],[6,9.96],[3.14,5.71],[4.42,5.71],[5.6,5.08],[6,3.73],[6,2.12],[5.27,.73],[4,0],[2.61,0],[1.39,.71],[.88,1.79]],
 [[4.92,0],[4.92,9.76],[.572,3.29],[6.67,3.29]],
 [[6.18,10],[1.35,10],[1.35,5.72],[4.12,5.72],[5.42,5.04],[6,3.68],[6,2.12],[5.42,.81],[4,0],[2.61,0],[1.28,.71],[.86,1.79]],
 [[5.68,10],[1.31,4.18],[.88,2.63],[1.51,.74],[3.09,0],[4.42,.067],[5.72,.924],[6.13,2.44],[5.68,4.07],[4.43,5.03],[2.91,5.14],[1.65,4.59]],
 [[.81,10],[6.29,10],[2.19,0]],
 [[3.52,5.12],[1.53,6.41],[1.08,7.71],[1.47,9.03],[2.59,9.96],[4.21,9.96],[5.41,9.36],[5.95,8.19],[5.81,6.93],[5.01,5.93],[1.62,4.06],[1.01,3.12],[1,1.72],[1.49,.71],[2.64,0],[4.31,0],[5.61,.79],[6,1.91],[5.89,3.18],[5.32,4.01],[3.52,5.12]],
 [[1.32,0],[5.69,5.82],[6.12,7.37],[5.49,9.26],[3.91,10],[2.58,9.93],[1.28,9.08],[.87,7.56],[1.32,5.93],[2.57,4.97],[4.09,4.86],[5.35,5.41]]
]

// The two sides of the enamel number face the two panes of the lift door.
// Join the narrow strokes as ribbons, keeping them flush with the backing.
function number(d,x,key) {
  const path=numbers[key],color=0xeabc83
  const normal=([a,b],[c,e])=>{
    const len=Math.hypot(c-a,e-b)
    return [(b-e)/len,(c-a)/len]
  }
  let last
  for(let i=0;i<path.length;i++){
    const p=path[i],before=path[i-1]||p,after=path[i+1]||p
    const a=i?normal(before,p):normal(p,after)
    const b=i<path.length-1?normal(p,after):a
    const width=.0159/Math.max(.57,1+a[0]*b[0]+a[1]*b[1])
    const q=s=>[x+.05*(p[0]-3.5)+s*(a[0]+b[0])*width,.052*(p[1]-5)+s*(a[1]+b[1])*width,.022+i*.00021]
    const pair=[q(-1),q(1)]
    if(last)d.face([last[0],last[1],pair[1],pair[0]],color,'shade')
    last=pair
  }
}

function tablet(d,n) {
  const warm=n%4===0
  const color=warm?0xe3a360:0x489298
  // The cut stone bevel carries two slender rings of oxidised brass.
  const pt=(i,r,z)=>[r*sin(TAU*i/24),r*cos(TAU*i/24),z]
  for(let j=0;j<24;j++) {
    enamel(d,[pt(j,.707,.012),pt(j+1,.707,.012),pt(j+1,.578,.016),pt(j,.578,.016)],
      [umber,j<12?gold:jade,ink,j%2?0x28384c:0x3d3634])
    d.face([pt(j,.578,.016),pt(j+1,.578,.016),pt(0,0,.016)],0x101423,'shade')
    d.face([pt(j,.571,.018),pt(j+1,.571,.018),pt(j+1,.554,.018),pt(j,.554,.018)],gold,'metal')
  }
  number(d,-.308,Math.floor(n/10))
  number(d,.308,n%10)
  for(const s of [-1,1]){
    for(let j=0;j<5;j++){
      const u=.374-j*.172
      const p=[.732*s,u,.008],q=[s*(1.667-j*.103),u+.492,.008]
      const f=[1.014*s,u+.194,.014],g=[1.047*s,u+.119,.015]
      enamel(d,[p,f,g],[umber,color,ink])
      enamel(d,[g,f,q],[ink,color,j%2?jade:gold])
    }
    const p=(u,h)=>[u*s,h,.016]
    for(const flip of [-1,1]){
      const base=flip*.742
      const lead=[p(.061,base),p(.664,base+.068*flip),p(1.339,base+.573*flip)]
      const follow=lead.map(([x,y])=>[x,y+.026*flip,.016])
      for(const i of [1,2]){
        d.face([lead[i-1],lead[i],follow[i],follow[i-1]],umber,'shade')
      }
      for(let j=0;j<3;j++){
        const h=.362-.111*j
        d.panel(s*(.093+j*.082),flip>0?.812:-.812-h,.011,.034,h,j===0?color:umber,'shade')
      }
    }
    d.panel(s*1.626,-.993,.009,.048,1.823,umber,'metal')
    d.panel(s*1.626,.876,.012,.032,.171,color,'shade')
    d.panel(s*1.626,-1.173,.013,.052,.141,gold,'metal')
  }
}

export function shaftTiles(d) {
  // Maximum Z is 13.037. The travelling roof stays beyond 13.043, the
  // doors beyond 13.09. The upper landing opens through the final gap.
  d.block(0,.144,12.979,3.814,21.474,.062,ink,'marble')
  d.block(0,21.618,12.889,3.814,74.27,.242,ink,'marble')
  for(const s of [-1,1])for(const [x,w,c] of [[1.719,.073,umber],[1.797,.028,gold],[1.841,.014,jade]]){
    d.block(s*x,.173,13.018,w,95.542,.022,c,'metal')
  }
  for(let n=1;n<=31;n++){
    const y=WALK+(ROOF-WALK)*(n-1)/31+1.614
    d.at(0,y,13.01,0,()=>tablet(d,n))
  }
}
