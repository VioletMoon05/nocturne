import * as THREE from 'three'

// This very small object shares one surface and one draw. Its three
// finishes are yellow gold, black lacquer and the domed stone. Register
// broad street and sky reflections in world space. Inclusions in the
// stone stay attached to its facets as the wearer turns in the light.
export function cloisonne() {
  return new THREE.ShaderMaterial({
    vertexColors:true,
    side:THREE.DoubleSide,
    uniforms:{pulse:{value:0},throb:{value:0}},
    vertexShader:`
      varying vec3 local;
      varying vec3 eye;
      varying vec3 norm;
      varying vec3 pigment;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        local=position;
        pigment=color;
        eye=cameraPosition-p.xyz;
        norm=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*p;
      }
    `,
    fragmentShader:`
      varying vec3 local;
      varying vec3 eye;
      varying vec3 norm;
      varying vec3 pigment;
      uniform float pulse;
      uniform float throb;
      float grain(vec2 p) {
        vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
        a+=dot(a,a.yzx+33.33);
        return fract((a.x+a.y)*a.z);
      }
      float veining(vec2 p) {
        vec2 a=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(grain(a),grain(a+vec2(1.,0.)),f.x),
                   mix(grain(a+vec2(0.,1.)),grain(a+1.),f.x),f.y);
      }
      void main(){
        vec3 n=normalize(norm);
        vec3 v=normalize(eye);
        float nv=abs(dot(n,v));
        vec3 r=reflect(-v,n);
        float sky=smoothstep(-.12,.47,r.y);
        float rim=pow(1.-min(1.,nv),3.);
        float window=pow(max(0.,dot(r,normalize(vec3(-.41,.74,.42)))),22.);
        float sign=pow(max(0.,dot(r,normalize(vec3(.24,-.21,-.68)))),46.);
        float cove=smoothstep(.0,.83,r.y)*(1.-smoothstep(.88,.98,r.y));
        vec3 refl=vec3(.033,.019,.021)
          +mix(vec3(.083,.019,.014),vec3(.17,.319,.665),sky)
          +vec3(.426,.117,.063)*smoothstep(.1,.76,r.x)*cove
          +vec3(1.83,1.37,.859)*window+vec3(.67,.68,.845)*sign;
        float band=smoothstep(.61,.687,r.y)*(1.-smoothstep(.704,.82,r.y));
        refl+=vec3(.83,.753,.616)*band;
        // Hammered gold leaf, and hairlines in the lacquer. The noise is
        // filtered by projected size so it will not boil while walking.
        float part=1.-smoothstep(.0004,.0019,length(fwidth(local)));
        float temper=part*(veining((local.xy+.4*local.z)*590.)-.5);
        float filigree=part*(veining(vec2(local.z*119.,(local.x+local.y)*1608.))-.5);
        vec3 metal=pigment*(refl+vec3(.202,.135,.083))+.13*refl*rim;
        metal*=1.+.32*temper+.18*filigree;
        if(pigment.g>pigment.r){
          metal=pigment*(.53+.37*n.y+.21*filigree)+refl*(.081+.33*rim);
        }
        if(pigment.b>.86){
          bool rear=local.z<-.06;
          vec3 q=rear?(local-vec3(0.,.085,-.082))/vec3(.0124,.0139,.0093)
               :(local-vec3(0.,.085,.217))/vec3(.015,.015,.049);
          vec2 t=rear?q.xy:q.xz;
          // Violet and sea-green fire at slightly different depths.
          float flake=veining(t*8.12+.15*r.zy);
          float m=veining(t*20.32+flake);
          float veil=veining(2.92*t+vec2(m*.22,.43*nv));
          float f=smoothstep(.14,.912,veil+.37*(flake-.28)+.15*r.y);
          float sand=smoothstep(.703,.851,m);
          vec3 fire=mix(vec3(.024,.019,.117),vec3(.006,.412,.322),f)
             +vec3(.819,.474,.14)*sand
             +vec3(.112,.067,.37)*smoothstep(.47,.89,flake+nv*.043);
          float heart=1.-smoothstep(.05,1.14,length(t));
          metal=fire*(.48+.65*heart+.31*nv)+vec3(.19,.427,.436)*rim;
          vec3 glow=vec3(.08,.703,.71)+vec3(.33,.1,.03)*heart;
          metal+=glow*(.053+.396*heart+.149*throb);
          if(pigment.g>.4)metal=glow*(.433+.26*nv+.17*throb)+refl*.145;
          metal+=refl*(.108+.56*rim)+vec3(.59,.83,.832)*pow(max(nv,0.),139.);
          metal+=pulse*vec3(1.09,.72,.478);
        } else {
          float spill=smoothstep(.12,.20,local.z);
          metal+=vec3(.017,.119,.113)*spill*(.44+max(0.,-n.y));
          metal+=pulse*vec3(.401,.236,.139)*(.051+.91*spill+.52*pigment);
        }
        gl_FragColor=vec4(metal,1.);
        #include <colorspace_fragment>
      }`
  })
}
