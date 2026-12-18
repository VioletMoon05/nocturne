import * as THREE from 'three'

// Optical sampling of the developed image. The current frame always
// supplies the high frequencies. The base modes use one fresh
// history sample. Ultra accumulates a bounded history, with a short memory
// close to the viewer, where people and vehicles cross the screen quickly.
const filter=/* glsl */ `
  uniform sampler2D plate;
  uniform sampler2D earlier;
  uniform highp sampler2D rangeMap;
  uniform mat4 oldLens;
  uniform vec4 optic;
  uniform vec2 lensRange;
  uniform vec2 shift;
  uniform vec2 pitch;
  uniform float continuity;
  uniform float resolution;
  uniform bool accumulate;
  uniform bool fineHistory;
  varying vec2 vUv;

  float light(vec3 c){return dot(c,vec3(.279,.602,.119));}
  float depthCode(float d) {return log2(1.+max(.0,d))*.092;}

  // A linear lookup of a moving image blurs a thin wire a little more
  // every frame. Collapse the inner two cubic weights into a bilinear
  // lookup on each axis and omit the four tiny diagonal lobes. Depth
  // stays linear, since ringing across a silhouette invalidates history.
  vec3 resample(vec2 st) {
    vec2 p=st/pitch;
    vec2 corner=floor(p-.5)+.5;
    vec2 f=p-corner;
    vec2 a=-.5*f*(1.-f)*(1.-f);
    vec2 d=-.5*f*f*(1.-f);
    vec2 bc=1.-a-d;
    vec2 c=f*(.5+f*(2.-1.5*f));
    vec2 m=(corner+c/bc)*pitch;
    vec2 lo=(corner-1.)*pitch,hi=(corner+2.)*pitch;
    vec3 y=textureLod(earlier,m,0.).rgb*bc.x*bc.y;
    y+=textureLod(earlier,vec2(lo.x,m.y),0.).rgb*a.x*bc.y;
    y+=textureLod(earlier,vec2(hi.x,m.y),0.).rgb*d.x*bc.y;
    y+=textureLod(earlier,vec2(m.x,lo.y),0.).rgb*bc.x*a.y;
    y+=textureLod(earlier,vec2(m.x,hi.y),0.).rgb*bc.x*d.y;
    return y/(bc.x+bc.y-bc.x*bc.y);
  }

  // A fine rippled edge has variation along the tangent too. Sample
  // along that direction, with very little diffusion across it. Stable
  // curves in a flat wall and the lower-contrast texture of cloth pass
  // through as exposed. All measurements here are on the print curve.
  vec3 soften(vec2 st,vec3 here,vec3 a,vec3 b,vec3 c,vec3 d){
    float m=light(here);
    vec4 l=vec4(light(a),light(b),light(c),light(d));
    float lo=min(m,min(min(l.x,l.y),min(l.z,l.w)));
    float hi=max(m,max(max(l.x,l.y),max(l.z,l.w)));
    float span=hi-lo;
    float power=smoothstep(.034+.069*hi,.118+.116*hi,span);
    if(power<.001)return here;
    vec2 crossGrad=vec2(l.y-l.x,l.w-l.z);
    float g=dot(crossGrad,crossGrad);
    vec2 tangent=vec2(crossGrad.y,-crossGrad.x)*inversesqrt(max(.002,g));
    float amount=abs(m-dot(l,vec4(.25)))/max(.037,span);
    float extent=.53+.67*amount;
    vec2 axis=pitch*tangent*extent;
    vec3 pair=(textureLod(plate,st+axis,0.).rgb+textureLod(plate,st-axis,0.).rgb)*.5;
    vec3 ring=(a+b+c+d)*.25;
    float crossBias=smoothstep(.384,.91,amount)*(1.-.84*smoothstep(.017,.25,g));
    float fold=smoothstep(.048,.287,amount);
    float line=.24+.38*fold;
    vec3 target=mix(pair,ring,.073+.633*crossBias);
    return mix(here,target,line*power);
  }

  void main(){
    vec2 uv=vUv;
    vec2 x=vec2(pitch.x,.0),y=vec2(.0,pitch.y);
    vec4 raw=texture2D(plate,uv);
    vec3 a=texture2D(plate,uv-x).rgb, b=texture2D(plate,uv+x).rgb;
    vec3 c=texture2D(plate,uv-y).rgb, d=texture2D(plate,uv+y).rgb;
    vec3 fresh=soften(uv,raw.rgb,a,b,c,d);
    vec3 high=max(raw.rgb,max(max(a,b),max(c,d)));
    vec3 low=min(raw.rgb,min(min(a,b),min(c,d)));
    vec3 base=mix(raw.rgb,fresh,resolution);
    if(continuity>.001) {
      // A view-space position stabilises long throws below the skyline
      // without a subtraction of two large clip coordinates.
      float z=texture2D(rangeMap,uv).x;
      z=lensRange.x*lensRange.y/(lensRange.y-z*(lensRange.y-lensRange.x));
      vec3 axis=vec3((uv*2.-1.+shift)*optic.xy,-1.);
      vec4 before=oldLens*vec4(axis*z,1.);
      vec2 coords=before.xy/max(.0001,before.w)*.5+.5;
      vec2 margin=min(coords,1.-coords)/pitch;
      vec4 sample0=texture2D(earlier,coords);
      float confidence=continuity*smoothstep(.059,1.73,min(margin.x,margin.y));
      float dz=abs(sample0.a-depthCode(before.w));
      if(fineHistory){
        sample0.rgb=resample(coords);
        confidence*=1.-smoothstep(.00092,.0076,dz);
      }else confidence*=1.-smoothstep(.00263,.0108,dz);
      // Keep the older contribution inside today's local range. This
      // also dismisses a passing headlamp and thin disocclusions.
      vec3 delta=sample0.rgb-raw.rgb;
      vec3 bias=vec3(.014)+.116*(high-low);
      vec3 safe=clamp(sample0.rgb,low-bias,high+bias);
      float variance=light(high-low);
      float mismatch=max(max(abs(delta.r),abs(delta.g)),abs(delta.b));
      confidence*=1.-.87*smoothstep(.041+.371*variance,.123+.711*variance,mismatch);
      float centre=smoothstep(1.,6.,z);
      float travel=length((vUv-coords)/pitch);
      float weight=.50*(.867+.133*centre)*(1.-.687*smoothstep(13.,46.,travel));
      weight*=smoothstep(.017,.246,travel);
      if(accumulate){
        // Reject outliers before reusing an exposure. This is deliberately
        // tighter than the simple two-frame resolve on light filigree.
        vec3 mean=(a+b+c+d+raw.rgb*2.)/6.;
        vec3 varianceRGB=(a*a+b*b+c*c+d*d+raw.rgb*raw.rgb*2.)/6.-mean*mean;
        vec3 limit=1.39*sqrt(max(vec3(.00004),varianceRGB));
        float consistent=1.-smoothstep(.018+.24*variance,.098+.57*variance,mismatch);
        float settle=smoothstep(.035,.4,travel);
        weight=mix(.26,.49+.22*centre,settle)*(.37+.63*consistent);
        if(fineHistory){
          // At 16 bits the previous exposure can be clipped much closer
          // to today's colour volume. Shorten memory near the player and
          // on a swinging arm. Steady distant fretwork gets a longer hold.
          vec3 radius=max(.0017+.84*limit,abs(raw.rgb-mean));
          vec3 error=(safe-mean)/radius;
          float scale=max(max(abs(error.x),abs(error.y)),abs(error.z));
          safe=mean+(safe-mean)/max(1.,scale);
          weight=mix(.46,.61+.173*centre,settle)*(.295+.705*consistent);
          weight*=1.-.73*smoothstep(.00083,.0057,dz);
        }else safe=clamp(safe,min(raw.rgb,mean-limit),max(raw.rgb,mean+limit));
        weight*=1.-.78*smoothstep(15.,62.,travel);
        weight*=1.-.63*smoothstep(.0027,.0062,dz);
      }
      base=mix(base,safe,weight*confidence);
    }
    gl_FragColor=vec4(base,accumulate?raw.a:1.);
  }
`

