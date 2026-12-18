import * as THREE from 'three'
import { weather as storm, squall } from './squall.js'
import { panoramaSide, panoramaNorth } from './district.js'
import { SUSPENDED_SKY, FLOOR_AIR } from './strata.js'
import { NORTH_WING, WINDOW_SKY, createWindowAir } from './fanlight.js'
import { cloudLight } from './afterglow.js'
import { art } from './atelier.js'
import { rivergate } from '../city/river.js'
import { createHarborSmoke } from './funnel.js'

const TAU = 2 * Math.PI
function randomSequence(seed) {
  let state = seed >>> 0
  return () => ((state = (Math.imul(state,1664525) + 1013904223) >>> 0) / 4294967296)
}

// A small periodic cloud field. Constructing the octaves once avoids ray
// marching hundreds of thousands of translucent fragments every frame.
function makeCloudTexture(rand) {
  const size = 256
  const field = new Float32Array(size*size)
  const smooth = t => t*t*(3-2*t)
  let weight = .57
  for (let cells=4; cells<=128; cells*=2) {
    const lattice = Float32Array.from({ length: cells*cells }, () => rand()-.5)
    const mask = cells-1
    for (let y=0; y<size; y++) {
      const fy = cells*y/size
      const row = fy|0, next = (row+1)&mask, dy = smooth(fy-row)
      for (let x=0; x<size; x++) {
        const fx = cells*x/size, i = fx|0, j = (i+1)&mask, dx = smooth(fx-i)
        const a = lattice[row*cells+i]*(1-dx) + lattice[row*cells+j]*dx
        const b = lattice[next*cells+i]*(1-dx) + lattice[next*cells+j]*dx
        field[y*size+x] += (a*(1-dy) + b*dy)*weight
      }
    }
    weight *= .61
  }
  const bytes = Uint8Array.from(field, v => Math.round(255*THREE.MathUtils.clamp(.5+v,0,1)))
  const tex = new THREE.DataTexture(bytes,size,size,THREE.RedFormat)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.magFilter = THREE.LinearFilter
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}

