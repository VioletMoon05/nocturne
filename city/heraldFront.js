import * as THREE from 'three'
import { Draft, TAU, HALF, cos, sin, tint } from './draft.js'
import { proof, plate } from './heraldStock.js'

// Local centre is (-96,0). The street runs along +Z. All sills leave
// 3.46 m at the press entrance and the raised aisle to the tram is clear.
const sides=[-1,1], brass=0xca8c54,iron=0x0b1323,bronze=0x69432f,teal=0x123c44
const gilt=0xfca252,moon=0xffdeb1,oak=0x341825,edge=0x8d5943,grey=0x2a3348
function lamp(ctx,d,x,y,z,c,size,amount) {
  ctx.glow?.(...d.world(x,y,z),c,size,amount,'tube')
}
function pier(ctx,d,x,s,main=false) {
  const w=main?.792:.58
  d.block(x,0,12.884,w,6.682,.926,teal,'metal',.063)
  for(const h of [0,.252,.844,4.82,5.645,6.062]) {
    const ht=h<.2?.24:h<.3?.59:.157
    d.block(x,h,12.94,w+.112,ht,.956,h<.2||h>5?grey:bronze,'metal',.075)
    d.panel(x,h+ht-.027,13.428,w-.053,.032,brass,'metal')
  }
  for(let i=-1;i<=1;i++){
    const u=x+i*w*.281
    d.block(u,.925,13.361,.072,3.889,.109,i?bronze:brass,'metal',.021)
    d.block(u,4.978,13.366,.092,.872,.148,brass,'metal',.038)
    d.block(u,4.973+.069*Math.abs(i),13.448,.048,.788-.14*Math.abs(i),.092,i===0?gilt:moon,'lamp')
  }
  if(main) {
    d.block(x,2.064,13.483,.47,1.773,.361,iron,'metal',.087)
    for(let i=-2;i<=2;i++){
      const u=.079*i
      d.column(x+u,2.246+Math.abs(u),13.694,.047,1.447-2*Math.abs(u),i?gilt:moon,'lamp',.047,6)
    }
    for(let k=0;k<3;k++){
      d.block(x,2.053+k*.076,13.636,.616-k*.05,.066,.548,brass,'metal',.09)
      d.block(x,3.673+k*.076,13.636,.616-k*.05,.066,.548,k===1?gilt:brass,k===1?'lamp':'metal',.09)
    }
    lamp(ctx,d,x,2.92,13.894,gilt,1.51,.28)
  }
  const u=x+s*w*.43
  d.panel(u,1.11,13.355,.047,3.67,edge,'metal')
}
function glazed(d,x,w) {
  d.block(x,0,12.921,w,.659,.419,teal,'metal')
  d.block(x,.662,12.921,w,.102,.537,brass,'metal')
  for(let i=-2;i<=2;i++) {
    const u=x+w*i/5
    d.panel(u,.066,13.132,w/5-.078,.524,bronze,'metal')
    d.panel(u,.118,13.134,w/5-.171,.438,teal,'metal')
  }
  d.panel(x,.747,13.013,w,3.81,0x7bafc9,'glass')
  for(const f of [-.38,-.205,0,.205,.38]) {
    const u=x+f*w
    d.block(u,.768,13.039,.052,3.805,.076,bronze,'metal')
    d.panel(u,.843,13.08,.019,3.542,brass,'metal')
  }
  for(const h of [3.625,3.703,4.33,4.5])
    d.block(x,h,13.02,w,.048,.103,h<4?bronze:brass,'metal')
  d.block(x,4.521,12.919,w,2.16,.384,iron,'metal')
  proof(d,'lights',x,4.724,13.13,w,1.76,0xeddab9)
  d.at(x,0,12.711,Math.PI,()=>proof(d,'lights',0,4.724,0,w,1.76))
  for(const h of [4.54,6.405])d.block(x,h,12.95,w-.038,.162,.533,brass,'metal')
}
function lintel(ctx,d) {
  d.block(0,3.38,12.918,4.741,3.312,.547,teal,'metal')
  for(const s of sides){
    for(let i=0;i<3;i++){
      const u=s*(1.729+.061*i)
      d.block(u,0,12.841,.055,3.523,.892,i===0?iron:brass,'metal')
      d.panel(u,.02,13.303,.017,3.376,moon,'lamp')
    }
    // Brass frames of folded double doors, open towards the city desk.
    d.at(s*1.876,0,12.432,-s*.212,()=>{
      for(const z of [-1.453,0])d.block(0,0,z,.117,3.484,.088,brass,'metal')
      for(const y of [.007,.507,2.751,3.327])
        d.block(0,y,-.723,.106,y<.01?.499:.089,1.421,y<.01?teal:bronze,'metal')
      d.at(0,0,-.713,HALF,()=>d.panel(0,.579,0,1.398,2.82,0x95b3bc,'glass'))
      d.column(-s*.172,1.081,-1.249,.036,.781,brass,'metal',.036,8)
      for(const h of [1.129,1.795])d.block(-s*.085,h,-1.249,.17,.042,.042,brass,'metal')
    })
    if(s===1)for(let j=0;j<4;j++) {
      const y=3.422+j*.127
      d.block(0,y,13.004,3.705-.154*j,.113,.589,j===2?teal:brass,'metal',.054)
    }
  }
  proof(d,'hall',0,3.976,13.207,3.574,.762)
  proof(d,'wings',0,4.943,13.219,3.714,1.319)
  d.block(0,3.661,14.147,5.411,.249,2.471,teal,'metal',.43)
  for(let k=0;k<3;k++) {
    const w=5.833-k*.246
    d.block(0,3.858+k*.102,14.227,w,.086,2.849-k*.08,k===1?gilt:brass,k===1?'lamp':'metal',.425)
  }
  for(let k=0;k<9;k++){
    const u=.57*(k-4)
    for(let i=0;i<3;i++){
      d.column(u,3.609,13.406+i*.712,.078,.063,moon,'lamp',.096,8)
    }
    d.block(u+.288,3.639,14.065,.019,.042,1.842,brass,'metal')
  }
  lamp(ctx,d,0,3.669,15.272,gilt,4.47,.157)
}
export function showWindows(ctx,d) {
  d.block(0,6.444,12.904,24.18,.452,.479,teal,'metal')
  for(const s of sides){
    for(const x of [2.243,6.904,11.753])pier(ctx,d,x*s,s,x<3)
    d.block(11.961*s,0,12.692,.275,6.78,.613,iron,'metal')
    for(const [x,w]of [[4.569,4.21],[9.322,4.42]])glazed(d,s*x,w)
    proof(d,s<0?'west':'east',s*6.853,4.119,13.722,3.057,.792)
    d.block(s*6.883,4.072,13.324,3.259,.894,.774,bronze,'metal',.046)
    for(let i=0;i<3;i++){
      const w=3.059-i*.32
      d.block(s*6.866,3.844+.073*i,13.645,w,.068,.171,i===1?gilt:edge,i===1?'lamp':'metal')
    }
    lamp(ctx,d,s*6.865,5.512,13.34,0xffaf64,3.132,.204)
  }
  lintel(ctx,d)
}
// A punched-tape news sign. Split the ribbon exactly at the atlas wrap.
// Both ends remain in one draw while the arc turns around the corner.
function ribbonPath(){
  const curve=[[-11.81,14.09],[-9.681,14.09],[-6.751,15.98],[6.751,15.98],[9.681,14.09],[10.944,14.09]]
  for(let i=1;i<=12;i++){
    const a=HALF*i/12
    curve.push([10.944+3.146*sin(a),10.944+3.146*cos(a)])
  }
  curve.push([14.09,-8.253])
  return curve
}
export function ticker(ctx,root,stock) {
  const curve=ribbonPath()
  const length=[0]
  for(let i=1;i<curve.length;i++) {
    const [x,z]=curve[i-1],[u,v]=curve[i]
    length.push(length[i-1]+Math.hypot(u-x,v-z))
  }
  const g=new THREE.BufferGeometry()
  const n=(curve.length+2)*4
  const p=new THREE.BufferAttribute(new Float32Array(n*3),3)
  const uv=new THREE.BufferAttribute(new Float32Array(n*2),2)
  const tint=new THREE.BufferAttribute(new Float32Array(n*3).fill(1),3)
  const norm=new THREE.BufferAttribute(new Float32Array(n*3),3)
  const index=[]
  for(let i=0;i<n;i+=4)index.push(i,i+1,i+2,i,i+2,i+3)
  g.setIndex(index)
  g.setAttribute('position',p.setUsage(THREE.DynamicDrawUsage))
  g.setAttribute('color',tint);g.setAttribute('normal',norm.setUsage(THREE.DynamicDrawUsage))
  g.setAttribute('uv',uv.setUsage(THREE.DynamicDrawUsage))
  const mesh=new THREE.Mesh(g,stock)
  mesh.name='Herald • evening bulletin'
  mesh.frustumCulled=false
  root.add(mesh)
  mesh.position.set(-96,6.919,0)
  ctx.reflectionLimits.push({mesh,x:-89,z:11,range:65})
  const [[left,low],[right],,[,high]]=plate('line')
  const period=28.25
  let last=-1
  function feed(distance) {
    if(distance===last)return
    last=distance
    let k=0
    for(let i=1;i<curve.length;i++){
      const [x,z]=curve[i-1],[q,r]=curve[i]
      const l=length[i]-length[i-1],a=(q-x)/l,b=(r-z)/l
      let from=0,u=(length[i-1]+distance)%period
      while(from<l-1e-6){
        const until=Math.min(l,from+period-u)
        if(until>from+1e-7) {
          for(let j=0;j<4;j++){
            const d=j===1||j===2?until:from
            p.setXYZ(k,x+a*d,j<2?0:.886,z+b*d)
            norm.setXYZ(k,-b,0,a)
            uv.setXY(k++,left+(right-left)*(u+d-from)/period,j<2?low:high)
          }
        }
        from=until;u=0
      }
    }
    g.setDrawRange(0,k*1.5)
    p.needsUpdate=norm.needsUpdate=uv.needsUpdate=true
  }
  feed(0)
  ctx.updates.push((dt,t)=>{if(root.visible)feed((t*2.59)%period)})
}

