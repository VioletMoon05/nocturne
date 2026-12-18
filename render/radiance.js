import {loadField} from './maps.js'
import {INTERIOR_LIGHT} from './roomLight.js'

// Two trilinear fields share a 6 × 4 sheet. Each tile covers 448 metres.
// The 12 floors follow a quadratic curve, concentrating resolution at
// stage height. At street level even a raised step changes the light.
// This is data, so leave the gamma curve and vertical order untouched.
export function streetRadiance(pending) {
  const exposure={value:0},light={value:null}
  loadField(new URL('./radiance.webp',import.meta.url).href,
    'Star Avenue • reflected light and visibility',false,light,exposure,pending)
  return {streetNight:light,streetBaked:exposure}
}

export const RADIANCE=/* glsl */ `
  ${INTERIOR_LIGHT}
  uniform sampler2D streetNight;
  uniform float streetBaked;
  vec2 landing(vec2 uv,float level) {
    vec2 tile=vec2(mod(level,3.),floor(level/3.));
    return (uv+tile)*vec2(1./6.,.25);
  }
  // Local light returning from neighbouring luminous panels. Use the
  // blurred HDR source for energy, but compare actual depths to reject
  // windows across the street and lights behind the player's silhouette.
  vec3 panelReturn(vec2 offset, vec3 point, vec3 normal) {
    vec2 uv=vUv+offset;
    vec2 border=min(uv,1.-uv);
    float fade=smoothstep(.0,.026,min(border.x,border.y));
    // Use the depth of the emitting footprint. Point-sampling the
    // depth here used to duplicate each displaced lens outline across
    // the adjoining metal as the viewer got close.
    // The third exposure is its own single-level target. Sample it
    // directly even if a neighbouring pixel took a different light path.
    vec4 light=textureLod(softGlow,uv,0.);
    float flux=dot(light.rgb,vec3(.306,.561,.133));
    float z=max(.0,flux/max(.000016,light.a)-1.)/.28;
    vec3 toward=viewPoint(uv,z)-point;
    float d2=dot(toward,toward);
    // A level-three glow texel covers eight screen pixels before its
    // bilinear footprint. The light has angular extent even where a
    // painted letter and its enamel backing lie in the same plane.
    // Normalising that tiny depth difference alone makes the lit side
    // of a stroke swap on a subpixel change to its resolved coverage.
    float spread=-point.z*(.004+32.*optics.y*pitch.y);
    float grazing=(dot(normal,toward)+.035*spread)*inversesqrt(.0001+d2+spread*spread);
    float receive=smoothstep(-.24,.81,grazing);
    return light.rgb*(fade*receive/(1.+4.3*d2));
  }
  vec3 cityLight(vec3 color,vec3 world,vec3 n,float depth) {
    // A north light grazes the tops of lintels and the outward faces of
    // carved stone. An open sky is visible above the shop canopies.
    // Keep the trim below the level of self-lit signs and windows.
    if(depth<157. && world.y>1.39 && street>.001){
      float level=smoothstep(1.39,6.17,world.y);
      float streetSky=street*level*(1.-smoothstep(56.,157.,depth));
      float masonry=1.-smoothstep(.011,.083,max(color.b,color.r));
      float north=dot(n,vec3(-.362,.734,-.574));
      float open=clamp(.302+.915*north,.0,1.);
      float reflectance=streetSky*masonry;
      vec3 ray=vec3(.00283,.00532,.00887)*open;
      color=mix(color,color*(.921+.542*open)+ray,reflectance);
    }
    if(streetBaked<.001 || world.y>16. || depth>104. || world.y<-.63)return color;
    vec3 pt=world+n*.274;
    vec2 grid=(pt.xz-vec2(8.,.0))/448.+.5;
    float side=max(abs(grid.x-.5),abs(grid.y-.5));
    if(side>=.498)return color;
    float weight=(1.-smoothstep(.47,.498,side))*(1.-smoothstep(11.5,16.,world.y))
             *(1.-smoothstep(41.,104.,depth))*smoothstep(-.63,-.1,world.y);
    float floorNumber=clamp((sqrt(.207936+.344*max(.0,pt.y-.282))-.456)/.172,.0,10.999);
    float a=floor(floorNumber);
    float f=floorNumber-a;
    vec2 lo=landing(grid,a),hi=landing(grid,a+1.);
    const vec2 shift=vec2(.5,.0);
    vec3 compass=mix(texture2D(streetNight,lo+shift).rgb,texture2D(streetNight,hi+shift).rgb,f);
    vec3 power=mix(texture2D(streetNight,lo).rgb,texture2D(streetNight,hi).rgb,f);
    power*=power;
    vec3 L=.394*power/max(vec3(.09),1.-power);
    vec2 slope=clamp((compass.xy-.5)*2.049,vec2(-1.),vec2(1.));
    float uplight=.226+.512*(1.-smoothstep(1.34,4.22,pt.y));
    float facing=dot(n.xz,slope)+n.y*uplight;
    // Keep the cove beneath a cornice separate from its upper edge.
    float upper=smoothstep(.51,1.67,world.y);
    float grazing=smoothstep(-.37,.791,facing);
    float light=mix(.217+.94*smoothstep(-.417,.986,facing),.118+1.38*grazing,upper);
    float freedom=smoothstep(.216,.991,compass.z);
    float accessible=clamp(.233+.811*freedom,.0,1.);
    float fine=1.-smoothstep(.014,.203,max(color.g,max(color.r,color.b)));
    float warm=smoothstep(.031,.252,L.r-L.b*.52);
    float deck=1.-smoothstep(.17,.74,world.y);
    float absolute=max(color.r,max(color.g,color.b));
    float filament=smoothstep(.197,.873,absolute);
    // The night key strikes one edge of the masonry. Dim the blue under
    // a balcony but allow the lamps there to replace it, not turn it gray.
    vec3 shade=mix(vec3(.247,.268,.415),vec3(.776,.827,.965),accessible);
    vec3 bounce=L/(.244+L);
    vec3 tint=vec3(.023,.018,.012)*(.295+.601*freedom);
    float ground=deck*.511;
    float incident=(light+.211*warm)*(1.-ground);
    vec3 painted=color*(shade+incident*bounce*vec3(1.411,1.072,.976));
    painted+=tint*bounce*light*(.216+.784*fine);
    painted+=vec3(.00006,.00013,.00039)*accessible*fine;
    if(street>.001 && depth<27. && world.y>.18 && world.y<9.8){
      float local=street*smoothstep(.18,.56,world.y)*(1.-smoothstep(6.4,9.8,world.y))
                  *(1.-smoothstep(11.,27.,depth));
      vec3 point=viewPoint(vUv,depth);
      vec3 normal=transpose(mat3(eye))*n;
      // A tap must overlap its neighbours in the glow pyramid. Keep
      // the footprint circular even on wide and shifted lenses.
      vec2 radius=min(.092/depth/optics.xy,5.31*pitch);
      vec3 spill=vec3(0.);
      // Two offset crosses blend the narrow return at the lamp socket
      // into the larger footprint on the stone. Keep both fixed in time.
      for(int i=0;i<4;i++){
        float a=.16+float(i)*1.57079633;
        vec2 axis=vec2(cos(a),sin(a));
        spill+=panelReturn((ultra?.5:.72)*radius*axis,point,normal);
        if(ultra)spill+=.58*panelReturn(.84*radius*(axis+vec2(-axis.y,axis.x)),point,normal);
      }
      if(!ultra)spill*=1.47;
      // Broad gradients on frosted glass, sharp glints on reveal edges.
      // Keep the centre of the brightest lit panels near ivory.
      float lightCore=smoothstep(.21,.9,absolute)*smoothstep(.06,.39,color.g);
      vec3 diffused=spill/(1.+spill);
      vec3 glint=diffused*(.089+min(.41,1.84*absolute))*(.42+.58*accessible);
      // Recover blue from the open street on upward-facing rims while
      // keeping undersides in the warmer reflected light.
      float moonRim=smoothstep(.09,.69,dot(n,vec3(-.362,.734,-.574)));
      float rim=1.-clamp(dot(normal,normalize(-point)),0.,1.);
      float highEdge=accessible*moonRim*(.074+rim*rim);
      glint+=vec3(.006,.016,.039)*highEdge*fine;
      painted*=1.-local*fine*(1.-grazing)*(1.-moonRim)*vec3(.148,.103,.035);
      painted+=local*glint*(1.-filament);
      color+=local*lightCore*vec3(.23,.21,.143);
    }
    float preserve=filament*(.678+.321*fine);
    return mix(color,painted,weight*(1.-preserve)*(1.-.652*galleryMask(world)));
  }
`
