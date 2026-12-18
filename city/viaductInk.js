import * as THREE from 'three'
import { HAZE_GLSL, ROAD_LIGHTS_GLSL } from '../render/ink.js'
import { transferInk } from './viaductSigns.js'

// Both crossings share a finish. The survey coordinates follow the quarter
// turn on one site and stay parallel to the angled carriageway on the other.
const slab=/* glsl */`
  uniform sampler2D grain;
  varying vec3 p;
  varying vec3 n;
  varying vec2 st;
  varying vec3 paint;
  float lot(vec2 a){
    vec3 h=fract(a.xyx*vec3(.12417,.14167,.12841));
    h+=dot(h,h.zxy+32.44);
    return fract((h.x+h.z)*h.y);
  }
  float bar(float d,float r,float aa){
    return 1.-smoothstep(r-aa,r+aa,abs(d));
  }
  float pool(vec2 d){
    return 1./(1.+dot(d,d));
  }
`
const vertex=/* glsl */`
  varying vec3 p;
  varying vec3 n;
  varying vec2 st;
  varying vec3 paint;
  void main(){
    p=position;
    n=normal;
    st=uv;
    paint=color;
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  }
`
const tile=/* glsl */`
  ${HAZE_GLSL}
  ${slab}
  void main(){
    bool west=p.x<0.;
    bool soffit=p.y>=(west?3.592:4.92);
    vec2 m=st;
    vec3 grit=texture2D(grain,m*.296).rgb*vec3(54.,36.,21.);
    float damp=texture2D(grain,m*vec2(.39,.072)).g*39.;
    float chip=texture2D(grain,m*.817).r*54.;
    vec2 block=west?vec2(.318,.163):vec2(.783,.452);
    if(soffit)block=west?vec2(.423,.231):vec2(.846,.649);
    vec2 uv=m/block+.023*(grit.rb-1.);
    vec2 span=fwidth(uv);
    uv.x+=.5*mod(floor(uv.y),2.);
    float seed=lot(floor(uv));
    vec2 f=fract(uv);
    vec2 line=smoothstep(vec2(.463,.456)-.41*span,vec2(.495,.492)+.29*span,abs(f-.5));
    float near=1.-smoothstep(.18,.92,max(span.x,span.y));
    float joint=near*max(line.x,line.y);
    float lip=smoothstep(.877,.949,f.y)*(1.-joint)*near;
    vec3 glaze=paint*(.71+.434*seed)*clamp(.36+.239*grit.b+.264*damp+.189*chip,.35,1.57);
    glaze=mix(glaze,vec3(.021,.018,.029)*(.56+.41*chip),joint);
    glaze+=lip*vec3(.052,.054,.062)*(.29+.63*grit.r);
    float s=west?st.x:(p.z-p.x+64.4)*.70710678;
    float u=west?(p.z<39.31?-44.59-p.x:length(p.xz-vec2(-35.,39.31))-9.59):
      (p.x+p.z-134.4)*.70710678;
    float period=west?3.229:4.639;
    float distanceToRib=abs(mod(s+period*.5,period)-period*.5);
    float bridge=1.-bar(distanceToRib,.22,.21);
    float height=smoothstep(.32,1.13,p.y);
    vec3 beam=west?mix(vec3(1.38,.655,.227),vec3(.254,.893,1.21),smoothstep(7.1,16.95,s)):
      mix(vec3(.388,.459,.864),vec3(1.86,.711,.309),smoothstep(.3,11.43,s));
    float src=soffit?abs(st.y):p.y-2.38;
    float wash=pool(vec2((period*.5-distanceToRib)*1.1,src*(soffit?.721:1.46)));
    float edge=soffit?.6:1.;
    vec3 light=vec3(.226,.271,.487)+beam*(.153+wash*edge*1.655);
    vec3 view=normalize(cameraPosition-p);
    float sheen=1.-abs(dot(n,view));
    float slick=clamp(.32+.34*grit.r+.28*chip+.081*seed,.44,1.31);
    float angle=abs(dot(n,view))+.014*(damp-1.)-.018*seed;
    float streak=bar(angle,.157,.126);
    vec3 c=glaze*light*(.45+.55*bridge)*(.38+.62*height);
    c+=vec3(.018,.028,.055)*sheen*sheen*(1.-joint)*slick;
    c+=beam*(wash*.032+streak*.019)*slick*(1.-joint)*height;
    // Water picks up oxide from the ledge of each cast vent. Dirt dries
    // in vertical trails and in a less regular band just above pavement.
    if(!soffit){
      float vent=west?(u>0.?
        min(min(abs(s-7.26),abs(s-8.89)),min(abs(s-11.30),abs(s-16.89))):
        min(abs(s-4.844),abs(s-11.3))):
        (u>0.?min(abs(s-.783),abs(s-22.41)):min(abs(s-8.654),abs(s-14.54)));
      float width=west?(u>0.?.37:.64):.89;
      float feet=west?1.66:u>0.?1.54:1.19;
      vec2 soil=texture2D(grain,vec2(m.x*1.463,m.y*.121)).rg*vec2(54.,38.);
      float fall=bar(vent+.065*(damp-1.),width,.113)*
        (1.-smoothstep(feet-.08,feet+.081,p.y))*smoothstep(.292,feet,p.y);
      float tail=clamp(.61*soil.r+.346*soil.g+.241*grit.b,.61,1.629);
      float run=fall*smoothstep(.792,1.36,tail);
      float wet=1.-smoothstep(.321,.801,p.y-.216*(grit.r-.84)-.337*(tail-1.));
      float salt=bar(p.y-.639-.231*(grit.r-.8)-.172*(tail-.98),.046,.072);
      c*=vec3(1.)-vec3(.566,.743,.826)*(.252*fall+.817*run);
      c*=1.-.688*wet;
      c+=vec3(.023,.021,.016)*salt*clamp(grit.b-.71,0.,1.);
      if(!west){
        // Three paired bays. Measure the glass edge in s along the
        // actual skew, easing the light over the glaze at the posts.
        float mouth=min(abs(s+.67),abs(23.863-s));
        float pier=abs(mod(s-2.357+1.54,3.08)-1.54);
        float gate=min(abs(s-1.02),abs(s-22.173));
        float station=abs(mod(s-5.714+1.471,2.942)-1.471);
        float lamps=u<0.?abs(mod(s-5.714+2.942,5.884)-2.942):u>5.?pier:mouth;
        float shine=pool(vec2(lamps*3.24,(p.y-2.364)*2.53));
        float hot=pool(vec2(lamps*6.2,max(abs(p.y-2.364)-.47,0.)*7.));
        vec3 tungsten=mix(vec3(.37,1.28,1.08),vec3(1.5,.76,.26),smoothstep(5.,10.,s));
        c+=tungsten*(.07*shine+.135*hot)*(.3+.73*slick)*(1.-.82*joint);
        float rim=u<0.?abs(station-1.273):u>5.?abs(pier-.237):abs(gate-1.18);
        c*=1.-.74*pool(vec2(rim*9.,max(0.,abs(p.y-2.45)-1.57)*7.));
        if(abs(u)<5.){
          c*=1.-.64*bar(p.y-1.03,.061,.125);
          float bounce=pool(vec2(gate*1.46,(p.y-2.57)*1.46));
          if(u>0.)c+=bounce*vec3(.18,.09,.03);
        }
        float dust=texture2D(grain,vec2(m.x*.316,m.y*.022)).r*53.;
        float flow=smoothstep(.58,1.54,.63*dust+.37*soil.g);
        c*=vec3(1.)-vec3(.48,.36,.23)*flow*smoothstep(.72,1.17,damp);
      }
      if(west&&p.y<1.378){
        vec2 scale=vec2(st.x*3.184,(p.y-1.144)*6.72);
        float zig=abs(fract(scale.x)-.5)+abs(scale.y);
        float glass=bar(zig-.393,.049,.056)*near;
        c+=vec3(.136,.079,.042)*glass*(1.-joint)*(.61+.391*seed);
      }
    }else{
      c*=.818+.182*clamp(.74*grit.g+.48*damp,.17,1.28);
    }
    gl_FragColor=vec4(haze(c,p,.0),1.);
    #include <colorspace_fragment>
  }
`

