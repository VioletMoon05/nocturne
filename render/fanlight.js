import * as THREE from 'three'

// The audience, the couple and the camera below the polished marble share
// one western prospect. Keep the change of palette inside the north wing.
export const NORTH_WING=/* glsl */`
  float wing() {
    vec3 d=abs(cameraPosition-vec3(48.,96.,-48.));
    return 1.-smoothstep(11.4,16.6,max(max(d.x,d.z),1.16*d.y));
  }
`

export const WINDOW_SKY=/* glsl */`
  // Dark basalt seas, a ragged sweep of highlands and one bright crater.
  // Coordinates live on the disc so the pattern survives a moving camera.
  float basin(vec2 p,vec2 centre,vec2 bounds) {
    return 1.-smoothstep(.62,1.12,length((p-centre)/bounds));
  }
  vec3 lunarFace(vec2 p) {
    float a=weather(.121*p+.731);
    float b=weather(.336*p+.239);
    float c=weather(.792*p-.117);
    vec2 sea=p+.49*vec2(a-.48,b-.47)+vec2(.24,-.21)*(c-.5);
    float land=basin(sea,vec2(-.53,.07),vec2(.25,.59))
              +basin(sea,vec2(-.259,.41),vec2(.34,.32))
              +basin(sea,vec2(.24,.308),vec2(.191,.236))
              +basin(sea,vec2(.365,.094),vec2(.17,.182))
              +basin(sea,vec2(.664,.183),vec2(.112,.104))
              +basin(sea,vec2(.51,-.063),vec2(.287,.117));
    float pits=smoothstep(.36,.64,b);
    float relief=.39*(a-.51)+.095*(pits-.52)+.191*(c-.48);
    vec2 dust=p+vec2(.141,.563);
    relief+=.143*exp(-length(dust)*18.);
    relief-=.165*clamp(land,0.,1.)*(.5+b);
    relief+=.129*smoothstep(.79,.995,length(p));
    return vec3(.637,.698,.714)+relief;
  }
  // The moon sits in the first opening to the right of the centre vane.
  // Wind moves slower at this height than in the city air below it.
  vec3 westernSky(vec3 ray, out float moonMask) {
    vec2 q=ray.zy/max(.38,-ray.x);
    vec3 direction=normalize(vec3(-1.,.337,-.087));
    float r=length(ray-direction);
    float aa=max(fwidth(r),.00011);
    moonMask=1.-smoothstep(.0150-aa,.0150+aa,r);
    vec2 wind=vec2(.0018,-.00081)*uTime;
    vec2 p=q*vec2(1.38,2.91)+vec2(.572,.383)+wind;
    float a=weather(.53*p-wind*1.8);
    p+=.145*vec2(a-.5,weather(p*.45+.371)-.5);
    float b=weather(p);
    float c=weather(p*2.05+vec2(.597,-.21)+.102*b);
    float e=weather(p*5.2+.05*b+.045*c+wind);
    float body=.18*a+.46*b+.23*c+.13*e;
    float bank=smoothstep(.361,.607,body);
    float h=q.y+.052*(body-.494);
    vec3 base=mix(vec3(.584,.238,.306),vec3(.339,.285,.413),smoothstep(-.08,.15,h));
    vec3 blue=mix(vec3(.107,.133,.208),vec3(.191,.274,.370),smoothstep(.15,.40,h));
    vec3 sky=mix(base,blue,smoothstep(.087,.331,h));
    sky=mix(sky,vec3(.036,.068,.153),smoothstep(.36,.79,h));
    vec3 ink=mix(vec3(.19,.128,.237),vec3(.051,.109,.208),smoothstep(.13,.39,h));
    sky=mix(sky,ink,bank*.56);
    // Silver on the cloud lips, and the wider aureole in the upper sky.
    float mouth=1.-smoothstep(.0,.083,abs(body-.415));
    sky+=vec3(.099,.126,.157)*mouth*smoothstep(.048,.36,h);
    float bankEdge=1.-smoothstep(.0,.067,abs(body-.507));
    sky+=vec3(.041,.065,.098)*bankEdge*smoothstep(.081,.26,h);
    sky+=vec3(.145,.172,.209)*exp(-r*6.)*(.31+.69*(1.-bank));
    sky+=vec3(.162,.207,.259)*exp(-r*38.);
    if(r<.024) {
      vec2 lunar=(ray.zy-direction.zy)*vec2(-66.33,70.19);
      sky=mix(sky,lunarFace(lunar),moonMask);
    }
    return sky;
  }
`

