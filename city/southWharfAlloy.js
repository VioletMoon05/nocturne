import * as THREE from 'three'
import { Draft, TAU, cos, sin, tint } from './draft.js'
import { HAZE_GLSL } from '../render/ink.js'
import { marinePrint, printUV } from './southWharfPrint.js'
import { quarterSurface } from './quarterSurface.js'

export const bronze=0x975747,copper=0xc87c4a,brass=0xffad5f,navy=0x142033
export const iron=0x27384a,oxide=0x7b302c,coal=0x101827,verdigris=0x1f6467
export const amber=0xffbd66,ice=0x88efe9,pearl=0xffe8b4,red=0xff4c2c
export const sides=[-1,1]
const finishes={plate:0,metal:0,bronze:1,screw:2,bulb:3,leaflet:4,sail:5,glass:6,lens:7,flame:8,rope:9,wake:10,indigo:11,bunting:12,slate:13,ashlar:14,foil:15,rind:16,walnut:17,petal:18,gas:19,hide:20}

// All the fixed hardware in one assembly shares a draw. Store a byte
// per vertex so the polished castings, bulb filaments and enamel stock
// can keep their own response to the same light.
export class Marine extends Draft {
  constructor(material,name){
    super({naval:material},'South Wharf • '+name)
    this.codes=[]
  }
  batch(kind){
    this.finishID=finishes[kind]??0
    return super.batch('naval')
  }
  vertex(dest,...args){
    super.vertex(dest,...args)
    this.codes.push(this.finishID)
  }
  finish(root){
    const group=super.finish(root)
    group.children[0].geometry.setAttribute('finishID',new THREE.Uint8BufferAttribute(this.codes,1))
    return group
  }
  print(id,x,y,z,w,h,col=0xffffff){
    this.panel(x,y,z,w,h,col,'leaflet',printUV(id))
  }
  bezel(x,y,z,r,b,c,k='bronze',n=32,start=0,end=TAU){
    const f=i=>[x+r*cos(start+i*(end-start)/n),y+r*sin(start+i*(end-start)/n),z]
    for(let i=0;i<n;i++)this.rod(f(i),f(i+1),b,c,k,6)
  }
  boss(x,y,z,r,c,k='bronze',count=8,h=.027){
    this.rod([x,y,z],[x,y,z+h],r,c,k,count,r*.851,true)
  }
  stud(x,y,z,r,c,power=1){
    this.panel(x,y-r,z,r*2,r*2,tint(c,power),'bulb')
  }
  bar(x,y,z,w,h,depth,c,k='plate'){
    this.block(x,y-h*.5,z,w,h,depth,c,k)
  }
}

