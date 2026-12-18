import * as THREE from 'three'
import { createDanceShadow } from './danceShadow.js'
import { art } from './atelier.js'
import { silhouetteOf } from './silhouette.js'
import { streetSheet } from './footPlane.js'
import { windowRise } from '../city/navigation.js'

// Rasterise the animated silhouette only once into a local 6.4 m square.
// Overlapping triangles therefore cannot make a translucent shadow darker.
function projector(renderer,scene,hero,lights,guest,ground) {
  const street=art&&ground?streetSheet(ground):null
  const size=guest?160:224
  const imprint = new THREE.WebGLRenderTarget(size,size,{depthBuffer:false})
  const view = new THREE.Camera()
  const foot = {value:hero.position}
  const direction = {value:new THREE.Vector2(-.47,.63)}
  const silhouette = new THREE.ShaderMaterial({
    uniforms:{foot,direction},
    depthTest:false,depthWrite:false,toneMapped:false,side:THREE.DoubleSide,
    vertexShader:/* glsl */`
      #include <common>
      #include <skinning_pars_vertex>
      uniform vec3 foot;
      uniform vec2 direction;
      void main() {
        #include <skinbase_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vec3 world=(modelMatrix*vec4(transformed,1.)).xyz;
        float height=max(.0,world.y-foot.y);
        vec2 outwards=world.xz-foot.xz;
        vec2 flatPoint=outwards+direction*height*(.88+.093*height);
        gl_Position=vec4(flatPoint/3.2,0.,1.);
      }
    `,
    fragmentShader:/* glsl */`void main(){gl_FragColor=vec4(1.);}`
  })
  let surface=hero.geometry
  const stamp=new THREE.SkinnedMesh(surface,silhouette)
  stamp.matrixAutoUpdate=false
  stamp.bind(hero.skeleton,hero.bindMatrix)
  stamp.frustumCulled=false
  const privateScene=new THREE.Scene()
  privateScene.add(stamp)
  const shade = new THREE.ShaderMaterial({
    defines:art?{OPAL_PROJECTIONS:1}:{},
    uniforms:{foot,relief:{value:false},imprint:{value:imprint.texture},opacity:{value:.66}},
    depthWrite:false,transparent:true,toneMapped:false,
    vertexShader:/* glsl */`
      uniform vec3 foot;
      uniform bool relief;
      varying vec2 st;
      varying vec2 world;
      varying float layer;
      void main() {
        world=foot.xz+3.2*position.xy;
        layer=position.z;
        float y=foot.y<1. ? layer*.12 : (layer>.5 ? 96.021 : foot.y);
        st=position.xy*.5+.5;
        #ifdef OPAL_PROJECTIONS
          if(relief){
            world=position.xy;
            y=position.z;
            st=(world-foot.xz)/6.4+.5;
            layer=2.;
          }else if(layer>1.5){
            world=position.xy;
            y=position.z;
            st=(world-foot.xz)/6.4+.5;
            layer=2.;
            if(abs(foot.x+10.)>5.71||abs(foot.z-5.2)>4.3||abs(foot.y-96.)>.39)
              world=vec2(0.);
          }else if(abs(foot.y-96.)<.39 && abs(foot.x)<15. && foot.z<13.){
            y=layer>.5?96.026:96.006;
          }
        #endif
        gl_Position=projectionMatrix*viewMatrix*vec4(world.x,y+.014,world.y,1.);
      }
    `,
    fragmentShader:/* glsl */`
      uniform sampler2D imprint;
      uniform vec3 foot;
      uniform float opacity;
      varying vec2 st;
      varying vec2 world;
      varying float layer;
      void main() {
        #ifdef OPAL_PROJECTIONS
        if(layer>1.5){
          if(any(greaterThan(abs(st-.5),vec2(.5)))) discard;
        }else
        #endif
        if (foot.y<1.) {
          vec2 block=abs(mod(world+24.,48.)-24.)-15.2;
          float pavement=length(max(block,vec2(0.)))+min(max(block.x,block.y),0.)-1.8;
          if ((layer>.5)!=(pavement<=0.)) discard;
        } else {
          #ifdef OPAL_PROJECTIONS
          bool loggia=(world.x>=3.12 && world.x<=6.976 && world.y>=-16.55 && world.y<=-11.03)
                   ||(world.x>=-3.75 && world.x<=-2.029+.398*(world.y+12.86) && world.y>=-16.193 && world.y<=-12.86);
          if(world.x<=-7.59 && world.x>=-12.331 && world.y>=4.212 && world.y<=6.23) discard;
          #else
          bool loggia=world.x>=4.52 && world.x<=7.37 && world.y>=-16.68 && world.y<=-12.84;
          #endif
          if((layer>.5)!=loggia) discard;
          bool roof=abs(world.x)<12.48 && abs(world.y)<13.;
          bool east=abs(world.x-48.)<12.5 && abs(world.y)<12.6;
          bool bridge=world.x>11. && world.x<37. && abs(world.y+6.)<1.91;
          bool south=abs(world.x-49.7)<1.38 && world.y>=12.5 && world.y<35.55;
          bool clock=abs(world.x-48.)<12.5 && abs(world.y-48.)<12.5;
          bool lift=abs(world.x)<1.90 && abs(world.y-15.)<1.92;
          bool dock=world.x< -12. && world.x> -19.55 && abs(world.y+11.68)<1.22;
          bool ballroom=world.x>37.82 && world.x<58.5 && world.y> -58.4 && world.y< -36.8;
          bool north=abs(world.x-55.4)<1.7 && world.y> -37.09 && world.y< -12.25;
          bool terrace=abs(world.x-96.)<12.6 && abs(world.y)<12.6;
          bool gallery=world.x>60.56 && world.x<83.49 && abs(world.y-6.4)<1.88;
          if (!(lift || (abs(foot.y-96.)<${art?'.39':'.21'} && (roof||loggia||east||bridge||south||clock||dock||ballroom||north||terrace||gallery)))) discard;
        }
        float d=length(st-.5);
        float k=.0021+.025*d;
        vec2 a=vec2(k), b=vec2(k,-k);
        vec2 c=vec2(0.,k*.7), e=c.yx;
        float ink=.18*texture2D(imprint,st).r
          +.12*(texture2D(imprint,st+c).r+texture2D(imprint,st-c).r
               +texture2D(imprint,st+e).r+texture2D(imprint,st-e).r)
          +.085*(texture2D(imprint,st+a).r+texture2D(imprint,st-a).r
                +texture2D(imprint,st+b).r+texture2D(imprint,st-b).r);
        gl_FragColor=vec4(.0013,.0017,.0066,opacity*ink*(1.-smoothstep(.18,.51,d)*.61));
      }
    `
  })
  const floor=new THREE.BufferGeometry()
  const vertices=[
    -1,-1,0,-1,1,0,1,1,0,1,-1,0,-1,-1,1,-1,1,1,1,1,1,1,-1,1
  ]
  const faces=[0,1,2,0,2,3,4,5,6,4,6,7]
  if(art){
    // The dais and its three ramps are four planar pieces. Keep the
    // projected figure continuous over the creases, even during a step.
    for(const [x,z] of [
      [-7.59,4.212],[-8.39,4.803],[-8.39,5.723],[-7.59,6.23],
      [-12.331,4.212],[-12.331,4.803],[-12.331,5.723],[-12.331,6.23]
    ]) vertices.push(x,z,96.011+windowRise(x,z))
    faces.push(8,9,10,8,10,11, 9,13,14,9,14,10, 8,12,13,8,13,9, 10,14,15,10,15,11)
  }
  floor.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
  floor.setIndex(faces)
  const receiver=new THREE.Mesh(floor,shade)
  receiver.name=guest?'Portrait shadow • '+guest:'Moving street shadow'
  receiver.frustumCulled=false
  receiver.visible=false
  receiver.renderOrder=1
  scene.add(receiver)
  const clear=new THREE.Color(),previous=new THREE.Vector3(Infinity,0,0)
  const target=new THREE.Vector2()
  function update(dt,firstPerson=false,strength=1) {
    receiver.visible=(hero.visible || firstPerson) && strength>.001
    if (!receiver.visible) {previous.x=Infinity;return}
    const p=hero.position
    if(street){
      const deck=p.y<7.5 && !(Math.abs(p.x)<2 && p.z>13 && p.z<17 && p.y>.15)
      if(deck)street.sample(p)
      shade.uniforms.relief.value=deck
      receiver.geometry=deck?street.sheet:floor
    }
    let key=null, cost=Infinity
    for (const l of lights) {
      const dy=l.y-p.y
      if (dy<2 || dy>8 || !l.strength) continue
      const d2=(l.x-p.x)**2+(l.z-p.z)**2+dy*dy
      if (d2>196) continue
      const score=d2/Math.max(.1,l.radius*l.strength)
      if (score<cost) {key=l;cost=score}
    }
    // At the open window and the loggia, the light from the opposite
    // towers casts a long shadow across the floor towards the viewer.
    if(guest==='watch')target.set(1.05,.31)
    else if(guest==='sentinel')target.set(-.28,1.11)
    else if(guest==='midnight')target.set(1.29,.376)
    else if (key) {
      target.set(p.x-key.x,p.z-key.z).multiplyScalar(1/(key.y-p.y))
      target.clampLength(.38,1.32)
    } else target.set(-.47,.63)
    const smooth=previous.distanceToSquared(p)>1 ? 1 : 1-Math.exp(-5.7*dt)
    direction.value.lerp(target,smooth)
    const intensity=guest?(.52*strength):(key?.67:.42)
    shade.uniforms.opacity.value+=(intensity-shade.uniforms.opacity.value)*smooth
    previous.copy(p)
    if(surface!==hero.geometry||stamp.skeleton!==hero.skeleton) {
      surface=hero.geometry
      stamp.geometry=art&&hero.userData.fitting==='ready'?silhouetteOf(surface):surface
      stamp.bind(hero.skeleton,hero.bindMatrix)
    }
    hero.updateMatrixWorld(true)
    stamp.matrix.copy(hero.matrixWorld)
    stamp.matrixWorldNeedsUpdate=true
    renderer.getClearColor(clear)
    const alpha=renderer.getClearAlpha()
    const saved=renderer.getRenderTarget()
    renderer.setClearColor(0,0)
    renderer.setRenderTarget(imprint)
    renderer.render(privateScene,view)
    renderer.setRenderTarget(saved)
    renderer.setClearColor(clear,alpha)
  }
  function prepare() {
    const prior=renderer.getRenderTarget()
    renderer.setRenderTarget(imprint)
    try { return renderer.compileAsync(privateScene,view) }
    finally { renderer.setRenderTarget(prior) }
  }
  return {update,prepare}
}

