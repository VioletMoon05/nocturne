import * as THREE from 'three'
import { Draft, sin, cos, TAU, HALF } from './draft.js'
import { proof, plate } from './heraldStock.js'

// The web descends over a row of cylinders. A folded edition comes off
// the end once per stroke. The sound follows the same 1.65 s cadence.
const period=1.65
const body=0x133b40,lead=0x0e1826,copper=0x7c4830,brass=0xcf8c49,paper=0xecd1a3
const lamp=0xffbf75,steel=0x8b949b,trim=0x3f6059,rail=0x372431
const sides=[-1,1]

function shaft(d,x,y,z,len,r,c,step=12) {
  d.rod([x-len*.5,y,z],[x+len*.5,y,z],r,c,'metal',step,r,true)
}
function web(group,mat) {
  // Sample the changing silhouette of the cylinders in the YZ plane.
  const dots=[]
  const add=(y,z)=>{
    const a=dots.at(-1)
    dots.push([y,z,a?a[2]+Math.hypot(y-a[0],z-a[1]):0])
  }
  add(3.751,-.489)
  const turn=(y,z,r,a,b,n)=>{
    for(let i=0;i<=n;i++){
      const t=a+(b-a)*i/n
      add(y+r*cos(t),z+r*sin(t))
    }
  }
  turn(3.879,.412,.363,-.546,.904,11)
  turn(2.726,1.32,.363,.904,1.8,10)
  turn(1.546,1.082,.329,1.8,2.055,5)
  add(1.094,1.194)
  const n=dots.length,rows=3,capacity=(n+8)*4*rows
  const g=new THREE.BufferGeometry()
  const pos=new THREE.BufferAttribute(new Float32Array(capacity*3),3)
  const norm=new THREE.BufferAttribute(new Float32Array(capacity*3),3)
  const uv=new THREE.BufferAttribute(new Float32Array(capacity*2),2)
  const col=new THREE.BufferAttribute(new Float32Array(capacity*3),3)
  const idx=[]
  for(let i=0;i<capacity;i+=4)idx.push(i,i+1,i+2,i,i+2,i+3)
  for(const [key,a] of [['position',pos],['normal',norm],['uv',uv],['color',col]])
    g.setAttribute(key,a.setUsage(THREE.DynamicDrawUsage))
  g.setIndex(idx)
  const sheet=new THREE.Mesh(g,mat)
  sheet.frustumCulled=false;sheet.name='Herald • turning formes'
  group.add(sheet)
  const prints=[plate('inside'),plate('cover')]
  return phase=>{
    let k=0
    const size=1.611
    for(let i=1;i<n;i++){
      const [y,z,c]=dots[i-1],[t,v,s]=dots[i]
      const len=s-c
      const dy=(t-y)/len,dz=(v-z)/len
      let d=0
      // The same ink mark moves over each successive roller, with no
      // seams or atlas bleed as one impression meets the next.
      while(d<len-1e-6){
        const p=(c+d)/size-phase,l=Math.floor(p+1e-7),at=Math.max(0,p-l)
        const end=Math.min(len,d+(1-at)*size)
        if(end<=d)break
        for(let lane=0;lane<rows;lane++){
          const [[left,low],[right],,[,hi]]=prints[(lane+l)&1]
          const x=(lane-1)*1.713-.407
          const shade=Math.max(.17,.38+.15*dz-.235*dy)
          for(let j=0;j<4;j++) {
            const q=j<2?end:d
            const side=j===0||j===3?-1:1
            pos.setXYZ(k,x+.627*side,y+dy*q,z+dz*q)
            norm.setXYZ(k,0,dz,-dy)
            col.setXYZ(k,shade,shade*.886,shade*.669)
            uv.setXY(k++,side<0?left:right,hi-(hi-low)*(at+(q-d)/size))
          }
        }
        d=end
      }
    }
    g.setDrawRange(0,k*1.5)
    pos.needsUpdate=norm.needsUpdate=col.needsUpdate=uv.needsUpdate=true
  }
}

