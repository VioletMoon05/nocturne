import * as THREE from 'three'

// Each prism is a true finite light volume. A camera ray clips against six
// local planes, including the exit when the camera is inside the beam. The
// window's mullions continue through the suspended dust in the same frame.
export function prismLight(group,clock,position,bounds,label,fill) {
  const geometry=new THREE.InstancedBufferGeometry()
  const box=new THREE.BoxGeometry(2,2,1)
  geometry.setAttribute('position',box.getAttribute('position'))
  geometry.setIndex(box.getIndex())
  const origins=[],directions=[],sizes=[],colors=[]
  function ray(from,to,size,tint) {
    origins.push(...from)
    directions.push(...to.map((v,i)=>v-from[i]))
    sizes.push(...size)
    colors.push(...tint)
  }
  fill(ray)
  geometry.setAttribute('startPoint',new THREE.InstancedBufferAttribute(new Float32Array(origins),3))
  geometry.setAttribute('travel',new THREE.InstancedBufferAttribute(new Float32Array(directions),3))
  geometry.setAttribute('spread',new THREE.InstancedBufferAttribute(new Float32Array(sizes),4))
  geometry.setAttribute('colorAir',new THREE.InstancedBufferAttribute(new Float32Array(colors),4))
  geometry.instanceCount=origins.length/3
  geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(...bounds.slice(0,3)),bounds[3])
  const mat=new THREE.ShaderMaterial({
    depthWrite:false,transparent:true,toneMapped:false,blending:THREE.AdditiveBlending,
    forceSinglePass:true,side:THREE.DoubleSide,uniforms:{time:clock},
    vertexShader:`
      attribute vec3 startPoint,travel;
      attribute vec4 spread,colorAir;
      varying vec3 localEye,localP;
      varying vec4 widths,pigment;
      void main(){
        vec3 w=normalize(travel);
        vec3 u=normalize(cross(vec3(0.,1.,0.),w));
        vec3 v=cross(w,u);
        vec3 eye=cameraPosition-(modelMatrix*vec4(startPoint,1.)).xyz;
        localEye=vec3(dot(u,eye),dot(v,eye),dot(w,eye)/length(travel));
        float t=position.z+.5;
        localP=vec3(position.xy*mix(spread.xy,spread.zw,t),t);
        vec3 p=startPoint+u*localP.x+v*localP.y+travel*t;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        widths=spread;
        pigment=colorAir;
      }`,
    fragmentShader:`
      uniform float time;
      varying vec3 localEye,localP;
      varying vec4 widths,pigment;
      void plane(inout vec2 limits,float origin,float slope) {
        float t=-origin/(abs(slope)>.0001?slope:.0001);
        if(slope<0.)limits.y=min(limits.y,t);else limits.x=max(limits.x,t);
      }
      void main(){
        vec3 ray=localP-localEye;
        vec2 origin=mix(widths.xy,widths.zw,localEye.z);
        bool inside=localEye.z>0.&&localEye.z<1.&&all(lessThan(abs(localEye.xy),origin));
        if(inside==gl_FrontFacing)discard;
        vec2 taper=(widths.zw-widths.xy)*ray.z;
        vec2 span=vec2(0.,1000.);
        plane(span,localEye.z,ray.z);
        plane(span,1.-localEye.z,-ray.z);
        plane(span,origin.x-localEye.x,taper.x-ray.x);
        plane(span,origin.x+localEye.x,taper.x+ray.x);
        plane(span,origin.y-localEye.y,taper.y-ray.y);
        plane(span,origin.y+localEye.y,taper.y+ray.y);
        if(span.y<=span.x)discard;
        float w=length(ray*vec3(1.,1.,12.))*(span.y-span.x);
        float alpha=0.;
        for(int i=0;i<6;i++) {
          vec3 p=localEye+ray*mix(span.x,span.y,(float(i)+.5)/6.);
          vec2 st=p.xy/mix(widths.xy,widths.zw,p.z);
          float amount;
          if(pigment.w>.5) {
            amount=exp2(-5.8*dot(st,st))/(1.+7.4*p.z);
          }else{
            float window=1.-smoothstep(.32,1.,max(abs(st.x),abs(st.y)));
            float bars=.34+.66*smoothstep(.025,.255,abs(fract(st.x*3.5)-.5));
            amount=window*bars;
          }
          float eddies=.84+.16*sin(4.2*p.z+4.7*p.x+2.1*p.y+.37*time);
          alpha+=amount*eddies*(1.-smoothstep(.115,1.,p.z));
        }
        gl_FragColor=vec4(pigment.rgb,alpha*.16667*(1.-exp2(-w*.65)));
        #include <colorspace_fragment>
      }`
  })
  const mesh=new THREE.Mesh(geometry,mat)
  mesh.position.set(...position)
  mesh.name=label
  mesh.renderOrder=9
  group.add(mesh)
  return mesh
}
