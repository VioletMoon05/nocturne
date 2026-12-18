import * as THREE from 'three'
import { Form, sin, cos, tint } from './form.js'
import { facing } from './tramPaint.js'

// One outward-facing surface for all the windows. A slight bow in each
// pane breaks up the moving reflection of a row of shops. Amber at the
// sill and cooler sky light near the edge leave the faces in clear glass.
export function glazing() {
  const f=new Form(),alpha=[]
  function pane(face,u,w,seed) {
    const strength=.49+.34*cos(seed*3.4)
    const height=[1.719,1.86,2.302,2.535,2.713]
    f.grid(5,4,(a,j,i)=>{
      const t=j*.25
      const bend=.163*t
      const k=[-.5,-.45+bend,-.413+bend,-.321+bend,.283+bend*.4,.5][i]
      const d=-.018+.008*sin(Math.PI*t)*cos(Math.PI*k)
      return face.at(u+w*k,height[j],d)
    },(a,j,i)=>{
      const glint=(i===2?1:i===3?.66:0)*strength
      const edge=i===0||i===5
      alpha.push(.101+(edge?.093:0)+glint*.13+(j===0?.157:j>2?.155:0))
      const blue=edge?0x50556f:0x2e364c
      const spill=[.49,.16,.19,.48,.72][j]*(.77+.21*cos(seed*2))
      return tint(tint(j===0?0xa95128:blue,0xeb9856,spill),j<2?0xc9a680:0x99a6c9,glint*.68)
    },false)
  }
  for(const s of [-1,1]){
    const side=facing(f,1.077*s,0,s,0)
    for(let i=-4;i<=4;i++)pane(side,.817*i,.751,i+s)
    for(const direction of [-1,1]){
      const entry=facing(f,s*1.137,direction*4.087,s,0)
      for(const leaf of [-1,1])pane(entry,leaf*.179,.251,direction*leaf)
    }
    const end=facing(f,0,s*5.046,0,s)
    for(const k of [-1,1]){
      pane(end,.292*k,.532,s*k+3)
      pane(facing(f,.757*k,4.952*s,.5*k,.866*s),0,.402,s*k)
      pane(facing(f,1.007*k,4.6885*s,.905*k,.426*s),0,.358,s*k+1)
    }
  }
  // Blend a soft contact under the trucks in the same transparent pass.
  // The wet street remains visible through it right down to the rail.
  const widths=[-1.31,-.93,-.71,-.46,.46,.71,.93,1.31]
  const spans=[5.34,4.47,3.28,1.94,0,-1.94,-3.28,-4.47,-5.34]
  f.grid(7,8,(a,j,i)=>[widths[i]*(j===0||j===8?.77:1),-.006,spans[j]],
    (a,j,i)=>{
      const outer=j===0||j===8||i===0||i===7
      const wheel=(j===2||j===3||j===5||j===6)&&(i===2||i===5)
      alpha.push(outer?0:wheel?.76:i===1||i===6?.29:.53)
      return 0x030611
    },false)
  const geometry=f.surface()
  const colors=geometry.attributes.color.array
  const rgba=new Float32Array(alpha.length*4)
  for(let i=0;i<alpha.length;i++) {
    const j=i*4
    for(let k=0;k<3;k++)rgba[j+k]=colors[3*i+k]
    rgba[j+3]=alpha[i]
  }
  geometry.setAttribute('color',new THREE.BufferAttribute(rgba,4))
  return geometry
}
