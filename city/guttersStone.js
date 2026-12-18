import * as THREE from 'three'
import { random, TAU } from './draft.js'

// Two courses of paving slabs and five dressed kerb stones at about
// 8 mm per texel. The kerb unfolds from the vertical return over the
// rolled nose to the inlaid strip. The remaining rows hold gutter grit.
function blocks(course) {
  const w=384,h=course?144:272,cells=w*h,rand=random(course?71276:87671)
  const crags=new Float32Array(cells),chips=new Float32Array(cells)
  const relief=new Float32Array(cells),bytes=new Uint8ClampedArray(cells*4)
  function cut(x,z,r,scale,depth,field) {
    const angle=rand()*TAU,dx=Math.cos(angle)/r,dz=Math.sin(angle)/r
    const right=x+r,bottom=z+r
    for(let i=Math.ceil(z-r);i<=bottom;i++)for(let j=Math.ceil(x-r);j<=right;j++){
      const a=(j-x)*dx+(i-z)*dz,b=((i-z)*dx-(j-x)*dz)*scale
      const d=Math.max(Math.abs(a),Math.abs(b+.226*a),.773*Math.abs(a-b),.686*Math.abs(a+b))
      if(d<1.){
        const k=(j+w)%w+((i+h)%h)*w
        field[k]+=depth*Math.min(1.,(1.-d)*2.53)*(.911+.313*a)
      }
    }
  }
  // Larger breakouts with crushed flecks around them.
  for(let i=0;i<cells/161;i++){
    const x=rand()*w,z=rand()*h,r=1.58+rand()*rand()*5.72
    cut(x,z,r,1.09+rand(),.246+rand()*.834,crags)
    for(let j=0;j<4;j++)cut(x+(rand()-.5)*r*3,z+(rand()-.5)*r*3,.64+rand()*1.14,
                              1.07+rand(),rand()*1.732-1.,chips)
  }
  for(let i=0;i<cells/16;i++)cut(rand()*w,rand()*h,.57+rand()*.89,1.11+rand()*.615,rand()*1.567-.901,chips)
  const joint=new Float32Array(w)
  for(let x=0;x<w;x++) {
    const u=(x+.5)*(course?5:2)/w
    joint[x]=Math.abs(u-Math.round(u))*(course?.626:1.545)
  }
  for(let z=0;z<h;z++) {
    const v=course?(z+.5)/120-.12:(z+.5)*2/h
    const b=course?Math.min(Math.abs(v),Math.abs(.381-v)):Math.abs(v-Math.round(v))*1.097
    const gutter=course&&z>=69,distance=(z-74)/120-.17
    for(let x=0;x<w;x++) {
      const k=z*w+x,wear=Math.min(1.,crags[k]),grain=chips[k],grit=rand()-.5
      let body=grit*.068,shine=.0,y=.00111*grit-.00146*wear+.0031*grain
      if(gutter){
        const s=1.-Math.min(1.,Math.abs(distance+grit*.036)*4.3)
        const bank=(.159+.771*s)*(1.+wear*.831)
        y+=bank*(.0091*grain+.0028*grit-.0056*wear)
        body+=bank*(.842*grain+.421*grit-.599*wear-.172)
        shine=bank*(.226+Math.max(0.,grain))
      } else {
        const a=joint[x],lip=course&&Math.abs(v)<.082&&b<a
        const corner=Math.max(0.,1.-Math.max(a,b)*13.)
        const d=Math.min(a,b)-(.0069+.008*grit+wear*.026+.0096*corner)+(lip?.007:.0)
        const width=.014+wear*.017+(lip?.011:.0)
        const gap=Math.min(1.,Math.max(0.,.5-d/.0075))
        const bevel=Math.min(1.,Math.max(.0,1.-d/width))
        const step=bevel*bevel*(3.-2.*bevel)
        const edge=Math.max(0.,1.-d*12.)
        const soil=.334+edge*.893+corner*.817+(course?.38:.0)
        y-=(.0081+.014*wear+.006*corner+(lip?.011:.0))*(.71*step+.29*gap)
        y+=grain*soil*.0036
        body+=(grain*.571+grit*.143-wear*.247)*soil
        body-=gap*(lip?.223:.467)+step*.129+edge*wear*(lip?.498:.143)
        shine=(1.-gap)*(.676*bevel+.133*edge)+Math.max(0.,grain)*soil*.56
      }
      bytes[k*4+2]=128+body*143
      bytes[k*4+3]=255*shine
      relief[k]=y
    }
  }
  // Store the negative surface slope for both horizontal axes. Filtering
  // the tile therefore averages normals at oblique viewing angles.
  for(let z=0;z<h;z++)for(let x=0;x<w;x++) {
    const k=x+w*z
    bytes[k*4]=128+(relief[k+(x===0?w-1:-1)]-relief[k+(x===w-1?1-w:1)])*7990
    bytes[k*4+1]=128+(relief[k+(z===0?cells-w:-w)]-relief[k+(z===h-1?w-cells:w)])*7990
  }
  const map=new THREE.DataTexture(new Uint8Array(bytes.buffer),w,h)
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.generateMipmaps=true
  map.minFilter=THREE.LinearMipmapLinearFilter
  map.magFilter=THREE.LinearFilter
  map.needsUpdate=true
  map.name=course?'Stone • rolled edge and channel':'Stone • worn joints'
  return map
}

