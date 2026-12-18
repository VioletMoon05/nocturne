import * as THREE from 'three'
import { abs, clamp, cos, damp, max, min, mix, sin, smooth, TAU, tint } from './form.js'

const carmine={shade:0x270611,base:0x79091a,highlight:0xae1c29}
const aubergine={shade:0x1f0a21,base:0x491733,highlight:0x87375c}
function pigment(a,t,dye) {
  const fold=cos(11*a+t*.4)+.4*sin(6*a-.3*t)
  const side=max(0,cos(a-.92))
  const silk=tint(dye.shade,dye.base,.51+.18*sin(3*a+.31)+.17*fold+.13*side)
  return tint(silk,dye.highlight,.42*max(0,fold-.114)**4)
}

export function makeSilk(f,rig,club=false) {
  const N=club?40:80,M=club?18:30
  const dye=club?aubergine:carmine
  const start=f.positions.length/3
  // Carry the folds all the way up to the waistband. These final
  // stations share a ring of vertices with the moving, bias-cut panel.
  const darts=[[.968,.169,.128,-.009],[.996,.157,.122,-.007],
    [1.024,.143,.114,-.006],[1.044,.135,.107,-.005],[1.065,.128,.104,-.004],
    [1.089,.125,.102,-.003]]
  f.at((x,y)=>[rig.hip,rig.chest,smooth((y-.974)/.213)])
  f.grid(N,M+darts.length,(a,j)=>{
    if(j>M) {
      const [y,w,d,z]=darts[j-M-1]
      return [sin(a)*w,y,z+cos(a)*d]
    }
    const t=1-j/M
    return [sin(a)*(.176+.135*t),.939-.887*t,cos(a)*(.137+.26*t)-.013]
  },(a,j)=>j===0?(club?0x2c102c:0x40091d):pigment(a,1-j/M,dye))
  const sections=[
    [1.076,.125,.103,-.003],[1.106,.123,.101,-.003],[1.15,.127,.11,-.001],
    [1.184,.139,.125,.005],[1.233,.154,.15,.012],[1.261,.159,.158,.014],
    [1.288,.162,.157,.011],[1.316,.161,.148,.009],[1.345,.157,.132,.004],
    [1.364,.152,.12,.004],[1.377,.146,.112,.003]
  ]
  f.loft(sections,(a,j)=>pigment(a+.24*sin(a)*smooth((j+5)/12),(j+5)*.16,dye),N,(p,a,j)=>{
    const v=smooth((j-2)/8)
    p[1]-=v*(.102*max(0,-cos(a))**3+.045*max(0,cos(a))**9)
    p[2]+=.003*cos(a)*cos(7*a+j*.78)*v
  },false)
  f.at(rig.chest)
  for(const s of [-1,1]) {
    const strap=[
      [1.302,.087,.126,.147,.109],[1.349,.096,.123,.12,.096],
      [1.368,.099,.121,.094,.081],[1.393,.101,.119,.092,.081],
      [1.432,.101,.119,.089,.082],[1.451,.098,.116,.083,.072],
      [1.466,.092,.11,.069,.056],[1.479,.087,.105,.049,.034],
      [1.484,.086,.104,.02,.012],[1.484,.086,.104,-.014,-.015],
      [1.479,.087,.105,-.043,-.034],[1.464,.092,.11,-.067,-.058],
      [1.433,.101,.119,-.089,-.081],[1.386,.102,.119,-.09,-.078],
      [1.347,.098,.118,-.097,-.08],[1.305,.085,.111,-.111,-.09],
      [1.269,.074,.106,-.115,-.086]]
    f.grid(8,strap.length-1,(a,j,i)=>{
      const [y,x0,x1,z0,z1]=strap[j],u=s>0?i/8:1-i/8
      return [s*mix(x0,x1,u),y,mix(z0,z1,u)+cos(j*.191)*.0028*sin(u*Math.PI)]
    },(a,j,i)=>tint(club?0x281126:0x430513,dye.highlight,.24+.15*sin(i*.69)),false)
  }
  f.at((x,y)=>[rig.hip,rig.chest,smooth((y-.974)/.213)])
  f.loft([[1.06,.132,.108,-.003],[1.074,.131,.107,-.003],
    [1.1,.128,.106,-.003],[1.112,.127,.106,-.003]],
    (a,j)=>tint(0x190814,0x530e26,.08+.4*max(0,cos(a+1.7))**7+(j===3?.19:0)),32,null,false)
  for(let i=0;i<8;i++) {
    const a=TAU*i/8
    f.oval(-.103+sin(a)*.017,1.084+cos(a)*.021,.068+sin(a)*.012,
      .006,.006,.005,i%2?0x794933:0xe3ad75,7,4)
  }
  return {start,N,M,hip:new THREE.Quaternion(),point:new THREE.Vector3(),last:new THREE.Vector3(),
    wind:new THREE.Vector3(),initialized:false,lastTurn:0,swirl:0}
}

