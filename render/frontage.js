import * as THREE from 'three'

// The desk lamps and window lettering have real positions. Project their
// colors onto the nearby rain and lower stone in one soft, world-space map.
// Vertical placement and wall masks are evaluated against the actual depth.
export function frontageLights(){
  const n=768,scale=n/384
  const pixels=new Uint8Array(4*n*n)
  const book=new THREE.DataTexture(pixels,n,n,THREE.RGBAFormat)
  book.name='Gaslight and neon • reflected lettering'
  book.magFilter=book.minFilter=THREE.LinearFilter
  const rail={value:0}
  function pool(x,z,width,depth,c,k,facing){
    const col=new THREE.Color(c)
    const luminance=Math.max(.119,col.r,col.g,col.b)
    const u=facing?width:depth,v=facing?depth:width
    const x0=n/2+scale*x,z0=n/2+scale*z
    const rx=u*scale,rz=v*scale
    const lo=Math.max(1,Math.floor(x0-rx))
    const hi=Math.min(n-2,Math.ceil(x0+rx))
    const bot=Math.max(1,Math.floor(z0-rz))
    const top=Math.min(n-2,Math.ceil(z0+rz))
    for(let j=bot;j<=top;j++)for(let i=lo;i<=hi;i++){
      const a=(i+.5-x0)/rx,b=(j+.5-z0)/rz
      const d=1.-a*a-b*b
      if(d<=0)continue
      const w=d*d*k/luminance,offset=4*(j*n+i)
      pixels[offset]=Math.min(255,pixels[offset]+257*col.r*w)
      pixels[offset+1]=Math.min(255,pixels[offset+1]+257*col.g*w)
      pixels[offset+2]=Math.min(255,pixels[offset+2]+257*col.b*w)
    }
  }
  return {
    uniform:{value:book},rail,
    write(points){
      for(const p of points){
        const blade=p.mode==='plate'&&p.size>2.25
        const tube=p.mode==='tube'
        if(p.mode==='railway')rail.value=1
        if((!tube&&!blade)||p.opacity<.011||p.y>33||p.y<1.)continue
        const dx=p.x-Math.round(p.x/48)*48,dz=p.z-Math.round(p.z/48)*48
        const horizontal=Math.abs(dz)>Math.abs(dx)
        const side=Math.sign(horizontal?dz:dx)
        const radius=THREE.MathUtils.clamp(p.size,1.9,5.9)
        const spill=side*(.59+radius*.29)
        const w=THREE.MathUtils.clamp(Math.sqrt(p.opacity*3.),.312,.891)
        // Ruby gas and ice-blue glass keep their hue in reflection.
        const warm=new THREE.Color(p.color)
        const paint=warm.clone().multiply(warm).lerp(warm,.2)
        pool(p.x+(horizontal?0:spill),p.z+(horizontal?spill:0),
          radius*1.61,radius*2.046,paint,tube?.94*w:.593*w,horizontal)
      }
      book.needsUpdate=true
    }
  }
}

// A single instanced draw of paired moth wings. Only the nearest standards
// carry them. Orbit radii change slowly between hovering and darting.
export function createMoths(scene,clock){
  const g=new THREE.InstancedBufferGeometry()
  const wing=[0,0,.91,.481,.364,-.43]
  const v=[]
  for(const side of [-1,1])for(let k=0;k<6;k+=2)v.push(wing[k]*side,wing[k+1],0)
  g.setAttribute('position',new THREE.Float32BufferAttribute(v,3))
  const points=[]
  const shader=new THREE.ShaderMaterial({
    uniforms:{elapsed:clock},transparent:true,depthWrite:false,
    side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false,
    vertexShader:`
      uniform float elapsed;
      attribute vec4 post;
      varying float glint;
      void main(){
        float d=distance(post.xyz,cameraPosition);
        if(d>17.||cameraPosition.y>9.){
          gl_Position=vec4(0.,0.,2.,1.);return;
        }
        float m=post.w,phase=19.71*m;
        float a=elapsed*(2.16+1.333*m)+phase;
        float dart=.5+.5*sin(a*.931+sin(a*.136)*3.4);
        float r=.146+.213*m+.293*dart;
        vec3 point=post.xyz+vec3(r*cos(a),-.112-.281*dart+.135*sin(1.594*a+phase),r*sin(a));
        vec4 mv=viewMatrix*vec4(point,1.);
        float wings=sin(5.93*a+phase);
        float angle=sin(a-.1)+.72*cos(2.9*a);
        vec2 p=position.xy*vec2(.154+.881*abs(wings),1.);
        mv.xy+=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p*(.013+.009*m);
        glint=(1.-smoothstep(7.,16.,d))*smoothstep(.41,1.14,d)*(.33+.637*abs(wings))*(1.-.47*dart);
        gl_Position=projectionMatrix*mv;
      }
    `,
    fragmentShader:`
      varying float glint;
      void main(){
        gl_FragColor=vec4(1.32,.927,.543,glint);
        #include <colorspace_fragment>
      }
    `
  })
  const moths=new THREE.Mesh(g,shader)
  moths.frustumCulled=false
  moths.name='After dusk • silk wings'
  const accept=p=>{const seed=Math.abs(Math.sin(2.81*p.x-11.317*p.z))
    if(seed<.287)return
    for(let j=0;j<(seed>.76?5:3);j++)points.push(p.x,p.y,p.z,(seed+j*.381966)%1)}
  return {accept,object:moths,finish(){
    if(!points.length)return
    g.setAttribute('post',new THREE.InstancedBufferAttribute(new Float32Array(points),4))
    g.instanceCount=points.length/4
    scene.add(moths)
  }}
}