// Re-use the live street mirror. Only the wet wheel courses sample it,
// never the enamel walls or the mirror's own render pass.
const road=/* glsl */`
  ${HAZE_GLSL}
  ${ROAD_LIGHTS_GLSL}
  ${slab}
  uniform sampler2D reflection;
  uniform mat4 mirror;
  uniform float wet;
  void main(){
    bool west=p.x<0.;
    vec2 m=st;
    float s=m.y;
    float end=west?19.374:23.193;
    float gate=west?min(s,end-s):min(s+m.x,end+m.x-s);
    float entrance=1.-smoothstep(.67,6.24,gate);
    float sill=west?3.37:2.82;
    float u=abs(m.x);
    float shoulder=step(sill,u);
    vec3 grit=texture2D(grain,p.xz*.181).rgb*vec3(54.,37.,22.);
    vec3 dust=texture2D(grain,p.xz*.811).rgb*vec3(55.,39.,22.);
    float rift=texture2D(grain,p.xz*1.219).g*37.;
    float base=clamp(.3+.193*grit.b+.147*rift+.243*dust.r+.122*grit.g,.46,1.61);
    float tide=smoothstep(.791,1.235,.57*grit.r+.43*dust.b);
    float tyre=abs(abs(u-sill*.5+.032*sin(s*1.549)+.032*(grit.r-1.))-.771);
    float worn=bar(tyre,.164,.138);
    float lip=u-sill+.007*(grit.b-1.);
    vec2 plan=m+vec2(.012,.019)*(dust.rg-1.);
    vec2 tile=mix(vec2(.193,.282),vec2(.577,.741),shoulder);
    vec2 uv=plan/tile;
    uv.y+=.5*mod(floor(uv.x),2.);
    vec2 d=abs(fract(uv)-.5),fw=fwidth(uv);
    vec2 seam=smoothstep(vec2(.452)-fw*.31,vec2(.501)+fw*.34,d);
    float near=1.-smoothstep(.23,.831,max(fw.x,fw.y));
    float joint=max(seam.x,seam.y)*near;
    float id=lot(floor(uv));
    float bevel=smoothstep(.864,.941,fract(uv.y))*(1.-joint)*near;
    float aa=clamp(fwidth(m.x)*.5,.003,.08);
    float coping=bar(lip-.089,.085,aa);
    // Repainted centre dashes, the rubbed line along the coping and a
    // single outbound halt mark before each crossing of the footway.
    float fwS=clamp(fwidth(s)*.54,.012,.172);
    float line=bar(u+.021*(dust.r-1.),.064,aa)*bar(mod(s+.581,2.887)-1.442,.714,fwS);
    float taper=clamp(-gate/(west?2.86:5.02),0.,1.);
    float edgePaint=bar(lip+.267+sill*.192*taper+.018*(rift-1.),.034,aa);
    float lane=(s<end*.5?1.:-1.)*(west?1.:-1.);
    float outSide=step(0.,-m.x*lane);
    float stop=outSide*bar(gate-.617,.067,fwS)*step(.21,u)*step(u,sill-.24);
    float pits=mix(.574,lot(floor(plan*vec2(86.,68.))),near);
    float wear=smoothstep(.661,1.262,.52*grit.g+.29*dust.b+.19*rift+.108*pits);
    float markings=max(max(line,stop),.612*edgePaint)*(.229+.771*wear)*(1.-.791*joint);
    // Inbound arrows curve away from the rails, then straighten at the
    // door. Measure along each lane so neither arrow shears on the diagonal.
    float approach=min(s,end-s)+(west?0.:lane*sill*.5);
    float back=(.36-approach)*(west?.96:.79)+.032*(grit.r-1.);
    float curve=max(0.,back-1.26);
    float shaft=m.x-lane*sill*.5+.027*(dust.g-1.)+
       (west?lane*.1:(lane<0.?-.089:-.029))*curve*curve;
    float tip=bar(shaft,.438*clamp(back,0.,1.48),aa+.037)*
       bar(back-.74,.74,fwS);
    float tail=bar(shaft,.152,aa)*bar(back-2.642,1.319,fwS);
    float arrow=max(tip,tail)*(.227+.764*wear)*(1.-.815*joint);
    markings*=smoothstep(west?-4.2:-6.4,west?-3.46:-4.79,gate);
    float shadow=bar(lip+.108,.091,.109);
    vec3 c=paint*base*(.656+.47*id)*(.92-.346*worn)*(1.-joint*.691);
    c+=vec3(.021,.018,.023)*bevel;
    c+=vec3(.448,.367,.231)*(markings*(1.+.484*taper)+arrow);
    c=mix(c,vec3(.186,.154,.113)*base,coping*(1.-.56*seam.y*near));
    c*=1.-shadow*.83;
    float period=west?3.225:4.639;
    float along=mod(s,period)-period*.5;
    vec3 light=west?mix(vec3(1.,.468,.156),vec3(.123,.614,.899),smoothstep(8.4,16.8,s)):
      mix(vec3(.259,.342,.771),vec3(1.,.437,.144),smoothstep(2.,13.,s));
    float beam=pool(vec2(.671*along,(u-sill-.663)*.883));
    c*=vec3(.371,.424,.665)+light*(.32+1.491*beam)+vec3(.319,.349,.507)*entrance;
    c+=light*beam*.058*base*(1.-.69*joint);
    float wall=west?5.31:m.x>0.&&s>2.357&&s<20.837?6.111:4.243;
    float contact=1.-smoothstep(.038,.613,wall-u);
    if(!west&&m.x>0.){
      float post=mod(s-2.357+1.54,3.08)-1.54;
      float pier=length(vec2(post,m.x-4.407));
      float zone=smoothstep(1.52,2.09,s)*(1.-smoothstep(21.1,21.68,s));
      contact=max(contact,zone*(1.-smoothstep(.278,.913,pier)));
      float reach=6.111-m.x;
      float axis=mod(s-2.357-.263*reach,3.08)-1.54;
      float ray=axis/(1.+.164*reach);
      float spread=.037+.022*max(.0,reach);
      float opening=bar(ray,.883,spread)*(1.-bar(ray,.07,spread))*
        (1.-bar(abs(ray)-.729,.037,spread));
      float castLight=opening*zone*(1.-smoothstep(.0,3.769,reach));
      vec3 window=mix(vec3(.061,.112,.23),vec3(.268,.119,.036),smoothstep(6.5,8.11,s));
      c+=window*castLight*base*(1.-.741*joint);
    }
    c*=1.-.844*contact;
    vec3 eye=normalize(cameraPosition-p);
    vec2 up=normalize(eye.xz+vec2(.00007));
    vec2 across=vec2(up.y,-up.x);
    float puddle=clamp(.13+.36*tide+.22*entrance+.136*worn-.194*arrow,.14,.87);
    float shine=clamp(.431+.347*grit.b+.182*dust.g,.6,1.39);
    c+=roadLight(p,up,across,puddle,shine)*(.896-.456*joint)*(1.-.754*contact);
    if(wet>.001){
      vec4 proj=mirror*vec4(p.x,-p.y,p.z,1.);
      vec2 q=proj.xy/max(.001,proj.w)*.5+.5;
      float ripple=(1.-puddle)*.032*(1.+joint*.6);
      q+=ripple*vec2((dust.r-1.)*.416,(grit.g-1.)*.93+rift-1.);
      vec2 blur=vec2(.00072,.0032+ripple*.58);
      vec3 glint=.517*texture2D(reflection,q).rgb;
      glint+=.284*texture2D(reflection,q+blur).rgb;
      glint+=.199*texture2D(reflection,q-blur).rgb;
      vec2 edge=min(q,1.-q);
      float fade=smoothstep(0.,.038,min(edge.x,edge.y));
      float fresnel=1.-max(.0,dot(n,eye));
      c+=wet*glint*fade*(.154+.79*fresnel*fresnel)*(.442+.431*puddle)*(1.-.611*joint)*(1.-.79*contact);
    }
    gl_FragColor=vec4(haze(c,p,.0),1.);
    #include <colorspace_fragment>
  }
`
export function crossingInk(ctx){
  const grain={value:ctx.materials.slate.map}
  const surface=(name,fragmentShader,uniforms)=>new THREE.ShaderMaterial({
    name,vertexColors:true,toneMapped:false,vertexShader:vertex,fragmentShader,uniforms
  })
  const enamel=surface('Vitreous tile',tile,{grain})
  const course=surface('Tyre courses',road,{...ctx.ink.lightUniforms,grain,
    reflection:{value:null},mirror:{value:new THREE.Matrix4()},wet:{value:0}})
  // The gate survey must run before the skyline. The road mirror is
  // constructed just afterwards and owned by the boulevard builder.
  ctx.updates.push(()=>{
    const source=ctx.ink.roadWater?.uniforms
    if(!source||course.uniforms.wet===source.wet)return
    for(const key of ['reflection','mirror','wet'])course.uniforms[key]=source[key]
  })
  return {...ctx.materials,enamel,course,transfer:transferInk(ctx)}
}

export function finishCrossing(ctx,d){
  const root=d.finish(ctx.scene)
  const detail=[]
  const centre=root.children[0].geometry.boundingSphere.center
  for(const mesh of root.children){
    if(mesh.material===d.materials.course){
      ctx.reflectionLimits.push({mesh})
      mesh.renderOrder=-1
    }else if(mesh.material!==d.materials.enamel){
      detail.push(mesh)
      ctx.reflectionLimits.push({mesh,x:centre.x,z:centre.z,range:39})
    }
  }
  ctx.updates.push(()=>{
    const eye=ctx.camera.position
    const near=eye.y<47&&centre.distanceToSquared(eye)<110*110
    for(const mesh of detail)mesh.visible=near
  })
  return root
}
