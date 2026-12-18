import * as THREE from 'three'
import { Draft, TAU, sin, cos, tint } from './draft.js'
import { openingTime } from './movement.js'

const iron=0x232033, bronze=0x84533e, gilt=0xe6a964, jade=0x387176, umber=0x533b37
const sides=[-1,1]

// A chased copper band around the dial. Build a continuous bevel across
// the face so the moon catches one edge and the ceiling lamps the other.
function bezel(d,r,R,z,Z,col){
  const pt=(i,r,z)=>[sin(i*TAU/60)*r,r*cos(i*TAU/60),z]
  for(let i=0;i<60;i++){
    const patina=i>23&&i<37?.66+.13*cos(i*4):.92+.064*sin(i*2)
    d.face([pt(i,r,z),pt(i+1,r,z),pt(i+1,R,Z),pt(i,R,Z)],tint(col,patina),'metal')
  }
}

function clock(ctx,d,colour){
  d.rod([0,0,.025],[0,0,.131],.589,iron,'metal',40,.56,true)
  bezel(d,.534,.581,.174,.102,gilt)
  bezel(d,.511,.534,.168,.174,bronze)
  bezel(d,.475,.511,.145,.168,jade)
  bezel(d,.464,.475,.139,.145,gilt)
  d.rod([0,0,.128],[0,0,.135],.47,colour,'lamp',48,.47,true)
  bezel(d,.361,.37,.14,.14,umber)
  const point=(a,r,x,z)=>[r*sin(a)+x*cos(a),r*cos(a)-x*sin(a),z]
  for(let i=0;i<60;i++){
    const a=i*TAU/60
    const w=i%5?.004:.017, r=i%5?.429:i%15?.378:.323
    d.face([point(a,r,-w,.143),point(a,r,w,.143),point(a,.451,w,.143),point(a,.451,-w,.143)],iron,'metal')
    if(i%5===0){
      d.rod(point(a,.522,0,.171),point(a,.522,0,.19),.015,gilt,'metal',6,.011,true)
    }
  }
  const hub=new THREE.Group()
  hub.position.set(...d.world(0,0,.149))
  hub.rotation.y=Math.atan2(d.s,d.c)
  ctx.scene.add(hub)
  ctx.reflectionLimits.push({mesh:hub})
  const needles=[.295,.425,.431].map((length,i)=>{
    const hand=new Draft(d.materials,'Mercer • '+['hour','minute','second'][i])
    const w=[.023,.015,.006][i],z=i*.016
    const color=i===2?0xab2f21:0x241327
    hand.block(0,-.096,z,w*2,length+.059,.009,color,'metal')
    hand.face([[-w*1.7,length-.037,z],[w*1.7,length-.037,z],[0,length,z]],color,'metal')
    if(i===2)hand.rod([0,0,z],[0,0,z+.018],.033,bronze,'metal',12,.024,true)
    return hand.finish(hub)
  })
  ctx.updates.push(()=>{
    hub.visible=hub.position.distanceToSquared(ctx.camera.position)<80*80
    if(!hub.visible)return
    const time=ctx.clock.elapsed+openingTime
    needles[0].rotation.z=-time*TAU/43200
    needles[1].rotation.z=-time*TAU/3600
    needles[2].rotation.z=-ctx.clock.tick*TAU/60
  })
}

// The six feathers are folded down their spines, with progressively
// deeper tips. Keep the lower plinth within the measured pedestrian trim.
export function wingedDial(ctx,d,cool){
  const shade=cool?0x213846:0x4b1b2a
  d.block(0,1.126,.027,2.261,2.592,.044,iron,'metal')
  d.panel(0,1.156,.052,2.196,2.526,shade,'metal')
  for(const s of sides){
    for(let i=0;i<3;i++){
      const x=s*(1.079-.087*i),base=1.181+.082*i
      d.block(x,base,.069,.076,2.521-.074*i,.063,i===1?jade:bronze,'metal',.012)
      d.panel(x+.025,base,.103,.009,2.514-.074*i,gilt,'metal')
    }
    for(let i=0;i<6;i++){
      const y=1.827+i*.158, z=.089+i*.014
      const reach=.671+i*.066
      const a=[s*.076,y,z], b=[s*reach,y+.34,z], c=[s*(reach+.052),y+.534,z+.02], e=[s*.117,y+.194,z]
      const m=[s*(reach-.043),y+.384,z+.087]
      const face=(p,col)=>d.face(s===1?p:p.reverse(),col,'metal')
      face([a,b,m],umber)
      face([b,c,m],gilt)
      face([a,m,c,e],i%3===0?jade:bronze)
      d.rod(a,m,.013,gilt,'metal',4)
      d.rod(m,c,.011,gilt,'metal',4)
    }
    for(let k=0;k<4;k++){
      const y=1.392+k*.124
      d.rod([0,y,.068],[s*.821,y+.341,.072],.024,k===3?gilt:jade,'metal',4)
    }
    d.block(s*1.136,.157,.043,.124,3.411,.093,iron,'metal',.017)
    for(let i=0;i<4;i++)d.block(s*1.136,3.52+i*.097,.076,.148+.063*i,.094,.091+.032*i,i%2?bronze:jade,'metal',.033)
  }
  for(let i=-3;i<=3;i++){
    const y=1.254+.134*Math.abs(i)
    d.block(i*.119,y,.081,.106,3.835-y-.069*Math.abs(i),.069,i%2?bronze:shade,'metal',.023)
    d.panel(i*.119,y+.019,.117,.014,3.77-y-.069*Math.abs(i),gilt,'metal')
  }
  d.at(0,2.574,.078,0,()=>clock(ctx,d,cool?0xffdb92:0xa6deb8))
}

