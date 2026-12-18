// A heel print and a short reflected cuff on wet stone. Animate from both
// ends of the foot. During a roll through the step, the toe stays grounded
// after the heel lifts. No additional scene, shadow map or render target.
const limit=8
export const FOOTING=/* glsl */ `
  uniform int footCount;
  uniform vec4 soles[${limit*4}];
  vec3 pickup(vec2 uv,float level) {
    const vec3 wash=vec3(.0035,.0051,.012);
    // Test each tap at the silhouette. A single bright shop window or
    // headlamp on the far side of a heel would leave a white streak.
    float err=abs(axialDistance(uv)-level);
    float cover=1.-smoothstep(.096,.248,err);
    vec3 tap=min(texture2D(source,uv).rgb,vec3(.164,.121,.159));
    return mix(wash,tap*vec3(.73,.82,1.02),cover);
  }
  vec3 wetStone(vec3 c,out vec2 contact) {
    contact=vec2(0.);
    if(footCount<1)return c;
    float z=axialDistance(vUv);
    if(z>14.2)return c;
    vec3 cam=eye[3].xyz;
    vec3 p=cam+mat3(eye)*viewPoint(vUv,z);
    // Take the broad street range here. The exact receiving height below
    // is the sampled floor under each heel, including raised galleries.
    // Grand Central is two levels deep. Heels still resolve to the
    // surveyed floor in the stairwell and along the lower platform.
    bool platform=p.y<.0 && p.y> -6.28 && abs(p.x+72.)<10.4 && p.z< -178.79;
    bool road=abs(p.y-.212)<.261 || platform;
    if(!road && abs(p.y-96.168)>.222)return c;
    vec2 ray=p.xz-cam.xz;
    float dist=max(.125,length(ray));
    ray/=dist;
    float fade=1.-smoothstep(9.,14.2,dist);
    float shadow=.0,weight=.0,height=.0;
    vec3 mirror=cam;
    for(int i=0;i<${limit*2};i++) {
      if(i>=footCount)break;
      vec4 heel=soles[i*2+1];
      vec2 delta=heel.xz-p.xz;
      float rr=dot(delta,delta);
      float high=abs(p.y-heel.w);
      if(high>.237||rr>(road?1.65:.24))continue;
      vec4 toe=soles[i*2];
      vec2 axis=toe.xz-heel.xz;
      if(rr<.24) {
        float u=clamp(-dot(delta,axis)/max(.001,dot(axis,axis)),.0,1.);
        float r=length(delta+u*axis);
        // The instep faces up just like a paving stone. Keep projected
        // neon on the actual ground beside it, including the lifted toe.
        float sole=mix(heel.y,toe.y,u);
        if(road)contact.y=max(contact.y,(1.-smoothstep(.071,.129,r))*
          smoothstep(.011,.046,p.y-sole));
        if(high>.042)continue;
        float lift=max(.0,sole-heel.w-.009);
        float inside=1.-smoothstep(.025,.109+.21*lift,r);
        float edge=1.-smoothstep(.03,.253+.26*lift,r);
        float shade=(.574*inside+.234*edge)*exp2(-13.8*lift);
        if(road) {
          // Crisp directly below the sole, with a soft pool reaching out
          // onto the glossy slab. Let the shadow release on the lifted heel.
          float core=1.-smoothstep(.042,.089+.29*lift,r);
          shade+=(.157*core+.034*edge)*exp2(-19.1*lift);
        }
        shadow=max(shadow,shade);
      }
      if(!road||high>.042)continue;
      // Extend the view ray a few centimetres beyond the street and flip
      // it vertically to find the shoe on the visible side of the plane.
      vec2 toShoe=delta+axis*.316;
      float along=dot(toShoe,ray);
      if(along<-.039||along>1.13)continue;
      float h=along*(cam.y-heel.w)/dist;
      float up=max(.0,min(heel.y,toe.y)-heel.w);
      if(h<up-.023||h>.458)continue;
      float across=abs(dot(toShoe,vec2(-ray.y,ray.x)));
      float width=.094+.17*h+.28*abs(dot(axis,vec2(-ray.y,ray.x)));
      float w=(1.-smoothstep(.021,width,across))*
        (1.-smoothstep(.093,.457,h))*(1.-smoothstep(.517,1.13,along))*
        smoothstep(up-.023,up+.051,h);
      if(w>weight) {
        weight=w;
        height=h;
        mirror=vec3(p.x+ray.x*along,heel.w+h,p.z+ray.y*along);
      }
    }
    if(weight>.001) {
      vec3 q=(mirror-cam)*mat3(eye);
      vec2 uv=.5-.5*(q.xy/(min(-.01,q.z)*optics.xy)+principal);
      // Ripples are locked to the road even when the camera turns.
      vec2 ripple=p.xz*vec2(.117,.493);
      float wave=textureLod(weather,ripple,0.).r-.5;
      float scale=(.0064+.047*height)/max(.33,-q.z);
      vec2 blur=.58*scale/optics.xy;
      uv+=blur*vec2(3.37*wave,1.87*wave);
      float margin=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
      vec2 a=blur*vec2(1.,.53), b=blur*vec2(.47,-1.24);
      vec3 impression=.28*pickup(uv,-q.z)+
        .18*(pickup(uv+a,-q.z)+pickup(uv-a,-q.z)+pickup(uv+b,-q.z)+pickup(uv-b,-q.z));
      float wet=.68+.32*smoothstep(.016,.19,c.r+.5*c.b);
      vec3 ink=mix(vec3(.0035,.0051,.012),impression,smoothstep(.0,.014,margin));
      c=mix(c,ink,weight*wet*fade*(.75+.37*wave));
    }
    if(road){
      contact.x=shadow*fade;
      contact.y*=fade;
      return c;
    }
    return c*(1.-shadow*fade);
  }
`

export function createFooting() {
  const raw=new Float32Array(limit*12),packed=new Float32Array(limit*16)
  const footCount={value:0}
  let people=null,city=null
  function setCompany(cast,stage){people=cast;city=stage}
  function update(camera,enabled) {
    footCount.value=0
    if(!enabled||!people?.contacts)return
    const n=people.contacts(raw,limit)
    const eye=camera.position
    let k=0
    for(let i=0;i<n*12;i+=6) {
      const x=raw[i+3],y=raw[i+4],z=raw[i+5]
      if((x-eye.x)**2+(z-eye.z)**2>15*15)continue
      const floor=city.floor(x,y,z)
      if(Math.abs(y-floor)>.59)continue
      packed[k++]=raw[i]
      packed[k++]=raw[i+1]
      packed[k++]=raw[i+2]
      packed[k++]=floor
      packed[k++]=x
      packed[k++]=y
      packed[k++]=z
      packed[k++]=floor
    }
    footCount.value=k/8
  }
  return {uniforms:{footCount,soles:{value:packed}},setCompany,update}
}