function createHeavens(scene, noise, clock, celebration) {
  const material = new THREE.ShaderMaterial({
    defines:{...(art?{OPAL:1}:{}),...(rivergate?{HARBOR:1}:{})},
    depthWrite: false, side: THREE.BackSide, toneMapped: false,
    uniforms: { uClouds: { value: noise }, uTime: clock,front:storm,...celebration },
    vertexShader: NORTH_WING + /* glsl */ `
      varying vec3 vRay;
      varying float vNarrow;
      varying float vBallroom;
      void main() {
        vRay = position;
        vBallroom=wing();
        float aspect=projectionMatrix[1][1]/projectionMatrix[0][0];
        vNarrow=clamp((1.54-aspect)/.96,0.,1.);
        gl_Position = projectionMatrix * vec4(mat3(viewMatrix)*position, 1.);
        #ifdef USE_REVERSED_DEPTH_BUFFER
          gl_Position.z = 0.;
        #else
          gl_Position.z = gl_Position.w;
        #endif
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uClouds;
      uniform vec4 front;
      uniform float uTime;
      varying vec3 vRay;
      varying float vNarrow;
      varying float vBallroom;
      uniform vec4 showPos[3];
      uniform vec3 showTint[3];
      float weather(vec2 p) { return texture2D(uClouds,p).r; }
      ${WINDOW_SKY}
      #ifdef OPAL
      ${FLOOR_AIR}
      ${SUSPENDED_SKY}
      #endif
      float random(vec2 q) {
        vec3 k = fract(q.xyx * vec3(.1031,.1030,.0973));
        k += dot(k,k.yzx+33.33);
        return fract((k.x+k.y)*k.z);
      }
      ${cloudLight}
      void main() {
        vec3 ray = normalize(vRay);
        float h = max(0.,ray.y);
        #ifdef OPAL
        vec3 sky;
        vec2 wind=vec2(uTime*.00135,uTime*.00058);
        #else
        float west = smoothstep(.09,1.,-ray.x);
        vec3 horizon = mix(vec3(.189,.174,.298),vec3(.623,.194,.252),west);
        vec3 sky = mix(horizon,vec3(.067,.099,.186),1.-exp(-h * (24.-12.*west)));
        sky = mix(sky,vec3(.027,.045,.068),smoothstep(.061,.304,h));
        sky = mix(sky,vec3(.016,.021,.040),smoothstep(.32,.96,h));
        vec2 uv = ray.xz/(.089 + h)*.22 + vec2(.13,.71);
        vec2 wind = vec2(uTime*.00135,uTime*.00058);
        float high = weather(uv + wind);
        float low = weather(uv*.54 - wind*1.74 + .308);
        float roll = weather(uv*2.67 + wind*2. + .051*low);
        float shape = (.52*high + .33*low + .15*roll);
        float cloud = smoothstep(.426,.615,shape)*(1.-smoothstep(.35,.97,h));
        float haze = 1. - smoothstep(.06,.39,h);
        vec3 veil = mix(vec3(.072,.082,.148),vec3(.148,.156,.235),haze);
        veil += vec3(.092,.020,.068) * west;
        veil += (high-.5)*vec3(.072,.087,.113);
        sky = mix(sky,veil, cloud * (.40 + .08*west) * smoothstep(.0,.07,h));
        sky *= 1. - smoothstep(.048,.26,h)*(.178-.078*west);
        if (west>.15) {
          // A pair of combed cloud banks opens towards the balloon. Offsets
          // come from two octaves of wind, without baking the camera angle.
          vec2 p=vec2(ray.z*1.32,ray.y*2.31);
          float soften=weather(p*.82+wind*.54);
          p += .093*vec2(soften-.5,weather(p*.41-wind)-.5);
          vec2 warped=p+vec2(.065*sin(9.*p.y+soften*2.),.041*sin(12.*p.x));
          float tufts=weather(warped*1.52-wind*1.23);
          float filaments=weather(warped*vec2(2.4,8.1)+wind*.76);
          float curl=soften*.32+tufts*.48+filaments*.20;
          float rise=h-.183-.387*abs(ray.z)+.091*(curl-.5);
          float ridge=(1.-smoothstep(.014,.068,abs(rise)))*smoothstep(.29,.66,curl);
          float lower=(1.-smoothstep(.006,.072,abs(rise+.078)))
                    * smoothstep(.34,.61,filaments);
          // Lit undersides flatten into increasingly fine stripes toward
          // the horizon. The same prevailing wind carries all three banks.
          float streaks=weather(p*vec2(1.6,16.4)+vec2(-.25*wind.x,.61*soften));
          float bands=(smoothstep(.348,.65,streaks)-.49)*(1.-smoothstep(.08,.227,h));
          float shapeMask=west*smoothstep(.003,.098,h);
          sky *= 1. - shapeMask*mix(.113,.421,smoothstep(.13,.37,h));
          sky += shapeMask*vec3(.161,.049,.116)*(.86*ridge+.47*lower);
          sky += west*smoothstep(.004,.025,h)*bands*vec3(.112,.045,.059);
          sky -= smoothstep(.30,.71,curl) * shapeMask*vec3(.017,.016,.013);
        }
        // A break in the cloud layer north-west of the terrace. The
        // horizon below it remains cool against the pink western sky.
        float clearing = smoothstep(.76,.976,-ray.z)*smoothstep(-.183,.21,-ray.x);
        sky = mix(sky,vec3(.051,.087,.158),clearing*.64*(1.-smoothstep(.0,.153,h)));
        sky *= 1.-vec3(.33,.19,.16)*clearing*smoothstep(.06,.173,h);
        #endif
        vec2 point = ray.xz/(1. + h)*320.;
        float star = random(floor(point));
        float radius = length(fract(point)-.5);
        float shine = .88 + .12*sin(5.1*star + uTime*.63);
        vec3 starlight=smoothstep(.9976,.9999,star) * (1.-smoothstep(.021,.176,radius))
             * smoothstep(.08,.32,h) * shine * vec3(.23,.21,.20);
        // The two aspect ratios use different compositions. Within each
        // projection the moon remains on the same world-space ray.
        #ifdef OPAL
        vec3 moon=normalize(mix(vec3(.004,.278,-1.),vec3(-.245,.322,-1.),vNarrow));
        #else
        vec3 moon=normalize(mix(vec3(.175,.268,-1.),vec3(-.245,.322,-1.),vNarrow));
        sky+=starlight;
        #endif
        float radiusMoon=mix(.0128,.0072,vNarrow);
        float shore=0.;
        #ifdef HARBOR
          float river=smoothstep(175.,225.,cameraPosition.x)*(1.-smoothstep(12.,46.,abs(cameraPosition.y)));
          if(river>.0) {
            vec3 compass=normalize(vec3(.251,.396,-1.));
            moon=normalize(mix(moon,compass,river));
            radiusMoon=mix(radiusMoon,.0134,river);
            shore=river;
            #ifndef OPAL
            vec2 q=vec2(ray.x-.052*ray.z,h);
            float u=weather(q*vec2(.631,1.05)+wind);
            float v=weather(q*vec2(1.16,2.89)-wind*1.7+vec2(.17*u,.141*u));
            float brush=weather(q*vec2(1.83,8.114)+wind+vec2(-.17*v,.067*u));
            float fog=clamp(.46*u+.36*v+.18*brush,.0,1.);
            float curl=h-.296-.069*sin(ray.x*7.+.9)+.146*(fog-.41);
            vec3 bank=mix(vec3(.632,.341,.328),vec3(.109,.151,.243),smoothstep(.018,.396,h));
            bank+=vec3(.061,.019,.031)*u*(1.-smoothstep(.151,.42,h));
            float tendril=exp2(-abs(curl)*75.)+.462*exp2(-abs(curl-.061)*92.);
            // One thin curl catches cool light above the layered horizon.
            float tufts=weather(q*vec2(3.97,6.78)+wind*.783+.164*brush);
            float silverLining=exp2(-abs(curl+.024*(tufts-.42))*173.);
            bank+=vec3(.158,.154,.216)*(tendril+.65*silverLining)*smoothstep(.27,.638,fog);
            bank+=vec3(.119,.124,.176)*(v-.327)*smoothstep(.076,.383,h);
            bank+=vec3(.117,.099,.086)*exp2(-length(ray-moon)*13.);
            sky=mix(sky,bank,river);
            #endif
          }
        #endif
        float r = length(ray-moon);
        #ifdef OPAL
          // Ease the radial stretch at the sides of a wide lens. Keep the
          // centre of the moon on its bearing, including reflected views.
          vec3 opticalAxis=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
          float axial=dot(ray-moon,opticalAxis)/max(.31,-dot(moon,opticalAxis));
          r=sqrt(r*r+.92*axial*axial);
        #endif
        float d = max(.00026,fwidth(r));
        float disc = 1. - smoothstep(radiusMoon-d,radiusMoon+d,r);
        float halo = r*(1.+.43*vNarrow);
        vec3 haloColor=vec3(.099,.187,.517)*exp(-halo*36.)+vec3(.028,.037,.102)*exp(-halo*9.3);
        vec3 silver = vec3(.73,.892,1.07) + (weather(ray.xy*11.)-.34)*.134;
        #ifdef HARBOR
          haloColor=mix(haloColor,haloColor*vec3(.85,.68,.34),river);
          if(river>.001 && disc>.0) {
            vec2 facet=(ray.xy-moon.xy)/.0134;
            float mare=weather(facet*.106+vec2(.218,.11));
            float plane=weather(facet*.393+.074*mare);
            float crater=.44*smoothstep(.306,.53,mare)+.37*plane+.19*facet.x;
            silver=mix(silver,vec3(.872,.853,.777)*(1.-.459*crater),river);
          }
        #endif
        #ifdef OPAL
          sky=paintedNight(ray,wind,moon,shore);
          sky+=starlight*smoothstep(.27,.71,h)*.42;
          vec3 corona=vec3(.093,.247,.827)*exp2(-halo*76.)+vec3(.021,.038,.064)*exp2(-halo*39.);
          haloColor=mix(corona,haloColor,shore);
          if(disc>.0) {
            vec3 maria=lunarFace((ray.xy-moon.xy)/radiusMoon);
            silver=mix(vec3(.765,.943,1.119)+.446*(maria-vec3(.652,.713,.737)),silver,shore);
          }
        #endif
        sky+=haloColor;
        sky = mix(sky,silver,disc);
        #ifdef OPAL
          // Near the horizon, the distant shore dissolves into the air.
          // Leave the low violet line visible behind the Opal Room's lamps.
          float rising=smoothstep(18.,51.,length(cameraPosition-vec3(0.,97.,0.)));
          float weight=smoothstep(-.062,.001+rising*.045,ray.y);
          sky=mix(shoreAir(ray,rising),sky,weight);
        #else
          sky=mix(sky,vec3(.236,.199,.33),smoothstep(.0,.084,-ray.y));
        #endif
        if(vBallroom>.001&&ray.x<-.45) {
          float coverage;
          vec3 throughGlass=westernSky(ray,coverage);
          float strength=vBallroom*smoothstep(.48,.84,-ray.x);
          sky=mix(sky,throughGlass,strength);
          disc=mix(disc,.12*coverage,strength);
        }
        if(showFlow.y>.0001)sky=reflectedSky(ray,sky);
        float angularPixel=max(.0012,length(fwidth(ray)));
        if(front.x>.01 && ray.y>.0){
          vec2 track=ray.xz/(.22+h)*.32+wind*2.7;
          float cumulus=weather(track);
          float ragged=.62*cumulus+.26*weather(2.43*track-wind*5.+cumulus*.17)+.12*weather(7.1*track);
          float water=front.x*smoothstep(.0,.19,h)*smoothstep(.19,.63,ragged);
          sky=mix(sky,vec3(.041,.053,.096)+vec3(.062,.087,.133)*(1.-ragged),water*.89);
          disc*=1.-water;
          float flare=max(0.,dot(ray,normalize(vec3(front.z,.64,front.w))));
          sky+=front.y*vec3(.48,.639,.88)*(.24+flare*flare)*(.38+.83*ragged)*smoothstep(.0,.14,h);
          // A fixed channel for both the leader and the return pulse.
          // The flash breaks through the thinner gaps in the lower deck.
          if(front.y>.016 && flare>.78){
            float e=dot(ray.xz,vec2(front.w,-front.z));
            float path=h+.427*front.z;
            float fork=weather(vec2(path*5.23,.324+front.w))-.5;
            float filigree=weather(vec2(path*2.8,.63))-.5;
            float stroke=e-.224*(h-.51)-.119*filigree-.033*fork-.0031*sin(path*523.);
            float d=abs(stroke);
            if(h<.51)d=min(d,abs(stroke+(.51-h)*(.638+fork*.64)));
            float spark=exp2(-d*1.41/angularPixel)+.31*exp2(-d*83.);
            float leak=smoothstep(.18,.32,h)*(1.-smoothstep(.63,.74,h));
            sky+=vec3(.65,.79,1.)*front.y*spark*leak*(1.-smoothstep(.47,.71,ragged));
          }
        }
        gl_FragColor = vec4(sky*sky + disc*.13,1.);
      }
    `
  })
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1,32,16),material)
  mesh.name = 'Lune • cyclorama'
  mesh.frustumCulled = false
  mesh.renderOrder = 500
  scene.add(mesh)
}