export function dado(d,width,cool){
  for(const [y,h,depth,col] of [[.38,.128,.097,iron],[.508,.027,.101,bronze],[.822,.096,.064,iron],[.918,.099,.092,cool?jade:umber],[1.017,.035,.105,gilt],[1.052,.048,.072,bronze]]){
    d.block(0,y,depth*.48,width,h,depth,col,'metal')
  }
  const count=Math.floor(width/.43),step=width/count
  for(let i=0;i<count;i++){
    const x=(i+.5)*step-width*.5
    for(const s of sides){
      const v=x+s*step*.5
      const leaf=[[x,.551,.043],[v,.686,.026],[v,.743,.028],[x,.627,.062]]
      d.face(s>0?leaf:leaf.reverse(),s>0?bronze:jade,'metal')
    }
  }
}

// A recessed office has three physical planes. The printed far room
// stays behind the lamp and desk, then the leaded glass and pass grille.
// The shallow jambs close the oblique sightline from the next bay.
export function serviceDesk(d,office,counter){
  const wood=[0x453239,0x4e2522,0x3b1b2a][office]
  const green=office===0?0x31756b:0x872827
  const light=office===0?0xf9d996:0xffad61
  for(const s of sides){
    d.block(s*1.083,.177,-.354,.174,3.858,.778,wood,'metal')
    d.block(s*.952,1.126,-.043,.037,1.702,.17,gilt,'metal')
    d.panel(s*.504,1.278,.056,.928,1.492,0x899bab,'glass')
    for(let i=0;i<4;i++){
      const y=2.58+i*.049
      d.face([[s*.49-.473,y,.016],[s*.49+.473,y,.016],[s*.49+.473,y+.03,-.019],[s*.49-.473,y+.03,-.019]],i%2?bronze:wood,'metal')
    }
    d.rod([s*.747,2.214,.024],[s*.747,2.792,.024],.005,bronze,'metal',4)
    d.column(s*.747,2.182,.024,.013,.051,gilt,'metal',.009,6)
  }
  d.block(0,2.768,-.361,2.136,1.242,.742,iron,'metal')
  d.block(0,.178,-.341,2.128,.967,.74,wood,'metal')
  d.block(0,1.139,-.361,2.024,.127,.796,0x291724,'metal')
  d.block(0,1.254,-.351,2.006,.041,.799,bronze,'metal')

  // Banker’s lamp. The open lower face shines down on the writing ledge.
  const hand=counter?1:-1
  d.at(.409*hand,1.297,-.315,0,()=>{
    d.column(0,0,0,.102,.029,bronze,'metal',.069,14)
    d.column(0,.028,0,.048,.077,gilt,'metal',.023,12)
    d.column(0,.105,0,.016,.307,bronze,'metal',.012,8)
    for(const s of sides){
      d.rod([0,.306,0],[s*.172,.397,0],.009,gilt,'metal',5)
      d.rod([s*.172,.397,0],[s*.172,.493,0],.009,gilt,'metal',5)
    }
    d.rod([-.158,.489,0],[.158,.489,0],.106,green,'lamp',14,.106,true)
    d.block(0,.389,0,.324,.058,.192,light,'lamp',.027)
    d.block(0,.442,0,.337,.019,.214,gilt,'metal',.018)
    d.rod([-.175,.48,0],[.175,.48,0],.022,bronze,'metal',7,.022,true)
    d.column(.128,.186,.06,.003,.212,gilt,'metal',.003,5)
    d.column(.128,.173,.06,.007,.02,gilt,'metal',.005,6)
  })
  d.at(-.559*hand,1.297,-.363,.154*hand,()=>{
    if(office===1){
      for(let i=0;i<3;i++)d.at(i*.025,i*.118,0,i*.12,()=>{
        d.block(0,0,0,.413,.116,.262,i===1?0xb26430:0xd99c63,'stone',.018)
        d.block(.066,0,0,.009,.119,.267,0x51231b,'metal')
        d.block(0,0,.013,.418,.119,.009,0x51231b,'metal')
        d.panel(-.085,.028,.133,.115,.055,0xffe3ae,'stone')
      })
    }else if(office===2){
      for(let i=0;i<7;i++){
        const h=.286+.093*cos(i*2)
        d.block((i-3)*.064,0,0,.061,h,.212,i%3===0?green:wood,'metal',.012)
        for(const y of [.041,h-.063])d.panel((i-3)*.064,y,.108,.055,.016,gilt,'metal')
      }
    }else{
      d.block(0,0,0,.435,.061,.263,wood,'metal',.015)
      for(const s of sides){
        d.column(s*.122,.061,0,.043,.116,bronze,'metal',.043,8)
        for(let i=0;i<5;i++)d.column(s*.122,.069+.021*i,0,.045,.005,gilt,'metal',.046,8)
        d.column(s*.122,.176,0,.053,.039,iron,'metal',.035,8)
      }
      d.block(.034,.241,0,.396,.029,.048,bronze,'metal')
      d.block(-.119,.189,0,.021,.132,.028,gilt,'metal')
      d.ball(.211,.283,0,.047,.033,.047,iron,'metal',8)
    }
  })
}
