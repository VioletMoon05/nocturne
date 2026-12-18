import {TAU,cos,sin} from './draft.js'
import {paint} from './lapidary.js'
import {tools,print} from './argentPrint.js'
import {glassPrint} from './riverMetal.js'

const blue=0x0a1830, black=0x101523, teal=0x06545d
const gold=0xe29348, casework=0x783b25, copper=0xb06747
const ruby=0xa81d27, wine=0x460d1c, scarlet=0xfc6249
const fire=0xff9c60, bone=0xffe39d, jade=0x9dfbe5
const sides=[-1,1]

export function bondsPlate(ctx){
  // Sandblast around the opal letters, then draw a copper line around
  // the recess and a double filament inside each channel.
  const p=print(384,2048,g=>{
    const {label,pen,rect,ring,fade}=tools(g)
    rect('#130e1e',0,0,384,2048)
    const glow=fade(0,2048,'#6b2424','#371421','#671524','#791727','#5c1621','#43111e','#6b241a')
    rect(glow,16,0,352,2048)
    for(let j=36;j<=348;j+=24)pen('#ea5b3726',4,j,0,j,2048)
    for(let i=0;i<5;i++){
      const l='BONDS'[i],y=220+i*402
      g.shadowColor='#f21a06';g.shadowBlur=33
      const layer=c=>label(c,326,192,y,l,286,0,'serif',500)
      layer('#ff5f34')
      g.shadowBlur=11;g.shadowColor='#ff461c'
      g.lineJoin='round'
      for(const [col,w] of [['#2c0c1b',23],['#cd502b',15],['#ff7d4b',8],['#fff7d6',4]]){
        g.strokeStyle=col;g.lineWidth=w
        g.strokeText(l,192,y,286)
      }
      g.shadowBlur=0;layer(fade(y-110,220,'#ffedc5','#ff9465','#f84c31','#ff9358'))
      for(const x of [39,345])ring('#e2a568',x,y+161,6)
    }
    for(const x of [18,366])pen('#daa06d',7,x,0,x,2048)
  })
  return glassPrint(ctx,p)
}

function seal(d){
  const tip=(a,r,z)=>[sin(a)*r,cos(a)*r,z]
  for(let j=0;j<32;j++){
    const t=j*TAU/32,r=j%2===0?1.932:1.52
    const p=(da,u,z)=>tip(t+da,u,z)
    paint(d,[p(-.095,.92,-.209),p(.095,.92,-.209),p(0,r,-.097)],
      [copper,gold,j%4?fire:jade],'shade')
    paint(d,[[0,0,0],p(0,1.186,0),p(TAU/32,1.186,0)],
      [blue,j%2?teal:casework,j%2?teal:blue],'inlay')
    if(j%2===0)d.ball(...p(0,1.319,-.048),.044,.044,.043,bone,'shade',5)
  }
  for(const [r,w,z,c,k] of [[1.252,.068,-.026,gold,'brass'],[1.163,.051,.048,bone,'shade'],[1.023,.067,.075,copper,'brass'],[.894,.026,.064,jade,'shade']])
    d.bezel(0,0,z,r,w,c,k,32)
  for(const s of sides){
    d.rod([s*.554,-.544,.132],[0,.68,.132],.108,gold,'inlay',6,.057)
    d.rod([s*.518,-.569,.219],[0,.641,.213],.037,bone,'shade',5,.038)
    d.rod([s*.334,-.563,.152],[s*.73,-.563,.152],.067,gold,'inlay',6)
  }
  d.block(0,-.148,.214,1.48,.113,.103,jade,'shade',.029)
  for(const s of sides)d.rod([s*.61,-.092,.241],[s*.804,.101,.226],.042,gold,'brass',5)
}

export function bondsBlade(d){
  // Lattice support for a corner blade, seated on the curved ticker
  // return. Both thickness and sight angle matter from the opposite bank.
  d.at(82.407,7.19,-82.407,-Math.PI*.25,()=>{
    for(const y of [.561,3.01,5.734,8.464,10.253]){
      d.block(0,y,-.167,1.244,.259,4.491,casework,'brass',.098)
      for(const s of sides)d.rod([s*.543,y-.483,-1.276],[s*.518,y+.131,1.411],.061,copper,'brass',5)
    }
    d.block(0,.68,1.606,2.261,8.938,1.082,blue,'shell',.127)
    d.block(0,.872,2.106,2.024,8.284,.347,casework,'brass',.06)
    d.panel(0,1.041,2.297,1.728,8.07,0xffffff,'bonds',[[0,0],[1,0],[1,1],[0,1]])
    for(const s of sides){
      d.block(s*.953,.78,2.26,.107,8.639,.148,wine,'shell',.047)
      d.block(s*.965,1.019,2.36,.044,8.167,.062,scarlet,'shade')
      for(let i=0;i<3;i++){
        const x=(1.114+.146*i)*s
        const h=9.57-i*.406
        d.block(x,.524+.237*i,1.611-.244*i,.161,h,.958,teal,'shell',.051)
        d.block(x,.556+.241*i,2.119-.244*i,.069,h-.173,.08,i===0?bone:i===1?copper:fire,i===1?'inlay':'shade')
      }
      d.at(1.211*s,.723,1.452,s*Math.PI/2,()=>{
        d.block(0,.112,.283,.802,8.514,.118,black,'shell')
        for(let i=0;i<12;i++){
          const u=i*.677
          for(const k of sides)d.rod([k*.332,u+.258,.427],[0,u+.59,.447],.054,i%3===0?scarlet:gold,'shade',6)
          d.block(0,u+.136,.422,.65,.044,.095,ruby,'inlay')
        }
      })
    }
    for(const [h,w,r,c,k]of [[.201,1.44,.231,casework,'brass'],[.418,1.957,.114,fire,'shade'],[.526,2.381,.234,copper,'brass'],
      [.731,2.56,.142,blue,'shell'],[.901,2.427,.103,gold,'brass'],[9.222,2.232,.181,wine,'shell'],[9.411,2.411,.115,gold,'brass'],
      [9.536,2.817,.146,bone,'shade'],[9.692,2.646,.193,teal,'shell']])
      d.block(0,h,1.604,w,r,1.608+.079*sin(4*h),c,k,.108)
    d.at(0,10.778,2.477,0,()=>seal(d))
    for(let j=-3;j<=3;j++)d.block(j*.26,9.55,1.663,.157,3.761-.369*Math.abs(j),.674,j%2?gold:teal,'inlay',.06)
  })
}