function quadGeometry() {
  const g = new THREE.InstancedBufferGeometry()
  const quad = new THREE.PlaneGeometry(1,1)
  g.setAttribute('position',quad.getAttribute('position'))
  g.setAttribute('uv',quad.getAttribute('uv'))
  g.setIndex(quad.index)
  return g
}

// Billboards are depth tested and rendered in a single pass. Their tiny pull
// towards the eye keeps a halo visible around its own glass globe.
function createGlows(scene) {
  const points = [], color = new THREE.Color()
  const g = quadGeometry()
  const m = new THREE.ShaderMaterial({
    defines:art?{OPAL:1}:{},
    depthWrite: false, transparent: true, blending: THREE.AdditiveBlending,
    toneMapped: false,
    vertexShader: /* glsl */ `
      attribute vec4 centerSize;
      attribute vec4 tintAlpha;
      varying vec4 vTint;
      varying vec2 vQ;
      varying float vShade;
      varying vec2 vPorch;
      void main() {
        vec4 mv = viewMatrix * vec4(centerSize.xyz,1.);
        float d = length(mv.xyz);
        float size = abs(centerSize.w);
        vShade=step(centerSize.w,0.);
        float fade = exp2(-.011*d) * smoothstep(.06,.50,d);
        #ifdef OPAL
          // The crowns visible at street level have their own lights.
          // Suppress the distant halos over the relief panorama so they
          // cannot remain suspended in open sky above the loggia.
          if (d>23.) {
            vec3 eye=cameraPosition;
            vec3 a=centerSize.xyz-eye;
            float r=max(.001,length(a.xz));
            vec2 q=a.xz/r;
            float layer=${panoramaSide}*
              smoothstep(-25.,-17.,eye.z)*(1.-smoothstep(11.,16.,eye.z))*
              (1.-smoothstep(3.,7.,abs(eye.y-98.)));
            float north=${panoramaNorth};
            float west=smoothstep(.564,.738,-q.x);
            float sky=smoothstep(-1.29,-.769,a.y/r);
            fade*=1.-layer*sky*max(north,west)*smoothstep(23.,30.,d);
          }
        #endif
        // Cap the light on the shaded side of each gas standard. The
        // downtown milk-glass heads all sit at this exact mounting height.
        vPorch=vec2(0.);
        #ifdef OPAL
          float low=(1.-smoothstep(9.,16.,cameraPosition.y))
                    *smoothstep(.96,1.571,centerSize.y)
                    *(1.-smoothstep(13.,22.,centerSize.y));
          float street=low*smoothstep(1.09,2.457,size)*(1.-vShade);
          vPorch=vec2(street,street*float(abs(centerSize.y-4.754)<.002&&abs(size-3.26)<.003));
        #endif
        vTint = vec4(tintAlpha.rgb,tintAlpha.a*fade);
        mv.xy += position.xy*size;
        // Move along the sight line, keeping the halo centred on its lamp
        // even at the edge of a very wide projection.
        mv.xyz *= 1. - min((.145+.139*vShade)*size/max(.0001,d),.14+.12*vShade);
        gl_Position = projectionMatrix * mv;
        vQ = 2.*position.xy;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec4 vTint;
      varying vec2 vQ;
      varying float vShade;
      varying vec2 vPorch;
      void main() {
        float q = dot(vQ,vQ);
        float r = max(0.,1.-q);
        float v = r*r / (1. + q*27.);
        v *= 1. - vShade*smoothstep(.018,.218,vQ.y);
        if(vPorch.x>.001){
          float glass=.872/(1.+q*9.)+.092;
          float cap=1.-.721*vPorch.y*smoothstep(.059,.238,vQ.y);
          v*=mix(1.,glass,vPorch.x)*cap;
        }
        gl_FragColor = vec4(vTint.rgb, vTint.a * v);
      }
    `
  })
  const group = new THREE.Mesh(g,m)
  group.name = 'Lantern halation'
  group.frustumCulled = false
  group.renderOrder = 18
  scene.add(group)
  let centers, tints, capacity = 0
  function glow(x,y,z,hex,size,opacity = .5, mode) {
    const handle = {x,y,z,color:hex,size,opacity,mode}
    points.push(handle)
    return handle
  }
  function update() {
    group.visible = points.length !== 0
    if (!group.visible) return
    if (points.length > capacity) {
      capacity = Math.max(128, THREE.MathUtils.ceilPowerOfTwo(points.length))
      centers = new THREE.InstancedBufferAttribute(new Float32Array(capacity*4),4)
      tints = new THREE.InstancedBufferAttribute(new Float32Array(capacity*4),4)
      centers.setUsage(THREE.DynamicDrawUsage)
      tints.setUsage(THREE.DynamicDrawUsage)
      g.setAttribute('centerSize',centers)
      g.setAttribute('tintAlpha',tints)
    }
    g.instanceCount = points.length
    let moved = false, changed = false
    const ca = centers.array, ta = tints.array
    for (let i=0; i<points.length; i++) {
      const p=points[i], j=i*4
      const size=p.mode==='pendant'?-p.size:p.size
      if (ca[j] !== Math.fround(p.x) || ca[j+1] !== Math.fround(p.y) ||
          ca[j+2] !== Math.fround(p.z) || ca[j+3] !== Math.fround(size)) {
        centers.setXYZW(i,p.x,p.y,p.z,size)
        moved = true
      }
      if (p._last !== p.color || ta[j+3] !== Math.fround(p.opacity)) {
        color.set(p.color)
        p._last = p.color
        tints.setXYZW(i,color.r,color.g,color.b,p.opacity)
        changed = true
      }
    }
    if (moved) centers.needsUpdate = true
    if (changed) tints.needsUpdate = true
  }
  return { glow, update, points }
}