// Integrate the actual curb survey once. A straight run, a flared bay
// and its curved return all use the same length of cut stone. The final
// stone meets the first at the NE corner without a partial joint.
export function stoneLengths(survey,outlets=[]){
  const {data,width,height}=survey.image
  const n=width/2,marks=new Float32Array(n+1)
  const stride=(n+1)*4,values=new Uint8Array(stride*(height+1))
  // The last row describes the standard 1.8 m return. Lots without
  // their own survey, including the outer ring, share that course.
  const plain=t=>{
    const a=Math.abs(t),k=1+t*t
    if(17*a<=15.2)return 17
    return (15.2*(1+a)+Math.sqrt(1.8**2*k-(15.2*(1-a))**2))/k
  }
  for(let j=height;j>=0;j--){
    const base=width*j*4
    if(j<height&&data[base]===0){
      values.copyWithin(j*stride,height*stride)
      continue
    }
    let px=0,pz=0,length=0
    for(let i=0;i<=n;i++){
      const next=i===n?base:base+i*8,prev=i===0?base+width*4-4:base+i*8-4
      const q=i*4/n,k=Math.floor(q),t=(q-k)*2-1
      const a=j===height?plain(t):
        (15.+(256*(data[prev]+data[next])+data[prev+1]+data[next+1])/8192)/Math.sqrt(1+t*t)
      const b=a*t
      const x=k===1?-b:k===2?-a:k===3?b:a
      const z=k===1?a:k===2?-b:k===3?-a:b
      if(i)length+=Math.sqrt((x-px)**2+(z-pz)**2)
      marks[i]=length
      px=x;pz=z
    }
    const scale=Math.round(length/3.13)*3.13/length*384
    for(let i=0;i<=n;i++){
      const ticks=Math.round(marks[i]*scale),k=j*stride+i*4
      values[k]=ticks>>8
      values[k+1]=ticks&255
      values[k+2]=values[k+3]=255
    }
  }
  // Each drain divides its run of channel into two opposite flows.
  // Store the shorter walking distance around the stone, including
  // across the NE seam. A row without iron carries a sentinel of 128 m.
  for(const [x,z]of outlets){
    const i=Math.round(x/48),j=Math.round(z/48)
    const start=(24+i+7*j)*stride,end=start+4*n
    const u=x-48*i,v=z-48*j
    const turn=Math.abs(u)>Math.abs(v)?(u>0?.5:2.5)+.5*v/u:(v>0?1.5:3.5)-.5*u/v
    const q=turn*n/4,l=Math.min(n-1,Math.floor(q)),s=q-l,k=start+4*l
    const ticks=a=>256*values[a]+values[a+1]
    const mouth=(1-s)*ticks(k)+s*ticks(k+4),length=ticks(end)
    for(let a=start;a<=end;a+=4){
      const gap=Math.abs(ticks(a)-mouth)
      const run=Math.round(Math.min(gap,length-gap)*(512/384))
      if(run<ticks(a+2)){
        values[a+2]=run>>8
        values[a+3]=run&255
      }
    }
  }
  const map=new THREE.DataTexture(values,n+1,height+1)
  map.name='Stone • measured curb courses'
  map.minFilter=map.magFilter=THREE.LinearFilter
  map.unpackAlignment=1
  map.needsUpdate=true
  return map
}

