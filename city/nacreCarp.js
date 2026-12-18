import * as THREE from 'three'
import { Draft, TAU, cos, sin, tint, random } from './draft.js'
import { paint } from './lapidary.js'

const milk=0xffefc1,gold=0xffb14e,night=0x101226
const colors=[
  [0xffdfa1,0xe45e34,0x85232d,0xffb44f,0xff7942],
  [0x9cf5d7,0x1ca795,0x0b5264,0xffd071,0x3fc0ad]
]

// An articulated carp from the tidal mosaic. A pointed run of gold
// scales continues out of the body and into the rays of the forked tail.
function carp(d,id){
  const [light,red,dark,edge,middle]=colors[id]
  const profile=[
    [1.026,.076,.061,-.032],[.986,.159,.099,-.025],[.819,.237,.201,.036],
    [.645,.303,.229,.057],[.467,.352,.261,.062],[.251,.397,.273,.065],
    [.017,.409,.253,.045],[-.23,.352,.226,.027],[-.464,.289,.18,.004],
    [-.657,.198,.127,-.014],[-.848,.121,.071,-.027],[-.953,.084,.066,-.023]]
  const n=14
  function at(i,k,r=1){
    const [x,h,w,o]=profile[i],a=k*TAU/n
    return [x,o+cos(a)*h*r,w*sin(a)*r]
  }
  for(let i=1;i<profile.length;i++)for(let j=0;j<n;j++){
    const k=Math.min(j,n-1-j)
    const bright=i<3||k>4||i===5||i===8&&k===3
    const b=bright?light:(i===2||i===4&&k===1||i===9&&k===4)?dark:red
    const c=k===0?1.1:k<4?.89:k<6?.765:.42
    const h=i>3&&i<10&&k>0&&k<5
    const a=at(i-1,j),u=at(i-1,j+1),v=at(i,j+1),w=at(i,j)
    paint(d,[a,u,v,w],[tint(b,c),tint(b,c),tint(b,c*.871),tint(b,c*.871)])
    if(h){
      const p=at(i,j+.5,1.046)
      const q=at(i-1,j+.5,1.033)
      p[0]-=.022
      paint(d,[q,at(i,j+.193,1.027),p,at(i,j+.807,1.027)],
        [tint(b,c),tint(edge,.541),edge,tint(edge,.713)])
    }
  }
  for(const s of [-1,1]){
    d.ball(.813,.098,s*.198,.077,.079,.045,edge,'shade',8)
    d.ball(.816,.1,s*.228,.054,.06,.031,night,'shade',7)
    d.ball(.837,.126,s*.251,.019,.021,.011,0xfff6d1,'shade',6)
    d.chain([[.983,-.037,s*.071],[1.093,-.073,s*.131],[1.17,-.121,s*.208],[1.172,-.186,s*.197]],.009,gold,'shade',4)
    d.chain([[.663,.222,s*.192],[.581,.054,s*.246],[.636,-.126,s*.19]],.018,edge,'shade',4)
    const a=[.436,-.01,s*.231],b=[.278,-.114,s*.243]
    const outline=[[.192,.046,.441],[-.052,.134,.692],[-.306,.119,.797],[-.214,.044,.617],[-.114,-.043,.536],[.041,-.107,.409]]
    const rays=outline.map(([x,y,z])=>[x,y,s*z])
    for(let i=1;i<rays.length;i++){
      paint(d,[a,rays[i-1],rays[i]],[dark,i===1?light:middle,i===2?edge:red])
      d.rod(a,rays[i],.009,edge,'shade',4)
    }
    paint(d,[a,rays.at(-1),b],[red,dark,edge])
    const tail=[[-.759,.091,0],[-1.151,.337,.041],[-1.426,.562,.117],
      [-1.857,.612,.193],[-1.673,.448,.114],[-1.546,.237,.069],[-1.329,.049,.011],[-1.242,-.002,0]]
      .map(([x,y,z])=>[x,s*y,z*s])
    const root=[-.886,-.018,0]
    for(let j=1;j<tail.length;j++){
      paint(d,[root,tail[j-1],tail[j]],[dark,j%2?red:middle,j===3?milk:edge])
      d.rod(root,tail[j],.012,edge,'shade',4)
      d.rod(tail[j-1],tail[j],.009,milk,'shade',4)
    }
  }
  for(let j=0;j<6;j++){
    const a=at(4+j,0),b=at(5+j,0),f=(p,j)=>[p[0]-.17,p[1]+.196*(1-j/7),.028*sin(j)]
    paint(d,[a,f(a,j),f(b,j+1),b],[red,gold,middle,dark])
  }
  d.ball(1.023,-.03,0,.035,.052,.068,dark,'shade',6)
}

export function swimmers(ctx,root,mats){
  const d=new Draft(mats,'Nacre • carp in the steam')
  const data=d.batch('shade').p
  const fish=[],r=random(12532)
  for(let j=0;j<2;j++){
    const start=data.length
    carp(d,j)
    const end=data.length,drops=[]
    for(let k=0;k<14;k++){
      const lo=data.length
      const size=.016+.018*r()
      d.ball(0,0,0,size,size,size,k%3?colors[j][3]:milk,'shade',5)
      drops.push({lo,hi:data.length,life:r(),offset:r()-.5})
    }
    fish.push({start,end,drops,scale:j===0?1.131:.927})
  }
  const group=d.finish(root),mesh=group.children[0],g=mesh.geometry
  const p=g.attributes.position,basis=p.array.slice(),out=p.array
  p.setUsage(THREE.DynamicDrawUsage)
  mesh.position.set(144,.12,-96)
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,2.25,0),8.91)
  ctx.reflectionLimits.push({mesh:group})
  const traces=mats.water.uniforms.swimmers.value
  const pose=(dt,t)=>{
    if(!root.visible)return
    for(let j=0;j<2;j++){
      const {start,end,drops,scale}=fish[j]
      const heading=.223*t+j*3.317+.193*sin(t*.334+j*3.77)
      const x=4.817*cos(heading),z=4.613*sin(heading),y=2.113+.409*sin(heading*3+.41)+.449*j
      traces[j].set(x,y,z)
      const c=-sin(heading),s=cos(heading)
      const stroke=2.991*t+1.24*j
      for(let k=start;k<end;k+=3){
        const u=basis[k],v=basis[k+1],w=basis[k+2]
        const tail=Math.max(0,.4-u),sway=sin(stroke+u*1.621)
        const offset=w+tail*tail*.102*sway+.037*sin(stroke)
        const scaleX=u+.041*tail*cos(stroke+u*1.621)
        const flipper=Math.max(0,Math.abs(w)-.266)
        out[k]=x+scale*(scaleX*c-offset*s)
        out[k+1]=y+scale*(v+.161*u*cos(heading*3+.41)+flipper*.328*sin(4.42*t+j))
        out[k+2]=z+scale*(scaleX*s+offset*c)
      }
      for(const {lo,hi,life,offset} of drops){
        const phase=(t*.493+life)%1
        const a=heading-.332-.631*phase
        const u=(4.817+offset*.628)*cos(a),v=y+.192*offset+phase*.738,w=(4.613+offset*.628)*sin(a)
        const h=sin(Math.PI*phase)
        for(let k=lo;k<hi;k+=3){
          out[k]=u+basis[k]*h;out[k+1]=v+basis[k+1]*h;out[k+2]=w+basis[k+2]*h
        }
      }
    }
    p.needsUpdate=true
  }
  pose(0,0)
  ctx.updates.push(pose)
}
