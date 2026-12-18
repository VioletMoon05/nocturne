import * as THREE from 'three'
import { TAU, Draft, random, tint, cos, sin } from './draft.js'
import { Stonework } from './skyline.js'
import { riverX } from './river.js'
import { copper, dark, iron, glint } from './tidework.js'

// A distant gas lamp subtends less than a pixel at ordinary display sizes.
// All the little lights share one instanced quad; its wings remain visible
// along the curving waterline while the surrounding masonry sinks into fog.
function corona(ctx,root,points) {
  const geometry=new THREE.InstancedBufferGeometry()
  const plane=new THREE.PlaneGeometry(2,2)
  geometry.setAttribute('position',plane.getAttribute('position'))
  geometry.setAttribute('uv',plane.getAttribute('uv'))
  geometry.setIndex(plane.index)
  geometry.setAttribute('site',new THREE.InstancedBufferAttribute(new Float32Array(points),4))
  geometry.instanceCount=points.length/4
  const m=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending,
    vertexShader:/* glsl */`
      attribute vec4 site;
      varying vec2 g;
      varying float opacity;
      varying float salt;
      void main(){
        vec3 p=site.xyz;
        vec4 eye=viewMatrix*vec4(p,1.);
        float d=length(eye.xyz);
        float elevated=smoothstep(26.,68.,cameraPosition.y);
        float waterfront=smoothstep(158.,214.,cameraPosition.x)*(1.-elevated);
        opacity=waterfront*smoothstep(17.,47.,d)*(1.-smoothstep(314.,451.,d));
        salt=fract(p.x*.561+p.z*.621);
        eye.xy+=position.xy*site.w*(1.53+d*.0061);
        eye.z+=min(1.146,d*.015);
        g=position.xy;
        gl_Position=projectionMatrix*eye;
      }
    `,
    fragmentShader:/* glsl */`
      varying vec2 g;
      varying float opacity;
      varying float salt;
      void main(){
        float r=dot(g,g);
        float q=smoothstep(.006,.024,r);
        float core=1.216*(1.-q)+.17*exp2(-33.*r);
        float veil=.196*exp2(-6.*r);
        vec3 c=mix(vec3(.91,.226,.041),vec3(1.21,.74,.232),salt);
        gl_FragColor=vec4(c,opacity*(core+veil)*(.84+salt*.216));
        #include <colorspace_fragment>
      }
    `
  })
  const group=new THREE.Mesh(geometry,m)
  group.name='Rivergate • pinlights at the bend'
  group.frustumCulled=false
  group.renderOrder=4
  root.add(group)
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    group.visible=p.x>158&&p.y<68
  })
}

function pierline(ctx,d,bank,points,start,end,s) {
  const north=start<0
  const r=random(45731+start+977*s)
  const tone=north?0xffbc63:0xe8864e
  const warm=north?0x966559:0xa86345
  let i=0
  for(let u=start;u<end;u+=6){
    const v=Math.min(end,u+6)
    const a=riverX(u)+s*56,b=riverX(v)+s*56
    const x=(a+b)*.5,z=(u+v)*.5
    const length=Math.hypot(v-u,b-a)
    const angle=Math.atan2(u-v,b-a)+(s<0?Math.PI:0)
    // A stone reveal, a crown of eight voussoirs, and a glazed fan in the
    // occasional occupied arch. Follow the bank tangent on the two bends.
    d.at(x-s*.081,0,z,angle,()=>{
      const w=length*.376, rise=1.247
      const glow=i%5===1||i%5===3
      const front=.005
      d.panel(0,.054,front,2*w,1.577,0x111328,'dark')
      for(let j=0;j<8;j++){
        const a=j*Math.PI/8,b=(j+1)*Math.PI/8
        const p=(t,k)=>[(w+k)*cos(t),1.626+(rise+k)*sin(t),front]
        d.face([[0,1.622,front],p(a,0),p(b,0)],0x111328,'dark')
        d.face([p(a,0),p(a,.20),p(b,.20),p(b,0)],j===4?0xab7057:0x604657)
      }
      if(glow) {
        d.panel(0,.377,.021,w*1.685,1.176,tint(tone,.473+r()*.416),'lamp')
        for(const f of [-1,0,1])d.panel(w*.406*f,.34,.036,.143,1.257,0x181325)
        d.panel(0,1.188,.043,w*1.696,.097,dark)
      }
      d.block(0,3.246,-.073,length+.057,.124,.189,0x976661,'metal')
      d.block(0,3.721,-.353,length+.057,.489,.332,0x48364c)
      d.block(0,4.21,-.335,length+.097,.083,.349,0xa57456,'metal')
      if(i%2===0) {
        const pos=north?7.42:6.137
        d.column(0,3.678,-.562,.107,pos-3.729,iron,'metal',.063,6)
        d.column(0,pos-.117,-.562,.167,.54,tone,'lamp',.24,6)
        d.column(0,pos+.413,-.562,.256,.177,copper,'metal',.053,6)
        const [X,Y,Z]=d.world(0,pos+.173,-.562)
        points.push(X,Y,Z,north?1.169:.916)
        glint(ctx,d,0,pos+.173,-.562,tone,.992)
      } else if(glow) {
        const [X,Y,Z]=d.world(0,1.016,.029)
        points.push(X,Y,Z,.669)
        glint(ctx,d,0,1.016,.032,tone,.681)
      }
    })
    const rail=north&&Math.abs(z+227)<12||!north&&Math.abs(z-184)<12
    if(!rail&&i%4!==3) {
      // A shallow, angled glazed terrace. Use a parallelogram so the
      // corners meet even where the tow path changes direction.
      const sx=s*(north?5.826:8.571)
      const shape=[[a-x+sx,u-z],[a-x+sx+9.271*s,u-z],[b-x+sx+9.271*s,v-z],[b-x+sx,v-z]]
      if(s<0)shape.reverse()
      const h=north?4.779+1.714*(Math.floor(i/4)%3):4.921+4.5*r()
      const c=north?0x4c3045:0x41283a
      bank.band(x,3.634,z,shape,h,c,north?3:5,16.951*i+1.33,north?2.483:1.944,3.961)
      // Meet the glass at its head. A buried lip shares the side plane of
      // each bay and flickers across the return on oblique river views.
      bank.band(x-s*.142,3.634+h,z,shape,.403,warm,10)
      if(north) {
        bank.band(x,4.037+h,z,shape,.966,0x533342,9,3.212,1.543,2.04)
        if(i%4===1){
          const X=x+sx-s*.266,Y=5.794+h
          points.push(X,Y,z,.751)
          glint(ctx,d,X,Y,z,0xffa748,.616)
        }
      }
    }
    i++
  }
}

