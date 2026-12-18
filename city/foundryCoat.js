import * as THREE from 'three'
import { Draft } from './draft.js'
import { HAZE_GLSL } from '../render/ink.js'
import { forgePlate } from './foundryPlate.js'

// Window glass and its moving silhouettes run in the same batch as the
// brickwork. The silhouettes stay behind the real iron mullions and rail.
const faces={brick:1,drum:2,painted:3,glow:4,shade:5,lights:6,shutter:7,
  company:8,bulb:9,wheel:10,carrier:11,copper:12,gauge:13,hand:14}
export const whole=[[0,0],[1,0],[1,1],[0,1]]
export class FoundryDraft extends Draft {
  constructor(coat,name){
    super({works:coat},'South Foundry • '+name)
    this.tags=[]
  }
  batch(kind){
    this.family=faces[kind]||0
    return super.batch('works')
  }
  vertex(batch,x,y,z,nx,ny,nz,c,u,v){
    super.vertex(batch,x,y,z,nx,ny,nz,c,u,v)
    this.tags.push(this.family)
  }
  finish(parent) {
    const result=super.finish(parent)
    result.children[0].geometry.setAttribute('family',new THREE.Uint8BufferAttribute(this.tags,1))
    return result
  }
}

export function coating(clock){
  return new THREE.ShaderMaterial({
    name:'Monroe Iron Works • furnace light and wet brick',
    uniforms:{clock,plate:{value:forgePlate()}},
    vertexColors:true,toneMapped:false,side:THREE.DoubleSide,
    vertexShader:/* glsl */ `
      uniform float clock;
      attribute float family;
      varying vec3 face,positionM,dye;
      varying vec2 pane;
      flat out float surface;
      void main() {
        vec3 p=position;
        float q=family;
        if(q==10.||q==11.||q==14.){
          vec3 rail=vec3(normal.z,0.,-normal.x);
          if(q==10.||q==14.){
            float theta=q==10.?clock*.746:-.457+.067*sin(2.07*clock)+.016*sin(7.39*clock);
            float a=cos(theta),b=sin(theta);
            vec2 shift=mat2(a,b,-b,a)*uv-uv;
            p+=rail*shift.x;
            p.y+=shift.y;
          }else{
            p+=rail*(1.13*sin(clock*.41)+.057*sin(clock*2.16));
            p.y+=.287*sin(clock*.83)*(1.-smoothstep(13.,14.17,p.y));
          }
        }
        positionM=p;
        face=normal;
        dye=color;
        surface=q;
        pane=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }
    `,
    fragmentShader:/* glsl */ `
      ${HAZE_GLSL}
      uniform sampler2D plate;
      uniform float clock;
      varying vec3 face,positionM,dye;
      varying vec2 pane;
      flat in float surface;
      vec3 swatch(vec4 box,vec2 p) {
        vec2 uv=(box.xy+1.41+p*(box.zw-2.82))*(1./1024.);
        return texture2D(plate,vec2(uv.x,1.-uv.y)).rgb;
      }
      vec3 fired(vec2 q){
        // Differentiate the unwrapped coordinate before repeating the tile.
        vec2 uv=(vec2(702.,790.)+fract(q)*320.)*(1./1024.);
        uv.y-=.3125;
        return textureGrad(plate,uv,dFdx(q)*.3125,dFdy(q)*.3125).rgb;
      }
      void main() {
        vec3 p=positionM,n=normalize(face);
        vec2 local=p.xz-vec2(-48.,96.);
        vec3 view=normalize(cameraPosition-p);
        float azimuth=dot(n,vec3(.313,.713,-.518));
        float moon=clamp(.519+.546*azimuth,.097,1.);
        float edge=1.-abs(dot(view,n));
        float wet=edge*edge;
        float u=abs(n.x)>.67?local.y:local.x;
        float mount=max(abs(local.x),abs(local.y));
        float center=abs(fract(u/7.777+.5)-.5)*7.777;
        vec2 lamp=vec2(center,(p.y-17.08)*.72);
        float key=1.-smoothstep(.01,4.337,length(lamp));
        float spill=(1.-smoothstep(.34,3.1,abs(p.y-13.83)))*smoothstep(11.,12.94,mount);
        float wind=.976+.018*sin(3.74*clock)+.017*sin(clock*11.03);
        float sweep=sin(clock*1.754+floor(u/7.777+.5)*1.76);
        float fire=wind+.107*sweep+.284*pow(max(.0,sweep),7.);
        vec3 blue=vec3(.332,.512,.933)*moon+vec3(.062,.071,.122);
        vec3 gold=vec3(1.,.487,.19);
        vec3 light=blue+gold*(.667*key+.212*spill)*fire;
        if(p.y<7.)light+=gold*(.278+.843*(1.-smoothstep(.01,1.58,abs(p.y-2.51))));
        float q=surface;
        vec3 c=dye*light;
        float bright=.0;
        vec2 st=vec2(pane.x,1.-pane.y);
        if(q==1.||q==2.){
          vec2 uv=q==2.?pane:vec2(u,p.y);
          vec3 grain=fired(uv*vec2(.19,.217));
          float down=1.-smoothstep(34.,106.,p.y);
          float seam=1.-smoothstep(.44,2.423,abs(p.y-23.61));
          float soil=.79+.13*sin(u*1.8+.34*sin(3.61*u))+.09*sin(1.27*p.y+.73*u);
          vec3 wash=light+vec3(.29,.116,.055)*down;
          if(q==2.) {
            float r=(n.x-n.z)*.5;
            wash=blue+gold*(.19+.376*max(.0,r)+.318*smoothstep(71.,115.,p.y));
            soil*=.577+.317*moon+.202*smoothstep(.11,.23,grain.r);
          } else {
            wash+=gold*(.314*seam+.12*(1.-smoothstep(10.,22.,p.y)));
          }
          c=grain*dye*wash*soil+vec3(.005,.007,.022)*(.49+.66*moon);
          c+=vec3(.012,.022,.034)*wet;
        }else if(q==3.||q==8.) {
          vec3 painted=q==3.?swatch(vec4(0,0,1024,224),st):swatch(vec4(350,827,674,189),st);
          float r=length(vec2(center*.38,1.666*(st.y-.151)));
          float spots=.453*(1.-smoothstep(.011,1.132,r));
          c=painted*dye*(blue*.64+gold*(.405+spots));
          c*=.722+.278*smoothstep(.0,.17,st.y);
        }else if(q>=4.&&q<=6.) {
          vec4 cell=q==4.?vec4(0,232,342,406):q==5.?vec4(350,232,342,406):vec4(350,646,674,173);
          float house=floor(u/7.777+.5);
          if(q==6.) {
            if(house>.5)st.x=1.-st.x;
            if(house<-.5)st.y=1.-st.y;
          } else if(house>.5)st.x=1.-st.x;
          vec3 glass=swatch(cell,st);
          float hot=q==4.?1.:.0;
          float heat=(.876+hot*.38)*fire;
          float amber=1.-smoothstep(.0,.26,length(vec2(st.x-.358,st.y-.69)));
          float lift=pow(max(.0,sin(clock*1.437+.118*u)),6.);
          c=dye*glass*(heat+.76*hot*amber*lift);
          c+=wet*vec3(.018,.037,.046);
          bright=.72;
        }else if(q==13.){
          c=swatch(vec4(703,562,78,78),st)*dye*(light*.82+vec3(.202,.148,.102));
        }else if(q==7.){
          c=swatch(vec4(0,646,342,370),st)*dye*(light+vec3(.217,.075,.061));
        }else if(q==9.){
          bright=.981;
          c=dye*wind;
        }else if(q==10.||q==11.||q==14.){
          c=dye*(.769+.23*fire);
        }else{
          float glint=dot(reflect(-view,n),normalize(vec3(-.45,.71,.41)));
          float shine=pow(max(.0,glint),18.);
          c+=(.224*shine+.041*wet)*vec3(.487,.571,.971);
          if(q==12.)c+=gold*(shine*.28+wet*.075);
        }
        gl_FragColor=vec4(haze(c,p,bright),1.);
        #include <colorspace_fragment>
      }
    `
  })
}
