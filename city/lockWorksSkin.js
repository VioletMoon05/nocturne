import * as THREE from 'three'
import { Draft, cos, sin, TAU } from './draft.js'
import { HAZE_GLSL } from '../render/ink.js'
import { Channel } from './packed.js'

export const steel=0x364959,ink=0x111a28,coal=0x1a2234,blue=0x194454,pine=0x17615e,sea=0x5eecc4
export const brass=0xe7a457,bronze=0x9e572b,rust=0x963933,red=0xea5534,amber=0xffb767,bone=0xffe8b5
export const sides=[-1,1]
const types={iron:0,metal:0,brass:1,copper:2,rust:3,opal:4,hot:5,tile:6,stone:7,ashlar:7,lacquer:8,enamel:8,lockType:9,print:10,neon:11,ivory:12,pane:13,verdigris:14,wire:15,globe:16,cloth:17}

export class Works extends Draft{
  constructor(coat,name){
    super({hydraulic:coat},'Blackwater • '+name)
    this.stock=new Channel(Uint8Array)
  }
  batch(k){this.key=types[k]??0;return super.batch('hydraulic')}
  vertex(b,...a){super.vertex(b,...a);this.stock.one(this.key)}
  finish(root){
    const g=super.finish(root),geo=g.children[0].geometry
    geo.setAttribute('finishID',new THREE.Uint8BufferAttribute(this.stock.view(),1))
    const uv=geo.attributes.uv.array,n=geo.attributes.normal.array
    const chart=new Uint16Array(uv.length),packed=new Int16Array(n.length)
    for(let i=0;i<n.length;i++)packed[i]=Math.round(32767*n[i])
    for(let i=0;i<uv.length;i++)chart[i]=Math.round(Math.min(1,Math.max(0,uv[i]))*65535)
    geo.setAttribute('normal',new THREE.BufferAttribute(packed,3,true))
    geo.setAttribute('uv',new THREE.BufferAttribute(chart,2,true))
    return g
  }
  bar(x,y,z,w,h,depth,col,k='iron',r=0){this.block(x,y-h*.5,z,w,h,depth,col,k,r)}
  // Rolled front arris and cut corners of a cast or stone insert. The
  // unlit rear of a casting always butts another wall or a heavier bedplate.
  mould(x,y,z,w,h,depth,c,k='iron',cut=.073){
    const u=w*.5,v=h*.5,b=Math.min(u*.667,v*.667,cut),f=Math.min(b*.39,depth*.549)
    const ring=(d,z)=>[
      [x-u+b,y-v+d,z],[x+u-b,y-v+d,z],[x+u-d,y-v+b,z],[x+u-d,y+v-b,z],
      [x+u-b,y+v-d,z],[x-u+b,y+v-d,z],[x-u+d,y+v-b,z],[x-u+d,y-v+b,z]
    ]
    const inlay=ring(f,z),edge=ring(0,z-f),rear=ring(0,z-depth)
    this.face(inlay,c,k)
    for(let j=0;j<8;j++){
      const l=(j+1)%8
      this.face([edge[j],edge[l],inlay[l],inlay[j]],c,k)
      this.face([rear[j],rear[l],edge[l],edge[j]],c,k)
    }
  }
  pin(x,y,z,r,c=brass,k='brass',h=r*.63,n=8){
    this.rod([x,y,z],[x,y,z+h],r,c,k,n,r*.83,true)
  }
  button(x,y,z,r,c,k='brass',n=8){this.pin(x,y,z,r,c,k,r*.636,n)}
  rail(x,y,z,r,s,c,k='brass',n=32,a=0,b=TAU){
    const p=i=>[x+cos(a+(b-a)*i/n)*r,y+sin(a+(b-a)*i/n)*r,z]
    for(let j=0;j<n;j++)this.rod(p(j),p(j+1),s,c,k,6)
  }
  // A cast annulus. Paired concentric lips at different depths ensure
  // there is always a bright grazing highlight even as the crank rotates.
  rim(x,y,z,r,w,h,c,k='brass',n=36){
    const ring=(i,a,b)=>[x+(r+a)*cos(i*TAU/n),y+(r+a)*sin(i*TAU/n),z+b]
    const b=Math.min(w*.188,h*.245)
    const pts=[[-w,-h],[0,-h],[0,-b],[-b,0],[-w+b,0],[-w,-b]]
    for(let j=0;j<n;j++){
      for(let i=0;i<pts.length;i++){
        const p=pts[i],q=pts[(i+1)%pts.length]
        this.face([ring(j,...p),ring(j+1,...p),ring(j+1,...q),ring(j,...q)],c,k)
      }
    }
  }
}