// The lit air lies beyond the glass, so the brass, dancers, furniture and
// projected reflection all occlude it correctly. The nearer towers cut
// the mist at a different angle as the camera drifts around the couple.
export function createWindowAir(scene,noise,clock) {
  const m=new THREE.ShaderMaterial({
    uniforms:{clock,field:{value:noise}},
    toneMapped:false,transparent:true,depthWrite:false,
    vertexShader:NORTH_WING+/* glsl */`
      varying vec3 direction;
      varying vec2 st;
      varying float strength;
      void main() {
        strength=wing();
        if(strength<.001){gl_Position=vec4(2.,2.,2.,1.);return;}
        vec4 world=modelMatrix*vec4(position,1.);
        direction=world.xyz-cameraPosition;
        st=uv;
        gl_Position=projectionMatrix*viewMatrix*world;
      }
    `,
    fragmentShader:/* glsl */`
      uniform float clock;
      uniform sampler2D field;
      varying vec3 direction;
      varying vec2 st;
      varying float strength;
      void main() {
        vec2 uv=direction.zy/max(1.,-direction.x);
        float across=abs(uv.x);
        vec2 p=uv*vec2(1.27,2.68);
        vec2 drift=vec2(.004,-.002)*clock;
        float a=texture2D(field,p*1.67+drift+.269).r;
        float b=texture2D(field,p*.67+.23*a-drift).r;
        float c=texture2D(field,2.76*p+drift+.16*b).r;
        float streak=texture2D(field,vec2(uv.x*2.5,uv.y*6.6)+drift-.4*b).r;
        float mist=.38*a+.31*b+.21*c+.10*streak;
        float h=uv.y+.049*(mist-.5)+.026*(streak-.48);
        float low=1.-smoothstep(-.048,.126,h);
        float pillar=1.-smoothstep(.008,.179,across+.096*h);
        float near=1.-smoothstep(.02,.256,h);
        float face=smoothstep(-.16,.035,h)*(1.-smoothstep(.09,.25,h));
        vec3 tint=mix(vec3(.231,.142,.253),vec3(.386,.117,.143),low);
        tint+=pillar*low*vec3(.298,.176,.074);
        tint+=pillar*face*vec3(.041,.074,.102);
        tint+=vec3(.068,.084,.132)*(mist-.5);
        tint+=vec3(.067,.033,.039)*(streak-.48);
        float density=(.081+.32*near+.31*low)*(.63+.37*pillar)*(.57+.82*mist);
        density*=1.-smoothstep(.09,.36,h);
        density*=1.-smoothstep(.13,.43,across);
        vec2 edge=min(st,1.-st);
        float mask=smoothstep(.016,.162,min(edge.x,edge.y));
        gl_FragColor=vec4(tint,mask*strength*density);
      }
    `
  })
  const veil=new THREE.Mesh(new THREE.PlaneGeometry(26,24),m)
  veil.position.set(31,100.9,-48)
  veil.rotation.y=Math.PI*.5
  veil.name='Lantern mist'
  veil.renderOrder=4
  const volume=new THREE.Group()
  volume.name='Midnight • veil'
  volume.add(veil,avenue(clock))
  scene.add(volume)
}

// Two rows of lights disappear into the notch between the western towers.
// World-space placement gives the nearer globes visible parallax. The
// same vertices are seen in the reflection beneath the dancers' shoes.
function avenue(clock) {
  const geometry=new THREE.BufferGeometry()
  const xyz=[], corners=[], sizes=[]
  function globe(x,y,z,radius,tone,phase) {
    for(const corner of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]) {
      xyz.push(x,y,z)
      corners.push(...corner)
      sizes.push(radius,tone,phase)
    }
  }
  for(const side of [-1,1]) {
    for(let j=0;j<12;j++) {
      const offset=Math.sin(j*4.894+side)
      const x=10.6-j*6.74+offset*1.107
      const y=95.428+.471*j+.316*offset
      const z=-48+side*(3.93-.058*j+offset*.13)
      const radius=(1.23+.16*offset)*(1-.035*j)
      globe(x,y,z,radius,(.72-.037*j)*(.87+.244*offset),j*2.42+side)
      if(j%3===1)globe(x+.11,y-.27,z+side*.694,.421,.44,j*1.2)
      if(j%2||j===6)globe(x-.39,y+.612,z+side*(.215-.73*offset),.51+.19*offset,.37,j*.62+side)
    }
    for(let j=0;j<7;j++) {
      const a=Math.sin(3.62*j+side)
      globe(4-j*6.4,95.04+.68*j,-48+side*(10.98+.51*a),1.58+.28*a,.29+.13*a,.46*j+side)
    }
  }
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(corners,2))
  geometry.setAttribute('bulb',new THREE.Float32BufferAttribute(sizes,3))
  const mat=new THREE.ShaderMaterial({
    uniforms:{clock},depthWrite:false,transparent:true,blending:THREE.AdditiveBlending,
    toneMapped:false,
    vertexShader:NORTH_WING+/* glsl */`
      attribute vec3 bulb;
      uniform float clock;
      varying vec2 disc;
      varying float lumens;
      void main() {
        float visibility=wing();
        if(visibility<.001){gl_Position=vec4(2.,2.,2.,1.);return;}
        vec4 view=viewMatrix*vec4(position,1.);
        vec3 look=normalize(position-cameraPosition);
        float mist=sin(clock*.837+bulb.z)*.077+sin(clock*1.344+.48*bulb.z)*.057;
        lumens=visibility*bulb.y*(.83+mist)*smoothstep(.758,.958,-look.x);
        view.xy+=uv*bulb.x;
        disc=uv;
        gl_Position=projectionMatrix*view;
      }
    `,
    fragmentShader:/* glsl */`
      varying vec2 disc;
      varying float lumens;
      void main() {
        float d=dot(disc,disc);
        float hot=(1.-smoothstep(.004,.021,d));
        float haze=(1.-smoothstep(.024,.849,d))/(1.+24.*d);
        vec3 glow=vec3(.475,.192,.071)*haze+vec3(.587,.342,.145)*hot;
        gl_FragColor=vec4(glow,lumens);
      }
    `
  })
  const lights=new THREE.Mesh(geometry,mat)
  lights.name='Lamps in the western court'
  lights.renderOrder=5
  return lights
}
