import * as THREE from 'three'
import { Draft } from './draft.js'
import { Channel } from './packed.js'
import { quarterSurface } from './quarterSurface.js'
import { HAZE_GLSL } from '../render/ink.js'

const cards=new WeakMap()
export function waterStocks(ink){return cards.get(ink)}

// A single indexed draw carries the stone, drawer fronts, damp timber,
// glass and lettering of each embankment. The 8-bit id survives triangle
// reordering when the quays are divided into view-dependent sections.
const finishes={iron:0,brass:1,oak:2,ashlar:3,light:4,enamel:5,globe:6,bill:7,milk:8,badge:9,plaster:10,cloth:11,pane:12}
export class Tidal extends Draft {
  constructor(material,name){
    super({bank:material},'Rivergate • '+name)
    this.keys=new Channel(Uint8Array)
  }
  batch(kind){
    this.key=finishes[kind]??0
    return super.batch('bank')
  }
  vertex(batch,x,y,z,nx,ny,nz,color,u,v){
    super.vertex(batch,x,y,z,nx,ny,nz,color,u,v)
    this.keys.one(this.key)
  }
  finish(root){
    const group=super.finish(root)
    const g=group.children[0].geometry
    g.setAttribute('finishID',new THREE.Uint8BufferAttribute(this.keys.view(),1))
    // Pressed glass and the two printed atlases are the only explicit UVs.
    // Other surfaces are in physical metres. Fixed-point charts retain
    // sub-texel precision while saving ten bytes per vertex with normals.
    const chart=g.attributes.uv.array,normal=g.attributes.normal.array
    const uv=new Uint16Array(chart.length),n=new Int16Array(normal.length)
    for(let i=0;i<chart.length;i++)uv[i]=Math.round(Math.min(1,Math.max(0,chart[i]))*65535)
    for(let i=0;i<normal.length;i++)n[i]=Math.round(32767*normal[i])
    g.setAttribute('normal',new THREE.BufferAttribute(n,3,true))
    g.setAttribute('uv',new THREE.BufferAttribute(uv,2,true))
    return group
  }
  button(x,y,z,r,c,finish='brass',s=8){
    this.rod([x,y,z],[x,y,z+r*.636],r,c,finish,s,.79*r,true)
  }
  // Relief strips are pressed down onto glass or a door panel. Their two
  // exposed bevels have distinct normals; the hidden faces are omitted.
  ridge(a,b,r,col,kind='brass'){
    const dx=b[0]-a[0],dy=b[1]-a[1]
    const width=r/Math.hypot(dx,dy)
    const point=(p,s)=>[p[0]-dy*width*s,p[1]+dx*width*s,p[2]+(s?.001:r)]
    this.face([point(a,-1),point(b,-1),point(b,0),point(a,0)],col,kind)
    this.face([point(a,0),point(b,0),point(b,1),point(a,1)],col,kind)
  }
}

