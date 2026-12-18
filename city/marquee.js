import { BRONZE, BRASS, HALF, TAU, sin, cos } from './draft.js'
import { lamp } from './ornament.js'
import { enamel } from './royalePrint.js'
import { canopy } from './royaleCanopy.js'
import { booths } from './royaleBooths.js'
import { footlights } from './royaleBrass.js'
import { carlton } from './royaleCarlton.js'
import { promenade } from './royalePromenade.js'
import { projection } from './royaleGallery.js'
import { stelae } from './royaleStelae.js'
import { starlight } from './royaleStarlight.js'
import { stroke } from './lapidary.js'

const neon=0xffd18b, ruby=0xcd3044, verdigris=0x1c1e34
function blade(ctx,d,bulb) {
  const letters=[
    [[[-.334,0],[-.334,1],[.071,1],[.232,.974],[.304,.828],[.304,.664],[.243,.559],[.045,.492],[-.334,.492]],[[.037,.492],[.337,0]]],
    [Array.from({length:23},(_,i)=>[.342*cos(TAU*i/22),.5+.494*sin(TAU*i/22)])],
    [[[-.36,1],[0,.495],[.359,1]],[[0,.495],[0,0]]],
    [[[-.371,0],[-.023,1],[.024,1],[.37,0]],[[-.254,.341],[.253,.341]]],
    [[[-.276,1],[-.276,0],[.337,0]]],
    [[[.321,1],[-.301,1],[-.301,0],[.321,0]],[[-.301,.515],[.253,.515]]],
  ]
  d.at(8.392,0,15.027,0,()=>{
    for(const y of [7.352,11.759,14.24]) {
      d.block(0,y,-1.304,.152,.14,1.684,BRONZE,'metal')
      d.rod([0,y-1.093,-2.041],[0,y,-.849],.061,0x22273c,'metal',5)
      d.block(0,y-.114,-1.875,.343,.347,.293,0x301526,'metal')
      d.block(0,y-.022,-1.84,.365,.116,.301,BRASS,'metal')
      d.chain([[0,y-.102,-1.778],[0,y-.217,-1.441],[0,y-.237,-1.177],[0,y-.088,-.826]],.027,0x0c1323,'metal',4)
    }
    d.block(0,6.181,0,.531,9.552,1.716,0x281426,'marble',.139)
    d.block(0,6.026,0,.65,.216,1.806,BRONZE,'metal',.099)
    for(let i=0;i<3;i++){
      d.block(0,5.776+i*.086,0,.393+.067*i,.087,1.057+.219*i,i===1?BRASS:verdigris,'metal',.074)
      d.block(0,5.782+i*.086,0,.402+.067*i,.016,1.068+.219*i,i===1?neon:BRASS,'shade',.074)
    }
    d.block(0,15.687,0,.621,.192,1.806,BRONZE,'metal',.09)
    for(let i=0;i<3;i++) d.block(0,15.867+i*.238,0,.44-.087*i,.237,1.454-i*.36,i===1?neon:verdigris,i===1?'lamp':'metal')
    for(const side of [-1,1]) d.at(0,0,0,side*HALF,()=>{
      d.panel(0,6.355,.273,1.338,9.181,0x301423,'stone')
      for(const t of [-1,1]) {
        d.block(t*.673,6.386,.29,.061,9.063,.053,ruby,'lamp')
        d.block(t*.558,6.493,.291,.019,8.852,.049,BRASS,'metal')
      }
      for (let j=0;j<letters.length;j++) {
        const y=13.927-j*1.361
        // Porcelain trough under the bent tubing. The wider copper lip
        // still catches a glint edge-on, even when the glass disappears.
        for(const path of letters[j]){
          for(let k=1;k<path.length;k++){
            const [x,h]=path[k-1],[u,v]=path[k]
            stroke(d,x,y+h,u,y+v,.281,.161,0x763024)
            stroke(d,x,y+h,u,y+v,.284,.106,0xec6934)
          }
          d.chain(path.map(([a,b])=>[a,y+b,.324]),.038,neon,'lamp',5)
        }
      }
      for(const y of [6.846,15.187]) d.block(0,y,.277,.739,.062,.086,0xbb5544,'lamp')
      for(const t of [-1,1]){
        d.block(t*.773,6.271,.216,.047,9.321,.091,BRASS,'metal')
        for(let i=0;i<15;i++)bulb(d,t*.773,6.396+i*.646,.261,.046,i,.774)
      }
      enamel(d,'rose',0,15.303,.291,.367,.38)
      enamel(d,'rose',0,6.29,.291,.437,.471)
    })
    for(let j=0;j<3;j++)enamel(d,'pilaster',0,6.264+3.137*j,.864,.246,3.096,0xd39875)
    for(const y of [7.07,10.952,14.471]) lamp(ctx,...d.world(0,y,.193),0xff3955,5.21,.22)
  })
}

export function marquee(ctx,d,obstacle) {
  const bulb=footlights(ctx)
  if(ctx.art){
    stelae(ctx)
    projection(ctx)
    carlton(ctx)
    promenade(ctx,bulb)
  }
  canopy(ctx,d,bulb)
  blade(ctx,d,bulb)
  booths(d,bulb)
  if(ctx.art)starlight(ctx,bulb)
  for(const side of [-1,1]) {
    const x=side*2.643
    for(let j=0;j<3;j++) {
      const z=7.708+j*1.913
      d.column(x,.026,z,.167,.062,BRONZE,'metal',.109,10)
      d.column(x,.088,z,.029,.79,BRASS,'metal',.022,8)
      d.ball(x,.927,z,.084,.087,.084,BRASS,'metal',8)
      obstacle(ctx,d,x,z,.316,1.014,.316,true)
      if(j===2)continue
      const line=[]
      for(let i=0;i<=10;i++) line.push([x,.866-.316*sin(i*Math.PI/10),z+1.913*i/10])
      d.chain(line,.039,0x7c1c39,'velvet',5)
    }
    obstacle(ctx,d,x,9.621,.121,.896,3.829)
  }
}
