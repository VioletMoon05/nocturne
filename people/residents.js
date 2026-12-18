import { clamp,damp,sin,smooth } from './form.js'
import { proof } from './deadline.js'
import { reach } from './reach.js'

// The two gestures have a single cue. The visitor must actually have
// reached the rail, and a passing car or a street alarm can interrupt.
function balcony(cast,walks,position,yaw){
  const visitor=walks.routes.find(q=>q.job==='veranda')
  const a=cast.add({role:'gown',hat:false,variant:4,blonde:true,social:true},...position,yaw)
  let attention=0,answer=0,yielding=0
  a.afterPose=(a,t,dt)=>{
    const {bones,rig}=a
    const hip=bones[rig.hip],chest=bones[rig.chest],head=bones[rig.head]
    const b=visitor?.slot?.actor
    const watching=b&&!b.distress&&!visitor.atStart&&visitor.wait>.28
    const k=watching?visitor.sign:0
    const wave=smooth((k-1.753)/.389)*smooth((4.083-k)/.708)
    let alarm=false
    for(const slot of walks.slots){
      const u=slot.actor
      if(u.active&&u.distress?.age<5.63&&a.position.distanceToSquared(u.position)<98){
        alarm=true;break
      }
    }
    yielding+=(+alarm-yielding)*damp(alarm?7.35:1.634,dt)
    attention+=(+!!watching-attention)*damp(3.253,dt)
    answer+=(wave-answer)*damp(8.623,dt)
    const signal=answer*(1-yielding)
    const look=watching?Math.atan2(a.position.z-b.position.z,b.position.x-a.position.x):0
    const aside=clamp(look,-.719,.719)*attention
    // Keep one palm planted on the round top rail even when the upper
    // body turns to look down the road or answer the returning wave.
    hip.rotation.x+=.096+.056*attention+.306*yielding
    chest.rotation.x+=.128+.057*attention+.289*yielding
    chest.rotation.y+=.247*aside
    head.rotation.x+=.258+.251*attention+.065*sin(1.83*t)+.051*signal*sin(k*5)
    head.rotation.y+=.732*aside+.591*(1-attention)*sin(t*.62)
    head.rotation.z+=.076*signal
    a.speech=signal*(.387+.186*sin(19.411*t))
    for(const side of [-1,1]){
      reach(a,side,[side*.213,1.012,.295],[side*.695,-.913,-.234],
        [-1.271,.078*side,-.074*side],1,.11)
    }
    reach(a,1,[.353,1.643,.213],[.863,-.313,.12],
      [-2.909,-.101,.45*sin(k*8.576)],signal,.088)
  }
}

export function residents(cast,city,walks){
  if(!cast.house)return
  for(const {role,position,yaw,side,practice} of city.group?.userData?.madison||[]){
    if(role==='pianist')cast.add({role,hat:false,variant:1},...position,yaw).practice=practice
    if(role==='neighbour')balcony(cast,walks,position,yaw)
    if(role==='reader'){
      const actor=cast.add({role:'gent',seat:.508,hat:false,variant:side<0?2:3},...position,yaw)
      const office=cast.house.scene.getObjectByName('Herald • the late edition')
      proof(cast.house,actor,office?.userData.imprint)
      const read=actor.afterPose
      actor.afterPose=(a,t,dt)=>{read(a,t+side*4.31,dt);a.speech=0}
    }
  }
}
