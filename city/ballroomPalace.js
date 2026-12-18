import { TAU, sin, cos, tint } from './draft.js'
import { runner } from './livery.js'
import { enamel, blend, glassDrop, cabochon, aureole } from './opalGlass.js'
import { lamp } from './ornament.js'
import { waltz } from './ballroomWaltz.js'

const bronze=0x875136, gold=0xe5a65e, pearl=0xffde9e, shade=0x131729
const ocean=0x1e535d, blue=0x4fc6ea, ice=0xabeee5
const stride=(53.798-37.436)/4

// Faceted silk returns over a hanging baton instead of a flat strip on the
// pier. Recess the outer edge so it sits between the two bronze moldings.
function standard(d) {
  const p=(j,k)=>{
    const u=(j-6)/6,x=.221*u
    const z=.981+.039*sin(2*TAU*u+.85+k*.151)-u*u*.021
    const y=[5.594,5.158,4.838,4.117,3.921,3.723,3.279][k]+.32*(k>2?Math.abs(u):0)
    return [x,y,z]
  }
  d.rod([-.292,5.609,.965],[.292,5.609,.965],.037,gold,'metal',8)
  for(let i=0;i<12;i++)for(let k=0;k<6;k++){
    const a=p(i,k),b=p(i+1,k),c=p(i+1,k+1),l=p(i,k+1)
    const color=k===3||k===1?gold:i%11===0?bronze:0x842342
    d.face([l,c,b,a],tint(color,.922+.391*sin(TAU*i/3)),'velvet',[[i/5,k/3],[(i+1)/5,k/3],[(i+1)/5,(k+1)/3],[i/5,(k+1)/3]])
  }
  cabochon(d,0,4.55,1.042,.159,.251,gold,pearl,0x562939)
}

function coronet(d) {
  for(const s of [-1,1]){
    const points=[
      [s*.413,8.386,1.129],[s*.549,8.582,1.154],[s*.576,8.972,1.279],
      [s*.387,8.811,1.241],[s*.328,8.559,1.229],[s*.083,8.283,1.153]
    ]
    for(let j=0;j<5;j++){
      const m=[s*.268,8.369,1.308]
      enamel(d,[m,points[j],points[j+1]],[0x955334,0x432a39,j%2?gold:0xf5cf74])
    }
    d.chain(points,.026,gold,'metal',5)
    d.rod([s*.242,6.409,.848],[s*.242,7.946,.848],.027,bronze,'metal')
    d.rod([s*.297,6.473,.844],[s*.297,7.946,.844],.011,gold,'shade',4)
    for(const y of [.731,1.353,5.451,5.512])d.rod([s*.216,y,.937],[s*.319,y,.937],.018,gold,'metal',5)
  }
  for(let i=-2;i<=2;i++) {
    const x=i*.09,b=6.527+Math.abs(i)*.262
    const h=7.853-b
    d.block(x,b,.826,.079,h,.087,i%2?0x61302b:0x1c3b57,'marble',.007)
    enamel(d,[[x-.018,b,.877],[x+.018,b,.877],[x+.018,b+h,.877],[x-.018,b+h,.877]],
      [0x192439,ocean,i%2?gold:ice,i%2?ice:gold])
    glassDrop(d,x,b-.074,.879,.068,.181,i%2?gold:ice,ocean)
  }
  d.rod([0,8.246,.894],[0,8.246,1.12],.177,bronze,'metal',10,.206,true)
  cabochon(d,0,8.246,1.133,.185,.224,gold,ice,ocean)
  for(const y of [6.107,8.037,9.383]) {
    const z=y>9?1.235:y>8?.993:1.126
    const w=y>9?1.173:.824
    d.block(0,y,z,w,.029,.041,gold,'metal',.01)
    for(let j=-3;j<=3;j++)d.panel(j*w*.126,y-.018,z+.024,.028,.052,j%2?0xe8914d:pearl,'shade')
  }
}

// A fluted, internally lit pinnacle. Taller fins run down the axis, with
// each brass facet folded around the edge of the uninterrupted light.
function spire(ctx,d,small=false) {
  const y=9.787,r=small?.394:.852,H=small?1.362:3.746
  const z=-.11
  d.block(0,y-.259,z,2*r,.307,2*r,0x21233b,'marble',.158)
  d.block(0,y+.047,z,2*r+.058,.064,2*r+.058,gold,'metal',.144)
  d.block(0,y+.113,z,1.71*r,.184,1.71*r,0x183146,'marble',.103)
  d.column(0,y+.29,z,r*.716,H*.739,shade,'metal',r*.511,12)
  const n=small?8:12
  for(let j=0;j<n;j++){
    const t=j*TAU/n,a=t+TAU/(2*n),b=t+TAU/n
    const p=(angle,radius,h)=>[r*radius*sin(angle),y+.237+H*h,z+r*radius*cos(angle)]
    const foot=p(t,.972,.036),top=p(t,.273,j%2?.845:1.025)
    const mid=p(t,.756,.513),inside=p(t,.582,.324)
    const key=p(a,.626,.713)
    const left=p(t,.703,.094),right=p(b,.703,.094)
    const l=p(t,.632,.646),m=p(b,.632,.646)
    enamel(d,[left,right,key],[0x932c32,0xe85f2f,pearl])
    enamel(d,[l,key,left],[ice,pearl,0xba6538])
    enamel(d,[m,right,key],[0xffedb1,0xaf4131,pearl])
    enamel(d,[foot,mid,inside],[bronze,gold,shade])
    enamel(d,[mid,top,inside],[gold,j%2?ice:pearl,0x3b3a41])
    d.rod(foot,mid,small?.032:.057,bronze,'metal',5)
    d.rod(mid,top,small?.023:.048,gold,'shade',5,.008)
    d.rod(key,p(a,.168,.872),.037,pearl,'shade',5,.013)
    d.rod(p(t,.637,.648),key,.015,gold,'metal',4)
  }
  const tip=y+.237+H
  d.column(0,tip-.394,z,.083,.817,gold,'metal',.017,8)
  d.column(0,tip-.29,z,.137,.319,0xffc267,'lamp',.023,8)
  lamp(ctx,...d.world(0,tip-.236,z),0xff9a41,small?1.384:3.413,small?.145:.273)
  if(!small)lamp(ctx,...d.world(0,tip-2.142,z+.727),0xff6725,4.331,.239)
}

