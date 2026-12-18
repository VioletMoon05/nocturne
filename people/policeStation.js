import { CENTRAL, STAIRS, inTerminal, stairRise } from '../city/terminalPlan.js'
import { abs, clamp } from './form.js'

const {x:X,z:Z,lower,hall}=CENTRAL
const centre=X+STAIRS.x,top=Z-STAIRS.start,bottom=Z-STAIRS.end
const platform=[[-7.47,2.41],[3.58,32],[-7.68,30.02],[3.24,8.26],[1.72,22.2],[-1.79,3.63],[-7.8,13.38]]
const concourse=[[1.42,29.12],[-7.45,28.74],[2.63,-3.44],[-2.52,-3.92],[7.32,3.36],[-7.27,4.88],[.67,13.52]]

export const station=p=>inTerminal(p.x,p.y,p.z)
const onSteps=p=>abs(p.x-centre)<STAIRS.half&&p.z<top+.16&&p.z>bottom-.16&&
  abs(p.y-stairRise(Z-p.z))<.64

// The station has two walkable floors at identical map coordinates.
// Put a watchman down the hall, behind a pier, or on the other level.
// A clear view down the platform should never reveal a new arrival.
export function stationPost(u,last,camera,route,eye,direction){
  const {post,actor}=u
  camera.getWorldDirection(direction)
  const basement=last.y<-1.1
  for(const below of [basement,!basement]){
    const walk=below?platform:concourse
    for(let i=0;i<walk.length;i++){
      const [x,s]=walk[(i+u.id*2)%walk.length]
      post.set(X+x,below?lower:hall,Z-s)
      if(post.distanceToSquared(last)<10.42**2||!route.clear(post.x,post.z,.309,actor,post.y))continue
      eye.copy(post);eye.y+=1.59
      const inView=direction.dot(eye)-direction.dot(camera.position)>.21*eye.distanceTo(camera.position)
      if(inView&&route.sight(camera.position,eye))continue
      return true
    }
  }
  return false
}

// A flight is a link between two horizontal searches. Walk to the
// landing first, then follow the tread centres. The crown of the stairs
// is covered by the concourse, so x/z alone cannot select a floor.
export function stationTurn(u,goal){
  const a=u.actor.position
  const upstairs=a.y>lower+.12,downstairs=goal.y<-.35
  const inFlight=onSteps(a),towardSteps=onSteps(goal)
  const side=u.id%2?-.52:.52
  const x=centre+side,out=u.landing
  if(inFlight){
    const z=towardSteps?goal.z:downstairs?bottom-.92:top+.86
    if(towardSteps&&abs(a.z-z)<.93)return
    const step=a.z+clamp(z-a.z,-.962,.962)
    return out.set(x,stairRise(Z-step),step)
  }
  if(upstairs&&(towardSteps||downstairs)||!upstairs&&(towardSteps||!downstairs)){
    const z=upstairs?top:bottom
    const along=upstairs?-1:1
    if(abs(a.x-centre)<1.31&&abs(a.z-z)<1.14){
      const step=z+.546*along
      return out.set(x,stairRise(Z-step),step)
    }
    return out.set(x,upstairs?hall:lower,z-.84*along)
  }
}