function createMist(scene, rand, noise, clock, arrivals) {
  const g = quadGeometry()
  const centres = [], sizes = [], colors = []
  for (let j=0; j<88; j++) {
    const angle = TAU*rand()
    const r = 62 + rand()*249
    const h = 29 + rand()*69
    centres.push(r*Math.sin(angle),h,r*Math.cos(angle),0)
    sizes.push(67+rand()*119,29+rand()*48,rand(),.080+rand()*.117)
    const pink = Math.max(0,1-Math.abs(69-h)/30)
    colors.push(.024+.141*pink,.027+.007*pink,.093+.045*pink)
  }
  // Several slow, offset eddies form a lit wisp behind the bandstand.
  for (let j=0; j<27; ++j) {
    const w=.47+rand()*.26,h=.57+rand()*.29
    // The art study integrates the lit column against scene depth.
    if(art)continue
    centres.push(-3.19,97.48,-9.24,1)
    sizes.push(w,h,j/27,.399)
    colors.push(.037,.045,.101)
  }
  // Real vent covers sit just inside each curb. Group the rising puffs
  // around those anchors so they remain fixed as the player walks by.
  for (let i=-4;i<=4;i++) for (let j=-4;j<=4;j++) {
    for (const sx of [-1,1]) for (const sz of [-1,1]) {
      if (rand()<.52 && (i!==0 || j!==0)) continue
      const phase=rand()
      const height=1.36+1.16*rand()
      const x=i*48+7.64*sx, z=j*48+16.55*sz
      for (let k=0;k<12;k++) {
        // Consume the same random stream as the aerial smoke banks,
        // but emit steam only where a physical grate exists.
        const width=.75+rand()*.58, weight=.178+rand()*.132
        if(Math.max(Math.abs(x),Math.abs(z))>=182)continue
        centres.push(x,.145,z,2+phase)
        sizes.push(width,height,phase+k/12,weight)
        colors.push(.275,.238,.242)
      }
    }
  }
  // The western berth rises through these layers. Keep gaps at the
  // intersections so the tram and moving headlights remain visible below.
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++) {
    const x=48*i,z=48*j
    if(rand()<.24)continue
    const across=rand()>.5
    const edge=THREE.MathUtils.smoothstep(Math.hypot(x,z),58,176)
    const h=24+14*edge+45*rand()
    const r=rand(),hue=rand()
    centres.push(x+(across?24:4*rand()),h,z+(across?4*rand():24),4+r)
    sizes.push(44+edge*8+rand()*64,18+rand()*28,rand(),(.43+.27*rand())*(.54+.46*edge))
    colors.push(.084+.084*hue,.073+.046*hue,.155+.077*hue)
  }
  // Light from shop windows and streetlamps catches the bottom of the
  // mist. Each card is anchored to a crossing, behind the actual towers.
  for(let i=-5;i<5;i++)for(let j=-5;j<5;j++) {
    const x=24+i*48,z=24+j*48
    const size=rand(),heat=rand()
    centres.push(x,25+8*rand(),z,5+size)
    sizes.push(37+23*size,68+31*rand(),rand(),.043+.049*heat)
    colors.push(.426+.078*heat,.132+.049*heat,.051)
  }
  // The discharge vents lie in the gap between the tracks. The smaller
  // continuous leaks catch the light below the station arch. The central
  // plume opens with the valve as the next tram enters the shed.
  for(const side of [-1,1])for(const offset of [-3.12,0,3.11]) {
    const count=offset===0?26:15
    const seed=rand()
    for(let i=0;i<count;i++) {
      centres.push(side*(181.6+offset),.45,24+.04*offset,6+seed)
      sizes.push(1.02+.59*rand(),4.15+.64*rand(),i/count,offset===0?.38:.227)
      colors.push(.116,.141,.234)
    }
  }
  g.setAttribute('originKind',new THREE.InstancedBufferAttribute(new Float32Array(centres),4))
  g.setAttribute('scaleSeed',new THREE.InstancedBufferAttribute(new Float32Array(sizes),4))
  g.setAttribute('inkColor',new THREE.InstancedBufferAttribute(new Float32Array(colors),3))
  g.instanceCount = centres.length/4
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false,
    uniforms: { uClouds: { value:noise }, uTime:clock, arrival:{value:arrivals} },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform vec2 arrival;
      attribute vec4 originKind;
      attribute vec4 scaleSeed;
      attribute vec3 inkColor;
      varying vec4 vColor;
      varying vec2 vP;
      varying vec2 vTex;
      varying float vSteam;
      void main() {
        vec3 center = originKind.xyz;
        float phase = scaleSeed.z;
        float strength = scaleSeed.w;
        vec2 scale = scaleSeed.xy;
        vec3 tint = inkColor;
        float d = distance(cameraPosition,center);
        vSteam = 0.;
        if (originKind.w >= 6.) {
          if(cameraPosition.y>19. || d>95.) {
            gl_Position=vec4(2.,2.,2.,1.);
            return;
          }
          vSteam=1.;
          float seed=originKind.w-6.;
          float life=4.42+seed*.79;
          float age=fract(phase+uTime/life);
          float inlet=uTime-age*life-(center.x<0.?arrival.x:arrival.y);
          float pulse=smoothstep(.0,.179,inlet)*(1.-smoothstep(.48,1.77,inlet));
          float curl=3.94*age+13.7*seed+.82*uTime;
          float drift=age*(.71+.38*sin(2.46*curl));
          float rise=scale.y*(.62+.38*pulse)*age;
          center+=vec3(-sign(center.x)*rise*.53+drift*sin(curl),rise,drift*cos(curl));
          scale=vec2(scale.x,1.54)*(.40+1.46*age)*(.88+.49*pulse);
          tint+=vec3(.217,.105,.022)*(.76+.24*sin(curl))*smoothstep(.13,2.43,rise);
          strength*=smoothstep(.0,.08,age)*(1.-smoothstep(.27,1.,age))*(.28+.89*pulse)
                    *smoothstep(1.04,4.64,d)*(1.-smoothstep(54.,95.,d))
                    *(1.-smoothstep(7.4,19.,cameraPosition.y));
        } else if (originKind.w >= 5.) {
          if (cameraPosition.y<98. || d>330.) {
            gl_Position=vec4(2.,2.,2.,1.);
            return;
          }
          vSteam=3.;
          strength*=smoothstep(98.,110.,cameraPosition.y)*(1.-smoothstep(175.,330.,d));
        } else if (originKind.w >= 4.) {
          if (cameraPosition.y<98. || d>425.) {
            gl_Position=vec4(2.,2.,2.,1.);
            return;
          }
          vSteam=2.;
          float seed=originKind.w-4.;
          center.x+=11.*sin(uTime*.013 + phase*19.);
          center.y+=4.*sin(seed*26.2+uTime*.038);
          float core=smoothstep(36.,129.,length(center.xz-cameraPosition.xz));
          strength*=smoothstep(98.,113.,cameraPosition.y)*smoothstep(16.,62.,d)
                   *(1.-smoothstep(210.,410.,d))*(.52+.48*core);
        } else if (originKind.w >= 2.) {
          if (cameraPosition.y>24. || d>97.) {
            gl_Position = vec4(2.,2.,2.,1.);
            return;
          }
          vSteam=.71;
          float seed=originKind.w-2.;
          float t=fract(uTime*(.241+.064*seed)+phase);
          float rise=scale.y*t;
          float wind=sin(seed*21.7+uTime*.92+t*5.);
          center += vec3(.276*rise+wind*.153*sin(t*4.),rise,
            .17*cos(12.*seed+uTime*1.1+t*6.61)*t);
          scale=vec2(scale.x,1.16)*(.38 + 1.12*t);
          strength *= smoothstep(.00,.11,t)*(1.-smoothstep(.31,1.,t))
                    * (1.-smoothstep(52.,97.,d))*(1.-smoothstep(7.,23.,cameraPosition.y))
                    * (.75 + .25*sin(uTime*1.4+seed*26.14));
          // Close to the grate the depth-integrated vent carries the
          // plume. Fade out the broader cards before walking into them.
          strength*=.698*smoothstep(.83,3.82,d);
          tint+=vec3(.106,.056,.014)*(1.-t);
        } else if (originKind.w > .5) {
          vSteam=-1.;
          float t = fract(uTime*.102 + phase);
          float spiral = t*23. + uTime*.54;
          center += vec3(.73*t+.172*sin(spiral)*t,2.47*t,.095*sin(spiral*.64));
          scale *= vec2(.682,.868)*(.231 + t*1.28);
          strength *= smoothstep(.0,.087,t) * (1. - smoothstep(.48,1.,t))
                    * (1.-smoothstep(13.,24.,d));
          tint += vec3(.110,.012,.011)*(1. - smoothstep(.0,.32,abs(t-.119)));
        } else {
          center.x += 6.*sin(uTime*.034 + phase*21.);
          strength *= smoothstep(37.,121.,d);
          vec3 lane=(center-cameraPosition)/max(1.,d);
          float north=smoothstep(.69,.93,-lane.z)*smoothstep(-.16,.19,-lane.x);
          tint*=1.-north*vec3(.79,.135,.03);
        }
        vec4 mv = viewMatrix * vec4(center,1.);
        mv.xy += position.xy*scale;
        gl_Position = projectionMatrix * mv;
        vP = position.xy*2.;
        vTex = uv*.78 + vec2(-uTime*.0051 + phase*9.,phase*5.7-uTime*.006);
        if(vSteam>.5&&vSteam<.9) {
          // The displaced billboards cross a common field of steam so a
          // single curl can detach from a plume without a soft disk edge.
          vec3 delta=vec3(position.xy*scale,0.)*mat3(viewMatrix);
          vec3 point=center+delta;
          vTex=vec2(.381*point.x+.298*point.z,.481*point.y-.067*point.z)
             +vec2(-.026,-.138)*uTime;
        }
        if(vSteam<-.5) {
          // Keep neighbouring curls on one continuous noise field. Smoke
          // rises through it a little slower than the air above the stage.
          vec3 offset=vec3(position.xy*scale,0.)*mat3(viewMatrix);
          vec3 point=center+offset-originKind.xyz;
          vTex=.706*vec2(point.x+.32*point.z,point.y)+vec2(.028,-.169)*uTime;
        }
        vColor = vec4(tint,strength);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uClouds;
      uniform float uTime;
      varying vec4 vColor;
      varying vec2 vP;
      varying vec2 vTex;
      varying float vSteam;
      void main() {
        float cloud = texture2D(uClouds,vTex).r;
        float fade = max(0.,1.-dot(vP,vP));
        float vapor = smoothstep(.19,.68,cloud + .247*fade - .17);
        vec3 tint=vColor.rgb;
        if (vSteam>2.5) {
          vec2 base=vP-vec2(0.,-.29);
          float flare=1./(1.+dot(base*base,vec2(22.,12.)));
          float falloff=1.-smoothstep(-.1,1.,vP.y);
          tint+=vec3(.195,.082,.007)*flare;
          vapor=(.51+.43*cloud+1.54*flare)*(.47+.53*falloff);
          fade=fade*fade;
        } else if (vSteam>1.5) {
          vec2 v=vTex;
          float high=texture2D(uClouds,v*1.86-.023*uTime).r;
          float body=texture2D(uClouds,v*.77+.41*cloud+.22*high).r;
          float edge=texture2D(uClouds,v*3.93+.021*uTime+.24*body).r;
          float curls=.51*cloud+.18*high+.21*body+.10*edge;
          float cover=curls-.274+.325*fade;
          vapor=smoothstep(.342,.612,cover);
          fade=smoothstep(.02,.55,fade+.45*(high-.5));
          tint*=.66+.27*vP.y+.49*smoothstep(.42,.66,curls);
          tint+=vec3(.037,.04,.098)*smoothstep(-.17,.97,vP.y);
        } else if (vSteam > .5) {
          if(vSteam<.9) {
            float detail=texture2D(uClouds,vTex*1.81+vec2(.273,-.124)*cloud).r;
            float plume=.486*cloud+.514*detail;
            vapor=smoothstep(.293,.713,plume+.087*fade);
            fade=smoothstep(.006,.649,fade+.539*(detail-.49))*smoothstep(.0,.282,fade);
            tint*=.65+.437*smoothstep(.39,.617,plume);
          }else{
            float detail=texture2D(uClouds,vTex*1.91).r;
            vapor*=smoothstep(.18,.64,detail*.41+cloud*.59);
          }
        } else if (vSteam < -.5) {
          // Small eddies keep rotating as the warm air rolls over the stage.
          float r=dot(vP,vP);
          float spin=2.57*r+1.14*uTime;
          vec2 turn=vec2(cos(spin),sin(spin));
          vec2 q=mat2(turn,vec2(-turn.y,turn.x))*vP;
          float detail=texture2D(uClouds,.22*q+vTex*1.41+.019*uTime).r;
          float roll=texture2D(uClouds,vTex*2.18+.227*cloud+.24*detail).r;
          float curls=.47*cloud+.38*detail+.15*roll;
          vapor=smoothstep(.391,.664,curls+.082*fade);
          // Even after the noise displaces a curl, feather it before it
          // reaches the edge of its card. This also softens close passes.
          fade=smoothstep(.03,.62,fade+.69*(detail-.51))*smoothstep(.0,.23,fade);
          tint*=.70+.56*smoothstep(.32,.73,roll);
        }
        gl_FragColor = vec4(tint,vColor.a*fade*vapor);
      }
    `
  })
  const mesh = new THREE.Mesh(g,m)
  mesh.frustumCulled = false
  mesh.name = 'Mist banks & stage smoke'
  mesh.renderOrder = 1
  scene.add(mesh)
}

// At the railing, a handful of continuous ribbons trace the much finer
// wisps. Their cross sections face the lens, but the curves move in space.
function createFilaments(scene,clock,noise) {
  const strips=10, steps=122
  // Measured at the Balconies. The two larger eddies curl around a
  // narrower rising filament in the light behind the observer.
  const path=new Float32Array([
    .0,.0, -.136,.064, -.203,.128, -.194,.204, -.056,.223,
    .042,.248, .031,.296, -.058,.349, -.126,.324, -.181,.389,
    -.082,.432, -.174,.467, -.234,.526, -.169,.591, -.118,.538,
    .042,.496, .149,.539, .105,.656, .143,.699, .046,.839
  ])
  const trail=Array.from({length:12},()=>new THREE.Vector3())
  const offsets=Array.from({length:12},()=>new THREE.Vector3())
  const data=[],indices=[]
  for(let j=0;j<strips;j++) {
    for(let i=0;i<=steps;i++) {
      const k=data.length/3
      data.push(-1,i/steps,j,1,i/steps,j)
      if(i<steps)indices.push(k,k+1,k+2,k+1,k+3,k+2)
    }
  }
  const geom=new THREE.BufferGeometry()
  geom.setAttribute('position',new THREE.Float32BufferAttribute(data,3))
  geom.setIndex(indices)
  geom.boundingSphere=new THREE.Sphere(new THREE.Vector3(-.18,.52,-.06),1.05)
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,
    uniforms:{clock,offsets:{value:offsets},path:{value:path},uClouds:{value:noise}},
    vertexShader:/* glsl */`
      uniform float clock;
      uniform vec3 offsets[12];
      varying vec2 thread;
      varying vec2 drift;
      varying float strength;
      uniform vec2 path[20];
      vec2 sweepCurl(float u) {
        float a=clamp(u,0.,1.)*19.;
        int i=min(18,int(a));
        float f=a-float(i);
        vec2 p=path[max(0,i-1)],q=path[i],r=path[i+1],s=path[min(i+2,19)];
        return q+.5*f*(r-p+f*(2.*p-5.*q+4.*r-s+f*(3.*(q-r)+s-p)));
      }
      vec3 curl(float t,float j) {
        float k=j<7.?(j-3.)/3.:(j-8.)*.53;
        float height=smoothstep(.014,.285,t);
        float q=13.772*t-1.427*clock;
        // Ribbons of very different thickness part at a crest and reunite
        // in its lee. Travel with the same low-frequency gust at every depth.
        float gust=.5+.5*cos(q*1.41+.731*sin(.635*q));
        k*=.27+.73*smoothstep(.021,.892,gust);
        float phase=.782*k+.117*sin(q-.53*k);
        float ripple=.49*sin(q-.918)+.31*sin(.64*q-.717*t)+.2*cos(3.671*t+.48*clock);
        float u=t+height*(.018*ripple+.012*k*cos(q*.57));
        vec2 w=sweepCurl(u);
        float fan=height*(.712+.224*sin(11.28*t-1.13*clock));
        float twist=22.331*t-clock*1.913;
        w.x+=height*(.04*ripple+.025*sin(q*.723+.718*k))
            +fan*(.051*k*cos(twist)+.016*sin(2.27*twist+2.8*k));
        w.y+=height*(.031*sin(q+phase)+.053*t*cos(q*.34-1.35))
            +fan*(.057*k*sin(twist)+.013*cos(2.22*twist+1.615*k));
        float v=-.084*t+height*(.073*cos(q*.524+phase)+.062*k*cos(twist+.644));
        float age=clamp(t,0.,1.)*11.;
        int i=min(int(age),10);
        vec3 old=mix(offsets[i],offsets[i+1],age-float(i));
        // The low stem follows the ember. Its old wake lingers at the
        // edge of the loggia while the wrist drops back to the rail.
        vec3 rim=vec3(6.061,97.552,-16.176)-modelMatrix[3].xyz;
        float air=smoothstep(.009,.372,t);
        return vec3(w,v)+mix(old,rim,air*.928);
      }
      void main(){
        float t=position.y, j=position.z;
        vec3 p=curl(t,j);
        vec3 tangent=curl(t+.006,j)-curl(t-.006,j);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        vec2 along=(mat3(modelViewMatrix)*tangent).xy;
        vec2 edge=vec2(-along.y,along.x)/max(length(along),.00001);
        float plume=smoothstep(.074,.352,t);
        float gust=13.772*t-1.427*clock;
        float crest=.5+.5*sin(1.765*gust+j*2.691+.813*sin(2.74*gust+j));
        float width=.0049+.0066*plume+.0071*t;
        float density=.02+.87*smoothstep(.439,.91,crest);
        if(j==3.) {
          // The narrow silver edge thins and splits before each soft fold.
          width*=.729+.369*crest;
          density=.742+.296*crest;
        } else if (j==1.||j==5.) {
          width*=1.7+1.75*crest;
          density=.067+.179*crest;
        } else if(j>=7.) {
          width=.019+.066*plume+.042*t+.023*crest;
          density=(.077+.068*crest)*plume;
        } else {
          width*=.663+.569*crest;
        }
        mv.xy+=position.x*edge*width;
        thread=position.xy;
        vec3 offset=vec3(position.x*edge*width,0.)*mat3(modelViewMatrix);
        vec3 f=p+offset;
        drift=.893*vec2(f.x+.32*f.z,f.y)+vec2(.024,-.107)*clock;
        strength=smoothstep(.00,.068,t)*(1.-smoothstep(.742,1.,t));
        strength*=(.761+.197*cos(t*16.34-clock*1.29+j*.849))*density;
        strength*=.431+.569*plume;
        strength*=1.-smoothstep(9.,21.,length(mv.xyz));
        gl_Position=projectionMatrix*mv;
      }
    `,
    fragmentShader:/* glsl */`
      varying vec2 thread;
      varying vec2 drift;
      varying float strength;
      uniform sampler2D uClouds;
      void main(){
        // Neighbouring veils share one continuous field of drifting vapour.
        float grade=texture2D(uClouds,drift).r;
        float soft=smoothstep(.178,.762,grade);
        float edge=(.683+.588*soft)*(1.-smoothstep(.0,.743+.257*soft,abs(thread.x)));
        float high=smoothstep(.227,.781,thread.y);
        vec3 silver=mix(vec3(.319,.309,.531),vec3(.491,.537,.746),high);
        gl_FragColor=vec4(silver,.257*strength*edge);
      }
    `
  })
  const mesh=new THREE.Mesh(geom,material)
  mesh.position.set(1.746,97.579,-12.296)
  mesh.renderOrder=3
  mesh.name='Terrace • silver wisps'
  scene.add(mesh)
  // Only the bottom of the curl follows the ember. Each successive knot
  // retains part of the hand's previous position as it drifts upwards.
  let last=-Infinity
  return function follow(time,tip) {
    const dt=time-last
    last=time
    mesh.position.fromArray(tip)
    trail[0].copy(mesh.position)
    const jump=dt>.65||dt<0||trail[1].distanceToSquared(mesh.position)>1.
    const fraction=jump?1:1-Math.exp(-dt/.232)
    for(let i=1;i<trail.length;i++) {
      trail[i].lerp(trail[i-1],fraction)
      offsets[i].subVectors(trail[i],mesh.position)
    }
  }
}

export function createAtmosphere(scene, seed) {
  const rand = randomSequence(seed)
  const noise = makeCloudTexture(rand)
  const clock = { value:0 }
  const front=squall(scene,clock,noise)
  const arrivals = new THREE.Vector2(-20,-20)
  const lamps = createGlows(scene)
  const celebration={
    showFlow:{value:new THREE.Vector3()},
    showPos:{value:Array.from({length:3},()=>new THREE.Vector4(0,0,0,0))},
    showTint:{value:Array.from({length:3},()=>new THREE.Color(0))}
  }
  createHeavens(scene,noise,clock,celebration)
  createMist(scene,rand,noise,clock,arrivals)
  if(rivergate)createHarborSmoke(scene,noise,clock)
  createWindowAir(scene,noise,clock)
  const smoke=createFilaments(scene,clock,noise)
  return {
    glow: lamps.glow, points: lamps.points, noise, clock, celebration,
    steam(x) {if(x<0)arrivals.x=clock.value;else arrivals.y=clock.value},
    get weather(){return front.weather},
    setWeather:front.setWeather,
    update(time,fingertip,camera,sound,p) {
      front.update(time,camera,sound,p)
      clock.value = time
      if(fingertip)smoke(time,fingertip)
      lamps.update()
    }
  }
}
