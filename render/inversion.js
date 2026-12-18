import * as THREE from 'three'

// Extinction and transmittance to the moon, sampled in an anisotropic
// world-space volume. X and Z are horizontal, Y is the third texture axis.
export function loadInversion() {
  const air={value:null},ready={value:0}
  if(typeof document!=='undefined'&&typeof fetch==='function'){
    const url=new URL('./inversion.bin',import.meta.url).href
    fetch(url).then(r=>{
      if(!r.ok)throw Error('No inversion field')
      return r.arrayBuffer()
    }).then(buf=>{
      if(buf.byteLength!==160*160*56*2)throw Error('Invalid inversion field')
      const t=new THREE.Data3DTexture(new Uint8Array(buf),160,160,56)
      t.name='Violet hour • illuminated inversion'
      t.format=THREE.RGFormat
      t.type=THREE.UnsignedByteType
      t.magFilter=t.minFilter=THREE.LinearFilter
      t.wrapS=t.wrapT=THREE.RepeatWrapping
      t.wrapR=THREE.ClampToEdgeWrapping
      t.unpackAlignment=1
      t.generateMipmaps=false
      t.needsUpdate=true
      air.value=t
      ready.value=1
    }).catch(()=>{ready.value=0})
  }
  return {silverMist:air,inversionLoaded:ready}
}

export const SILVER=/* glsl */ `
  uniform highp sampler3D silverMist;
  uniform float inversionLoaded;
  // Trace the moonlit inversion to the first real surface in each pixel.
  // There is no cut-out silhouette opposite the terrace. Even the gap
  // behind the sax keys sees the same field as the rest of the city.
  vec3 moonBank(vec3 c,vec3 ray,float d) {
    if(inversionLoaded<.5 || ray.y>.073 || d<22.)return c;
    vec3 o=eye[3].xyz;
    float slope=-ray.y;
    float band=smoothstep(-.066,.024,slope)*smoothstep(22.,57.,d);
    float east=smoothstep(-.146,.408,ray.x);
    float sunset=smoothstep(.668,.977,-ray.x);
    float north=1.-max(east*.897,sunset*.781);
    if(band*north<.018)return c;
    float wave=.5+.5*sin(.063*seconds);
    float depth=min(d,min(249.,max(.0,(o.y-48.)/max(.0072,slope))));
    float origin=10.97;
    if(depth<origin+.027)return c;
    vec3 tint=mix(vec3(.0091,.0145,.0394),vec3(.057,.017,.056),east);
    tint=mix(tint,vec3(.062,.024,.062),sunset);
    vec3 azimuth=normalize(vec3(-.189,.192,-.96));
    float aureole=pow(max(.0,dot(azimuth,ray)),12.);
    vec3 moon=vec3(.104,.136,.213)*(.577+.621*aureole);
    moon=mix(moon,vec3(.172,.039,.117),.36*east+.59*sunset);
    float tintCore=smoothstep(.136,.754,max(c.r,max(c.g,c.b)));
    float tau=1.;
    vec3 light=vec3(.0);

    float len=depth-origin;
    float flutter=fract(52.982*(fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.005836)))));
    float off=.42+.27*(flutter-.5);
    float wind=seconds*1.218;
    vec2 flow=vec2(-wind*.963,wind*.219);
    const int steps=20;
    for(int j=0;j<steps;j++) {
      float f=(float(j)+off)/float(steps);
      // Quadratic intervals keep detail on the near edges of a parapet.
      float t=origin+len*f*(.563+.437*f);
      float dt=len*(.563+.874*f)/float(steps);
      vec3 p=o+t*ray;
      float y=(p.y-46.)/54.7;
      vec2 world=mat2(.831,.556,-.556,.831)*p.xz+flow;
      world.x+=.398*(p.y-74.)+2.02*sin(seconds*.089+world.y*.034);
      world.y+=2.29*sin(seconds*.069+world.x*.032);
      float stretch=sin(.046*world.x+.031*world.y-.048*seconds);
      vec3 uv=vec3(world*vec2(.00403,.00525)+vec2(.231,.43),y+stretch*.064);
      vec2 phase=textureLod(silverMist,uv,.0).rg;
      float density=phase.r*smoothstep(11.,52.,t);
      density*=1.-smoothstep(97.19,99.63,p.y);
      density*=.082+.074*phase.g+.009*wave;
      float lightPath=exp2(-density*dt);
      float source=phase.g*phase.g*(.57+.85*phase.r);
      vec3 colour=tint+moon*source;
      light+=tau*(1.-lightPath)*colour;
      tau*=lightPath;
    }
    float buried=smoothstep(.191,.389,slope)*(1.-tintCore);
    vec3 bank=c*tau+light+c*(.042+.085*tintCore)*(1.-tau);
    bank=mix(bank,light+vec3(.011,.014,.032)*tau,buried*.22);
    float away=smoothstep(184.,397.,d)*(1.-smoothstep(.014,.069,-slope));
    bank=mix(bank,vec3(.019,.026,.061),away*.199);
    return mix(c,bank,band*north);
  }
`