// Project the seated pianist onto the real keys. Nearer fingers write the
// depth first, so a raised knuckle never lightens a fingertip in contact.
function pianoShadow(renderer,scene,camera) {
  const player=scene.getObjectByName('Nocturne • pianist')
  const row=scene.getObjectByName('The Opal Room • ivory keys')
  const uniforms=row?.material.userData.handShadow
  if(!player?.isSkinnedMesh||!uniforms)return null
  const target=new THREE.WebGLRenderTarget(640,160)
  uniforms.handPrint.value=target.texture
  const shader=new THREE.ShaderMaterial({
    toneMapped:false,side:THREE.DoubleSide,
    vertexShader:/* glsl */`
      #include <common>
      #include <skinning_pars_vertex>
      varying float height;
      void main(){
        #include <skinbase_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vec3 world=(modelMatrix*vec4(transformed,1.)).xyz;
        height=world.y-96.882;
        vec2 projected=world.zx+vec2(.328,.412)*height;
        vec2 clip=(projected+vec2(5.551,7.093))*vec2(1.25,5.);
        gl_Position=vec4(clip,(height+.025)*8.-1.,1.);
      }
    `,
    fragmentShader:/* glsl */`
      varying float height;
      void main() {
        gl_FragColor=vec4(1.-smoothstep(.005,.182,height));
      }
    `
  })
  const stamp=new THREE.SkinnedMesh(player.geometry,shader)
  stamp.matrixAutoUpdate=false
  stamp.frustumCulled=false
  stamp.bind(player.skeleton,player.bindMatrix)
  const capture=new THREE.Scene(), view=new THREE.Camera(), clear=new THREE.Color()
  capture.add(stamp)
  return ()=>{
    const distance=camera.position.distanceToSquared(player.position)
    const visibility=player.visible && row.parent.visible?1-THREE.MathUtils.smoothstep(distance,6,17):0
    uniforms.handWeight.value=visibility
    if(visibility<=0)return
    player.updateMatrixWorld(true)
    stamp.matrix.copy(player.matrixWorld)
    stamp.matrixWorldNeedsUpdate=true
    const saved=renderer.getRenderTarget(), alpha=renderer.getClearAlpha()
    renderer.getClearColor(clear)
    try {
      renderer.setClearColor(0,0)
      renderer.setRenderTarget(target)
      renderer.render(capture,view)
    } finally {
      renderer.setRenderTarget(saved)
      renderer.setClearColor(clear,alpha)
    }
  }
}