// Pale stone capstones on the short buildings that step down to North Quay.
// The lights spiral inward around the upper galleries.
function terrace(ctx,b,d,points,x,z,h,w,style) {
  const stem=.71*w,body=style===0?0x38253c:0x343047
  b.band(x,3.6,z,[[-w*.5,-w*.5],[w*.5,-w*.5],[w*.5,w*.5],[-w*.5,w*.5]],h-6,body,style,147.724+x,1.78,3.181)
  b.band(x,h-2.411,z,[[-.53*w,-.53*w],[.53*w,-.53*w],[.53*w,.53*w],[-.53*w,.53*w]],2.431,0x644251,9,23,.914,2.37)
  for(const s of [-1,1]) {
    d.block(x+s*w*.409,5.143,z+w*.498,.227,h-6.776,.262,0x975b5a,'metal')
    d.block(x+s*w*.272,h-6.172,z+w*.529,.098,4.976,.112,0xffa657,'lamp')
    d.block(x+w*.493,5.143,z+s*w*.409,.257,h-6.776,.184,0x975b5a,'metal')
  }
  d.block(x,h,z,w*1.068,.324,w*1.068,0x99594d,'metal',.217)
  d.block(x,h+.317,z,stem,1.192,stem,0x382742,'stone',.224)
  d.column(x,h+1.505,z,stem*.427,1.425,tint(0xffab46,2.826),'lamp',stem*.386,8)
  d.column(x,h+2.877,z,stem*.494,2.841,0x442d46,'metal',.229,8)
  for(let j=0;j<8;j++){
    const a=TAU*j/8
    d.rod([x+stem*.443*cos(a),h+1.479,z+stem*.443*sin(a)],[x+stem*.403*cos(a),h+2.947,z+stem*.403*sin(a)],.087,iron,'metal',5)
  }
  points.push(x,h+2.116,z,1.528)
  ctx.water?.lamp?.(x,h+2.116,z,0xffbc51,1.22)
}

export function strand(ctx,root) {
  const points=[]
  const north=new Draft(ctx.materials,'North Quay • the exchanges')
  const south=new Draft(ctx.materials,'South Point • the steamship line')
  const b=new Stonework(ctx.nav)
  for(const s of [-1,1]){
    pierline(ctx,north,b,points,-416,s<0?-145:-169,s)
    pierline(ctx,south,b,points,s<0?155:181,416,s)
  }
  for(const [z,h,w,k] of [[-188,33,9.24,0],[-208,25.214,8.62,3],[-243,42,7.514,6],
    [-262,29.918,8.822,0],[-288,47.36,8.56,3],[-302,22.12,8.5,0],
    [-324,33,9.533,3],[-357,39.6,9.85,0],[-385,21.87,7.492,3]]){
    terrace(ctx,b,north,points,riverX(z+w*.5)-56-w*.5-4.56,z,h,w,k)
  }
  for(let i=-7;i<=7;i++)if(Math.abs(i)!==3){
    points.push(riverX(-227)+8.75*i,8.973,-222.718,1.273)
    if(i%2===0)points.push(riverX(-227)+8.75*i,8.858,-231.168,.941)
  }
  for(const s of [-1,1]){
    points.push(riverX(-227)+26*s,11.527,-222.234,1.791)
    for(let z=-169;z<=183;z+=12){
      if(Math.abs(z+86)<8.921||s<0&&z> -149)continue
      points.push(riverX(z)+57.64*s,6.893,z,.924)
    }
  }
  const n=north.finish(root),t=south.finish(root)
  b.finish(root,ctx.waterFacade,'Rivergate • canal-side terraces')
  corona(ctx,root,points)
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    n.visible=p.x>107&&p.z<137
    t.visible=p.x>107&&p.z> -121
  })
}
