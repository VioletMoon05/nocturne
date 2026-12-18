import {Draft,TAU,cos,sin} from './draft.js'
import {paint} from './lapidary.js'
import {pierSurfaces} from './riverMetal.js'
import {mercury} from './mercury.js'

const night=0x0b192c, shell=0x132e3a, iron=0x24334b, old=0x885133
const brass=0xbd753d, gilt=0xf8c772, ivory=0xffe3a6
const green=0x18736e, sea=0x379993, aqua=0x84dfcb
const sides=[-1,1]

// Four parallel bowed iron girders. The level floor lets the two little
// signal rooms above the bank share a glazed passage. Its side plates
// taper out toward the abutments; the centre stays clear underneath.
function girder(d){
  const f=x=>-.97-3.89*(1-Math.sqrt(Math.max(0,1-(x/12.24)**2)))
  const n=28,x=i=>(i-n/2)*.86
  for(const s of sides) {
    for(let i=0;i<n;i++){
      const a=x(i),b=x(i+1),ya=f(a),yb=f(b)
      const u=2.213*s
      const edge=(x,y,z)=>[x,f(x)+y,u+s*z]
      for(const h of [0,.41]) {
        paint(d,[edge(a,h,-.36),edge(b,h,-.36),edge(b,h,.15),edge(a,h,.15)],
          [old,old,brass,brass],'brass')
      }
      paint(d,[edge(a,0,.15),edge(b,0,.15),edge(b,.41,.15),edge(a,.41,.15)],
        [iron,iron,green,green],'shell')
      paint(d,[edge(a,0,-.36),edge(b,0,-.36),edge(b,.41,-.36),edge(a,.41,-.36)],
        [old,old,iron,iron],'brass')
      for(const [h,r,c,m] of [[.03,.057,gilt,'inlay'],[.208,.027,aqua,'shade'],[.434,.086,old,'brass']])
        d.rod(edge(a,h,.167),edge(b,h,.167),r,c,m,5)
      d.rod([a,ya+.31,u],[b,-.25,u],.08,sea,'shell',5)
      d.rod([b,yb+.344,u-.146*s],[a,-.201,u-.146*s],.05,brass,'brass',5)
      if(i%2===0){
        const r=-ya-.17
        d.block(a,ya+.292,u,.12,r,.26,brass,'brass')
        d.block(a,ya+.077,u+.184*s,.102,.275,.064,old,'brass')
        d.ball(a,ya+.207,u+.234*s,.066,.053,.044,ivory,'inlay',6)
        d.rod([a,ya+.191,-1.854*s],[a,-.39,-.092*s],.078,iron,'brass',5)
      }
    }
  }
  d.block(0,.02,0,24.863,.41,4.177,night,'shell',.172)
  for(let k=-3;k<=3;k++){
    d.block(0,-.348,.597*k,24.683,.404,.111,k%2?old:shell,'brass',.047)
    if(k%2)d.block(0,-.367,.597*k,24.488,.046,.038,k%3?old:gilt,'inlay')
  }
  for(let i=-6;i<=6;i++){
    const u=1.806*i
    d.block(u,-.482,0,.24,.201,4.05,shell,'brass',.066)
    d.block(u,-.519,0,.09,.044,3.76,old,'brass')
    for(const s of sides)d.rod([u,-.482,1.68*s],[u+.896,-.38,.14*s],.034,brass,'inlay',4)
    if(i%2===0){
      d.column(u,-.607,0,.326,.14,brass,'brass',.452,10)
      d.column(u,-.671,0,.232,.069,ivory,'shade',.282,10)
    }
  }
}

// Deep light wells and separate bronze sashes reveal the thickness of the
// arcade when walking underneath. No decals on the back of the glass.
function booths(d){
  d.block(0,.47,0,24.107,3.154,3.557,night,'shell',.144)
  for(const [h,w,dep,c,m] of [[-.25,.223,4.775,iron,'shell'],[-.052,.079,4.812,brass,'brass'],
    [.055,.471,4.348,green,'shell'],[.48,.117,4.543,gilt,'inlay'],[3.226,.313,4.311,iron,'brass'],
    [3.501,.123,4.49,brass,'inlay'],[3.641,.2,4.692,night,'shell'],[3.85,.125,4.422,old,'brass']])
    d.block(0,h,0,24.07+h*.14,w,dep,c,m,.052)
  for(const s of sides)d.at(0,0,0,s===1?0:Math.PI,()=>{
    for(let j=-6;j<=6;j++){
      const x=j*1.815
      const warm=(j+7+s)%3>0
      const a=warm?0x6e362a:0x174163,b=warm?0xffc68b:0x7bc2c5
      for(const k of sides){
        const z=1.818,x0=x+.388*k
        paint(d,[[x0-.337,.601,z],[x0+.337,.601,z],[x0+.337,3.18,z],[x0-.337,3.18,z]],
          [a,a,b,b],'shade')
        d.rod([x0-.359,.594,1.969],[x0+.348,2.6,1.969],.027,old,'brass',4)
        d.rod([x0+.36,.594,1.984],[x0-.348,2.6,1.984],.024,old,'brass',4)
      }
      for(const [off,y,w,h,z,dep,c] of [[0,.538,.068,2.704,1.899,.157,old],[0,2.594,1.574,.074,1.903,.159,night],
        [-.878,.328,.267,3.051,2.036,.531,iron],[-.878,.48,.08,2.723,2.319,.074,brass],
        [-.878,2.94,.322,.158,2.035,.588,gilt]])d.block(x+off,y,z,w,h,dep,c,'brass',.026)
      if(j%2===0)d.block(x-.874,.949,2.368,.068,1.632,.062,aqua,'shade')
      const p=k=>[x+1.094*cos(k),3.948+.563*sin(k),1.858]
      for(let k=1;k<=6;k++)d.rod(p(k*TAU/12),p((k-1)*TAU/12),.043,brass,'inlay',5)
    }
    for(const k of sides){
      const x=k*10.61
      d.block(x,-1.504,2.382,1.18,6.34,.893,shell,'shell',.157)
      for(let i=-2;i<=2;i++){
        const h=6.057-.51*Math.abs(i)
        d.block(x+i*.25,-1.2-.165*Math.abs(i),2.898,.214,h,.308,old,'brass',.036)
        d.block(x+i*.25,-1.127-.165*Math.abs(i),3.068,.067,h-.201,.044,i%2?sea:gilt,'shade')
      }
      for(const [z,h,r,c,m] of [[3.558,.117,.612,brass,'brass'],[3.703,.464,.448,night,'shell'],
        [4.4,1.076,.313,ivory,'shade'],[5.481,.084,.414,gilt,'brass'],[5.571,.565,.237,green,'brass']])
        d.column(x,z,2.365,r,h,c,m,z>5.5?.009:r,8)
    }
    d.at(0,1.866,2.561,0,()=>mercury(d))
  })
}
export function cableArcade(ctx){
  const d=new Draft(pierSurfaces(ctx),'Mercury • the cable arcade')
  d.at(72,20.728,-98,0,()=>{girder(d);booths(d)})
  const main=d.finish(ctx.scene)
  ctx.reflectionLimits.push({mesh:main,x:72,z:-98,range:82})
  ctx.updates.push(()=>{
    const p=ctx.camera.position,dist=(p.x-72)**2+(p.z+98)**2
    main.visible=dist<181**2&&p.y<105
  })
}