export function marineAlloy(ctx,phase){
  const lamps=ctx.ink?.lightUniforms
  const samples=Math.min(6,lamps?.nLight?.value?.length??0)
  return new THREE.ShaderMaterial({
    name:'South Wharf • bronze, enamel and leaded glass',
    defines:{MERCER_LIGHTS:samples},
    side:THREE.DoubleSide,vertexColors:true,toneMapped:false,
    uniforms:{phase,press:{value:marinePrint()},plate:{value:ctx.materials.metal.userData.veins??null},
      ...(samples?{lamps:lamps.nLight,flux:lamps.nPower}:{}),
      alabaster:{value:ctx.materials.diffuser.userData.veins??null},
      basalt:{value:ctx.materials.ashlar.userData.veins??null},
      wood:{value:quarterSurface(ctx).walnut.userData?.veins??null},
      hide:{value:quarterSurface(ctx).hide.userData?.veins??null},
      slate:{value:ctx.materials.marble.userData.veins??null}},
    vertexShader:/* glsl */`
      uniform float phase;
      attribute float finishID;
      varying vec3 world,face,pigment;
      varying vec2 paper;
      flat out float surface;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        if(finishID==12.){
          float wind=p.x*.891+p.z*.537-phase*2.814;
          p.x+=uv.y*(.122+.084*cos(wind)+.057*sin(wind*1.623+uv.x*3.23));
          p.y+=uv.y*(.045+.033*cos(1.923*wind+uv.x*3.6));
        }
        world=p.xyz;
        face=normalize(mat3(modelMatrix)*normal);
        pigment=color;
        paper=uv;
        surface=finishID;
        gl_Position=projectionMatrix*viewMatrix*p;
      }
    `,
    fragmentShader:/* glsl */`
      ${HAZE_GLSL}
      uniform sampler2D press,plate,alabaster,slate,basalt,wood,hide;
      #if MERCER_LIGHTS > 0
        uniform vec4 lamps[MERCER_LIGHTS];
        uniform vec3 flux[MERCER_LIGHTS];
      #endif
      uniform float phase;
      varying vec3 world,face,pigment;
      varying vec2 paper;
      flat in float surface;
      void main(){
        vec3 p=world;
        vec3 n=normalize(face),eye=normalize(cameraPosition-p);
        // Cast foil carries its own continuous chord and radius UVs.
        // Let the patina travel with the screw as the sling moves.
        float q=surface;
        vec2 uv=q==2.?paper*vec2(5.74,3.687):q==15.?paper:
          abs(n.x)>.626?p.zy:(abs(n.y)>.729?p.xz:p.xy);
        vec4 found=q==13.?texture2D(slate,uv*.331):q==14.?texture2D(basalt,uv*.344):
          q==17.?texture2D(wood,uv*vec2(.736,1.149)):q==20.?texture2D(hide,uv*2.164):texture2D(plate,uv*.573);
        float polish=(q==2.||q==1.||q==15.)?1.:(q==14.?.058:q==13.?.57:q==17.?.192:q==20.?.104:.31);
        vec3 outColor=pigment;
        float glare=0.;
        if(q==3.||q==8.||q==10.){
          float chase=.5+.5*cos(phase*1.634+p.z*.641+p.x*.522);
          float light=q==8.?.32+1.93*pow(chase,6.):(q==10.?.826+.347*chase:1.);
          outColor*=light;
          glare=.93;
        }else if(q==12.){
          outColor*=.741+.133*sin(paper.x*9.54-phase*2.16+paper.y*1.46);
        }else if(q==19.){
          float light=texture2D(press,paper).r;
          outColor=pigment*(.829+.484*found.b)*light+vec3(.009,.007,.019);
          glare=.892;
        }else if(q==4.){
          outColor*=texture2D(press,paper).rgb;
          glare=.767;
        }else if(q==16.){
          // Rind picks up light from the stalls and under the awnings.
          // Shadow increases as the fruit nestles into the surrounding pile.
          float light=clamp(dot(n,vec3(.292,.878,-.358)),0.,1.);
          vec4 peel=texture2D(plate,uv*7.842);
          float fleck=peel.b;
          float lower=smoothstep(1.161,1.327,p.y);
          vec3 hi=normalize(vec3(.313,.684,-.565)+eye);
          float sheen=pow(max(0.,dot(normalize(n+.417*vec3(peel.xy-.502,0.)),hi)),18.);
          float stain=.627+.373*smoothstep(.224,.394,found.b);
          outColor*=vec3(1.,.783,.672)*(.192+.803*light)*(.519+1.269*fleck)*stain*(.608+.342*lower);
          outColor+=vec3(.209,.146,.093)*sheen*(.539+fleck);
        }else if(q==18.){
          float light=.359+.647*abs(dot(n,vec3(.443,.781,-.429)));
          outColor*=light*(.699+.629*found.b);
          outColor+=vec3(.137,.039,.029)*pow(1.-abs(dot(n,eye)),3.);
        }else if(q==5.||q==6.||q==11.){
          vec4 stone=texture2D(alabaster,uv*.619);
          float mottle=clamp(.558+.787*stone.b+.533*(found.b-.355),.61,1.311);
          float wave=.5+.5*cos(phase*.945+p.z*.386+p.y*.218);
          float rim=1.-abs(dot(eye,n));
          float ray=(q==5.?1.071:q==6.?.654:.204)+wave*.248;
          outColor*=ray*(.697+.303*mottle)*(.796+.204*abs(n.z)+.288*rim);
          outColor+=vec3(.27,.416,.561)*rim*rim*.147;
          glare=q==11.?.21:.768;
        }else if(q==7.){
          // An oil lamp carried past the apertures of the diving helmet.
          float v=.019+.649*(.5+.5*sin(phase*.76+p.x*1.32+p.y*.13));
          float edge=pow(1.-min(1.,abs(dot(n,eye))),2.);
          float bands=.5+.5*sin(phase*.213+p.x*.287+p.y*2.);
          outColor=pigment*(.192+.083*bands+v)+edge*vec3(.081,.173,.211);
          glare=.24;
        }else{
          if(dot(n,eye)<0.)n=-n;
          // Packed scans use RG tangent normals, B luminance and A roughness.
          // Preserve the grain through bevels and mirrored or curved fittings.
          vec3 dx=dFdx(p),dy=dFdy(p);
          vec2 du=dFdx(uv),dv=dFdy(uv);
          vec3 u=cross(dy,n),v=cross(n,dx);
          vec3 t=u*du.x+v*dv.x,s=u*du.y+v*dv.y;
          float gain=q==14.?2.32:q==13.?1.34:q==2.?.381:q==17.?.957:q==20.?.947:.899;
          vec2 g=(found.xy-.502)*gain*inversesqrt(max(1.e-20,max(dot(t,t),dot(s,s))));
          n=normalize(n+t*g.x+s*g.y);
          float rough=clamp((q==14.?.73:q==0.?.549:q==20.?.581:.335)+(found.a-.627)*.756-(found.b-.416)*.16,.194,.876);
          float moon=clamp(.39+.62*dot(n,vec3(.34,.67,-.61)),.044,1.);
          float edge=1.-clamp(dot(n,eye),0.,1.);
          vec3 refl=reflect(-eye,n);
          float hot=1.-smoothstep(0.,5.744,abs(p.y-8.41));
          float mark=clamp(.863+(found.b-.416)*(q==14.?2.62:q==2.?.872:1.861),.357,1.763);
          float spill=.437+.391*max(0.,-n.y)+.291*hot;
          vec3 light=vec3(.436,.643,.982)*moon+vec3(.853,.477,.251)*spill;
          float warm=pow(max(0.,dot(refl,vec3(.158,.751,.64))),mix(32.,6.,rough));
          float cold=pow(max(0.,dot(refl,vec3(-.718,.362,-.592))),mix(44.,7.,rough));
          float rail=1.-smoothstep(.009,.041+.263*rough,abs(refl.y+.074));
          vec3 spec=vec3(1.,.629,.32)*(warm+.119*rail)+vec3(.413,.786,1.)*cold;
          outColor=pigment*light*mark+spec*polish*(1.-rough)*(.317+.197*hot);
          outColor+=vec3(.027,.082,.139)*edge*edge*polish*(1.-.47*rough);
          #if MERCER_LIGHTS > 0
            // Carry nearby headlamps and shop lights across the rolled
            // castings. The light list and its fades belong to the city.
            if(polish>.71&&distance(p,cameraPosition)<38.){
              for(int i=0;i<MERCER_LIGHTS;i++){
                vec3 ray=lamps[i].xyz-p;
                float dd=max(.0001,dot(ray,ray));
                float fall=1.-dd*lamps[i].w*.422;
                if(fall<=0.)continue;
                vec3 L=ray*inversesqrt(dd);
                float width=.009+.055*rough*rough;
                float spot=width/(width+max(0.,1.-dot(refl,L)));
                outColor+=flux[i]*fall*fall*max(.0,dot(n,L))*(1.-rough)*(.133*spot+.036*pigment);
              }
            }
          #endif
          if(q==15.){
            // The deep bell is hollow. The rolled lip catches the shop
            // lamps while a dark iridescent band runs along each sheet.
            float open=smoothstep(3.83,6.,paper.x);
            float lip=.5+.5*cos(paper.y*12.+.26);
            float hotBand=pow(.5+.5*sin(refl.y*7.+refl.z*2.4),8.);
            float coolBand=pow(.5+.5*sin(refl.x*8.71+refl.y*3.3),14.);
            outColor*=gl_FrontFacing?.84+.212*lip:.092+open*(.596+.317*lip);
            outColor+=vec3(1.,.527,.18)*(.398+.251*lip)*hotBand*open;
            outColor+=vec3(.333,.453,.496)*coolBand*open*mark;
          }else if(q==2.){
            // Raking bands across the rolled bronze reveal the compound
            // pitch of each blade as the lifting cradle turns.
            float band=.531+.469*sin(9.17*refl.y+1.622*refl.x);
            outColor=outColor*(.831+.902*band)+pigment*(.116+.229*warm);
            outColor+=vec3(.79,.476,.252)*pow(band,21.)*.27;
          }else if(q==9.)outColor*=.724+.184*sin(dot(p,vec3(99.,141.,77.)));
        }
        gl_FragColor=vec4(haze(outColor,world,glare),1.);
        #include <colorspace_fragment>
      }
    `
  })
}