function frame(d) {
  d.block(0,.038,.1,7.19,.376,4.288,lead,'metal',.285)
  d.block(0,.422,.1,7.119,.081,4.236,brass,'metal',.301)
  d.block(0,.503,.1,6.854,.612,4.026,body,'metal',.252)
  for(const s of sides)d.block(0,1.083,.1+s*2.016,6.4,.084,.182,copper,'metal',.052)
  for(let j=0;j<9;j++) {
    const x=(j-4)*.705
    d.block(x,.579,2.111,.654,.394,.081,trim,'metal',.028)
    d.panel(x,.62,2.159,.581,.334,lead,'metal')
    for(let k=0;k<4;k++)d.panel(x,.664+.073*k,2.164,.479,.021,copper,'metal')
  }
  const stations=Array.from({length:4},(_,i)=>(i-1.5)*1.713-.407)
  for(const x of stations){
    // Cast cheeks and a pair of brass pillow blocks at each bearing.
    d.block(x,1.12,.203,.319,2.316,1.757,body,'metal',.074)
    d.block(x,3.225,.305,.317,.942,.898,trim,'metal',.049)
    d.block(x,1.08,1.244,.331,1.993,.727,trim,'metal',.064)
    d.block(x,1.066,1.361,.166,2.842,.176,copper,'metal',.037)
    d.rod([x,3.334,1.363],[x,4.021,.521],.127,body,'metal',7)
    for(const [y,z]of [[1.553,1.047],[2.726,1.32],[3.879,.412],[2.08,-.761]]){
      shaft(d,x,y,z,.391,.328,lead)
      shaft(d,x,y,z,.413,.284,brass,10)
      shaft(d,x,y,z,.441,.176,copper,9)
      shaft(d,x,y,z,.464,.083,steel,6)
    }
    d.rod([x,4.037,.374],[x,4.481,.382],.086,copper,'metal',6)
    d.column(x,4.428,.39,.181,.084,brass,'metal',.194,10)
    d.block(x,1.019,-.79,.236,2,.736,body,'metal',.042)
    for(let j=0;j<5;j++) {
      d.rod([x,1.45+j*.24,1.599],[x,1.45+j*.24,1.69],.047,brass,'metal',6,.047,true)
    }
  }
  for(let i=-1;i<=1;i++){
    const x=i*1.713-.407
    shaft(d,x,2.726,1.32,1.388,.331,copper,20)
    shaft(d,x,3.879,.412,1.388,.319,lead,22)
    shaft(d,x,1.546,1.082,1.388,.298,lead,18)
    shaft(d,x,2.08,-.769,1.307,.701,paper,18)
    shaft(d,x,3.191,-.523,1.394,.546,steel,16)
    for(const u of sides){
      shaft(d,x+.6*u,2.08,-.769,.057,.716,bronzeTint(u))
      shaft(d,x+.6*u,3.191,-.523,.042,.554,brass)
    }
  }
  function bronzeTint(u){return u>0?0xbe8354:0x64453e}
  shaft(d,.11,4.605,.382,6.918,.083,copper,8)
  for(const z of [-1.709,1.882]) {
    for(let i=0;i<5;i++){
      const x=-3.193+i*1.382
      d.column(x,1.144,z,.041,1.027,brass,'metal',.041,7)
    }
    shaft(d,-.436,2.144,z,5.644,.047,brass,6)
    shaft(d,-.436,1.66,z,5.644,.023,copper,6)
  }
  d.block(-.404,1.588,1.955,1.84,.529,.079,body,'metal')
  proof(d,'west',-.404,1.603,2.002,1.774,.494)
  // End housing, inspection glass, gauge and brass control handles.
  d.block(2.825,1.071,-.046,1.03,2.829,2.891,body,'metal',.115)
  for(let i=0;i<4;i++){
    const h=1.64+i*.243
    shaft(d,2.743,h,1.413,.394,.079,brass,7)
    d.rod([2.749,h,1.381],[2.649,h+.094,1.724],.031,lead,'metal',6,.063,true)
  }
  d.rod([2.83,3.19,1.377],[2.83,3.19,1.59],.352,brass,'metal',16,.352,true)
  proof(d,'dial',2.83,2.924,1.601,.536,.536,0xebb87b)
  d.rod([2.83,3.19,1.613],[2.94,3.37,1.623],.012,lead,'metal',5)
  for(const s of sides){
    d.column(2.819,3.91,.812*s,.203,.744,brass,'metal',.171,10)
    d.column(2.819,4.482,.812*s,.212,.042,copper,'metal',.21,10)
    d.column(2.819,4.632,.812*s,.072,.344,body,'metal',.054,7)
    d.column(2.819,4.967,.812*s,.087,.065,lamp,'lamp',.088,7)
  }
  for(const x of [-3.275,2.554]) {
    d.chain([[x,2.04,-1.632],[x,4.327,-1.632],[x,4.603,-1.451],[x,4.605,.383]],.074,copper,'metal',7)
  }
  for(let i=0;i<3;i++){
    const z=1.062-.232*i
    d.block(3.39,3.332,z,.077,.522,.094,i===0?0xee4818:0x7dd7a6,'lamp')
  }
  // Guards over the moving crank at the near end.
  for(let i=0;i<3;i++)d.column(3.809,.04,-1.159+i*1.43,.064,1.26,brass,'metal',.053,7)
  d.rod([3.809,1.244,-1.18],[3.809,1.244,1.717],.062,brass,'metal',7)
}
function wheel(d,r,spokes) {
  for(let i=0;i<spokes;i++) {
    const a=TAU*i/spokes
    d.rod([0,.108*cos(a),.108*sin(a)],[0,r*cos(a),r*sin(a)],.062,trim,'metal',5,.043,true)
  }
  for(let j=0;j<2;j++){
    const path=[]
    for(let i=0;i<=36;i++)path.push([j*.056,r*cos(TAU*i/36),r*sin(TAU*i/36)])
    d.chain(path,j?.047:.083,j?brass:body,'metal',6)
  }
  shaft(d,0,0,0,.235,.216,brass,16)
  shaft(d,.062,0,0,.226,.132,lead,10)
  shaft(d,.098,r*.53,0,.173,.087,copper,8)
  shaft(d,.136,r*.53,0,.156,.052,steel,6)
}
export function rotary(ctx,parent,mats) {
  const machine=new THREE.Group()
  machine.name='Herald • rotary press'
  machine.position.set(-102.8,.12,5.16)
  parent.add(machine)
  function build(label,make){
    const d=new Draft(mats,'Herald • '+label)
    make(d)
    return d.finish(machine)
  }
  build('rollers and dies',frame)
  const spin=build('flywheel',d=>wheel(d,.831,10))
  spin.position.set(3.547,2.193,.257)
  const belt=web(machine,mats.imprint)
  const piston=build('drive',d=>{
    d.rod([0,0,0],[0,1.44,0],.071,brass,'metal',6)
    shaft(d,0,0,0,.176,.124,steel)
    shaft(d,0,1.44,0,.132,.089,copper)
  })
  const core=build('feed',d=>shaft(d,0,0,0,.141,.101,steel))
  const rail=new Draft(mats,'Herald • piston track')
  rail.block(3.509,2.971,.253,.182,1.453,.243,lead,'metal',.045)
  rail.block(3.545,3.757,.253,.284,.36,.355,body,'metal',.054)
  rail.finish(machine)
  ctx.updates.push((dt,t)=>{
    if(!parent.visible||!machine.visible)return
    const phase=t/period,theta=-phase*TAU
    spin.rotation.x=theta
    const y=2.193+.44*cos(theta),dz=.44*sin(theta)
    piston.position.set(3.725,y,.257+dz)
    piston.rotation.x=Math.asin(-dz/1.44)
    core.position.set(3.701,y+Math.sqrt(1.44**2-dz**2),.257)
    belt(phase)
  })
  belt(0)
  return machine
}
