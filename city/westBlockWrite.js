import * as THREE from 'three'
import { Draft, TAU, HALF, sin, cos } from './draft.js'
import { copper, gilt, ivory, jet, chrome, antique, sides, stamp, cut } from './westBlockMetal.js'
import { proof, advance, pageHeight, rows, keyUV, pageUV, folio } from './westBlockProof.js'

const pitch=12.404
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const cycle=16.48

// Each impression happens at x = 0, at the meeting of the ribbon and
// the hammer. The carriage advances only after the type has drawn back.
function movement(t,s){
  const a=(t+8.937)%cycle
  const first=a<4.087,run=first?a-1.013:a-4.861
  let index=0,shift=0,stroke=0
  let key=''
  for(let i=0;i<9;i++){
    const beat=run-.262*i-(i>4?.156:0)
    if(beat<0)break
    key=proof[first?0:1][i]
    stroke=beat<.11?smooth(beat/.11):1-smooth((beat-.137)/.05)
    shift=i+smooth((beat-.193)/.06)
    index=i+(beat>=.11?1:0)
  }
  const feed=smooth((a-3.756)/.618),returning=smooth((a-7.632)/.765)
  const rewind=smooth((a-14.413)/.871),reset=smooth((a-15.455)/.967)
  s.x=first?advance*(4-shift*(1-smooth((a-3.57)/.517))):
    advance*(4-shift)*(1-returning)+advance*4*reset
  s.y=(rows[0]-rows[1])*feed+returning*.348-4.947*rewind+3.501*reset
  s.ink=a>=15.295?0:index+(first?0:9)
  s.key=stroke>.001?key:''
  s.press=stroke
}

function keybed(surfaces,frame){
  const d=new Draft(surfaces,'Waterloo • glass keys')
  const spans=[],batches=['inlay','proof']
  const edge=()=>batches.map(k=>d.batch(k).p.length)
  const keys=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM,.']
  for(let j=0;j<3;j++){
    const row=keys[j]
    for(let i=0;i<row.length;i++){
      const left=edge(),name=row[i]
      const x=(i-(row.length-1)*.5)*.756+(j===2?.185:0),y=8.914-.641*j,z=3.961-.114*j
      const v=(r,t,h)=>[x+r*cos(t),y+r*sin(t),z+h+.16*r*sin(t)]
      const base=i%2?0x40232b:jet
      d.rod([x,y-.192,z-.677],[x,y,z-.118],.043,chrome,'inlay',6)
      const face=[],uv=[]
      for(let k=0;k<14;k++){
        const a=k*TAU/14,b=(k+1)*TAU/14
        d.face([v(.303,a,-.169),v(.303,b,-.169),v(.303,b,-.022),v(.303,a,-.022)],base,'inlay')
        d.face([v(.303,a,-.022),v(.303,b,-.022),v(.266,b,.026),v(.266,a,.026)],k<7?ivory:gilt,'inlay')
        d.face([v(.266,a,.026),v(.266,b,.026),v(.231,b,.017),v(.231,a,.017)],copper,'inlay')
        face.push(v(.232,a,.018))
        uv.push(keyUV(name,cos(a),sin(a)))
      }
      d.face(face,ivory,'proof',uv)
      spans.push({name,left,right:edge(),value:0})
    }
  }
  const left=edge()
  stamp(d,cut(0,7.099,4.637,.171,.043),4.112,.243,0xeeb870,'inlay')
  spans.push({name:' ',left,right:edge(),value:0})
  const parts=d.finish(frame)
  const arrays=parts.children.map(m=>{
    const {position:p,color:c}=m.geometry.attributes
    for(const attr of [p,c])attr.setUsage(THREE.DynamicDrawUsage)
    m.geometry.boundingSphere.radius+=.28
    return {p,c,base:p.array.slice(),colour:c.array.slice()}
  })
  return ({key,press})=>{
    let change=false
    for(const span of spans){
      const amount=span.name===key?press:0
      if(amount===span.value)continue
      for(const [index,{p,c,base,colour}] of arrays.entries()){
        for(let i=span.left[index];i<span.right[index];i+=3){
          p.array[i+1]=base[i+1]-.087*amount
          p.array[i+2]=base[i+2]-.214*amount
          c.array[i]=colour[i]+amount*.357
          c.array[i+1]=colour[i+1]*(1-.793*amount)
          c.array[i+2]=colour[i+2]*(1-.893*amount)
        }
      }
      span.value=amount;change=true
    }
    if(change)for(const {p,c} of arrays)p.needsUpdate=c.needsUpdate=true
  }
}