export function cornice(ctx,d) {
  // Cantilevered over the original projecting bays and returning
  // to the east. The eleven underside lamps illuminate the news windows.
  const path=ribbonPath()
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i]
    const a=Math.atan2(z-v,u-x),w=Math.hypot(u-x,v-z)
    d.at((x+u)*.5,0,(z+v)*.5,a,()=>{
      const depth=i>1&&i<5?2.342:.856
      d.block(0,6.817,-.051-depth*.5,w,1.067,depth,iron,'metal')
      for(const h of [6.623,6.731,6.818,7.832,7.941,8.104]){
        const hot=h===6.818||h===7.832
        const deep=depth+.09
        // Leave a six-millimetre reveal between the lower bronze and
        // the illuminated strip. Both share the same outer face.
        const height=hot||h===6.731||h===8.104?.081:.097
        d.block(0,h,-deep*.5+.061,w+.049,height,deep,hot?gilt:bronze,hot?'lamp':'metal')
      }
    })
  }
  for(let i=-5;i<=5;i++){
    const x=1.16*i
    d.block(x,6.514,14.373,.112,.138,3.031,bronze,'metal')
    d.block(x,6.483,14.754,.085,.063,1.912,i%2?gilt:0x81dfda,'lamp')
    d.rod([x,5.941,13.066],[x,6.599,15.816],.051,brass,'metal',6)
  }
  for(const s of sides){
    for(const b of [0,1,2]){
      const a=HALF*(b+1)*.25
      d.rod([s*(6.223+1.269*sin(a)),5.915,13.13],[s*(6.223+1.269*sin(a)),6.623,14.57+.524*cos(a)],.081,brass,'metal',6)
    }
    lamp(ctx,d,7.487*s,7.311,15.615,0xff7836,5.34,.181)
  }
  for(let j=0;j<5;j++){
    const z=8.513-j*3.891
    d.block(13.327,6.089,z,.72,.538,.152,bronze,'metal',.049)
    d.rod([13.07,6.122,z],[14.073,6.792,z],.074,brass,'metal',6)
    if(j%2===0)lamp(ctx,d,14.223,7.359,z,gilt,4.61,.132)
  }
  for(const s of sides)for(const y of [9.209,10.744,12.454]){
    d.rod([s*3.682,y,14.966],[s*4.381,y+1.364,12.961],.137,bronze,'metal',6)
    d.rod([s*3.682,y,14.966],[s*4.381,y,12.948],.113,brass,'metal',6)
  }
  d.at(0,0,1.411,0,()=>{
    for(const s of sides){
      for(let k=0;k<3;k++){
        const x=s*(3.91+k*3.204)
        d.block(x,8.021,13.382,.464,5.632-k*.847,.764,teal,'metal',.073)
        d.panel(x,8.182,13.772,.067,4.521-k*.869,gilt,'lamp')
        d.block(x,13.661-k*.847,13.381,.589,.136,.963,brass,'metal',.028)
      }
      for(let i=0;i<4;i++){
        const span=6.17-i*.923
        d.block(s*(4.432+span*.5),8.337+i*.226,13.629,span,.121,.695,i%2?bronze:brass,'metal',.047)
        d.panel(s*(4.432+span*.5),8.353+i*.226,13.984,span-.132,.061,0x57e7d3,'lamp')
      }
    }
    for(const s of sides)for(const y of [8.221,9.666]){
      d.block(s*8.248,y,12.824,4.32,.087,2.225,bronze,'metal')
      d.panel(s*8.248,y+.021,13.959,4.22,.079,0xffde97,'lamp')
    }
    // Rising folded backplate and the newspaper's civic crest.
    for(let i=0;i<4;i++) {
      const w=11.568-i*1.596
      d.block(0,8.191,13.446+i*.091,w,3.082+i*.671,.483,teal,'metal',.082)
      d.block(0,11.273+i*.671,13.446+i*.091,w+.104,.118,.618,brass,'metal',.045)
    }
    d.block(0,8.594,13.873,9.024,3.387,.516,bronze,'metal',.117)
    proof(d,'title',0,8.684,14.165,8.88,3.212,0xedd8b3)
    lamp(ctx,d,0,10.25,14.22,0xffbb6f,6.421,.33)
    for(const s of sides) {
      for(let i=0;i<7;i++) {
        const x=s*(2.837+i*.657),y=13.915-.216*i
        d.rod([s*.31,y-1.355,14.003],[x,y+.464,14],.122,brass,'metal',5)
        d.rod([s*.33,y-1.341,14.12],[x,y+.492,14.113],.049,0x80f4de,'lamp',5)
      }
    }
    d.rod([0,13.371,13.493],[0,13.371,14.212],1.534,bronze,'metal',36,1.534,true)
    d.rod([0,13.371,14.214],[0,13.371,14.242],1.457,gilt,'lamp',32,1.457,true)
    proof(d,'sun',0,12.243,14.248,2.239,2.229)
    lamp(ctx,d,0,13.392,14.46,gilt,4.923,.265)
    for(let i=-2;i<=2;i++) {
      const x=i*.464,y=15.401+(2-Math.abs(i))*.521
      d.block(x,13.783,13.735,.419,y-13.783,.659,teal,'metal',.063)
      d.panel(x,14.641-.172*Math.abs(i),14.071,.078,y-14.714+.172*Math.abs(i),gilt,'lamp')
      d.column(x,y,13.687,.093,1.071,brass,'metal',.039,7)
    }
  })
}