// Long swept horns split into undercut leaves; the three smaller crowns
// leave a gap for the glazed roof behind the dancing room.
function fin(d,s,length,rise,offset) {
  const p=(t,k)=>[s*(offset+t*length),9.564+rise*((1-t)**2+.084*t)+k*.311*(1-t),1.214-t*.894-.074*k]
  for(let j=0;j<9;j++){
    const a=j/9,b=(j+1)/9
    const al=p(a,0),bl=p(b,0),ah=p(a,1),bh=p(b,1)
    const floor=q=>[q[0],9.61,q[2]-.203]
    enamel(d,[al,bl,floor(bl),floor(al)],[0x665048,0x4a3137,0x151422,0x162233])
    const am=p(a,.408),bm=p(b,.408)
    am[2]+=.106;bm[2]+=.106
    enamel(d,[al,bl,bm,am],[0x4a262b,bronze,0xf69143,gold])
    enamel(d,[am,bm,bh,ah],[0x488292,ocean,tint(ice,.87),blue])
    d.rod(ah,bh,.041,gold,'metal',5)
    d.rod(al,bl,.029,bronze,'metal',5)
  }
}

function pearlStrand(d) {
  const point=j=>{
    const k=j/12
    return [stride*(k-.5),9.608+.573*(k-.5)**2,.857+.288*sin(Math.PI*k)]
  }
  for(let j=0;j<12;j++) {
    const a=point(j),b=point(j+1),m=blend(a,b,.5)
    d.rod(a,b,.017,bronze,'metal',4)
    d.ball(...m,.043,.043,.046,j%3?pearl:ice,'lamp',6)
    const h=.043+.119*sin(Math.PI*(j+.5)/12)
    const end=[m[0],m[1]-h,m[2]+.013]
    d.rod(m,end,.009,bronze,'metal',4)
    glassDrop(d,end[0],end[1]-.061,end[2],.068,.135,j%3?gold:pearl)
  }
}

export function ballroomPalace(ctx,d) {
  for(let j=0;j<4;j++){
    d.at(37.436+stride*j,96,-36.658,0,()=>{
      standard(d)
      coronet(d)
      const tall=j===0
      d.at(0,0,.463,0,()=>spire(ctx,d,!tall))
      if(tall)fin(d,1,2.991,1.769,.377)
      else for(const s of [-1,1])fin(d,s,1.486,.614,.194)
      if(j!==3)d.at(stride*.5,0,0,0,()=>pearlStrand(d))
      // A warm, narrow strip above the sill lights the lower capitals.
      d.block(0,.716,1.006,.709,.031,.071,0xb85636,'shade')
      aureole(d,0,1.441,1.093,.945,2.039,0xed6936,.085)
    })
  }
  d.at(58.464,96,-36.131,0,()=>{
    spire(ctx,d)
    fin(d,-1,1.666,1.553,.351)
    d.block(0,3.348,.231,.676,.152,.613,bronze,'metal',.066)
    for(const s of [-1,1])d.rod([s*.285,3.372,.516],[0,3.128,.13],.037,gold,'metal',5)
    for(let j=-1;j<=1;j++){
      const x=.188*j
      d.block(x,3.423,.29,.156,4.172-.34*Math.abs(j),.377,bronze,'metal',.031)
      const color=j?0x9d473a:ice
      const h=7.367-.327*Math.abs(j)
      enamel(d,[[x-.032,3.59,.484],[x+.032,3.59,.484],[x+.032,h,.484],[x-.032,h,.484]],
        [gold,gold,color,ocean])
    }
  })
  waltz(ctx,d)
  // The two tall corner lanterns rise above the old glasshouse. The rest
  // of the roof remains clear for the balloon's existing flight path.
  for(const x of [37.436,58.464])ctx.nav.air(x,105.48,-36.128,1.842,4.846,1.876)
}

// End the woven carpet exactly on the thresholds. The gilt handrail
// catches pools of reflected light cast by the ten existing standards.
export function supperWalk(d) {
  d.at(55.4,96,-24.442,0,()=>{
    runner(d,0,.029,0,2.369,23.898,19)
    for(const s of [-1,1]) {
      d.block(s*1.189,.014,0,.033,.017,23.898,bronze,'metal')
      for(let j=-2;j<=2;j++){
        const z=j*4.317,x=s*1.455
        const w=1.051,v=1.792
        const q=[[x-w,.035,z-v],[x-w,.035,z+v],[x+w,.035,z+v],[x+w,.035,z-v]]
        // Crop at the outside of the deck. Light stays on the marble.
        for(const p of q)p[0]=Math.max(-1.781,Math.min(1.781,p[0]))
        d.face(q,tint(0xff8636,.154),'bloom',q.map(([u,y,k])=>[.5+(u-x)/(2*w),.5+(k-z)/(2*v)]))
      }
    }
    for(let j=-1;j<=1;j+=2){
      d.block(0,.013,j*11.949,2.417,.02,.035,gold,'metal')
    }
  })
}
