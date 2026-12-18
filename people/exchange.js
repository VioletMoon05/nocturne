import * as THREE from 'three'
import {Form,cos,sin,smooth,clamp,damp,mix} from './form.js'
import {reach} from './reach.js'
import {proof} from './deadline.js'

// A pair studying the same board, one checking the printed close and the
// other following the strip, making a calculation and consulting a watch.
export function exchange(cast,city,fixed,routes){
  const house=cast.house
  if(!house||!city.canWalk(104.36,.12,-96.73,.251))return
  function broker(x,z,yaw,variant,size,build,hat){
    const a=cast.add({street:true,role:'gent',variant,hat,build,size,social:true,
      seed:91.36+variant*2.47},x,.12,z,yaw)
    a.exchange=true
    a.passingRoomSq=.377
    fixed.push(a)
    return a
  }
  const reader=broker(104.36,-96.73,1.236,3,1.026,1.069,true)
  const office=house.scene.getObjectByName('Herald • the late edition')
  reader.edition=proof(house,reader,office?.userData.imprint)
  const trader=broker(105.23,-95.03,1.92,1,.974,.968,false)
  trader.afterPose=(a,t)=>{
    const {bones,rig}=a
    const chest=bones[rig.chest],head=bones[rig.head]
    const f=t%16.97
    const check=smooth((f-5.18)/.73)*smooth((8.21-f)/.83)
    const aside=smooth((f-11.79)/.89)*smooth((14.34-f)/.69)
    const count=.5+.5*sin(1.178*t)
    const up=1-check-aside
    chest.rotation.x+=-.068*up+.112*check
    chest.rotation.y+=.214*aside-.12*check
    head.rotation.x+=(-.324+.036*cos(t*2.51))*up+.486*check
    head.rotation.y+=(.469*count-.226)*up+.764*aside-.153*check
    head.rotation.z+=.051*aside
    a.speech=aside*(.36+.24*sin(t*16.66)+.12*sin(t*19.11))
    reach(a,-1,[-.079,1.261,.273],[-.526,-1,.106],[-1.586,-.214,.72],check,.38)
    reach(a,1,[.179,1.176,.252],[.67,-1,.217],[-1.15,.242,-.176],aside*.86,.57)
  }
  const patrons=routes.filter(q=>q.job==='counter'||q.job==='broker')
  for(const side of [-1,0,1])clerk(cast,patrons,side)
}

// Heavy stock, ruled in two inks, with a second carbon sheet showing
// underneath. The origin is the middle of the slip on the desk.
function voucher(house,mesh){
  const f=new Form()
  function line(x,z,width,depth,colour,y=.002){
    f.patch([[x,y,z],[x,y,z+depth],[x+width,y,z+depth],[x+width,y,z]],colour)
  }
  line(-.107,-.101,.196,.216,0xaa7e58,0)
  line(-.097,-.103,.196,.215,0xffdfaa,.001)
  line(-.088,-.093,.173,.023,0x55312d)
  line(-.059,-.084,.115,.004,0xffdfa3,.0027)
  line(-.087,-.066,.172,.002,0x882124)
  for(let i=0;i<10;i++){
    const z=-.049+.0147*i
    line(-.085,z,.071+.027*cos(5.671*i),.004,0x573631)
    line(.045,z,.031+.01*sin(7.61*i),.004,0x573631)
  }
  for(const x of [-.088,.035,.087])line(x,-.062,.0014,.162,0x9a3b26)
  f.oval(-.046,.003,.076,.019,.002,.019,0xa5251c,12,5)
  const shape=f.surface()
  const paper=new THREE.Mesh(shape,house.cloth)
  paper.name='Argent • deposit slip'
  mesh.add(paper)
  house.release.push(()=>{shape.dispose();paper.removeFromParent()})
  return paper
}

function clerk(cast,patrons,side){
  const x=96+6.012*side,female=side===0
  // The grille and service desk own collision. Keep staff separate from
  // the footpath company and do not register them as street targets.
  const a=cast.add({street:true,social:true,role:female?'gown':'gent',variant:female?4:side===1?1:3,
    hat:false,blonde:false,seed:113.81+2.7*side},x,.12,-103.32,0)
  const paper=voucher(cast.house,a.mesh)
  const pulse=(t,start,end,rise=.62,fall=.56)=>smooth((t-start)/rise)*smooth((end-t)/fall)
  let attention=0,service=0,turn=0,startle=0
  a.afterPose=(a,time,dt)=>{
    const {bones,rig}=a,hip=bones[rig.hip],chest=bones[rig.chest],head=bones[rig.head]
    const t=time+side*3.53
    let customer=null,near=10,alarm=false
    for(const q of patrons){
      const b=q.slot?.actor
      if(!b)continue
      if(b.distress){
        if(b.distress.age<6.4)alarm=true
        continue
      }
      const dx=q.x-x,dz=q.z+101.76
      if(dx*dx+dz*dz<near){near=dx*dx+dz*dz;customer=q}
    }
    const serving=customer&&near<.63&&customer.wait>.05&&!customer.atStart
    startle=mix(startle,+alarm,damp(alarm?6.4:1.32,dt))
    attention=mix(attention,serving?customer.wait:0,damp(5.61,dt))
    turn=mix(turn,customer?clamp(customer.x-x,-.717,.717):0,damp(5.64,dt))
    if(serving)service=customer.sign
    const delivery=attention*pulse(service,2.14,5.26,1.027,.806)
    const check=attention*pulse(service,1.25,5.72,1.045,.717)
    const nod=attention*pulse(service,5.27,6.18,.319,.564)
    const scan=pulse(t%8.75,1.71,5.43,.631,1.163)*(1-attention)
    const reply=attention*(pulse(service,.953,1.92,.344)+pulse(service,5.26,7.818,.334))
    const reading=(1-attention)*(.731+.201*scan)+.821*check
    const work=1-startle
    a.speech=reply*work*(.592+.281*cos(time*13.59)+.093*sin(time*23.4))
    hip.position.y-=.221*startle
    hip.rotation.x+=.074*reading+.121*delivery+.236*startle
    chest.rotation.x+=.13*reading+.098*delivery+.184*startle
    chest.rotation.y+=.093*turn*attention+.061*sin(t*.611)
    head.rotation.x+=.435*reading+.146*nod+.043*sin(t*2.247)+.19*startle
    head.rotation.y+=.723*turn*attention+.141*reading*sin(t*1.445)+.283*startle*sin(t*2.118)
    const shuffle=.046*scan*sin(t*2.11)
    const u=.031+.064*delivery+shuffle
    const v=.441+.345*delivery+.033*scan*cos(t*2.126)
    paper.position.set(u,1.037+.019*scan,v)
    paper.rotation.set(-.141*scan,.127*sin(t*1.427)*(1-delivery),0)
    const tap=.012*check*(.5+.5*cos(10.213*t))
    // Left hand presents the slip through the opening, far enough that
    // the customer's right hand can reach the other end.
    reach(a,1,[u+.03,1.091+.028*scan+tap,.311+.292*delivery],
      [.498,-1,-.326],[-1.254,-.113,-.057],work,.138)
    reach(a,-1,[-.21+scan*.163,1.107+.031*scan,.338+.069*scan+shuffle],
      [-.532,-1,-.324],[-1.091,.269,.12],work,.318)
  }
}