// Reuse the city's linear packed surveys. Coordinates for the mechanism
// stay in local metres so salt, dents and the rolled grain travel with the
// parts. Lamp positions and the reflections beneath them remain in world.
export function hydraulicSkin(ctx,plates){
  const m=ctx.materials
  const field=ctx.ink?.lightUniforms
  const count=Math.min(field?.nLight?.value?.length??0,8)
  const time={value:0}
  ctx.updates.push((dt,t)=>{time.value=t})
  const scan=surface=>({value:surface?.userData?.veins??null})
  return new THREE.ShaderMaterial({
    name:'Blackwater • rolled plate, fired tile and verdigris',
    vertexColors:true,side:THREE.DoubleSide,toneMapped:false,
    defines:{LOCK_SOURCES:count},
    uniforms:{time,plate:scan(m.metal),opal:scan(m.slab),brick:scan(m.ashlar),
      enamel:scan(m.enamel),paper:{value:plates},station:{value:m.lockType?.map??null},
      ...(count?{lamps:field.nLight,flux:field.nPower,lit:field.nLit}:{})},
    vertexShader:/* glsl */`
      attribute float finishID;
      flat out float substrate;
      varying vec2 chart;
      varying vec3 point,localPoint,axis,normalW,base;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        point=world.xyz;
        localPoint=position;
        base=color;
        axis=abs(normal);
        normalW=normalize(mat3(modelMatrix)*normal);
        chart=uv;
        substrate=finishID;
        gl_Position=projectionMatrix*viewMatrix*world;
      }
    `,
    fragmentShader:/* glsl */`
      ${HAZE_GLSL}
      uniform sampler2D plate,opal,brick,enamel,paper,station;
      uniform float time;
      #if LOCK_SOURCES > 0
      uniform vec4 lamps[LOCK_SOURCES];
      uniform vec3 flux[LOCK_SOURCES];
      uniform int lit;
      #endif
      flat in float substrate;
      varying vec2 chart;
      varying vec3 point,localPoint,axis,normalW,base;
      float sat(float a){return clamp(a,0.,1.);}
      vec3 glaze(vec3 p,vec3 v,vec3 n,vec3 c,vec3 loc,vec3 power,float rough,float spec) {
        vec3 d=loc-p;float rr=max(.223,dot(d,d));
        vec3 l=d*inversesqrt(rr);
        float lambert=.13+max(0.,dot(n,l));
        float peak=pow(sat(dot(normalize(l+v),n)),mix(139.,12.,rough));
        return power*(c*lambert+peak*spec)/(1.+rr*.533);
      }
      void main(){
        float q=substrate;
        vec3 p=point,v=normalize(cameraPosition-p),n=normalize(normalW);
        if(dot(n,v)<0.)n=-n;
        vec2 uv=axis.y>.702?localPoint.xz:axis.x>axis.z?localPoint.zy:localPoint.xy;
        bool stone=q==7.;
        bool ceramic=q==6.||q==8.||q==14.;
        bool brass=q==1.||q==2.;
        bool bright=q==4.||q==5.||q==11.||q==12.||q==13.||q==16.;
        vec2 st=uv*(stone?.474:brass?1.37:ceramic?.655:.773);
        vec4 f=stone?texture2D(brick,st):ceramic?texture2D(enamel,st):
          bright?texture2D(opal,st):texture2D(plate,st);
        vec4 stains=texture2D(plate,uv*vec2(.733,.236)+vec2(.187,.391));
        vec3 dx=dFdx(p),dy=dFdy(p),a=cross(dy,n),b=cross(n,dx);
        vec2 du=dFdx(st),dv=dFdy(st);
        vec3 t=a*du.x+b*dv.x,s=a*du.y+b*dv.y;
        float scale=stone?2.59:brass?.864:bright?.534:1.351;
        float norm=inversesqrt(max(1.e-18,max(dot(t,t),dot(s,s))));
        vec2 bump=(f.xy-.502)*scale+(stains.xy-.502)*.362;
        n=normalize(n+(t*bump.x+s*bump.y)*norm);
        float low=1.-smoothstep(.13,1.374,p.y+stains.b*.316);
        float shade=f.b-.416,run=stains.b-.416;
        float deposit=smoothstep(.104,.279,run+.533*shade);
        float wet=clamp(.122+.14*low-.261*run,0.,.311);
        float rough=clamp((stone?.756:brass?.367:q==3.?.679:.488)+.763*(f.a-.627)+.284*(stains.a-.627)+.17*deposit-wet*.343,.216,.933);
        float spec=(stone?.089:brass?.65:q==3.?.247:q==17.?.062:.412)*(1.-rough);
        vec3 pigment=base*clamp(.926+(stone?2.283:1.573)*shade+.718*run,.244,1.658)*(1.-.406*wet);
        if(brass||q==14.)pigment=mix(pigment,vec3(.037,.154,.125),deposit*(q==14.?.823:.666));
        if(q==0.||q==3.)pigment=mix(pigment,vec3(.163,.057,.024),deposit*.652);
        vec3 reflected=reflect(-v,n);
        float edge=pow(1.-sat(dot(n,v)),3.);
        float open=1.-(1.-smoothstep(5.9,7.3,abs(p.z+86.)))*(1.-smoothstep(3.93,5.74,p.y));
        float cloud=.246+.747*max(0.,dot(n,vec3(-.421,.714,-.534)));
        vec3 sky=vec3(.236,.371,.643)*cloud*(.28+.72*open);
        float bed=1.-smoothstep(.417,3.712,abs(p.y-7.379));
        vec3 halo=vec3(.099,.137,.193)+vec3(.641,.307,.169)*bed*(.298+.301*max(0.,-n.y));
        float spot=pow(sat(dot(reflected,vec3(-.184,.443,-.878))),mix(68.,13.,rough));
        float rail=1.-smoothstep(.013,.053+rough*.171,abs(reflected.y-.167));
        vec3 specular=spec*(vec3(.133,.217,.349)*edge+vec3(.662,.313,.109)*rail+vec3(.777,.411,.162)*spot);
        if(q==17.){
          float twine=chart.x*18.85-chart.y*681.;
          float ropeFade=1.-smoothstep(.341,2.92,fwidth(twine));
          float strand=cos(twine)*.216+.104*cos(6.*twine);
          pigment*=1.+strand*ropeFade;
        }
        vec3 c=pigment*(halo+sky)+specular;
        c+=glaze(p,v,n,pigment,vec3(206.379,6.312,-93.312),vec3(2.014,1.067,.443),rough,spec);
        c+=glaze(p,v,n,pigment,vec3(211.31,6.391,-93.376),vec3(.367,1.453,1.12),rough,spec);
        c+=glaze(p,v,n,pigment,vec3(211.19,3.912,-101.77),vec3(.271,1.436,1.167),rough,spec);
        #if LOCK_SOURCES > 0
        for(int j=0;j<LOCK_SOURCES;j++){
          if(j>=lit)break;
          vec3 l=lamps[j].xyz-p;
          float d2=dot(l,l),fade=1.-d2*lamps[j].w;
          if(fade<=0.)continue;
          vec3 y=l*inversesqrt(max(.001,d2));
          float k=pow(max(0.,dot(reflected,y)),mix(73.,7.,rough));
          c+=flux[j]*fade*fade*(.109*pigment*(.151+max(0.,dot(n,y)))+spec*.282*k);
        }
        #endif
        float emission=0.;
        if(bright){
          float flute=pow(.5+.5*cos(uv.x*132.),7.);
          float film=clamp(.836+.583*shade+.483*run,.433,1.33);
          float warm=.734+.036*sin(time*3.216+p.x*1.424)+.136*flute;
          if(q==4.)c+=base*film*(.593+.244*flute+.211*edge);
          else if(q==11.)c+=base*(1.57+.287*shade);
          else if(q==12.)c+=base*film*.379;
          else if(q==13.){
            float bleed=pow(.5+.5*sin(.661*p.x+.481*p.z+time*.366),7.);
            c+=base*film*(.253+.166*bleed+.073*flute+.078*edge);
          }else if(q==16.){
            vec2 delta=chart-vec2(.5,.467);
            float hot=1.-smoothstep(.08,.566,length(delta*vec2(.523,1.)));
            float wire=pow(.5+.5*cos(50.26548*chart.x),4.);
            vec3 sun=mix(vec3(.591,.171,.028),vec3(1.994,1.188,.456),hot);
            c=sun*film*(.836+.258*wire)+.22*specular;
          }else c+=base*film*(warm+.532);
          emission=q==11.?.98:q==12.||q==13.?.269:.711;
        }
        if(q==9.||q==10.){
          vec3 col=q==9.?texture2D(station,chart).rgb:texture2D(paper,chart).rgb;
          float grain=clamp(.947+.616*shade+.33*run,.533,1.28);
          c=col*base*(grain*(.882+.048*bed)+.093*open)+specular*.319;
          emission=.447;
        }
        gl_FragColor=vec4(haze(c,p,emission),1.);
        #include <colorspace_fragment>
      }
    `
  })
}
