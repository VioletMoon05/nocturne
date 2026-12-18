// The river is broad enough for its two shores to have different light.
// Keep the stone screen continuous as the launch crosses it. The same
// coordinates and occupancy seed are used in the water reflection.
export const EAST_CUT = /* glsl */ `
    #ifdef WATERFRONT
      float shore=smoothstep(312.,324.,world.x)
                  *(1.-smoothstep(198.,316.,abs(world.z)));
      shore*=1.-smoothstep(107.,194.,world.y);
      #ifdef CUT_STONE
        if(shore>0. && dist<281. && form<10.5){
          float bronze=step(9.5,form)*step(.125,paint.r);
          pigment=cutFace(pigment,world,dxM,dyM,normM,rayM,dist*.49,
                          seed,bronze,shore*.94);
        }
      #endif
    #endif
`

// Keep hot windows in clusters. The top and bottom sash share a lamp,
// while the head reveals the pale ceiling in a view from below. Blinds,
// jambs and transoms fade at their own projected size.
export const EAST_SASH = /* glsl */ `
        if(shore>0.){
          float grain=fract(seed*.1737);
          float deep=smoothstep(338.,458.,world.x);
          float weather=1.-smoothstep(44.,113.,world.y);
          float ext=shore*(1.-smoothstep(.145,.397,max(fw.x,fw.y)));
          float scale=shore*(1.-smoothstep(.082,.235,max(fw.x,fw.y)));
          float cool=smoothstep(.563,.885,grain*.39+office*.49+hall*.275);
          vec3 carbide=mix(vec3(.817,.433,.181),vec3(.903,.711,.494),pick.x);
          vec3 tube=mix(vec3(.211,.349,.493),vec3(.41,.63,.638),hall);
          gas=mix(gas,mix(carbide,tube,cool),shore*.924);
          falloff*=1.-shore*(.131+.133*deep+.091*weather);
          float coving=smoothstep(.00,.21,edge.y*spec.y);
          vec2 inner=fract(tile)-.5;
          vec2 paneUV=inner/max(opening,vec2(.074));
          float bevel=windowArea(tile,fw,opening+vec2(.074,.048));
          float well=max(0.,bevel-opacity);
          float apron=smoothstep(.19,.41,-inner.y);
          float lead=smoothstep(.211,.438,d.x);
          float loft=smoothstep(.623,.873,grain);
          // Bright edge under the light shelf and a recessed spandrel.
          vec3 dusk=mix(vec3(.027,.038,.069),vec3(.087,.063,.039),loft);
          pigment*=1.-ext*(.352*well+.147*(1.-coving));
          pigment+=dusk*ext*(well*(.15+.75*apron)+.172*lead);
          float post=1.-smoothstep(.004,.059+fw.x*.44,d.x);
          float join=1.-smoothstep(.00,.032+fw.y*.54,abs(inner.y-.079));
          mullion*=1.-scale*.537*max(join,post);
          float curtain=.77-.53*pick.z;
          float drape=smoothstep(curtain,curtain+.227,abs(paneUV.x));
          float cord=1.-smoothstep(.09,.143+fw.y,abs(paneUV.y-.29));
          float recess=1.-smoothstep(.523,.974,abs(paneUV.x-.112));
          float shade=step(.571,pick.y)*drape*.331+cord*.096;
          float valance=smoothstep(.016,.82,paneUV.y);
          shutter*=1.+scale*(.297*recess-shade-.227*valance-.097);
          // The dim film on an unlit sash reads blue against the warm
          // rooms and narrows to the cast frame at an oblique angle.
          float edgeLight=step(.391,grain)*smoothstep(.49,.887,pick.x);
          vec3 wash=vec3(.012,.031,.064)*(.41+.75*valance+edgeLight);
          pigment+=wash*ext*bevel*(1.-opacity);
        }
`

// Far-bank stone has a little green in the garden-facing reveals. A low
// layer of silver mist separates it from the liner without an alpha plane.
export const EAST_MIST = /* glsl */ `
    #ifdef WATERFRONT
      if(shore>0.){
        float smoke=smoothstep(29.,167.,dist);
        float low=1.-smoothstep(38.,126.,world.y);
        float layer=smoothstep(347.,498.,world.x);
        float plume=.57+.23*sin(.042*world.z+.053*world.y+.061*world.x)
                          +.18*cos(.021*world.z-.079*world.y);
        float pool=(1.-smoothstep(44.,99.,abs(world.z-7.)))*low;
        float veil=shore*smoke*plume;
        vec3 moon=mix(vec3(.044,.114,.194),vec3(.116,.101,.213),layer);
        vec3 quayTone=vec3(.763,.986,1.187);
        printed*=mix(vec3(1.),quayTone,shore*smoke*(.37+.41*low));
        printed=mix(printed,moon,veil*(.121+.196*pool+.238*layer));
      }
    #endif
`
