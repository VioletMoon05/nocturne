import {TAU,tint} from './draft.js'
import {liner} from './linerPlan.js'
import {waterLevel} from './river.js'
import {glint} from './tidework.js'
import {prismLight} from './prismLight.js'
import {arc} from './terminalCraft.js'

const lamp=0xffdfac,bronze=0x8e4930,brass=0xe1a559,ruby=0x942029,steel=0x223045
const pair=[-1,1],mint=0x7ce9d8,dark=0x0c1821,ivory=0xd8bca0

const front=[38.267,22.322,7.122],target=[61.828,.337,44.535]

// The wheelhouse spotlight is mounted in a split bronze yoke. Its actual
// optical axis also defines the narrow cone in the channel mist.
function reflector(ctx,d,at,end,size) {
  const [x,y,z]=at,axis=end.map((q,i)=>q-at[i]),length=Math.hypot(...axis)
  const dir=axis.map(t=>t/length)
  const cross=Math.hypot(dir[0],dir[2])
  const across=[dir[2]/cross,0,-dir[0]/cross]
  const pt=(a,b=0,h=0)=>at.map((v,i)=>v+size*(a*dir[i]+b*across[i]+(i===1?h:0)))
  d.column(x,y-size*1.258,z,.57*size,.226*size,steel,'metal',.448*size,10)
  d.column(x,y-size*1.167,z,.226*size,.543*size,bronze,'nickel',.266*size,8)
  for(const s of pair){
    d.rod(pt(0,0,-.672),pt(0,s*.561,-.537),.094*size,brass,'nickel',6)
    d.rod(pt(0,s*.561,-.537),pt(0,s*.561,.027),.093*size,brass,'nickel',6)
    d.rod(pt(0,s*.366),pt(0,s*.649),.166*size,bronze,'metal',9,.116*size,true)
  }
  const drum=[[-.687,.194],[-.461,.421,bronze],[-.366,.451,brass],
    [.445,.476,steel],[.523,.518,bronze],[.599,.522,brass],[.62,.453,steel]]
  for(let i=1;i<drum.length;i++){
    const [a,r]=drum[i-1],[b,q,c]=drum[i]
    d.rod(pt(a),pt(b),r*size,c,'nickel',16,q*size,i===1)
  }
  d.rod(pt(.586),pt(.635),.397*size,tint(lamp,3.875),'glass',16,.408*size,true)
  glint(ctx,d,...pt(.691),lamp,1.771,4.61*size,.53)
}

export function bridgeOptics(ctx,d){
  const y=20.902
  d.column(front[0],y-.034,front[2],.629,.226,steel,'shell',.614,10)
  reflector(ctx,d,front,target,1)
  d.block(34.084,y,.197,4.376,.419,5.803,ivory,'shell',.548)
  d.block(34.084,y+.411,.197,4.512,.192,5.926,bronze,'nickel',.649)
  d.block(34.084,y+.606,.197,3.923,.387,5.211,steel,'shell',.311)
  d.block(34.084,y+.998,.197,4.416,.178,5.603,ivory,'shell',.291)
  for(let i=0;i<7;i++)d.block(34.084+(i-3)*.49,y+.737,2.834,.371,.181,.135,i%4===0?steel:lamp,'glass')
  // Radio direction finder over the chart room and the two lookouts'
  // open bridge wings, with a short railing and a low anti-glare lip.
  d.column(34.128,y+1.153,.014,.239,1.17,steel,'shell',.189,8)
  d.column(34.128,y+2.315,.014,.26,.173,brass,'nickel',.214,9)
  for(const u of [0,Math.PI*.5]){
    d.at(34.128,y+3.417,.014,u,()=>{
      arc(d,0,0,0,.99,.99,.049,brass,'nickel',20,0,TAU)
      d.rod([-.953,0,0],[.953,0,0],.043,steel,'metal',5)
    })
  }
  for(const s of pair){
    d.block(35.617,y,7.593*s,7.055,.127,.112,steel,'metal')
    d.block(35.617,y+.641,7.593*s,7.129,.084,.103,brass,'nickel')
    for(let j=-3;j<=3;j++)d.block(35.617+1.137*j,y+.101,7.593*s,.063,.534,.073,steel,'shell')
    d.column(40.072,y,5.943*s,.091,1.151,bronze,'metal',.064,6)
    const lamp=s>0?mint:ruby // market faces the starboard beam
    d.column(40.072,y+1.139,5.943*s,.159,.264,tint(lamp,2.74),'glass',.172,8)
    d.column(40.072,y+1.417,5.943*s,.184,.082,dark,'metal',.096,8)
    if(s>0)glint(ctx,d,40.072,y+1.264,5.943,lamp,.87,3.81,.81)
  }
}

export function shipHaze(ctx,group,clock,stacks){
  // One draw for the rays in front of all three boilers, the gallery
  // windows, two door lights, and the beam under the signal pennant.
  const local=([x,y,z])=>[-z,y,x]
  const mesh=prismLight(group,clock,[liner.x,waterLevel,liner.z],[0,18,0,85],
    'North Star • lamp pools and bow searchlight',ray=>{
      const light=(a,b,width,falloff,tone)=>ray(local(a),local(b),
        [width,width,falloff,falloff],[...tone,1])
      light(front,target,.569,6.724,[.349,.298,.214])
      for(const x of stacks)for(const s of pair)
        light([x+2.472*s,18.823,5.233],[x+2.682*s-1.927,29.941,3.33],.492,3.182,[.393,.097,.044])
      for(const s of pair){
        light([-1.52+s*8.134,14.117,11.981],[-1.52+s*8.352,8.573,12.796],.349,2.11,[.39,.236,.104])
        light([-1.52+s*4.091,12.436,12.113],[-1.52+s*3.641,7.193,15.481],.317,3.26,[.064,.191,.183])
      }
      for(const x of [-28.76,25.93])for(const s of pair)
        light([x+2.421*s,4.902,12.582],[x+s*1.81,.172,13.593],.311,1.993,[.265,.135,.061])
    })
  ctx.reflectionLimits.push({mesh})
}
