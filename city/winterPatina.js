import * as THREE from 'three'

// A soft footprint for each solid touching the pavement. The same shapes
// hold up the iron and contain the planting, so moving a pot moves its shade.
export function groundShadow(footprints){
  const k=288,pitch=26/k,data=new Uint8Array(k*k).fill(255)
  const limit=x=>Math.max(0,Math.min(k,Math.round(x/pitch+k/2)))
  for(const [x,z,w,h,round]of footprints) {
    const a=w*.5,b=h*.5,r=round?a:0
    const spread=.54+.579*Math.min(1,a,b)
    const u=limit(x-a-spread),v=limit(x+a+spread)
    const s=limit(z-b-spread),t=limit(z+b+spread)
    for(let j=s;j<t;j++)for(let i=u;i<v;i++){
      const dx=Math.max(0,Math.abs((i+.5-k*.5)*pitch-x)-a+r)
      const dz=Math.max(0,Math.abs((j+.5-k*.5)*pitch-z)-b+r)
      const dist=Math.max(0,Math.sqrt(dx*dx+dz*dz)-r)
      const alpha=Math.max(0,1-dist/spread)
      data[i+j*k]*=1-.842*alpha*alpha
    }
  }
  const map=new THREE.DataTexture(data,k,k,THREE.RedFormat)
  map.name='Vander • floor shadows'
  map.magFilter=THREE.LinearFilter
  map.minFilter=THREE.LinearFilter
  map.needsUpdate=true
  return map
}

const texture=`
  uniform sampler2D grain;
  float hot(vec2 v,float sharpness){
    float s=1.+dot(v,v)*sharpness;
    return 1./(s*s);
  }
  vec2 scatter(vec2 q){
    float a=texture2D(grain,q*.361).g;
    float b=texture2D(grain,q*1.346).g;
    return clamp(vec2(a,b)-.024,-.017,.032);
  }`

