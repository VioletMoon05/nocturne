import { GAS_SHADOW } from './standards.js'
import * as THREE from 'three'
import {frontageLights,createMoths} from './frontage.js'

// The shaded side of an awning stays black. In the openings, streaks of
// dust are backlit by the very windows that cast the gobo on the walkway.
// The gauze of air all the way to the next block costs one half-size draw.
export function createCrossings(renderer, atmosphere, depth, hdr, shadowUniforms, lensRange) {
  const wind=atmosphere.glow.motorWind=Array.from({length:4},()=>new THREE.Vector4(0,0,0,0))
  let width=3.32
  const fronts=frontageLights()
  let flight
  const film=new THREE.WebGLRenderTarget(1,1,{depthBuffer:false,
    type:hdr?THREE.HalfFloatType:THREE.UnsignedByteType})
  film.texture.name='Star Avenue • street light in suspension'
  const resolution=new THREE.Vector2()
  const box=new THREE.BoxGeometry(2,2,2)
  const body=new THREE.InstancedBufferGeometry()
  body.setAttribute('position',box.attributes.position)
  body.setIndex(box.index)
  const blocks=[],extent=[],direction=[],standards=[]
  const append=(x,y,z,kind,a,b,c,seed,u=0,v=0,band=0,power=1)=>{
    blocks.push(x,y,z,kind)
    extent.push(a,b,c,seed)
    direction.push(u,v,band,power)
  }
  let layout,ready=false
  atmosphere.glow.streetWindows=(index,paint)=>{
    layout=index.image.data
    material.uniforms.windows.value=paint
  }
  function build(scene){
    // One draw covers the cast from the fronts, the gas standards and
    // the cool low-lying vapour between them. No ray marching or sprites.
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++) {
      const baseX=i*48,baseZ=j*48
      for(let turn=0;turn<4;turn++) {
        const b=layout?.[4*(9*(j+4)+i+4)+turn]||0
        if(!b)continue
        const u=[0,1,0,-1][turn],v=[1,0,-1,0][turn]
        const n=((i*113+j*83+turn*137+3939)%31)/31
        const y=b===7||b===9?2.628:2.446
        append(baseX+15.18*u,y,baseZ+15.18*v,1,
          u?2.512:12.872,y,u?12.872:2.512,n,u,v,b,.81+.55*n)
      }
      if(i<4&&j<4){
        const n=((i*173+j*101+2061)%37)/37
        append(baseX+24,3.28,baseZ+24,2,11.17,5.765,11.42,n)
      }
    }
    const swarms=createMoths(scene,atmosphere.clock)
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
      for(const sx of [-1,1])for(const sz of [-1,1]){
        const x=i*48+sx*7.64,z=j*48+sz*16.55
        const n=Math.abs(Math.sin(3.871*x+9.146*z))
        if(n<.384&&(j!==0||i!==0))continue
        const honey=((i+j+sx*sz+10)%3===1)
        append(x,1.824,z,5,2.19,1.71,1.764,n,
          honey?.119:.049,honey?.074:.108,honey?.053:.154)
      }
    }
    fronts.write(atmosphere.points)
    // The face of each tall enamel blade carries several bulbs. They
    // share one body of air. Keep the individual halos at the glass.
    const stacks=new Map()
    for(const p of atmosphere.points) {
      if(p.mode==='railway'){
        const tint=new THREE.Color(p.color),h=p.y,r=p.y>10.47?5.357:4.115
        const n=.56+.317*Math.sin(2.17*p.z+1.337*p.x)
        append(p.x,h*.518,p.z,3,r,.557*h,r,n,tint.r,tint.g,tint.b,p.opacity*1.442)
        continue
      }
      if(p.mode==='tube'&&p.y<33.&&p.y>1.2){
        const tint=new THREE.Color(p.color)
        const r=THREE.MathUtils.clamp(p.size*1.18,2.32,4.46)
        // Carry the matching pavement stencil into the light under a
        // sign. Corner blades project into open air and have no single
        // awning. Their two normals are handled in the vertex shader.
        const i=Math.round(p.x/48),j=Math.round(p.z/48)
        const x=p.x-48*i,z=p.z-48*j
        const side=Math.abs(x)>Math.abs(z)?(x>0?1:3):(z>0?0:2)
        const wall=Math.abs(Math.abs(x)-Math.abs(z))>2.31&&Math.abs(i)<=4&&Math.abs(j)<=4
        const stencil=wall?layout?.[4*(9*(j+4)+i+4)+side]||0:0
        const variation=.5+.499*Math.sin(.716*p.x+.536*p.z)
        append(p.x,p.y*.519,p.z,6,r,p.y*.649,r,stencil+variation,tint.r,tint.g,tint.b,
          THREE.MathUtils.clamp(2.3*p.opacity,.417,1.226))
        continue
      }
      if(p.mode==='plate'&&p.size>2.25){
        const key=Math.round(8*p.x)+':'+Math.round(8*p.z)+':'+p.color
        const a=stacks.get(key)
        if(a){
          a.top=Math.max(p.y,a.top)
          a.base=Math.min(p.y,a.base)
          a.power=Math.max(p.opacity,a.power)
          a.size=Math.max(p.size,a.size)
        }else stacks.set(key,{x:p.x,z:p.z,top:p.y,base:p.y,size:p.size,power:p.opacity,color:p.color})
        continue
      }
      if(p.mode==='sconce'&&p.y>1.) {
        const tint=new THREE.Color(p.color)
        const h=p.y*.551
        const r=THREE.MathUtils.clamp(p.size*1.27,1.65,3.88)
        append(p.x,p.y*.518,p.z,3,r,h,r,.4,tint.r,tint.g,tint.b,p.opacity)
        continue
      }
      if(p.y!==4.754||p.size!==3.26) continue
      const n=Math.abs(Math.sin(13.176*p.x+.317*p.z))
      standards.push({p,index:blocks.length/4})
      append(p.x,p.y*.529,p.z,0,2.861,p.y*.56,2.861,n)
      swarms.accept(p)
    }
    const lamp=new THREE.Color()
    for(const p of stacks.values()){
      lamp.set(p.color)
      const half=.5*(p.top-p.base)
      const vertical=THREE.MathUtils.smoothstep(half,.391,1.312)
      const radius=THREE.MathUtils.clamp(p.size*.517+.686*vertical,1.18,2.492)
      const reach=radius*(1.223+.37*vertical)
      const alpha=Math.min(.973,p.power*2.571)
      append(p.x,p.base+half-(.242+.467*vertical)*radius,p.z,4,
        radius,half+reach,radius,half/(half+reach),lamp.r,lamp.g,lamp.b,alpha)
    }
    for(const [name,array] of Object.entries({well:blocks,extent,direction}))
      body.setAttribute(name,new THREE.InstancedBufferAttribute(new Float32Array(array),4))
    body.instanceCount=blocks.length/4
    swarms.finish()
    flight=swarms.object
    ready=true
  }

  const material=new THREE.ShaderMaterial({
    transparent:true,blending:THREE.AdditiveBlending,depthTest:false,
    depthWrite:false,side:THREE.BackSide,toneMapped:false,
    uniforms:{
      ...shadowUniforms, dense:{value:false},
      motorWind:{value:wind},tincture:{value:atmosphere.noise},windows:{value:null},
      originalDepth:{value:depth},resolution:{value:resolution},
      planes:lensRange,elapsed:atmosphere.clock,
    },
    vertexShader:/* glsl */`
      uniform vec4 motorWind[4];
      attribute vec4 well;
      attribute vec4 extent;
      attribute vec4 direction;
      varying vec4 end;
      varying vec4 source;
      varying vec4 radius;
      varying vec4 slant;
      varying float envelope;
      varying vec2 draft;
      void main(){
        vec3 delta=well.xyz-cameraPosition;
        float reach=length(delta);
        envelope=1.-smoothstep(41.,88.,reach);
        if(well.w==0.)envelope*=direction.w;
        if(well.w==5.)envelope=1.-smoothstep(22.,43.,reach);
        else if(well.w>1.5)envelope=1.-smoothstep(63.,101.,reach);
        if(envelope<.001){
          gl_Position=vec4(.0,.0,2.,1.);
          return;
        }
        vec3 p=well.xyz+position*extent.xyz;
        vec4 mv=viewMatrix*vec4(p,1.);
        end=vec4(p-cameraPosition,-mv.z);
        source=well;
        radius=extent;
        slant=direction;
        draft=vec2(0.);
        // An outward normal for the long street faces and for the 45
        // degree returns that carry the double-faced blades.
        if(well.w==4.||well.w==6.){
          vec2 q=well.xz-48.*floor(well.xz/48.+.5);
          vec2 side=abs(q);
          draft=abs(side.x-side.y)<2.31 ? .70710678*sign(q)
            : (side.x>side.y?vec2(sign(q.x),0.):vec2(0.,sign(q.y)));
        }
        // The wheel draught follows the passing vehicle. Deflect the upper
        // vapour while keeping the base on the grate. Four nearby motors
        // are enough, and only vent-box vertices need the distance tests.
        if(well.w==5.) {
          for(int k=0;k<4;k++) {
            vec4 car=motorWind[k];
            float speed=length(car.zw);
            vec2 along=car.zw/max(.1,speed);
            vec2 delta=well.xz-car.xy;
            float depth=dot(delta,along);
            vec2 side=delta-along*depth;
            float power=smoothstep(.6,8.,speed)*(1.-smoothstep(2.1,6.6,length(side)));
            float wake=smoothstep(-10.,-2.8,depth)*(1.-smoothstep(.2,4.,depth));
            draft+=power*wake*(along*.41+side*.029);
            slant.rgb+=vec3(.061,.032,.013)*power*smoothstep(-.4,2.,depth)*(1.-smoothstep(3.,8.,depth));
          }
          draft=clamp(draft,vec2(-.38),vec2(.38));
        }
        gl_Position=projectionMatrix*mv;
      }
    `,
    fragmentShader:/* glsl */`
      ${GAS_SHADOW}
      uniform bool dense;
      uniform sampler2D tincture;
      uniform sampler2D windows;
      uniform highp sampler2D originalDepth;
      uniform vec2 resolution;
      uniform vec2 planes;
      uniform float elapsed;
      varying vec4 end;
      varying vec4 source;
      varying vec4 radius;
      varying vec4 slant;
      varying float envelope;
      varying vec2 draft;
      float cloud(vec3 point,float scale){
        vec2 mist=vec2(.077*point.x+.054*point.z,.107*point.y-.024*point.z+.013*point.x)*scale;
        vec2 wind=elapsed*vec2(.016,-.023);
        float f=texture2D(tincture,mist+wind).r;
        float edge=texture2D(tincture,1.91*mist-.109*f+.43*wind).r;
        return smoothstep(.139,.797,.576*f+.424*edge);
      }
      // Gas and signage share the air moving above the roofs of passing
      // cars. Sample in metres so the fine streaks stay behind the walker.
      vec2 drift(vec3 position,float seed){
        vec2 q=vec2(.127*position.x+.091*position.z,.136*position.y+.051*position.z-.044*position.x);
        vec2 wind=vec2(.019,-.031)*elapsed;
        float veil=texture2D(tincture,.813*q+.695*wind).r;
        float edge=texture2D(tincture,q*1.842+wind+vec2(.412,-.303)*veil).r;
        float grain=texture2D(tincture,q*vec2(3.313,5.638)+wind*1.443+.243*edge-.07*seed).r;
        float t=smoothstep(.247,.702,.41*veil+.396*edge+.194*grain);
        return vec2(t,.513*edge+.487*grain-.5);
      }
      void main(){
        vec2 uv=gl_FragCoord.xy*resolution;
        float z=texture2D(originalDepth,uv).r;
        float axial=planes.x*planes.y/(planes.y-z*(planes.y-planes.x));
        vec3 ray=normalize(end.xyz);
        float stopAt=axial*length(end.xyz)/max(.0001,end.w);
        vec3 o=cameraPosition-source.xyz;
        vec3 inv=1./radius.xyz;
        vec3 lo=(-radius.xyz-o)/(ray+1e-7);
        vec3 hi=( radius.xyz-o)/(ray+1e-7);
        vec3 first=min(lo,hi),last=max(lo,hi);
        float nearHit=max(0.,max(max(first.x,first.y),first.z));
        float farHit=min(stopAt,min(min(last.x,last.y),last.z));
        if(farHit<=nearHit)discard;
        float span=farHit-nearHit;
        vec3 energy;
        float seed=radius.w;
        float visible=1.;
        // Street vents. A curling core rises first, a widening wisp peels off
        // and follows the curb. Both are integrated before the nearest shoe.
        if(source.w>4.5 && source.w<5.5){
          float gust=elapsed*(.51+.201*seed)+seed*13.;
          float breath=smoothstep(.13,.939,.567+.346*sin(gust)+.194*sin(gust*1.721));
          if(breath<.013)discard;
          float speed=elapsed*(.23+.16*seed);
          vec2 lean=vec2(.269+.136*sin(gust),.043)+draft;
          float total=0.,hot=0.;
          vec3 q=ray-vec3(lean.x,.0,lean.y)*ray.y;
          vec3 eye=o-vec3(lean.x,.0,lean.y)*(source.y+o.y);
          vec3 invChord=vec3(1.,.212,1.);
          q*=invChord;
          float t=clamp(-dot(q,eye*invChord)/dot(q,q),nearHit,farHit);
          float stepSize=min(.428,span*.219);
          for(int k=-1;k<=1;k++){
            float travel=clamp(t+float(k)*stepSize,nearHit,farHit);
            vec3 v=o+ray*travel;
            float y=v.y+source.y-.122;
            if(y<.001||y>3.512)continue;
            float lift=smoothstep(.061,1.32,y);
            vec2 uv=vec2(.092*v.x-.096*v.z+.068*y-.23*seed,.103*y-speed*.229);
            float stem=texture2D(tincture,uv).r;
            vec2 wobble=vec2(sin(4.87*stem+gust+y*1.927),cos(3.126*stem+y*2.17-.782*gust));
            vec2 center=v.xz-lean*y-wobble*y*.169;
            float spread=.148+(.163+.192*stem)*y;
            float r2=dot(center,center)/(spread*spread);
            if(r2>2.491)continue;
            float breeze=texture2D(tincture,uv*1.97+stem*.192+vec2(-gust*.02,speed*.067)).r;
            float curls=texture2D(tincture,uv*4.407-.247*breeze+vec2(.096*seed,speed*.128)).r;
            float lace=smoothstep(.272,.721,.306*stem+.442*breeze+.252*curls);
            float fade=smoothstep(0.,.14,y)*(1.-smoothstep(.207+.551*breath,1.11+1.768*breath,y));
            float soft=exp2(-r2*(1.752-.741*breeze))*(.096+1.867*lace);
            float w=soft*fade*stepSize*(1.-.46*lift);
            total+=w;hot+=w*(1.-smoothstep(.03,.662,y));
          }
          float flare=breath*smoothstep(.17,1.97,t);
          energy=(slant.rgb*total+vec3(.029,.042,.067)*hot)*flare;
          visible=smoothstep(.03,.497,span);
        } else if(source.w>5.5){
          // The sign lights the street-facing side of the wall. Only the
          // leading edge of the canopy admits light to the air below it.
          vec3 a=ray*inv;
          float t=clamp(-dot(a,o*inv)/dot(a,a),nearHit,farHit);
          vec3 p=o+ray*t;
          float height=p.y+source.y;
          float h=height/max(.73,1.927*source.y);
          float extent=dot(draft,p.xz);
          float band=floor(seed);
          seed=fract(seed);
          float canopy=(1.-smoothstep(2.931,4.461,height))*smoothstep(2.11,3.39,source.y);
          float shade=smoothstep(-1.12,.63,extent+.57);
          vec2 spread=p.xz*inv.xz/max(.433,1.087-.573*h);
          float r2=dot(spread,spread);
          if(r2>1.12||h<.003)discard;
          vec2 dust=drift(source.xyz+p,seed);
          float crosswind=dot(p.xz,vec2(draft.y,-draft.x));
          float shoulder=crosswind-.627*dust.y+.341*seed;
          float flick=smoothstep(.46,.88,dust.x+.492*dust.y);
          float dark=1.-smoothstep(.38,1.12,r2);
          float fall=exp2(-3.427*r2)*dark;
          float dapple=.412+.47*dust.x+.429*flick;
          float reed=exp2(-5.86*shoulder*shoulder);
          float blade=fall*dapple*(.53+.342*reed+.43*dust.x);
          float cap=1.-smoothstep(.91,1.172,h);
          float lit=mix(.467+.533*shade,.211+.558*shade,canopy);
          if(band>.5&&canopy>.001){
            // Trace from the tube to this patch of wet air. Where the
            // ray crosses a scalloped shade or a lintel, its shadow
            // narrows the beam on the same side as the curb below it.
            float high=source.y*1.927;
            float k=clamp((high-3.68)/max(.05,high-height),0.,1.);
            vec2 hit=source.xz-48.*floor(source.xz/48.+.5)+p.xz*k;
            float u=dot(hit,vec2(draft.y,-draft.x));
            float reach=clamp(dot(hit,draft)-13.,.07,5.71);
            vec2 uvShade=vec2(.5+u/32.,(band+(16.+24.*reach)/176.)/15.);
            float penumbra=texture2D(windows,uvShade).r;
            float rule=(1.-smoothstep(11.7,12.55,abs(u)))*canopy;
            lit*=1.-rule*.757*(1.-smoothstep(.093,.879,penumbra));
          }
          float gap=smoothstep(.02,1.13,span)*(1.-exp2(-.349*span));
          float pool=smoothstep(.006,.38,h);
          energy=slant.rgb*(.013+.039*h)*blade*cap*lit*gap*slant.w*pool;
          visible=smoothstep(.09,2.23,t);
        } else if(source.w>3.5){
          // A separate, close collar of humid air follows the span of
          // the actual glass. Down-lighting fades before awning height.
          vec3 a=ray*inv;
          float t=clamp(-dot(a,o*inv)/dot(a,a),nearHit,farHit);
          vec3 p=o+ray*t;
          vec3 w=p*inv;
          float ends=max(0.,abs(w.y)-seed)/max(.014,1.-seed);
          float rho=dot(w.xz,w.xz)+ends*ends;
          if(rho>.99)discard;
          vec2 haze=drift(source.xyz+p,seed);
          // The draught catches a looser fold of vapour beside the
          // longer vertical signs, high above the shoulders of passersby.
          float tall=smoothstep(.071,.296,seed);
          float crown=smoothstep(1.57,3.416,p.y+source.y);
          float ragged=smoothstep(.197,.83,haze.x+.669*haze.y);
          float halo=exp2(-4.512*rho)*(1.-smoothstep(.447,.967,rho));
          float tongue=(1.-smoothstep(.066,.914,rho))*(.198+1.114*ragged);
          halo+=tall*crown*tongue*.447;
          float relief=.48+.52*smoothstep(-.84,.29,dot(draft,p.xz));
          float light=.291+.487*haze.x+.435*smoothstep(.33,.927,haze.x+.814*haze.y);
          float gleam=.971+.029*sin(dot(slant.rgb,vec3(3.84,8.41,5.19))+elapsed*1.67);
          float intensity=.134*slant.w*halo*gleam*relief*light*(1.-exp2(-.645*span));
          energy=slant.rgb*intensity;
          visible=smoothstep(.144,1.774,t);
        } else if(source.w<.5||source.w>2.5){
          // Integrate a truncated widening cone, stopping at a hat brim
          // or a passing tram. A wind ripples its outer edge.
          vec3 r=ray*vec3(1.,.287,1.);
          vec3 eye=o*vec3(1.,.287,1.);
          float t=clamp(-dot(r,eye)/dot(r,r),nearHit,farHit);
          vec3 p=o+ray*t;
          float delta=source.w<.5?4.754-source.y-p.y:source.y*.9305-p.y;
          float cone=min(.861*radius.x,.145+(source.w<.5?.403:.313)*max(.0,delta));
          float dist=length(p.xz)/cone;
          if(dist>1.294||delta<-.118)discard;
          vec2 haze=drift(source.xyz+p,seed);
          float edge=dist*(1.-.417*haze.y);
          float wash=1.-smoothstep(.102,1.12,edge);
          float veil=exp2(-6.87*edge*edge);
          float arc=smoothstep(-.046,.112,delta)*(1.-smoothstep(1.527*source.y,1.977*source.y,delta));
          float line=sin(9.23*p.z+4.71*p.x-3.19*delta+.37*seed+4.81*haze.x);
          float sift=smoothstep(.317,.901,haze.x+.376*haze.y+.101*line);
          float rayWeight=.168+.419*haze.x+.377*sift+.17*line*haze.x;
          float fade=wash*(.264+.721*rayWeight)+.218*veil;
          float chord=min(span,cone*1.64/max(.461,length(ray.xz)));
          float density=(.477+.52*haze.x)*(.56+.552*seed);
          visible=smoothstep(.0,.706,span)*(.243+.757*smoothstep(.0,.884,farHit-t));
          float down=1./(1.+.412*abs(delta)+.171*delta*delta);
          vec3 amber=mix(vec3(.079,.042,.014),vec3(.052,.051,.072),seed*.73);
          if(source.w>2.5)amber=slant.rgb*.083*slant.w;
          bool elevated=source.y>4.98;
          float shaft=elevated?(.991+.264*delta)*(1.-.547*smoothstep(13.,74.,t)):1.;
          energy=amber*fade*arc*chord*density*down*shaft*1.367;
          visible*=smoothstep(.268,1.69,t);
          if(dense&&source.w<.5){
            // Integrate haze and occlusion along the actual visible
            // chord, truncated at a pedestrian, a vehicle or the kerb.
            vec3 bulb=vec3(source.x,4.754,source.z);
            int index=0;
            for(int k=1;k<4;k++){
              if(standards[k].w>.001&&distance(bulb,standards[k].xyz)<.1)index=k;
            }
            vec4 lamp=standards[index];
            float mapped=distance(bulb,lamp.xyz)<.1?lamp.w:.0;
            float opticalDepth=0.;
            for(int i=0;i<7;i++){
              vec3 q=cameraPosition-bulb+ray*(nearHit+span*(float(i)+.5)/7.);
              if(q.y>0.)continue;
              float r=length(q.xz)/(.12-.389*q.y);
              if(r>1.32)continue;
              float alpha=1.-smoothstep(.43,1.23,r);
              float smoke=cloud(bulb+q,.818);
              if(mapped>.001)alpha*=1.-.94*mapped*lampBlock(q,index,.97);
              opticalDepth+=alpha*(.19+smoke*smoke*2.7)/(1.+.31*q.y*q.y);
            }
            energy=energy*.79+amber*opticalDepth*(span/7.)*.85;
          }
          // Preserve the dark value on a nearby coat or tram. The full
          // luminous shaft opens up as the camera leaves the light pool.
          visible*=.641+.359*smoothstep(.84,7.18,nearHit+.41*span);
        } else if(source.w<1.5){
          // The same shadow that a mullion casts onto the curb is visible
          // obliquely in the haze, with an amber or burgundy interior.
          vec3 v=o+ray*mix(nearHit,farHit,.47);
          vec2 face=slant.xy;
          float side=dot(v.xz,face)+2.18;
          float x=dot(v.xz,vec2(face.y,-face.x));
          float y=source.y+v.y;
          float across=1.-smoothstep(10.727,12.721,abs(x));
          float upright=smoothstep(-.307,1.174,y)*(1.-smoothstep(2.831,4.72,y));
          float travel=smoothstep(-.31,.361,side)*(1.-smoothstep(.893,4.543,side));
          float direct=across*upright*travel;
          if(direct<.003)discard;
          float haze=cloud(source.xyz+v,1.157);
          float height=clamp((3.88-y)/3.88,.12,1.);
          float throwLength=clamp(side/(.461+.694*height),.166,5.13);
          float offset=(.439+.123*seed)*side*(height-.83);
          // Recover the integer row from the interpolated instance data.
          // Even a constant 14 can arrive as 13.999999 across a clipped
          // triangle, strobing the arcade lamps through the coloured mist.
          float shopType=floor(slant.z+.5);
          vec2 coord=vec2(.5+(x+offset)/32.,(shopType+(16.+24.*throwLength)/176.)/15.);
          vec3 mask=texture2D(windows,coord).rgb;
          float casing=(.249+.835*mask.r)*(.412+.92*haze);
          float marble=exp2(-1.139*abs(x));
          float front=1.-smoothstep(.187,1.331,side);
          float wax=.834+.374*seed;
          vec3 glass=vec3(.076,.035,.009)*mask.g*wax+vec3(.051,.006,.019)*mask.b;
          glass+=vec3(.0021,.0037,.0113)*(.384+.616*front);
          glass+=vec3(.019,.017,.023)*marble;
          // Three or seven milk-glass pendants in the actual arcade.
          // The long porch throws its light in narrow fans.
          if(shopType==11.||shopType==14.) {
            float spacing=shopType==11.?2.18533:3.3107;
            float count=shopType==11.?1.:3.;
            float dx=x-spacing*clamp(floor(x/spacing+.5),-count,count);
            float drop=3.092-y;
            float reach=.252+.319*max(.0,drop);
            float pool=length(vec2(dx,side-1.176))/reach;
            float fall=smoothstep(-.11,.14,drop)*(1.-smoothstep(2.742,3.74,drop));
            glass+=vec3(.048,.043,.062)*fall*(1.-smoothstep(.265,1.38,pool));
          }
          energy=glass*direct*casing*slant.w*(1.-exp2(-.647*span))*1.47;
          visible=smoothstep(.24,2.41,nearHit+.291*span)*(.568+.432*smoothstep(.7,4.15,nearHit));
        } else {
          // Distinct layers in the long blue street. The nearest one
          // stays transparent enough to frame an approaching figure.
          vec3 a=ray*inv;
          float t=clamp(-dot(a,o*inv)/dot(a,a),nearHit,farHit);
          vec3 p=o+ray*t;
          vec3 b=p*inv;
          float rho=dot(b,b);
          if(rho>1.)discard;
          float haze=cloud(source.xyz+p,.409);
          float veil=(1.-smoothstep(.08,.91,rho))*(.119+1.012*haze);
          float layer=smoothstep(2.71,14.,t)*(1.-exp2(-.129*span));
          float north=1.-smoothstep(9.,55.,abs(source.x+24.));
          vec3 cool=mix(vec3(.005,.019,.031),vec3(.021,.005,.019),seed);
          cool=mix(cool,vec3(.004,.024,.031),north);
          energy=cool*veil*layer;
        }
        gl_FragColor=vec4(4.*energy*visible*envelope,1.);
      }
    `
  })
  const field=new THREE.Mesh(body,material)
  field.frustumCulled=false
  field.name='Gaslight, marquee and crossing mist'
  const clear=new THREE.Color()
  return {
    texture:film.texture,spill:fronts.uniform,track:fronts.rail,
    resize(w,h,ultra,capture) {
      width=ultra?(capture?1.5:2):3.32
      material.uniforms.dense.value=ultra
      const x=Math.max(1,Math.ceil(w/width)),y=Math.max(1,Math.ceil(h/width))
      film.setSize(x,y)
      resolution.set(1/x,1/y)
    },
    prepare(scene,camera) {
      // Program warmup precedes creation of the actual street fixtures.
      renderer.setRenderTarget(film)
      return renderer.compileAsync(field,camera,scene)
    },
    observe(scene,camera) {
      // Do this before the first opaque draw so the crossing and the rail
      // shade arrive in the same frame, also after jumps from the balcony.
      if(!ready&&camera.position.y<21.)build(scene)
      if(ready)flight.visible=camera.position.y<9.
    },
    render(camera,scene) {
      if(!ready)build(scene)
      const levels=body.attributes.direction
      for(const {p,index} of standards){
        const intensity=Math.fround(Math.min(1,p.opacity/.57)*THREE.MathUtils.smoothstep(p.y,3.4,4.7))
        if(levels.getW(index)!==intensity){
          levels.setW(index,intensity)
          levels.needsUpdate=true
        }
      }
      renderer.setRenderTarget(film)
      renderer.getClearColor(clear)
      const alpha=renderer.getClearAlpha()
      renderer.setClearColor(0,0)
      renderer.render(field,camera)
      renderer.setClearColor(clear,alpha)
    }
  }
}
