import { HALF } from './draft.js'
import { iron, copper, brass, cream, sides } from './terminalCraft.js'
import { speedway } from './centralComet.js'
import { blade,lounge } from './centralLights.js'
import { records } from './centralRecords.js'

const orange=0xff8e42,teal=0x2ca9b1,pink=0xe6677b
function fin(d,x,y,z,h,c) {
  d.block(x,y,z,.447,h,.745,iron,'metal',.113)
  d.block(x,y+.047,z+.387,.218,h-.139,.123,copper,'metal')
  d.panel(x,y+.403,z+.472,.081,h-.938,c,'diffuser')
  for(const v of [y+.143,y+h-.473])d.block(x,v,z,.586,.204,.943,brass,'metal',.093)
}
function bracket(d,x,y,z,a,b,c) {
  d.rod([x,y,z],[a,y,c],.126,iron,'metal',6)
  d.rod([x,y+b,z],[a,y,c],.081,brass,'metal',6)
  d.rod([x,y,z],[a,y+b,c],.054,copper,'metal',5)
  d.rod([x,y+b,z],[a,y+b,c],.086,iron,'metal',6)
}
function streetCorner(ctx,d) {
  for(const y of [7.668,14.162])
    bracket(d,11.228,y,22.239,8.773,1.723,20.899)
  d.at(8.713,6.721,20.877,-.564,()=>blade(ctx,d,'JAZZ',false))
  d.at(11,0,34.793,-HALF,()=>{
    records(ctx,d)
    d.at(-2.369,8.751,.29,0,()=>lounge(ctx,d,17.935,5,true))
    for(let i=-2;i<3;i++)fin(d,i*4.629,12.12,.588,3.407,i%2?cream:pink)
    d.at(1.508,16.123,.232,0,()=>lounge(ctx,d,15.444,4,true))
  })
  ctx.nav.air(...d.world(9.141,6.449,20.973),3.579,11.725,2.251)
  ctx.nav.air(...d.world(10.444,8.286,33.393),1.254,11.382,23.638)
}
function hotel(ctx,d) {
  for(const h of [8.986,16.765])
    bracket(d,22.876,h,-.273,22.043,1.937,2.545)
  d.at(22.126,7.764,2.699,-.561,()=>blade(ctx,d,'HOTEL',true))
  d.at(16.083,16.739,.215,0,()=>lounge(ctx,d,9.327,3))
  for(const j of sides)fin(d,16.093+j*4.71,14.287,.694,9.327,orange)
  ctx.nav.air(...d.world(22.063,7.304,2.456),2.713,13.64,2.605)
}
export function district(ctx,d){
  speedway(ctx,d)
  hotel(ctx,d)
  streetCorner(ctx,d)
  d.at(-21.209,10.522,.263,0,()=>lounge(ctx,d,17.749,5))
  for(const j of sides)fin(d,-21.126+j*9.042,8.133,.983,9.783,teal)
}