export function createShadow(renderer,scene,hero,lights,camera,danceTexture,ground) {
  const main=projector(renderer,scene,hero,lights,null,ground)
  if(!camera)return main
  const hands=pianoShadow(renderer,scene,camera)
  const dancers=createDanceShadow(renderer,scene,camera,danceTexture)
  const guests=[]
  for(const role of ['sax','lady','sentinel','watch']) {
    const mesh=scene.getObjectByName('Nocturne • '+role)
    if(!mesh?.isSkinnedMesh)continue
    const shadow=projector(renderer,scene,mesh,lights,role)
    guests.push({mesh,shadow,d2:0,active:false})
  }
  for(const mesh of scene.children.slice()) {
    if(!mesh.isSkinnedMesh||!mesh.material?.defines?.INK_CELEBRANT)continue
    guests.push({mesh,shadow:projector(renderer,scene,mesh,lights,'midnight'),d2:0,active:false})
  }
  const frustum=new THREE.Frustum(), projection=new THREE.Matrix4()
  const sphere=new THREE.Sphere(new THREE.Vector3(),2.32)
  function update(dt,firstPerson) {
    main.update(dt,firstPerson)
    hands?.()
    dancers()
    // The two closest portrait subjects share the same programs as the
    // player. Street, elevator and distant views incur no extra passes.
    let left=null,right=null
    if(Math.abs(camera.position.y-96)<11) {
      camera.updateMatrixWorld()
      projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      frustum.setFromProjectionMatrix(projection)
      for(const g of guests) {
        if(!g.mesh.visible)continue
        sphere.center.copy(g.mesh.position)
        g.d2=camera.position.distanceToSquared(sphere.center)
        if(g.d2>145 || !frustum.intersectsSphere(sphere))continue
        if(!left || g.d2<left.d2) {right=left;left=g}
        else if(!right || g.d2<right.d2)right=g
      }
    }
    for(const g of guests) {
      const selected=g===left || g===right
      if(g.active||selected)g.shadow.update(dt,false,
        selected?1-THREE.MathUtils.smoothstep(g.d2,78,145):0)
      g.active=selected
    }
  }
  return {update,prepare:()=>Promise.all([main.prepare(),dancers.prepare?.()])}
}
