import { Draft, TAU, sin, cos } from './draft.js'
import { wheel, hoop } from './movement.js'
import { crank, wind } from './chime.js'

const gold=0xf1bb74, auburn=0x945139, lacquer=0x121225, brass=0xc37e49

// The handle centerline is shared with the wrist solver. The grip can
// turn freely around the crankpin, as on a barrel organ or a winding key.
export function key(ctx,clock,casework){
  const {x,y,z,r}=crank
  wheel(casework,x,y,.325,.211,.091,auburn,'metal',36)
  wheel(casework,x,y,.332,.192,.014,brass,'metal',36)
  wheel(casework,x,y,.335,.179,.011,lacquer,'metal',36)
  hoop(casework,x,y,.339,.151,.006,gold,'metal',32)
  hoop(casework,x,y,.339,.108,.003,brass,'metal',32)
  for(let k=0;k<24;k++){
    const a=TAU*k/24,u=sin(a),v=cos(a),w=k%3===0?.102:.127
    casework.rod([x+u*w,y+v*w,.341],[x+u*.146,y+v*.146,.341],k%3===0?.004:.002,
      k%3===0?0xffb856:brass,'metal',4)
  }
  const d=new Draft(ctx.materials,'The Observatory • winding key')
  wheel(d,0,0,.389,.051,.057,auburn,'metal',18)
  wheel(d,0,0,.397,.044,.017,gold,'metal',18)
  wheel(d,0,0,.407,.031,.021,lacquer,'metal',12)
  wheel(d,0,0,.421,.021,.041,brass,'metal',6)
  d.rod([0,-.072,.405],[0,r,.405],.028,brass,'metal',8,.016)
  d.rod([-.004,-.066,.427],[-.004,r,.417],.009,gold,'metal',4,.004)
  wheel(d,0,-.061,.431,.039,.056,brass,'metal',14)
  wheel(d,0,-.061,.435,.028,.009,gold,'metal',14)
  wheel(d,0,-.061,.439,.022,.009,0x790f28,'metal',12)
  wheel(d,0,r,.447,.033,.068,brass,'metal',14)
  wheel(d,0,r,.474,.012,.038,auburn,'metal',10)
  for(const [a,b,p,q,c] of [
    [-.063,-.056,.023,.031,gold],[-.056,-.043,.031,.022,brass],
    [-.043,-.039,.023,.023,gold],[-.039,-.017,.02,.024,lacquer],
    [-.017,.029,.024,.028,0x4c2527],[.029,.043,.028,.025,lacquer],
    [.043,.047,.025,.027,brass],[.047,.054,.027,.032,gold],
    [.054,.06,.032,.026,brass],[.06,.064,.026,.021,auburn]]){
    d.rod([0,r,z+a],[0,r,z+b],p,c,'metal',16,q,a===-.063||b===.064)
  }
  wheel(d,0,r,z+.067,.015,.011,gold,'metal',14)
  wheel(d,0,r,z+.069,.008,.003,0xbe251c,'metal',8)
  const handle=d.finish(clock)
  handle.position.set(x,y,0)
  return t=>{handle.rotation.z=-wind(t)}
}