export function tideSkin(ctx,stamp){
  const stock=quarterSurface(ctx)
  const wood=stock.walnut.userData?.veins,hide=stock.hide.userData?.veins
  const m=ctx.materials, plate=m.metal.userData?.veins
  cards.set(ctx.ink,{wood,hide,plate})
  const phase={value:0}
  ctx.updates.push((dt,t)=>{phase.value=t})
  return new THREE.ShaderMaterial({
    name:'Rivergate • stone, brass, glass and oak',
    vertexColors:true,side:THREE.DoubleSide,toneMapped:false,
    uniforms:{phase,stamp:{value:stamp},paper:{value:m.ticket.map??null},
      stone:{value:m.ashlar.userData?.veins??null},opal:{value:m.diffuser.userData?.veins??null},
      wood:{value:wood??null},plate:{value:plate??null}},
    vertexShader:/* glsl */`
      attribute float finishID;
      flat out float part;
      varying vec3 world,face,pigment;
      varying vec2 chart;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        world=p.xyz;
        face=normalize(mat3(modelMatrix)*normal);
        pigment=color;
        chart=uv;
        part=finishID;
        gl_Position=projectionMatrix*viewMatrix*p;
      }
    `,
    fragmentShader:/* glsl */`
      ${HAZE_GLSL}
      uniform sampler2D plate,opal,stone,wood,stamp,paper;
      uniform float phase;
      flat in float part;
      varying vec3 world,face,pigment;
      varying vec2 chart;
      void main(){
        vec3 p=world,n=normalize(face),v=normalize(cameraPosition-p);
        if(dot(n,v)<0.)n=-n;
        float q=part;
        vec2 uv=abs(n.x)>.682?p.zy:abs(n.y)>.641?p.xz:p.xy;
        vec4 f=q==2.?texture2D(wood,uv*vec2(.641,1.143)):
          (q==3.||q==10.)?texture2D(stone,uv*.373):texture2D(plate,uv*.761);
        float marks=f.b-.416;
        float facing=clamp(dot(n,v),0.,1.);
        float glow=0.;
        vec3 c=pigment;
        if(q==6.){
          // A crown of pressed glass. Narrow vertical prisms direct
          // light outward; shadow from the cage holds the edges amber.
          float x=chart.x,y=chart.y;
          vec4 g=texture2D(opal,chart*vec2(.438,.771)+p.zx*.123);
          float flute=.5+.5*cos(x*37.69911);
          float line=pow(flute,11.);
          float rim=pow(abs(2.*x-1.),3.);
          float hot=pow(max(0.,1.-1.54*abs(y-.501)),1.46);
          vec3 lit=mix(vec3(.56,.216,.069),vec3(1.,.605,.218),hot+.06*flute);
          lit+=vec3(1.,.831,.471)*(.492*hot+line*.201+.045*flute);
          c=lit*(.821+.422*g.b+.092*marks)*(1.-.596*rim)*(.41+.59*facing);
          c+=vec3(.81,.926,1.)*line*pow(1.-facing,2.)*.781;
          glow=.72;
        }else if(q==7.){
          // Hand-pasted lithographs, dusty matte inks on uncoated stock.
          vec3 print=texture2D(paper,chart).rgb;
          float grain=texture2D(stone,uv*3.262).b-.416;
          float lamp=smoothstep(.82,3.394,p.y);
          float border=smoothstep(.0,.067,min(chart.y,1.-chart.y));
          float band=.663+.261*lamp+.057*border;
          c=print*vec3(1.,.898,.774)*band*(1.+.318*marks+.456*grain);
          c+=vec3(.138,.172,.238)*(.8+marks)*pow(1.-facing,3.);
          glow=.32;
        }else if(q==9.){
          vec4 paint=texture2D(stamp,chart);
          c*=paint.rgb*(.913+marks*.437);
          glow=.61;
        }else if(q==4.||q==8.||q==12.){
          vec4 glass=texture2D(opal,uv*.316);
          if(q==4.)c*=1.037+.269*marks;
          else if(q==8.)c*=(.589+.639*glass.b)*(.744+.301*facing);
          else {
            float rib=.5+.5*cos((p.z+p.x*.73)*61.);
            c*=(.613+.643*glass.b)*(.719+.281*rib);
            c+=vec3(.044,.067,.113)*pow(1.-facing,2.);
          }
          glow=q==4.?.81:.476;
        }else{
          vec3 dx=dFdx(p),dy=dFdy(p);
          vec2 du=dFdx(uv),dv=dFdy(uv);
          vec3 a=cross(dy,n),b=cross(n,dx);
          vec3 t=a*du.x+b*dv.x,s=a*du.y+b*dv.y;
          float gain=q==3.?2.173:q==2.?.857:q==1.?.736:1.083;
          vec2 h=(f.xy-.502)*gain*inversesqrt(max(1.e-19,max(dot(t,t),dot(s,s))));
          n=normalize(n+t*h.x+s*h.y);
          float wet=1.-smoothstep(-.46,.72,p.y+marks*.831);
          float rough=clamp((q==3.?.719:q==1.?.298:q==2.?.534:.43)+(f.a-.627)*.73-marks*.18-.213*wet,.161,.893);
          float polish=q==1.?1.:q==5.?.456:q==2.?.239:q==3.?.04:.194;
          float ambient=.469+.419*dot(n,vec3(-.43,.691,-.517));
          float deep=smoothstep(324.18,325.47,p.x)*(1.-smoothstep(3.2,3.761,p.y));
          float sconces=1.-smoothstep(.057,1.823,abs(mod(p.z+1.,4.)-2.));
          float window=sconces*(1.-smoothstep(.147,2.573,abs(p.y-1.738)));
          float returns=1.-smoothstep(.372,3.517,abs(p.y-5.714));
          float low=1.-smoothstep(.088,3.049,p.y);
          float caustic=sin(p.z*2.89-p.y*4.08+phase*1.12+sin(p.z*1.27-phase*1.19));
          float shimmer=.073+.36*pow(.5+.5*sin(p.y*10.3+1.913*caustic-phase*2.36+p.z*.748),7.);
          vec3 moon=vec3(.299,.466,.814)*ambient;
          vec3 amber=vec3(.954,.543,.294)*(.164+.574*returns+.751*window+.453*deep);
          if(p.x<223.){
            float bounce=1.-smoothstep(.028,.841,abs(p.y-1.647));
            amber=vec3(1.,.526,.183)*(.248+bounce*.875);
          }
          vec3 reflected=vec3(.311,.581,.869)*low*shimmer;
          vec3 refl=reflect(-v,n);
          vec3 hot=vec3(1.,.601,.251)*pow(max(0.,dot(refl,vec3(-.271,.651,-.708))),mix(51.,8.,rough));
          vec3 sky=vec3(.177,.369,.622)*pow(max(0.,dot(refl,vec3(-.711,.524,.458))),mix(43.,7.,rough));
          float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
          float line=1.-smoothstep(.016,.054+.171*rough,abs(refl.y-.146));
          float stain=clamp(1.+marks*(q==3.?2.428:1.902),.317,1.77)*(1.-.389*wet);
          c*=stain*(moon+amber+reflected);
          c+=((hot+sky)*.787+line*vec3(.223,.121,.063)+.117*rim*vec3(.48,.622,1.))*(1.-rough)*(polish+wet*.144);
        }
        gl_FragColor=vec4(haze(c,p,glow),1.);
        #include <colorspace_fragment>
      }
    `
  })
}
