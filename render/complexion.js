// Face and hand values live in the same local millimetres as the lids.
// Keep this work off the other materials, and out of the distant crowd.
export const COMPLEXION=/* glsl */ `
  #if defined(ahTilt) && defined(INK_PORTRAIT)
    vec3 portraitFinish(vec3 ink,vec3 pigment,vec3 n,vec3 v,float nv,vec3 key,float distanceToEye) {
      vec3 q=ahRest;
      float ax=abs(q.x);
      float height=q.y-ahEyes.y;
      // The tailored cast binds with the arms out. The street suits bind
      // with the wrists at the hips, close to the hem of the jacket.
      #ifdef INK_COMPANY
        bool hand=ax>149. && q.y>619. && q.y<887.;
        float fingers=(855.-q.y)*.00625;
      #else
        bool hand=ax>306. && q.y>771. && q.y<1041.;
        float fingers=(1009.-q.y)*.00625;
      #endif
      if(distanceToEye>10. || (!hand && (height< -182. || ax>124. || (height>69. && sitter.x>3.))))return ink;
      float close=1.-smoothstep(4.,10.,distanceToEye);
      float bar=float(sitter.x==2. || sitter.x==3.);
      float moon=float(sitter.x==1. || sitter.x==4.);
      float up=smoothstep(-.74,.82,n.y);
      float light=smoothstep(-.43,.91,dot(n,key));
      float turn=1.-smoothstep(.08,.59,nv);
      vec3 rgb=sqrt(max(vec3(.0),pigment));
      vec3 paint=ink;
      #ifndef INK_COMPANY
      if(!hand && height> -103.) {
        // Swept locks follow the part and curve around the ear. Break
        // the large white pendant reflections into broad rolls and fine
        // strands, fading out the fine comb before it aliases.
        float side=smoothstep(49.,79.,ax);
        float back=1.-smoothstep(16.,ahFront+23.,q.z);
        float crown=smoothstep(23.,62.,height);
        float area=max(crown,max(back,side)*smoothstep(-99.,-36.,height));
        float dark=1.-smoothstep(.13,.31,rgb.g);
        float gold=float(sitter.x==3.)*smoothstep(-.046,.037,2.*rgb.g-rgb.r-rgb.b);
        float hair=area*max(dark,gold);
        float cap=max(smoothstep(4.,29.,height),smoothstep(83.,114.,length(q.xz)));
        hair*=1.-cap*(1.-bar);
        if(hair>.001) {
          float wave=height+.319*q.z+.0021*q.x*q.x;
          float roll=wave+5.7*sin(.047*q.x-.062*q.z)+.124*q.x;
          float part=mix(q.x+.23*height+.41*q.z,roll,bar);
          vec2 strand=vec2(.0024*(height+q.x),.0053*part);
          vec4 hairline=textureLod(nScuff,strand,.29+.53*distanceToEye)-.5;
          float silk=.57*hairline.a+.34*hairline.b;
          float depth=smoothstep(.028,.418,rgb.r);
          vec3 tint=mix(vec3(.006,.004,.008),vec3(.071,.033,.014),gold);
          vec3 sheen=tint*(.18+.49*light+turn*.72)*(.5+depth);
          sheen+=ink*(vec3(.66,.61,.59)+.19*depth+silk);
          sheen+=vec3(.025,.016,.014)*up*(.22+light)*(.5+silk);
          paint=mix(paint,sheen,hair);
        }
      }
      #endif
      // The pale reflected light from the street and counter reaches
      // below a hat brim. Pigment keeps the brows and lips in shadow.
      float exposed=hand?smoothstep(-.2,.13,fingers)*smoothstep(149.,172.,ax):
        (1.-smoothstep(31.,69.,height))*smoothstep(-182.,-127.,height);
      float skin=smoothstep(.025,.151,rgb.r-.81*rgb.b)*smoothstep(.068,.19,rgb.g);
      skin*=1.-smoothstep(.193,.44,rgb.r-1.76*rgb.g);
      float eye=hand?0.:smoothstep(ahFront-9.,ahFront+18.,q.z);
      if(exposed>.001) {
        float shadow=1.-smoothstep(.041,.227,ink.r);
        vec3 bounce=vec3(.054,.047,.064)*(.32+.58*up+.31*light);
        bounce*=mix(vec3(1.),vec3(.73,.89,1.62),moon);
        bounce+=vec3(.057,.024,.018)*light*(.25+.64*bar+.28*turn);
        vec3 returned=(pigment+.026*rgb)*bounce*(.33+.75*shadow);
        if(!hand) returned+=vec3(.032,.027,.021)*pigment*shadow*(1.-bar-moon);
        // Velvet and shirt cuffs never receive the skin pass.
        vec3 flesh=paint+returned;
        if(hand) {
          // Light scattered through the finger pads is warmer than the
          // reflected line on the knuckles, especially under the awning.
          float pad=smoothstep(.24,.93,fingers);
          float glint=smoothstep(.827,.971,dot(n,normalize(key+.54*v)));
          flesh+=vec3(.021,.005,.003)*pad*(.39+light+.6*turn)*(.37+shadow)*rgb;
          flesh+=vec3(.036,.022,.015)*glint*(.21+.63*pad)*rgb;
        }else if(eye>.001) {
          #ifdef INK_COMPANY
            float pad=smoothstep(16.,36.,ax)*(1.-smoothstep(54.,69.,ax));
            pad*=smoothstep(-81.,-51.,height)*(1.-smoothstep(-23.,-4.,height));
            vec3 tint=vec3(.029,.009,.007)*(.36+.517*light+.211*up);
            flesh+=pad*(tint+vec3(.021,.005,.003)*shadow*light);
          #endif
          vec2 xy=vec2(ax-ahEyes.x,height);
          vec2 high=(xy-vec2(8.,-27.))*vec2(.043,.055);
          vec2 low=xy*vec2(.04,.065);
          float cheek=max(0.,1.-dot(high,high));
          float socket=max(0.,1.-dot(low,low));
          float jaw=1.-smoothstep(ahSeam.x+6.,ahSeam.x+35.,q.y);
          float shave=jaw*ahTraits.z*smoothstep(11.,37.,ax+ahSeam.x-q.y);
          flesh*=1.+eye*(vec3(.118,-.097,-.069)*cheek+
                    vec3(-.18,-.088,-.025)*shave-.193*socket);
          float sheen=smoothstep(.876,.989,dot(n,normalize(key+.82*v)));
          flesh+=vec3(.047,.031,.023)*eye*sheen*(.29+.6*cheek)*(1.-socket);
          // A low, cool return along the sclera, independent of the
          // colour assigned to a shirt or earring by the ink process.
          float white=smoothstep(.12,.51,min(pigment.b,pigment.g));
          paint+=eye*socket*white*vec3(.048,.044,.057);
        }
        paint=mix(paint,flesh,skin*exposed);
      }
      return mix(ink,paint,close);
    }
  #endif
`