// The hem is draped around the actual thighs and calves, with a longer
// bias cut behind the ankles. The turn winds up the lower folds and the
// train follows through after the head and shoulders have stopped.
export function drape(actor,pose,figure,dt) {
  const {mesh,rig,bones}=actor
  const cloth=rig.silk,geo=actor.figure?.fabric ? actor.close : mesh.geometry
  const hip=bones[rig.hip],h=hip.position.y
  const {point,wind,last,start,N,M}=cloth
  const a=pose.p.a
  const c=cos(a),s=sin(a),k=damp(5.7,dt)
  if(cloth.initialized && dt>0 && dt<.13 && last.distanceToSquared(mesh.position)<.19) {
    wind.x=mix(wind.x,(last.x-mesh.position.x)/dt,k)
    wind.z=mix(wind.z,(last.z-mesh.position.z)/dt,k)
    const delta=a-cloth.lastTurn
    const spin=Math.atan2(sin(delta),cos(delta))/dt
    cloth.swirl=mix(cloth.swirl,clamp(spin,-3.2,3.2),k)
  } else {
    wind.set(0,0,0)
    cloth.swirl=0
  }
  last.copy(mesh.position)
  cloth.initialized=true
  cloth.lastTurn=a
  const dx=clamp((wind.x*c-wind.z*s)*.266,-.132,.132)
  const dz=clamp((wind.x*s+wind.z*c)*.313,-.167,.138)
  const drift=clamp(cloth.swirl/2.67,-1,1)
  const flare=max(abs(drift)*.97,figure.flare)
  const q=cloth.hip.copy(hip.quaternion).invert()
  const pos=geo.attributes.position,norm=geo.attributes.normal
  const legs=actor.frame.legs
  const tstamp=figure.beat
  for(let j=0;j<=M;j++) {
    const t=1-j/M,T=t*t,end=T*t
    const curve=smooth(t*2.28)
    const hem=.079+.106*flare*flare+.031*max(0,1-tstamp/1.316)
    const height=mix(h-.002,hem,t)
    const a=legs[1],b=legs[-1]
    const kneeA=clamp((a.start.y-height)/(a.start.y-a.bend.y))
    const kneeB=clamp((b.start.y-height)/(b.start.y-b.bend.y))
    const shinA=clamp((a.bend.y-height)/(a.bend.y-a.end.y))
    const shinB=clamp((b.bend.y-height)/(b.bend.y-b.end.y))
    const xA=mix(mix(a.start.x,a.bend.x,kneeA),a.end.x,shinA)
    const xB=mix(mix(b.start.x,b.bend.x,kneeB),b.end.x,shinB)
    const zA=mix(mix(a.start.z,a.bend.z,kneeA),a.end.z,shinA)
    const zB=mix(mix(b.start.z,b.bend.z,kneeB),b.end.z,shinB)
    const cx=.52*(xA+xB)*curve+dx*end+.055*drift*end
    const cz=-.012-.006*curve+.27*(zA+zB)*curve+dz*end
    const radius=max(.178-.031*sin(t*Math.PI)+.121*end+.188*flare*end,
      max(abs(xA-cx),abs(xB-cx))+.076)
    const front=.131+.036*curve+.031*end+.071*flare*end
    const back=.133+.077*curve+.262*end+.079*flare*end
    const edge=.072+.023*curve-.031*end
    const swirl=-drift*(.17*curve+.583*end)+.027*sin(tstamp*1.4-t*4)*T
    for(let i=0;i<N;i++) {
      const theta=i*TAU/N,r=theta+swirl,C=cos(r),S=sin(r)
      const ripple=cos(11*theta+.4*t)+.38*sin(6*theta-.29*t)
      const pleat=(.005*curve+.031*T+.014*flare*end)*ripple
      const train=max(0,-C)
      const flutter=.008*sin(7*theta)+(.041*flare+.007)*cos(4*theta+tstamp*2.08-t*4.8)
      const border=max(.024,hem+.019*C+.021*S+flutter+.044*train)
      const y=mix(.939,.941-h+border,t)
      const depth=C>0?front:back*(1-.26*curve*(1-train))
      // The supporting line of the cloth must clear both shin profiles,
      // including around the side of a bent knee on a backward step.
      const rx=radius+pleat,rz=depth+pleat
      const nx=S/rx,nz=C/rz
      const clearance=max((xA-cx)*nx+(zA-cz)*nz,(xB-cx)*nx+(zB-cz)*nz)+
        edge*Math.sqrt(nx*nx+nz*nz)
      const pressure=clearance-1
      const support=.5*(pressure+Math.sqrt(pressure*pressure+.0032))*smooth(t/.307)
      point.set(cx+S*rx*(1+support),y-.941,cz+C*rz*(1+support))
      if(t>0) {
        const u=point.x,y=point.y,z=point.z
        point.y+=.008*curve*sin(2*r-tstamp*1.4)
        point.applyQuaternion(q)
        point.set(mix(u,point.x,curve),mix(y,point.y,curve),mix(z,point.z,curve))
      }
      pos.setXYZ(start+j*N+i,point.x,.941+point.y,point.z)
    }
  }
  // Recompute just this contiguous fabric panel. The rest of the rig and
  // its bind-space normals stay in immutable GPU memory.
  const xyz=pos.array
  for(let j=0;j<=M;j++)for(let i=0;i<N;i++) {
    const n=start+j*N+i
    const l=3*(i?n-1:n+N-1),r=3*(i<N-1?n+1:n-N+1)
    const b=3*(j?n-N:n),t=3*(n+N)
    const ux=xyz[r]-xyz[l],uy=xyz[r+1]-xyz[l+1],uz=xyz[r+2]-xyz[l+2]
    const vx=xyz[t]-xyz[b],vy=xyz[t+1]-xyz[b+1],vz=xyz[t+2]-xyz[b+2]
    point.set(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx).normalize()
    norm.setXYZ(n,point.x,point.y,point.z)
  }
  for(const attribute of [pos,norm]) {
    attribute.clearUpdateRanges()
    attribute.addUpdateRange(3*start,3*N*(M+1))
    attribute.needsUpdate=true
  }
}