export function patina(ctx,surface){
  const grain={value:ctx.materials.slate.map}
  const casting={value:ctx.materials.metal?.userData?.veins??grain.value}
  const inlay={value:ctx.materials.marble?.userData?.veins??grain.value}
  const metal=surface('aged brass and iron',texture+`
    uniform sampler2D casting;
    void main(){
      vec3 q=p+vec3(96.,0.,144.);
      vec3 eye=normalize(cameraPosition-p);
      vec3 m=normalize(n);
      vec3 axis=abs(m);
      vec2 h=axis.y>.688?p.xz:vec2(axis.z>axis.x?p.x:p.z,p.y);
      vec2 rough=scatter(h);
      // Map the cast-iron scan to an actual cotangent basis. Build it
      // from the piece itself so flutes carry the glint around the rim.
      vec2 uv=h*.763;
      vec4 tool=texture2D(casting,uv);
      vec3 a=cross(dFdy(p),m),b=cross(m,dFdx(p));
      vec3 t=a*dFdx(uv.x)+b*dFdy(uv.x),u=a*dFdx(uv.y)+b*dFdy(uv.y);
      float gain=inversesqrt(max(.00000000001,max(dot(t,t),dot(u,u))));
      m=normalize(m+gain*(t*(tool.r-.502)+u*(tool.g-.502)));
      float wear=wrap(h*vec2(5.361,.861)+.46*wrap(h*1.32));
      float salt=clamp(1.+rough.x*8.+rough.y*5.4+1.961*(tool.b-.416),.357,2.367);
      float brass=smoothstep(.016,.183,col.x);
      float oxidation=smoothstep(.671,.94,wear)*brass;
      vec3 base=mix(col,vec3(.014,.06,.061),oxidation*.831);
      vec3 warm=vec3(1.,.497,.174);
      vec3 lunar=vec3(.291,.687,.827);
      vec3 key=normalize(vec3(-.194,.842,.54));
      float sky=.5+.5*dot(m,key);
      float rim=1.-smoothstep(.07,.688,abs(dot(m,eye)));
      float r=length(q.xz);
      vec3 lamp=vec3(5.022,2.41,5.752);
      if(abs(q.z)>9.)lamp=vec3(3.149,2.72,12.59);
      if(abs(q.x)>8.)lamp=vec3(9.67,2.837,5.61);
      vec3 L=lamp-abs(q);
      float ember=1./(.822+.519*dot(L,L));
      vec3 thrown=normalize(L*sign(q));
      float direct=max(.0,dot(thrown,m));
      float bounced=smoothstep(.15,.68,dot(-normalize(q-vec3(0.,2.,0.)),m));
      float glint=pow(max(.0,dot(normalize(thrown+eye),m)),32.+68.*(1.-tool.a))*ember;
      vec3 fresnel=reflect(-eye,m);
      float skyLine=pow(1.-smoothstep(.01,.263,abs(fresnel.y-.437+rough.y*3.)),2.);
      vec3 light=vec3(.345,.414,.593)+vec3(.671,.577,.346)*sky;
      light+=warm*ember*(1.79+2.014*direct);
      light+=lunar*bounced*(1.-smoothstep(2.,8.31,r))*.868;
      float contact=.44+.56*smoothstep(.155,.89,p.y);
      vec3 rgb=base*light*salt*contact;
      rgb+=(.218+.781*brass)*(lunar*.048*rim+vec3(.086,.103,.117)*skyLine)*salt;
      rgb+=warm*(glint*(.531+brass*.621)*(1.752-1.211*tool.a)+.034*direct*ember);
      gl_FragColor=vec4(haze(rgb,p,.036),1.);
      #include <colorspace_fragment>
    }`,{uniforms:{grain,casting}})
  const foliage=surface('wax and frond',texture+`
    varying vec2 leaf;
    void main(){
      vec3 q=p+vec3(96.,0.,144.);
      vec3 eye=normalize(cameraPosition-p);
      vec3 m=normalize(n);
      // Double-sided leaves carry a translucent edge on each side.
      if(dot(m,eye)<0.)m=-m;
      vec2 curve=vec2(p.x+p.z*.601,p.y+p.z*.342);
      vec2 wear=scatter(curve);
      float graininess=1.+wear.x*11.7+wear.y*8.6;
      float speckle=wrap(curve*1.037);
      float sun=.258+.853*abs(dot(normalize(vec3(.842,.811,.256)),m));
      float rim=pow(1.-abs(dot(eye,m)),2.);
      float r=length(q.xz);
      float shine=pow(max(0.,dot(normalize(eye+normalize(vec3(.131,.873,.441))),m)),64.);
      float lantern=hot(abs(q.xz)-vec2(4.08,abs(q.z)>8.?11.16:5.83),.14);
      float moon=1.-smoothstep(1.,8.371,r);
      vec3 hsv=col*(.324+speckle*1.041)*sun;
      hsv*=mix(vec3(.716,.819,.762),vec3(1.169,1.121,1.251),moon);
      hsv+=vec3(.008,.049,.052)*moon*rim+vec3(.028,.063,.063)*shine;
      hsv+=vec3(.292,.166,.032)*lantern*rim;
      hsv+=col*vec3(1.61,.51,.16)*lantern;
      // Palm, agave and iris leaves are centred at 32, petals at 36.
      // Their midribs stay in register through every bend in the mesh.
      float across=leaf.x-32.;
      float span=abs(across);
      float fade=1.-smoothstep(.051,.281,fwidth(across));
      if(span<1.1){
        float spine=1.-smoothstep(.018,.09,span);
        float stria=.47+.53*cos(47.*across+3.*leaf.y+wear.x*3.);
        float curl=.56*pow(span,5.);
        hsv*=1.+fade*(.16*stria+.26*spine-.12);
        hsv+=vec3(.064,.073,.018)*fade*(.31*spine+curl+.25*stria*rim);
      }else if(abs(leaf.x-36.)<1.1){
        float u=leaf.x-36.;
        float stripe=u*18.701+sin(4.091*leaf.y+u)*sin(leaf.y*3.14159)+wear.y*6.7;
        float folds=cos(stripe)+.42*cos(2.017*stripe);
        float vein=(1.-smoothstep(.036,.223,abs(u)))*(1.-smoothstep(.33,.847,leaf.y));
        float ridges=smoothstep(.724,.96,cos(stripe*1.979+u*1.807));
        float lip=smoothstep(.813,1.,abs(u));
        vec2 uv=vec2(u+wear.y,leaf.y)*vec2(9.14,20.);
        float freckles=smoothstep(.614,.873,wrap(uv))*(1.-smoothstep(.322,.811,leaf.y));
        float wax=.672+.301*sun+.171*rim+(.118*folds-.433*freckles)*fade;
        hsv=col*wax+vec3(.123,.071,.014)*vein;
        hsv+=vec3(.061,.042,.025)*ridges*fade*vein;
        hsv+=vec3(.224,.097,.061)*(lip*.38+shine*.81+.331*rim);
        graininess=1.+wear.x*3.9+wear.y*3.1;
      }
      hsv+=col*vec3(.121,.316,.089)*hot(vec2(q.x-11.712,abs(q.z)-2.436),.11);
      gl_FragColor=vec4(haze(hsv*graininess,p,.028),1.);
      #include <colorspace_fragment>
    }`,{uniforms:{grain},side:THREE.DoubleSide})
  const paving=surface('polished jasper',texture+`
    uniform sampler2D shade;
    uniform sampler2D inlay;
    float slash(vec2 target,vec2 bulb,float reach){
      vec2 q=abs(target)-bulb;
      return hot(q,reach);
    }
    void main(){
      vec2 q=p.xz+vec2(96.,144.);
      vec3 ray=cameraPosition-p;
      vec3 eye=normalize(ray);
      vec2 wear=scatter(q);
      vec4 cut=texture2D(inlay,q*.266);
      float patina=clamp(1.+6.*wear.x+4.1*wear.y+1.713*(cut.b-.416),.472,2.179);
      float veins=wrap(q*vec2(1.45,2.5)+.72*wrap(q*.67));
      vec2 uv=abs(fract(q/1.22+.5)-.5);
      float edge=smoothstep(.412,.493,max(uv.x,uv.y));
      float bevel=smoothstep(.471,.493,max(uv.x,uv.y));
      float corner=smoothstep(.73,.773,uv.x+uv.y);
      float tint=.11*veins+.046*corner-.213*edge+.369*bevel;
      float c=texture2D(shade,q/26.+.5).r;
      float grazing=1.-smoothstep(.084,.886,max(.0,eye.y));
      vec2 slope=eye.xz/max(eye.y,.067);
      float hops=clamp(.793+grazing*.65,.65,1.44);
      vec2 wobbles=(wear*13.814+.685*(cut.rg-.502)+vec2(.054)*(veins-.517))*hops;
      vec2 inside=vec2(5.022,5.752),outside=vec2(3.817,11.231);
      vec2 door=vec2(2.884,13.62);
      vec2 streak=q-2.242*slope+wobbles;
      float pools=slash(q,inside,.317)+slash(q,outside,.379)+slash(q,door,.271);
      pools+=hot(vec2(q.x+9.797,abs(q.y)-5.41),.21);
      float glint=.81*slash(streak,inside,.861)
        +.737*slash(q-1.823*slope+wobbles,outside,.964)
        +.64*slash(q-3.39*slope+wobbles,door,.685);
      glint+=hot(vec2(q.x+9.914,abs(q.y)-5.581)-slope*2.733+wobbles,.419)*.53;
      vec2 pool=q-.513*slope+.62*wobbles;
      float a=atan(pool.y,pool.x+.001);
      float radius=length(q);
      vec2 lantern=vec2(length(pool)-3.197,.451*sin(a*12.));
      float beads=hot(lantern,8.864);
      float orchid=hot(q-4.185*slope+wobbles, .164);
      float moon=1.-smoothstep(3.333,7.347,radius);
      vec3 rgb=col*(.672+tint)*patina;
      rgb+=vec3(.015,.018,.029)*grazing*(.64+veins);
      rgb+=vec3(.061,.031,.011)*pools;
      rgb+=vec3(.004,.048,.043)*moon;
      rgb+=vec3(.493,.202,.058)*(glint+.367*beads)*patina*(.24+.68*grazing)*(1.721-1.149*cut.a);
      rgb+=vec3(.167,.346,.24)*orchid*patina;
      rgb*=c*(.811+.189*veins);
      gl_FragColor=vec4(haze(rgb,p,.061),1.);
      #include <colorspace_fragment>
    }`,{uniforms:{grain,inlay,shade:{value:null}}})
  return {metal,paving,foliage}
}