function letterpress(surfaces,carriage){
  const d=new Draft(surfaces,'Waterloo • manuscript')
  const tiles=[]
  const point=(x,y)=>{
    const curl=Math.max(0,y-2.979)
    return [x,y,2.476-.296*curl*curl+.022*curl*x]
  }
  const panel=(a,b,y,h,letter=-1)=>{
    const pts=[[a,y],[b,y],[b,h],[a,h]],q=pts.map(v=>point(...v))
    const start=d.batch('proof').uv.length
    d.face(q,0xf3e3d0,'proof',pts.map(v=>pageUV(...v,false)))
    if(letter!==-1)tiles[letter]=start
  }
  const half=folio/2
  let bottom=0
  for(const line of [1,0]){
    const row=rows[line]
    const low=row-.491,high=row+.491
    panel(-half,half,bottom,low)
    panel(-half,-4.5*advance,low,high)
    for(let i=0;i<9;i++){
      const x=advance*(i-4.5)
      panel(x,x+advance,low,high,i+line*9)
    }
    panel(4.5*advance,half,low,high)
    bottom=high
  }
  for(let k=0;k<8;k++){
    const y=bottom+(pageHeight-bottom)*k/8
    panel(-half,half,y,y+(pageHeight-bottom)/8)
  }
  const page=d.finish(carriage)
  const uv=page.children[0].geometry.attributes.uv
  uv.setUsage(THREE.DynamicDrawUsage)
  const original=uv.array.slice()
  let previous=-1
  return ({y,ink})=>{
    page.position.y=pitch-rows[0]+y
    if(ink===previous)return
    for(let j=0;j<tiles.length;j++){
      const u=tiles[j]
      for(let k=0;k<8;k+=2)uv.array[u+k]=original[u+k]-(j<ink?.5:0)
    }
    previous=ink
    uv.needsUpdate=true
  }
}

function rail(surfaces,frame){
  const d=new Draft(surfaces,'Waterloo • carriage')
  const axle=(a,b,y,z,r,c,kind='inlay')=>d.rod([a,y,z],[b,y,z],r,c,kind,16,r,true)
  axle(-3.892,3.892,10.978,2.989,.458,jet,'shell')
  axle(-4.978,4.978,10.978,2.989,.084,copper)
  for(const s of sides){
    for(const [x,w,r,c] of [[3.49,.046,.469,gilt],[3.741,.116,.478,copper],[4.52,.321,.36,jet],[4.866,.071,.313,chrome]])
      axle(s*x,s*(x+w),10.978,2.989,r,c)
    d.block(s*4.134,10.272,2.412,.368,1.429,1.672,antique,'brass',.082)
    d.block(s*4.134,10.321,3.334,.167,1.224,.227,gilt,'inlay',.054)
    d.rod([s*3.889,10.939,3.329],[s*3.323,11.572,2.636],.038,chrome,'inlay',6)
  }
  d.chain([[-4.041,10.942,3.557],[-4.707,11.631,3.686],[-5.402,11.798,3.925]],.083,chrome,'inlay',7)
  axle(-5.819,-5.279,11.783,3.93,.194,gilt)
  axle(-3.364,3.364,11.531,2.613,.036,gilt)
  for(let j=-14;j<=14;j++)d.block(j*.227,11.518,2.62,.016,j%5?.071:.125,.032,chrome,'inlay')
  return d.finish(frame)
}

export function writing(surfaces,site){
  const frame=new THREE.Group()
  frame.name='Waterloo • mechanism'
  frame.position.set(61,0,-48)
  frame.rotation.y=HALF
  site.add(frame)
  const carriage=rail(surfaces,frame)
  const key=keybed(surfaces,frame)
  const print=letterpress(surfaces,carriage)
  const d=new Draft(surfaces,'Waterloo • typebar')
  // A sliding guide carries the hammer over the front of the platen.
  // A pivot behind the roller would let the bar cut through the cylinder.
  d.rod([0,0,0],[0,3.215,0],.051,gilt,'inlay',6,.037)
  const hammer=d.finish(frame)
  const tip=new Draft(surfaces,'Waterloo • slug')
  tip.block(0,-.164,0,.241,.337,.183,chrome,'inlay',.042)
  tip.block(0,-.088,-.081,.18,.177,.082,jet,'inlay')
  const slug=tip.finish(frame)
  hammer.position.set(0,10.121,3.761)
  const state={}
  const update=time=>{
    movement(time,state)
    carriage.position.x=state.x
    const hit=state.key===' '?0:state.press
    const length=.163+.837*smooth(hit*1.023)
    hammer.position.z=3.761+1.1007*smooth(hit*1.773)
    hammer.rotation.x=.113-.894144*hit**1.43
    hammer.scale.y=length
    slug.position.set(0,10.121+3.215*length*cos(hammer.rotation.x),
      hammer.position.z+3.215*length*sin(hammer.rotation.x))
    key(state)
    print(state)
  }
  update(0)
  return update
}