export function makeResolve(renderer,vertexShader,depth,finish) {
  const make=()=>new THREE.WebGLRenderTarget(1,1,{depthBuffer:false,type:THREE.UnsignedByteType})
  let now=make(),prior=make(),composite=make()
  const f=finish.uniforms
  const u={
    accumulate:{value:false},fineHistory:{value:false},plate:{value:null}, earlier:{value:null}, rangeMap:{value:depth},
    oldLens:{value:new THREE.Matrix4()}, optic:f.optics, lensRange:f.lensRange, shift:f.principal,
    pitch:f.pitch, continuity:{value:0},resolution:{value:.72}
  }
  const material=new THREE.ShaderMaterial({name:'Twin exposure',uniforms:u,vertexShader,
    fragmentShader:filter,depthTest:false,depthWrite:false,toneMapped:false})
  // Restore local contrast only on the displayed image. Recirculating
  // sharpened pixels would amplify both the grain and the lamp fringes.
  const display=new THREE.ShaderMaterial({name:'Final optical print',vertexShader,
    uniforms:{image:{value:null},pitch:f.pitch},depthTest:false,depthWrite:false,toneMapped:false,
    fragmentShader:`
      uniform sampler2D image;
      uniform vec2 pitch;
      varying vec2 vUv;
      void main(){
        vec2 x=vec2(pitch.x,0.),y=vec2(0.,pitch.y);
        vec3 c=texture2D(image,vUv).rgb;
        vec3 a=texture2D(image,vUv+x).rgb,b=texture2D(image,vUv-x).rgb;
        vec3 d=texture2D(image,vUv+y).rgb,e=texture2D(image,vUv-y).rgb;
        vec3 delta=c-.25*(a+b+d+e);
        float edge=length(delta);
        float gain=.27*(1.-smoothstep(.076,.32,edge));
        gl_FragColor=vec4(c+gain*delta,1.);
      }
    `})
  const active=true
  let temporal=true,last=false,prevTime=0
  const previous=new THREE.Matrix4()
  const here=new THREE.Vector3(),direction=new THREE.Quaternion()
  function resize(w,h,aa,ultra,cinematic=false){
    temporal=aa
    const width=active?w:1,height=active?h:1
    u.accumulate.value=temporal&&ultra
    u.fineHistory.value=active&&u.accumulate.value&&cinematic
    const type=u.fineHistory.value?THREE.HalfFloatType:THREE.UnsignedByteType
    for(const target of [now,prior,composite]){
      if(target.texture.type!==type){
        target.dispose()
        target.texture.type=type
      }
    }
    composite.setSize(u.accumulate.value?width:1,u.accumulate.value?height:1)
    now.setSize(width,height)
    prior.setSize(temporal?width:1,temporal?height:1)
    last=false
    f.twin.value=active
  }
  function end(camera,time,pass,flat) {
    u.plate.value=now.texture
    u.earlier.value=prior.texture
    const delta=time-prevTime
    prevTime=time
    const keep=last&&delta>=0&&delta<.125&&here.distanceToSquared(camera.position)<5.74&&
      Math.abs(direction.dot(camera.quaternion))>.993
    u.continuity.value=keep&&temporal?1.:0.
    const high=THREE.MathUtils.smoothstep(camera.position.y,21,83)
    u.resolution.value=.882-high*.278
    here.copy(camera.position)
    direction.copy(camera.quaternion)
    u.oldLens.value.multiplyMatrices(previous,camera.matrixWorld)
    previous.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    const old=pass.material
    pass.material=material
    if(u.accumulate.value){
      renderer.setRenderTarget(composite)
      renderer.render(pass,flat)
      display.uniforms.image.value=composite.texture
      pass.material=display
      renderer.setRenderTarget(null)
      renderer.render(pass,flat)
      const swap=prior
      prior=composite
      composite=swap
    }else{
      renderer.setRenderTarget(null)
      renderer.render(pass,flat)
      if(temporal){
        const swap=now
        now=prior
        prior=swap
      }
    }
    pass.material=old
    last=temporal
  }
  const report=()=>({temporal:temporal&&active,
    historyBits:!temporal||!active?0:u.fineHistory.value?16:8})
  return {end,material,resize,report,get output(){return active?now:null}}
}
