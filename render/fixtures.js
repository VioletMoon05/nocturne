import * as THREE from 'three'
import { panoramaSide } from './district.js'
import { createBalloon } from './balloon.js'
import { art } from './atelier.js'

// Physical shades, lamp haloes and the shafts below them share this row.
export const pendantZ = Object.freeze(art?Array.from({length:5},(_,j)=>3.615+.83*j):[2.433,4.6,6.4,8.2,10])

function createLightShafts(scene, { noise, clock, celebration, glow }) {
  const geometry = new THREE.InstancedBufferGeometry()
  const plane = new THREE.PlaneGeometry(1,1)
  geometry.setAttribute('position',plane.getAttribute('position'))
  geometry.setAttribute('uv',plane.getAttribute('uv'))
  geometry.setIndex(plane.index)
  const start = [], end = [], beam = []
  for (const [j,z] of pendantZ.entries()) {
    if(art) {
      const x=8.41+.047*j
      start.push(x,98.537,z,.235-.009*j)
      end.push(x-.024,96.873,z,.624)
      beam.push(.057,.081,.194,.284)
      continue
    }
    start.push(8.65,98.56,z,.274)
    end.push(8.65,96.92,z,.696)
    beam.push(.10,.111,.168,.492)
  }
  for (const [x,y,z] of [[-144,85,-192],[144,74,-192],[-96,49,48]]) {
    for (const side of [-1,1]) {
      start.push(x+side*1.57,y,z,1.26)
      end.push(side,1.0,0,23)
      beam.push(.166,.182,.269,.032)
    }
  }
  // On the first chime a pair of trios opens above the Royale and the
  // north arcade. Sweep in world space so the lights stay on their roofs.
  for (const [x,y,z] of [[-96,48,48],[-48,78,-144]]) {
    for (const fan of [-1,0,1]) {
      start.push(x+fan*2.74,y,z,1.53)
      end.push(fan,2,x===-96?-1:1,12.6)
      beam.push(.609,.389,.188,.063)
    }
  }
  geometry.instanceCount = start.length/4
  for (const [name,arr] of Object.entries({start,end,beam})) {
    const values=new Float32Array(arr.length+64*4)
    values.set(arr)
    geometry.setAttribute(name,new THREE.InstancedBufferAttribute(values,4))
  }
  // Street arcades hang the same milk-glass shades as the bar. The shafts
  // share a single draw and disappear as the player leaves that corner.
  glow.shaft=(x,y,z,top=.213,bottom=.713,height=1.84,power=.33)=>{
    if(geometry.instanceCount>=geometry.attributes.beam.count)return
    const i=geometry.instanceCount++
    const a=geometry.attributes
    a.start.setXYZW(i,x,y,z,top)
    a.end.setXYZW(i,x,y-height,z,Math.min(.997,bottom))
    a.beam.setXYZW(i,.064,.089,.182,power*1.34)
    a.start.needsUpdate=a.end.needsUpdate=a.beam.needsUpdate=true
  }
  const material = new THREE.ShaderMaterial({
    defines:art?{CLUB:1}:{},
    transparent: true, depthWrite:false, side:THREE.DoubleSide,
    blending: THREE.AdditiveBlending, forceSinglePass:true,
    uniforms: { uNoise:{ value:noise }, uClock:clock, showFlow:celebration?.showFlow??{value:new THREE.Vector3()} },
    vertexShader: /* glsl */ `
      attribute vec4 start;
      attribute vec4 end;
      attribute vec4 beam;
      uniform float uClock;
      uniform vec3 showFlow;
      varying vec4 tint;
      varying vec3 shape;
      varying vec3 spot;
      void main() {
        vec3 x = start.xyz;
        vec3 y = end.xyz;
        bool exterior = end.w > 1.;
        bool chime=end.y>1.5 && exterior;
        if(chime){
          if(showFlow.y<.001) {
            tint=vec4(.0);
            shape=vec3(0.,0.,1.);
            gl_Position=vec4(0.,0.,2.,1.);
            return;
          }
          float t=showFlow.x-20.68, fan=end.x;
          float spread=.169+.077*cos(.336*t);
          float offset=end.z*.021+.147*sin(.308*t+.43*end.z);
          y=x+169.*vec3(.17*fan-.052*end.z,1.,-offset-spread*fan);
        } else if (exterior) {
          float t = uClock * .114 + start.x;
          y = x + 175.*vec3(.35*sin(t) + .35*end.x,.87,.18*cos(.72*t));
        }
        vec3 axis = normalize(y-x);
        vec3 toCamera = normalize(cameraPosition-x);
        vec3 edge = cross(axis,toCamera);
        float angle = length(edge);
        edge /= max(.001,angle);
        vec3 p = mix(x,y,uv.y) + edge * (2.*position.x)*mix(start.w,end.w,uv.y);
        tint = beam;
        if(chime)tint.a*=showFlow.y*(.69+.42*showFlow.z);
        else if(exterior)tint.a*=1.-.73*showFlow.y;
        #ifdef CLUB
          if(exterior&&!chime){
            vec3 eye=cameraPosition;
            float layer=${panoramaSide}*
              smoothstep(-25.,-17.,eye.z)*(1.-smoothstep(11.,16.,eye.z))*
              (1.-smoothstep(3.,7.,abs(eye.y-98.)));
            tint.a*=1.-layer;
          }
        #endif
        tint.a *= smoothstep(.07,.39,angle);
        if (!exterior) {
          float d=distance(cameraPosition,x);
          tint.a *= 1.-smoothstep(9.,25.,d);
          if(d>25.) {
            gl_Position=vec4(0.,0.,2.,1.);
            return;
          }
        }
        gl_Position = projectionMatrix*viewMatrix*vec4(p,1.);
        spot=p;
        // Normalized UVs bend the centre of a tapered beam onto its
        // triangle diagonal. Interpolate metres, then divide per fragment.
        float radius=mix(start.w,end.w,uv.y);
        shape = vec3(2.*position.x*radius,uv.y,radius);
        if(chime) {
          tint.r+=.14;
          tint.a*=.82;
        }
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uNoise;
      uniform float uClock;
      varying vec4 tint;
      varying vec3 shape;
      varying vec3 spot;
      void main() {
        vec2 v=vec2(shape.x/max(.0001,shape.z),shape.y);
        float dust = texture2D(uNoise, .63*v-.013*uClock).r;
        float crossSection = 1. - smoothstep(tint.r>.55?.26:.02,.99,abs(v.x));
        float attenuation = (1. - v.y*.58) * (1. - smoothstep(.61,.995,v.y));
        if(tint.r>.55)attenuation*=1.-smoothstep(.218,.872,v.y);
        float strength = crossSection * attenuation * (.64+.53*dust);
        if(tint.r>.12&&tint.r<.35){
          // Softer sides catch suspended moisture all the way up the sky.
          float wall=texture2D(uNoise,spot.xy*.013+.006*uClock).r;
          float mist=texture2D(uNoise,spot.yz*.041+.097*wall-.009*uClock).r;
          float width=abs(v.x)*(.913+.213*mist);
          float halo=1.-smoothstep(.043,.981,width);
          strength=halo*halo*(.53+.47*halo)*attenuation*(.57+.481*wall+.208*mist);
        }
        #ifdef CLUB
          if(tint.r<.07) {
            vec2 q=vec2(spot.x+.27*spot.z,.79*spot.y-.22*spot.z);
            float a=texture2D(uNoise,.43*q+.011*uClock).r;
            float b=texture2D(uNoise,.87*q-.29*a-.015*uClock).r;
            float ribbons=.67*a+.33*b;
            float profile=1.-smoothstep(.29,.973,abs(v.x)+.37*(ribbons-.5));
            strength=profile*(.77+.23*attenuation)*smoothstep(0.,.034,v.y)
                    *(1.-smoothstep(.52,1.,v.y))*(.384+.972*smoothstep(.16,.814,ribbons));
            if(tint.r>.062){
              // Air at a street door drifts sideways under the shade.
              // Keep the upper lip clean, with narrow, fleeting catches
              // farther down the cone where the light is grazing the air.
              vec2 flow=vec2(.047,-.081)*uClock;
              vec2 billow=vec2(q.x*.822+q.y*.331,q.y*1.772);
              float fold=texture2D(uNoise,billow+flow-.338*b).r;
              float lint=texture2D(uNoise,1.932*billow+.183*fold+.719*flow).r;
              float edge=smoothstep(.041,.162,v.y)*(1.-smoothstep(.47,.881,v.y));
              float curl=1.-smoothstep(.032,.151,abs(.713*fold+.287*lint-.54));
              float wisp=smoothstep(.174,.894,.537*a+.218*b+.245*fold);
              float scatter=.577+.48*wisp+.68*curl*wisp;
              strength*=mix(.902,scatter,edge);
            }
          }
        #endif
        gl_FragColor = vec4(tint.rgb,tint.a*strength);
      }
    `
  })
  const mesh = new THREE.Mesh(geometry,material)
  mesh.frustumCulled = false
  mesh.renderOrder = 2
  mesh.name = 'Limelight & pendant shafts'
  scene.add(mesh)
}

export function createFixtures(scene, ink, atmosphere, lights, camera) {
  createLightShafts(scene,atmosphere)
  const balloon = createBalloon(scene,ink,atmosphere,lights,camera)
  return { update:balloon.update, balloon }
}
