import { HALF, sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'
import { hoop, wheel } from './movement.js'
import { blue, brass, claret, gold, honey, ice, ivory, jade, red, rose, signs, teal } from './jadeEaves.js'

// Two folding fans are braced back to the building, clear of the swags.
// The pierced inner sticks and outer leaves have different radii so
// the scalloped perimeter can still be read from directly underneath.
function leaf(d,s){
  const count=22
  const tip=j=>2.94+.21*cos(j*.571)+.189*(j%2)
  const at=(j,r,z=0)=>{
    const t=-1.183+2.298*j/count
    const x=r*cos(t)
    return [s*(2.527+x),4.602+r*sin(t),-.23-.458*x+.151*(j%2)+z]
  }
  const panel=(i,a,b,c,f,colors,depth=0)=>patch(d,[
    at(i,a,depth),at(i,b,depth),at(i+1,c,depth),at(i+1,f,depth)],colors,'shade')
  for(let i=0;i<count;i++){
    const a=tip(i),b=tip(i+1)
    const upper=i%2?0x11314a:0x196969,lower=i%2?0x1f6961:0x124457
    const top=i%2?0x9a2c30:0xe05c31
    const core=i%2?0x344455:0x448a81
    const side=i%2?0xf9b44f:0xdf6428
    panel(i,.941,a-.536,b-.536,.941,[teal,upper,lower,blue])
    panel(i,a-.536,a-.329,b-.329,b-.536,[core,side,brass,core])
    panel(i,a-.329,a,b,b-.329,[claret,top,rose,red])
    const low=at(i,1.042,.044),high=at(i,a-.453,.046)
    const shoulder=at(i+.5,1.425,.07)
    patch(d,[low,high,shoulder],[core,i%2?honey:ice,lower],'shade')
    patch(d,[shoulder,high,at(i+1,a-.593,.025)],[core,gold,blue],'shade')
    d.rod(at(i,a,.023),at(i+1,b,.023),.025,honey,'lamp',5)
    d.rod(at(i,.943),at(i+1,.943),.048,brass,'metal',6)
    d.rod(at(i,1.008,.046),at(i+1,1.008,.046),.018,ice,'shade',4)
    d.rod(at(i,a-.335,.021),at(i+1,b-.335,.021),.032,gold,'metal',6)
    d.rod(at(i,a-.55),at(i+1,b-.55),.024,brass,'metal',6)
  }
  for(let j=0;j<=count;j++){
    const end=tip(j),point=at(j,end+.061)
    d.rod(at(j,.246),point,.041,j%2?gold:brass,'metal',6,.023)
    if(j%2===0)continue
    d.rod(at(j,.405,.064),at(j,end-.161,.06),.014,ivory,'lamp',5,.022)
    d.ball(...point,.061,.073,.061,tint(honey,1.34),'shade',6)
  }
  // Convex stamped hinge cap. Its pin echoes the loose pearl on the sign.
  const x=s*2.665,y=4.59
  wheel(d,x,y,.117,.477,.527,claret,'metal',16)
  hoop(d,x,y,.139,.463,.049,gold,'metal',24)
  hoop(d,x,y,.154,.359,.019,honey,'lamp',24)
  for(let i=0;i<10;i++){
    const a=.2*HALF*2*i
    d.rod([x+.181*cos(a),y+.181*sin(a),.208],[x+.321*cos(a),y+.321*sin(a),.15],.03,brass,'metal',5,.046)
  }
  d.ball(x,y,.152,.159,.159,.113,ice,'shade',10)
  for(const i of [1,10,21]){
    const end=at(i,tip(i)-.162,-.144)
    d.rod(end,[s*2.018,end[1]-.387,-3.303],.064,brass,'metal',6)
    d.rod(at(i,.283,-.109),end,.061,blue,'metal',5)
  }
}

export function festivalFans(ctx,d){
  d.at(33.21,4.15,-81.21,-HALF/2,()=>{
    for(const s of signs){
      leaf(d,s)
      // Aerial clearance only, preserving the pavement and the camera
      // opening across both doorways.
      for(const [u,y,w,h] of [[.727,1.632,1.424,6.067],[2.196,2.093,1.531,5.262]]){
        const p=d.world(s*(2.527+u),y,-.17-.458*u)
        const width=s>0?w*1.188:.841,depth=s>0?.841:w*1.188
        ctx.nav.air(...p,width,h,depth)
        ctx.nav.tower(...p,width,h,depth,.223)
      }
    }
  })
}
