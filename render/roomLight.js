// The city atlas measures light over a room. A nearby fixture can be
// beside or below a face. Evaluate it against the costume's own normals
// before haze and grading, including the reflected light on hands and hats.
// All measurements in metres, in the local frames of the actual fixtures.
export const SITTING_LIGHT=/* glsl */ `
  float recess(vec2 q,vec2 inside,vec2 outside){
    vec2 open=1.-smoothstep(inside,outside,abs(q));
    return open.x*open.y;
  }
  // A finite diffuser. Its angular extent softens both the terminator and
  // the highlight. Near the bulb a white shirt returns more of the colour
  // than a felt hat, even if they are the same shade in the street light.
  vec3 sittingLight(vec3 q,vec3 n,vec3 v,vec3 dye,float gloss,vec3 source,float r,vec3 hue){
    vec3 delta=source-q;
    float d2=max(.0001,dot(delta,delta));
    vec3 L=delta*inversesqrt(d2);
    float fill=r*r/(r*r+d2);
    float warm=clamp(.78*dot(n,L)+.22+.183*fill,.0,1.);
    float shine=1.-max(0.,dot(reflect(-v,n),L));
    float lobe=(.048+.22*fill)/(.048+.22*fill+shine);
    return hue*fill*warm*(dye+gloss*lobe*lobe);
  }
  vec3 indoorPortrait(vec3 p,vec3 n,vec3 v,float nv,vec3 color,float skin,float shirt){
    vec3 light=vec3(0.);
    float edge=(1.-nv)*(1.-nv);
    vec3 dye=vec3(.043,.052,.078)+.173*min(color,vec3(.47));
    dye+=skin*(vec3(.183,.093,.056)+vec3(.96,.74,.68)*min(color,vec3(.43)))+shirt*.107;
    float gloss=.041+.148*edge+.036*skin;
    if(p.z< -82. && p.z> -106. && p.y>-.1){
      if(abs(p.x-96.)<12.){
        vec3 q=p-vec3(96.,0.,-96.);
        float room=recess(q.xz-vec2(.0,1.5),vec2(10.96,9.27),vec2(11.991,10.87));
        // Three counter openings, a slip of lit paper, the long opal
        // trough behind the bars and green banker's glass on the right.
        float bay=6.012*clamp(floor(q.x/6.012+.5),-1.,1.);
        vec3 window=q-vec3(bay,.0,-6.48);
        float shade=recess(window.xz,vec2(1.11,1.14),vec2(2.97,3.29));
        if(shade>.001){
          float teller=1.-smoothstep(-.741,.051,window.z);
          vec3 spill=sittingLight(window,n,v,dye,gloss,vec3(-.341,2.106,.387),1.23,vec3(1.48,.727,.409));
          spill+=sittingLight(window,n,v,dye,gloss,vec3(.173,1.264,-.19),.813,vec3(.771,.491,.286));
          spill+=sittingLight(window,n,v,dye,gloss,vec3(1.416,1.662,-.152),.75,vec3(.21,.711,.57));
          spill+=sittingLight(window,n,v,dye,gloss,vec3(.45,3.152,-1.056),.963,vec3(1.2,.72,.401));
          light+=shade*spill*(.477+.816*teller);
        }
        // Light returning from the price boards, and the central lustre.
        vec3 graph=vec3(11.45,2.71,clamp(q.z,-4.28,9.56));
        light+=sittingLight(q,n,v,dye,gloss,graph,2.14,vec3(1.03,.682,.378));
        light+=sittingLight(q,n,v,dye,gloss,vec3(.0,4.421,3.),3.41,vec3(.795,.471,.28));
        light*=room;
      }else if(abs(p.x-48.)<13.){
        vec3 q=p-vec3(48.,.12,-96.);
        // The silk and tea counters face across a narrow passage.
        // Direct red lantern light mingles with blue from the jade bowl.
        float room=max(recess(q.xz,vec2(4.31),vec2(5.33)),
          max(recess(q.xz,vec2(2.79,10.69),vec2(3.67,12.94)),
              recess(q.xz,vec2(10.69,2.79),vec2(12.94,3.67))));
        light+=sittingLight(q,n,v,dye,gloss,vec3(.0,2.457,.0),2.18,vec3(.191,1.019,.949));
        float turn=smoothstep(-.38,.38,abs(q.x)-abs(q.z));
        vec3 hall=vec3(q.x*turn,3.35,q.z*(1.-turn));
        float silk=smoothstep(4.21,6.3,length(q.xz));
        vec3 rail=vec3(1.421*(1.-turn),.0,1.421*turn);
        light+=silk*sittingLight(q,n,v,dye,gloss,hall+rail,1.446,vec3(.92,.213,.137));
        light+=silk*sittingLight(q,n,v,dye,gloss,hall-rail,1.446,vec3(1.11,.581,.34));
        light*=room;
      }else if(abs(p.x)<4.33){
        vec3 q=p-vec3(.0,.12,-83.);
        float room=recess(q.xz+vec2(.0,5.),vec2(3.28,4.11),vec2(4.33,5.59));
        light+=sittingLight(q,n,v,dye,gloss,vec3(0.,2.983,-8.259),2.34,vec3(.834,.519,.294));
        light+=sittingLight(q,n,v,dye,gloss,vec3(.0,3.6,-9.18),2.69,vec3(.161,.921,1.39));
        light+=sittingLight(q,n,v,dye,gloss,vec3(-1.932,3.32,-4.353),1.38,vec3(1.,.59,.331));
        light+=sittingLight(q,n,v,dye,gloss,vec3(1.932,3.32,-4.353),1.38,vec3(.352,.731,1.));
        light*=room;
      }
    }else if(p.z>137.2 && p.z<142.2 && p.x> -132.8 && p.x< -128.52){
      // Madison Row. The piano's paper score returns the pleated lamp
      // onto the playing hands. One storey up, opposing carriage lamps
      // pick out both profiles as the resident turns toward the street.
      if(p.y<3.2){
        vec3 q=p-vec3(-131.399,1.142,139.1355);
        float bay=recess(q.xz-vec2(0.,.52),vec2(.619,1.04),vec2(1.22,1.651));
        light=sittingLight(q,n,v,dye,gloss,vec3(.109,1.205,1.474),1.38,vec3(1.61,.88,.531));
        light+=sittingLight(q,n,v,dye,gloss,vec3(.033,1.048,.793),.636,vec3(.916,.581,.348));
        light+=sittingLight(q,n,v,dye,gloss,vec3(.684,1.46,.12),.847,vec3(.314,.277,.276));
        light*=bay*smoothstep(.991,1.609,p.y)*(1.-smoothstep(2.894,3.2,p.y));
      }else{
        vec3 q=p-vec3(-129.988,4.344,139.7645);
        float rail=recess(q.xz,vec2(.529,1.137),vec2(1.314,1.718));
        light=sittingLight(q,n,v,dye,gloss,vec3(.117,1.991,1.037),1.033,vec3(1.31,.753,.439));
        light+=sittingLight(q,n,v,dye,gloss,vec3(.117,1.991,-1.037),1.037,vec3(1.848,1.053,.626));
        light+=sittingLight(q,n,v,dye,gloss,vec3(.626,1.02,-.103),.784,vec3(.736,.384,.233));
        light*=rail*smoothstep(4.17,5.27,p.y)*(1.-smoothstep(6.36,6.961,p.y));
      }
    }else if(p.z>2.4 && p.z<8.3 && abs(p.x-48.)<9.28){
      // Vincent. The two vertical rows of seven milk-glass lamps and
      // light returned from the white towels beneath a customer's chin.
      vec3 q=p-vec3(48.,.12,5.879);
      q.x-=3.699*floor(q.x/3.699+.5);
      float seat=recess(q.xz,vec2(.98,.89),vec2(1.834,2.324));
      float key=1.67+.26*clamp(q.y,.0,1.96);
      light=sittingLight(q,n,v,dye,gloss,vec3(-1.428,key,-3.333),1.89,vec3(1.23,.761,.448));
      light+=sittingLight(q,n,v,dye,gloss,vec3(1.428,key,-3.333),1.83,vec3(.769,.513,.349));
      light+=sittingLight(q,n,v,dye,gloss,vec3(-.218,.984,-.141),.877,vec3(.547,.401,.319));
      light*=seat*smoothstep(.7,1.366,q.y)*(1.-smoothstep(2.18,2.53,q.y))*(1.-.67*shirt);
    }else if(p.y<-.1 && abs(p.x+72.)<9.5 && p.z< -179.){
      vec3 q=p-vec3(-72.,-6.,-178.793);
      float stepWell=1.-recess(q.xz+vec2(4.45,14.),vec2(1.88,4.89),vec2(2.29,5.77));
      vec3 lamp=vec3(2.411,3.736,clamp(q.z,-30.934,-2.134));
      light+=sittingLight(q,n,v,dye,gloss,lamp,1.66,vec3(.943,.536,.319));
      lamp.x=-4.762;
      light+=stepWell*sittingLight(q,n,v,dye,gloss,lamp,1.66,vec3(.943,.536,.319));
      light*=1.-smoothstep(-2.91,-.1,p.y);
    }
    return light/(1.+1.64*max(light.x,max(light.y,light.z)));
  }
`

