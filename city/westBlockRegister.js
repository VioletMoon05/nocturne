import { TAU, sin, cos } from './draft.js'
import { patch } from './pigment.js'
import { jet, gilt, antique, ivory, copper, sides, cut } from './westBlockMetal.js'

// Cast underside looking up from the pavement. The black louvers are
// inset between the bulb rails. The centre boss carries the foundry mark.
export function register(d){
  const red=0x952330,green=0x245553,base=0x1f2429
  d.block(0,6.428,1.821,10.668,.098,3.61,base,'inlay',.274)
  d.block(0,6.396,1.972,10.273,.062,2.596,copper,'inlay',.385)
  d.block(0,6.363,1.972,10.124,.06,2.441,green,'shell',.306)
  const trim=(p,y,r,c)=>{
    const path=p.map(([x,z])=>[x,y,z])
    d.chain([...path,path[0]],r,c,'inlay',5)
  }
  trim(cut(0,.712,10.19,2.554,.342),6.372,.032,gilt)
  trim(cut(0,.848,9.929,2.259,.319),6.351,.016,ivory)
  for(const s of sides){
    const x=s*3.876
    // Return air grilles and riveted muntins.
    d.block(x,6.305,1.981,1.69,.071,1.847,copper,'inlay',.156)
    d.block(x,6.281,1.981,1.56,.034,1.708,jet,'shell',.146)
    for(let j=-4;j<=4;j++){
      const z=1.98+j*.166,w=j===-4||j===4?.562:.692
      patch(d,[[x-w,6.286,z-.034],[x+w,6.286,z-.034],
        [x+w,6.213,z+.039],[x-w,6.213,z+.039]],[antique,antique,0xe2ab6a,copper],'inlay')
      d.rod([x-w,6.21,z+.039],[x+w,6.21,z+.039],.017,gilt,'inlay',4)
    }
    for(const a of sides)for(const b of sides){
      const u=x+a*.762,v=1.981+b*.802
      d.column(u,6.244,v,.038,.074,ivory,'inlay',.043,6)
    }
    // The turbine wings return under the casting in four steps.
    for(let k=0;k<4;k++){
      const a=1.123+k*.307,b=2.063+k*.272
      const wing=(x,h)=>[x*s,6.304-.011*k,h]
      const rim=wing(b-.174,a+.325)
      patch(d,[wing(.44,a),wing(b-.32,a),rim,wing(.499,a+.144)],
        [copper,0xc0753b,ivory,antique],'inlay')
      d.rod(wing(.413,a+.141),rim,.029,gilt,'inlay',5)
      d.column(b*s,6.25,a+.203,.067,.131,k%2?red:ivory,'shade',.081,7)
    }
    for(const z of [1.007,2.946]){
      for(let i=0;i<4;i++)d.column(s*(.985+i*.428),6.327,z,.039,.071,gilt,'inlay',.044,6)
    }
    // Screws on the visible flanges of the machine feet.
    for(const x of [1.107,3.317])for(const r of sides){
      const u=s*x+r*.187
      d.column(u,6.313,3.536,.051,.035,ivory,'inlay',.055,8)
      d.block(u,6.305,3.536,.077,.014,.016,jet,'shell')
    }
  }
  const z=1.988
  d.column(0,6.249,z,.939,.126,antique,'inlay',.968,32)
  d.column(0,6.202,z,.863,.076,gilt,'inlay',.899,32)
  d.column(0,6.157,z,.751,.066,red,'inlay',.829,32)
  d.column(0,6.124,z,.659,.047,jet,'shell',.699,32)
  for(let i=0;i<20;i++){
    const a=i*TAU/20
    d.column(.792*cos(a),6.171,z+.792*sin(a),.024,.041,ivory,'shade',.024,5)
  }
  const w=[[-.446,.264],[-.217,-.338],[0,.115],[.222,-.338],[.448,.264]]
  d.chain(w.map(([x,v])=>[x,6.11-.027*v,z+v]),.069,ivory,'shade',7)
  for(const x of [-.459,.459])d.block(x,6.057,z+.272,.232,.069,.073,gilt,'inlay',.028)
  d.column(0,6.077,z+.357,.086,.082,gilt,'inlay',.074,4)
}
