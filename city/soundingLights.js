import { waterLevel } from './river.js'

// Handle positions use the same spine tangent as the weighted mesh.
// They illuminate both the haze surrounding a port and the travelling
// line of light below it in the river's angular reflection map.
export function ports(ctx) {
  const points=[]
  function bulb(x,y,z,hue,size,power,opacity) {
    const halo=ctx.glow?.(0,0,0,hue,size,0)
    const lamp=ctx.water?.lamp?.(0,0,0,hue,0)
    const u=Math.max(0,Math.min(1,(z+16)/21)),k=1-u*u*(3-2*u)
    points.push({x,y,z,power,opacity,halo,lamp,k,w:.097+2.419*k*k})
  }
  for(const s of [-1,1]) {
    bulb(2.423*s,.476,9.409,0xffad43,3.7,2.542,.521)
    bulb(2.313*s,.381,4.893,0xff8736,2.14,1.327,.213)
    bulb(1.863*s,.26,.496,0x43efba,3.996,1.784,.209)
    bulb(1.166*s,.111,-4.972,0x52eac2,2.92,1.433,.196)
  }
  bulb(0,1.892,10.21,0xffac49,3.18,1.51,.33)
  const {sin,cos,sqrt,exp}=Math
  return (run,t,dive,visible)=>{
    for(const p of points){
      const {x,y,z,k,w,lamp,halo}=p
      if(!visible) {
        if(lamp)lamp.power=0
        if(halo)halo.opacity=0
        continue
      }
      const q=run.z*12.81+z,u=q/12.81,a=t*2.767+z*.289
      const yaw=.0074*q+w*.289*cos(a)-.183*k*sin(a)
      const lift=11.889*exp(-.136*u*u),climb=-.272*u*lift/12.81
      const base=1/sqrt(yaw*yaw+1),unit=1/sqrt(yaw*yaw+climb*climb+1)
      const bank=.133*sin(a*.56)+.276*cos(u*1.213)
      const high=x*sin(bank)+y*cos(bank),side=x*cos(bank)-y*sin(bank)
      const dx=run.x+.0037*q*q+w*sin(a)+base*(run.w*side-unit*climb*yaw*high)
      const dy=waterLevel-9.953-dive+lift+high*unit/base
      const dz=run.y+run.w*q-base*(yaw*side+unit*climb*run.w*high)
      const wash=Math.max(0,Math.min(1,(dy-waterLevel)*1.41))
      const brightness=(.775+.225*sin(t*3.55+.863*z))*wash
      if(halo){halo.x=dx;halo.y=dy;halo.z=dz;halo.opacity=p.opacity*brightness}
      if(lamp){lamp.x=dx;lamp.y=dy;lamp.z=dz;lamp.power=p.power*brightness}
    }
  }
}