// Interior lamps restore local contrast where the atlas records a blocked
// sky. Let the street light take over across the thickness of the doors.
// Never switch by eye position.
export const INTERIOR_LIGHT=/* glsl */ `
  float galleryMask(vec3 p){
    float weight=0.;
    if(p.y>=.042&&p.y<=.314&&abs(p.z+48.)<=13.42&&abs(p.x)<=7.47){
      // Brindle's two roofed passages carry their own raking opal light.
      // Ease the atlas out on the flagstones, keeping the street, skirting
      // and the deep shadow where the arcade meets the walls.
      float span=abs(p.z+48.);
      float radius=p.z> -48.?2.657:2.441;
      float axis=p.z> -48.?.5:-3.35;
      float gate=(1.-smoothstep(radius-.47,radius+.04,abs(p.x-axis)))*
        smoothstep(3.64,5.91,span)*(1.-smoothstep(12.33,13.39,span));
      float court=(1.-smoothstep(5.91,6.38,span))*(1.-smoothstep(6.92,7.47,abs(p.x)));
      float slab=smoothstep(.042,.117,p.y)*(1.-smoothstep(.149,.314,p.y));
      weight=max(.493*court,.832*gate)*slab;
    }else if(p.z> -81.98||p.z< -106.||p.y>7.2||p.y<-.41){
      weight=0.;
    }else if(abs(p.x-96.)<12.5){
      vec2 q=abs(p.xz-vec2(96.,-94.2));
      weight=(1.-smoothstep(11.42,12.5,q.x))*(1.-smoothstep(10.16,11.56,q.y));
    }else if(abs(p.x-48.)<13.52){
      vec2 q=abs(p.xz-vec2(48.,-96.));
      float radius=max(q.x,q.y);
      float arcade=1.-smoothstep(2.91,3.77,min(q.x,q.y));
      weight=max(1.-smoothstep(4.32,5.19,radius),arcade*(1.-smoothstep(11.77,13.47,radius)));
      weight*=1.-smoothstep(7.53,9.92,-96.-p.z);
    }else if(abs(p.x)<4.33){
      vec2 q=abs(p.xz-vec2(.0,-88.071));
      weight=(1.-smoothstep(3.67,4.33,q.x))*(1.-smoothstep(4.49,5.649,q.y));
    }
    return weight*(1.-smoothstep(5.88,7.2,p.y));
  }
  // Approximate contact on the receiving surface by looking toward the
  // actual source through the visible depth field. A hand can interrupt
  // the light a few centimetres above the counter and lift away again.
  float lampContact(vec3 p,vec3 delta){
    vec3 origin=(p-eye[3].xyz)*mat3(eye);
    vec3 ray=delta*mat3(eye);
    float occluded=interruption(origin+.062*ray,.031);
    occluded=max(occluded,interruption(origin+.169*ray,.064));
    if(ultra)occluded=max(occluded,interruption(origin+.279*ray,.104));
    if(cinematic)occluded=max(occluded,interruption(origin+.477*ray,.144));
    return occluded;
  }
  // Ten physical pendants per row, with a stair opening in the western
  // run. Add their soft edges instead of moving one virtual bulb across
  // the aisle or snapping the contact ray between pendant centres.
  float platformSpill(vec3 p,vec2 q,float x,float z){
    if(z<2.||z>31.||(x<.0&&z>=8.&&z<=19.))return .0;
    vec2 delta=vec2(x,z)-q;
    float cone=exp2(-.346*delta.x*delta.x-.361*delta.y*delta.y);
    if(cone<.013)return .0;
    float blocked=lampContact(p,vec3(delta.x,3.736,-delta.y));
    return (cone-.013)*(1.-.872*blocked)*(1.-smoothstep(2.55,3.2,abs(delta.y)));
  }
  // Polished marble facing the clock. Intersect the reflected sightline
  // with the orrery, then read the moving hands and stars from the same
  // exposure. A closer silhouette occludes that portion of the dial.
  vec3 orreryImage(vec3 p,vec3 ray){
    if(ray.z>-.09)return vec3(.0);
    float t=(-92.04-p.z)/ray.z;
    if(t<=.0)return vec3(.0);
    vec3 hit=p+t*ray;
    float radius=length(hit.xy-vec2(.0,3.103));
    float inside=1.-smoothstep(2.41,2.814,radius);
    if(inside<.001)return vec3(.0);
    vec3 q=(hit-eye[3].xyz)*mat3(eye);
    if(q.z>-.21)return vec3(.0);
    vec2 uv=.5-.5*(q.xy/(q.z*optics.xy)+principal);
    vec2 border=min(uv,1.-uv);
    float fade=smoothstep(.0,.112,min(border.x,border.y));
    float textureSlip=textureLod(weather,p.xz*vec2(.922,.67),0.).r-.5;
    uv+=textureSlip*vec2(.042,.102)/max(.97,-q.z);
    float behind=-q.z-axialDistance(uv);
    float visible=1.-smoothstep(.63,1.68,behind);
    vec3 glow=mix(textureLod(midGlow,uv,0.).rgb,textureLod(softGlow,uv,0.).rgb,.72);
    float gold=1.-smoothstep(.082,.306,abs(radius-2.319));
    vec3 ring=vec3(.067,.162,.273)+vec3(.373,.187,.064)*gold;
    vec3 image=mix(ring*.32,min(glow*1.61,vec3(.88))+.13*ring,fade);
    float polish=.116+.07*smoothstep(.2,.98,1.-ray.y);
    return image*(inside*polish*(1.-fade*(1.-visible))*(.863+.461*textureSlip));
  }
  vec3 galleryStone(vec3 c,vec3 p,vec3 ray,float upright,float d,float phase){
    if(d>36.||p.z> -81.98||p.y>1.36)return c;
    float coverage=upright*(1.-smoothstep(23.,36.,d));
    if(coverage<.001)return c;
    vec3 result=c;
    if(p.z< -179. && p.y< -5.88 && p.y> -6.04 && abs(p.x+72.)<9.6){
      // Scallops cast by the twin rows of opal lamps. One row stops at
      // the stairwell. The polished tile looks back up at their undersides.
      vec2 q=vec2(p.x+72.,-178.793-p.z);
      if(q.y<1.1||q.y>33.43||q.x>4.68)return c;
      // At the aisle midpoint both lamps are below 5% intensity.
      float row=q.x< -1.1755?-4.762:2.411;
      float z=2.134+3.2*floor((q.y-2.134)/3.2);
      float lamp=platformSpill(p,q,row,z)+platformSpill(p,q,row,z+3.2);
      lamp*=smoothstep(.0,.414,abs(q.x+1.1755));
      float column=4.1+6.4*clamp(round((q.y-4.1)/6.4),.0,4.);
      vec2 corner=max(abs(q-vec2(.465,column))-.326,vec2(.0));
      float footing=1.-smoothstep(.0,.637,length(corner));
      vec3 honey=vec3(.034,.016,.006)*lamp*(.91+.192*phase);
      result+=honey*(.624+min(1.,24.*c.r));
      result*=1.-.617*footing;
    }else if(p.z< -82. && p.z> -106.){
      float room=galleryMask(p);
      if(room<.001)return c;
      coverage*=room;
      float floorBand=1.-smoothstep(.032,.072,abs(p.y-.134));
      if(abs(p.x-96.)<12.5) {
        float bay=6.012*clamp(round((p.x-96.)/6.012),-1.,1.);
        vec3 q=p-vec3(96.+bay,.0,-102.48);
        // The teller's counter and the two desk lamps. Keep the sharp
        // edge of the brass grille, and darken the bases against the wood.
        float desk=(1.-smoothstep(.012,.057,abs(q.y-1.227)))*(1.-smoothstep(.232,.523,abs(q.z+.197)));
        if(desk>.0){
          float base=length(vec2(abs(q.x)-1.416,q.z+.152));
          float vignette=1.-smoothstep(.142,.32,base);
          vec3 a=vec3(1.416,1.67,-.152)-q;
          vec3 b=vec3(-1.416,1.67,-.152)-q;
          float hand=lampContact(p,vec3(.0,2.106,.387)-q);
          vec3 tint=vec3(.021,.114,.081)/(.231+dot(a,a));
          tint+=vec3(.113,.073,.037)/(.258+dot(b,b));
          result+=desk*tint*(1.-hand)*.391;
          result*=1.-desk*(.422*vignette+.275*hand);
        }else if(floorBand>.0){
          float glow=exp2(-.261*q.x*q.x-.377*q.z*q.z);
          result+=vec3(.033,.017,.008)*floorBand*glow;
        }
      }else if(abs(p.x)<4.33 && floorBand>.0){
        vec2 q=p.xz-vec2(.0,-91.866);
        float ice=exp2(-.17*dot(q,q));
        vec3 reflected=orreryImage(p,vec3(ray.x,-ray.y,ray.z));
        vec2 bank=abs(vec2(abs(q.x)-3.362,q.y));
        float cabinet=1.-smoothstep(.27,.84,bank.x);
        vec3 returnLight=(vec3(.007,.028,.043)+.092*c)*ice;
        result+=floorBand*(reflected+returnLight);
        result*=1.-.387*floorBand*cabinet;
      }else if(abs(p.x-48.)<13.52 && floorBand>.0){
        vec2 q=p.xz-vec2(48.,-96.);
        float r=length(q);
        float caustic=exp2(-1.042*max(.0,r-1.45));
        float shade=1.-smoothstep(1.39,1.831,r);
        result+=vec3(.006,.046,.041)*caustic*floorBand;
        result*=1.-.583*shade*floorBand;
      }
    }
    return mix(c,result,coverage);
  }
`