// The six lamps in the street material are already faded as the eye
// moves. Weight their positions once per draw for a soft local key.
export function pointing(ctx,survey,outlets) {
  const key=new THREE.Vector3()
  const lights=ctx.ink.lightUniforms
  const stoneLamp={get value() {
    const eye=ctx.camera.position,m=ctx.camera.matrixWorld.elements
    const x=eye.x-1.87*m[8],z=eye.z-1.87*m[10]
    let u=-.041,v=.087,w=.068,total=.002
    const lamps=lights.nLight.value,power=lights.nPower.value
    for(let i=0;i<lamps.length;i++) {
      const a=lamps[i],b=power[i],dx=a.x-x,dz=a.z-z
      const d2=dx*dx+a.y*a.y+dz*dz
      const f=(.382*b.r+.473*b.g+.145*b.b)*Math.max(0,1-d2*a.w)/(.761+d2)
      u+=dx*f;v+=a.y*f;w+=dz*f
      total+=f
    }
    return key.set(x+u/total,v/total,z+w/total)
  }}
  return {stoneCut:{value:blocks(false)},stoneCourse:{value:blocks(true)},stoneLengths:{value:stoneLengths(survey,outlets)},stoneLamp}
}

export const cutStone=/* glsl */ `
      vec3 footprint=fwidth(world);
      if(nearStone>0. && kerb>-.511) {
        vec4 cut;
        vec3 base=vec3(.0,1.,.0),N;
        vec2 wobble=(wetness.xy-.5)*.008+grime*.007;
        float level=log2(max(1.,82.*max(max(footprint.x,footprint.z),footprint.y)));
        if(kerb>.381){
          vec2 shift=step(vec2(.0),vec2(stone-.5,.5-fract(stone*2.)));
          cut=textureLod(stoneCut,(slab+shift+wobble/slabSize)*.5,level);
          vec2 n=vec2(cut.r-.502,outward*(cut.g-.502));
          if(crosswise)n=n.yx;
          N=vec3(n.x,.5,n.y);
        } else {
          bool upright=curb<.5;
          float across=upright?world.y:sidewalk?.12+kerb:.617-kerb;
          cut=textureLod(stoneCourse,(vec2(clocking,across)+wobble)/vec2(3.13,1.2),level);
          vec2 n=apron.yz;
          vec2 s=vec2(-n.y,n.x);
          vec2 T=s*(cut.r-.502)+n*(upright?.5:.502-cut.g);
          N=vec3(T.x,upright?cut.g-.502:.5,T.y);
          if(upright)base=vec3(n.x,.0,n.y);
        }
        N=normalize(N);
        vec3 key=normalize(stoneLamp-world);
        float diffuse=dot(N-base,key);
        vec3 mirrorDir=normalize(key+normalize(cameraPosition-world));
        float shine=smoothstep(.79,.997,dot(N,mirrorDir))*cut.a;
        float body=1.76*(cut.b-.502);
        float strength=nearStone*(1.-.236*water)*(1.-smoothstep(.325,.502,-kerb));
        float gain=body+1.186*diffuse+(sidewalk?.127*seam:.0);
        paint*=1.+strength*clamp(gain,-.836,.726);
        paint+=strength*shine*(vec3(.061,.049,.043)+paint*.648);
        clearReturn*=1.-strength*.489*max(.0,-body);
      }
`
