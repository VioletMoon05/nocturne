import * as THREE from 'three'

// Both figures fall onto one ten-metre patch. Depth in this pass is the
// distance above the marble, so a crossing foot always wins over a sleeve.
// The stage reflection and the shadow are independent of one another.
export function createDanceShadow(renderer,scene,camera,output) {
  if(!output)return ()=>{}
  const size=512
  const actors=new THREE.Scene(), view=new THREE.Camera()
  const brush=new THREE.Scene()
  const print=new THREE.WebGLRenderTarget(size,size)
  const paper=new THREE.WebGLRenderTarget(size,size,{depthBuffer:false})
  const bodies=[], color=new THREE.Color()
  const silhouette=new THREE.ShaderMaterial({
    toneMapped:false,side:THREE.DoubleSide,
    vertexShader:/* glsl */`
      #include <common>
      #include <skinning_pars_vertex>
      varying float lift;
      void main() {
        #include <skinbase_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vec3 p=(modelMatrix*vec4(transformed,1.)).xyz;
        lift=max(0.,p.y-96.006);
        vec2 line=vec2(1.46,.405+.143*(p.z+48.));
        vec2 projected=p.xz-vec2(47.,-48.)+line*lift;
        gl_Position=vec4(projected*.20,lift*.68-.99,1.);
      }
    `,
    fragmentShader:/* glsl */`
      varying float lift;
      void main() {
        float shadow=.17+.37*exp(-1.41*lift)+.44*exp(-17.*lift);
        gl_FragColor=vec4(shadow,0.,0.,1.);
      }
    `
  })
  // One sharp contact layer and a wide feather. A low sun casts a long
  // shadow while the many panes of the fanlight soften its tip.
  const diffuse=new THREE.ShaderMaterial({
    toneMapped:false,depthWrite:false,depthTest:false,
    uniforms:{source:{value:print.texture},stepSize:{value:new THREE.Vector2()}},
    vertexShader:/* glsl */`
      varying vec2 st;
      void main() {
        st=uv;
        gl_Position=vec4(position.xy,0.,1.);
      }
    `,
    fragmentShader:/* glsl */`
      uniform sampler2D source;
      uniform vec2 stepSize;
      varying vec2 st;
      void main() {
        float contact=texture2D(source,st).r;
        vec2 pen=stepSize*(1.24-.81*smoothstep(.22,.86,contact));
        vec2 outer=st-.5;
        float soft=contact*.29;
        soft+=.214*(texture2D(source,st+pen*1.28).r+texture2D(source,st-pen*1.28).r);
        soft+=.104*(texture2D(source,st+pen*3.29).r+texture2D(source,st-pen*3.29).r);
        soft+=.037*(texture2D(source,st+pen*5.46).r+texture2D(source,st-pen*5.46).r);
        soft*=1.-smoothstep(.464,.497,max(abs(outer.x),abs(outer.y)));
        gl_FragColor=vec4(soft,0.,0.,1.);
      }
    `
  })
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),diffuse)
  quad.frustumCulled=false
  brush.add(quad)
  function bindActors() {
    for(const name of ['cavalier','carmine']) {
      const body=scene.getObjectByName('Nocturne • '+name)
      if(!body?.isSkinnedMesh || bodies.some(b=>b.body===body))continue
      const stamp=new THREE.SkinnedMesh(body.geometry,silhouette)
      stamp.bind(body.skeleton,body.bindMatrix)
      stamp.matrixAutoUpdate=stamp.frustumCulled=false
      bodies.push({body,stamp})
      actors.add(stamp)
    }
  }
  function update() {
    const {x,y,z}=camera.position
    if(Math.abs(x-48)>22||Math.abs(y-96)>9||Math.abs(z+48)>21) {
      output.value=null
      return
    }
    if(bodies.length<2)bindActors()
    let count=0
    for(const {body,stamp} of bodies) {
      stamp.visible=body.visible
      if(!stamp.visible)continue
      body.updateMatrixWorld(true)
      stamp.matrix.copy(body.matrixWorld)
      stamp.matrixWorldNeedsUpdate=true
      count++
    }
    if(!count){output.value=null;return}
    const saved=renderer.getRenderTarget(), alpha=renderer.getClearAlpha()
    renderer.getClearColor(color)
    try {
      renderer.setClearColor(0,0)
      renderer.setRenderTarget(print)
      renderer.render(actors,view)
      diffuse.uniforms.source.value=print.texture
      diffuse.uniforms.stepSize.value.set(1/size,0)
      renderer.setRenderTarget(paper)
      renderer.render(brush,view)
      diffuse.uniforms.source.value=paper.texture
      diffuse.uniforms.stepSize.value.set(0,1/size)
      renderer.setRenderTarget(print)
      renderer.render(brush,view)
      output.value=print.texture
    } finally {
      renderer.setRenderTarget(saved)
      renderer.setClearColor(color,alpha)
    }
  }
  // The first approach to the ballroom may happen before either costume
  // has streamed in. Link both passes alongside the ordinary foot shadows.
  update.prepare=()=>{
    const geometry=new THREE.BufferGeometry()
    for(const name of ['position','normal']){
      geometry.setAttribute(name,new THREE.Float32BufferAttribute([],3))
    }
    const empty=new THREE.SkinnedMesh(geometry,silhouette)
    const prior=renderer.getRenderTarget()
    try{
      renderer.setRenderTarget(print)
      const skin=renderer.compileAsync(empty,view)
      renderer.setRenderTarget(paper)
      return Promise.all([skin,renderer.compileAsync(brush,view)])
    }finally{
      renderer.setRenderTarget(prior)
    }
  }
  return update
}
