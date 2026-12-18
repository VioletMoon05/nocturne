import { Form, cos, sin, smooth, tint } from './form.js'

// The sitter wears a linen neck strip under the cape. Keep the cloth
// on the chest while his throat follows the tilt back into the headrest.
export function chairCollar({rig:{chest,head}},far) {
  const f=new Form(true).at(chest),n=far?20:30
  const rows=[
    [1.493,.068,.065,.002],[1.52,.062,.062,.003,0,[chest,head,.09]],
    [1.541,.059,.058,.003,0,[chest,head,.39]],
    [1.556,.057,.055,.001,0,[chest,head,.68]],
    [1.573,.056,.053,0,0,[chest,head,.95]],
    [1.598,.053,.051,0,0,head],[1.623,.047,.05,.004,0,head]
  ]
  f.loft(rows,(a,j)=>{
    const h=(rows[j][0]-1.493)*8.6
    return tint(0x603228,0xa96d51,.32+.28*h+.081*cos(2*a+.77*h)+.042*sin(a))
  },n,(p,a,j)=>{
    const h=(rows[j][0]-1.493)*8.6
    p[2]+=.0027*smooth(cos(a)*4-2.97)*smooth(1.1-Math.abs(.51-h)*5.6)
  },false)
  const linen=[
    [1.476,.15,.115,.001],[1.483,.139,.12,.002],[1.488,.122,.114,.001],
    [1.496,.106,.106,.001],[1.506,.092,.101,.001],[1.511,.087,.096,.001],
    [1.515,.082,.09,0],[1.518,.081,.09,0],[1.522,.078,.086,0],
    [1.523,.075,.081,0],[1.518,.056,.05,0]
  ]
  f.loft(linen,(a,j)=>tint(0x70616d,0xe2d8cd,[.25,.46,.33,.32,.39,.44,.36,.68,.85,.97,.34][j]+.056*cos(6*a)),n,
    (p,a,j)=>{
      const w=smooth((j-2)*.15)
      p[1]+=w*(.0041*sin(3*a)-.0047*cos(a))
      p[2]+=.0027*cos(5*a+.3*j)*w
    },false)
  return f.surface()
}