// A soft projection of the western bay. Measure the bronze on the plane
// of the window, including the low straight muntins under the fan. This
// lets the pattern carry from the shellac to a sleeve and up a step.
export const FANLIGHT=/* glsl */ `
  float leadLine(float r,float width,float penumbra){
    return min(1.,width/penumbra)*(1.-smoothstep(width,width+penumbra,abs(r)));
  }
  vec3 fanlight(vec3 c,vec3 p,vec3 n,float depth){
    vec3 q=p-vec3(37.6,96.,-48.);
    if(q.x<.14||q.x>21.1||abs(q.z)>7.47||q.y<-.014||q.y>6.37)return c;
    vec2 glass=vec2(q.z+.089*q.x,q.y+.293*q.x-2.099);
    vec2 bay=vec2(abs(glass.x),max(.0,glass.y));
    float r=length(bay*vec2(1.,1.046));
    float width=.041+.0139*q.x;
    float cut=1.-smoothstep(4.97-width,5.319+width,r);
    float coverage=cut*smoothstep(.14,.74,q.x)*(1.-smoothstep(17.27,20.84,q.x));
    coverage*=1.-smoothstep(19.,35.,depth);
    if(coverage<.001)return c;
    float strut=leadLine(bay.x-2.164,.083,width);
    if(glass.y<.0){
      strut=max(strut,leadLine(bay.x-3.621,.052,width));
      strut=max(strut,leadLine(bay.x-4.697,.05,width));
      strut=max(strut,leadLine(glass.y+.946,.048,width)*smoothstep(2.09,2.23,bay.x));
    }
    else{
      strut=max(strut,leadLine(r-2.18,.092,width));
      strut=max(strut,leadLine(r-2.71,.072,width));
      strut=max(strut,leadLine(r-3.592,.065,width));
      strut=max(strut,leadLine(r-4.742,.052,width));
      float spoke=abs(dot(bay,vec2(.884,-.465)));
      spoke=min(spoke,abs(dot(bay,vec2(.712,-.713))));
      spoke=min(spoke,abs(dot(bay,vec2(.419,-.908))));
      spoke=min(spoke,abs(dot(bay,vec2(.225,-.975))));
      strut=max(strut,leadLine(spoke,.049,width)*smoothstep(2.11,2.4,r));
    }
    float key=max(.0,dot(n,vec3(-.957,.281,.085)));
    float facing=smoothstep(-.039,.827,key);
    float floorLamp=exp2(-.092*dot(q.xz-vec2(8.4,.0),q.xz-vec2(8.4,.0)));
    float ink=1.-smoothstep(.074,.31,max(c.x,max(c.y,c.z)));
    vec3 reflected=vec3(.023,.047,.108)*(.279+.873*key);
    vec3 diffuse=(min(c,vec3(.14))*.533+vec3(.001,.001,.004))*(.291+facing);
    vec3 aperture=(reflected+diffuse)*(.219+.322*floorLamp+.314*facing)*(1.-.937*strut);
    return c+coverage*ink*aperture;
  }
`
