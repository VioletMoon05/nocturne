import * as THREE from 'three'
import {HAZE_GLSL} from '../render/ink.js'
import {CENTRAL as C, STAIRS as T} from './terminalPlan.js'

// Polished terrazzo. The high windows, glass shades and station clocks are
// projected through the floor at their modelled heights. The worn tile scan
// breaks the highlights up, without a second reflection render below grade.
export function terminalStone(ctx,local) {
  const scan=ctx.materials.marble?.userData?.veins
  if(!scan)return ctx.materials.marble
  const person={value:new THREE.Vector3(0,90,0)}
  ctx.updates.push((dt,t,people)=>{
    if(people?.hero?.position)person.value.copy(people.hero.position)
  })
  return new THREE.ShaderMaterial({
    toneMapped:false,
    uniforms:{grain:{value:scan},veins:{value:ctx.materials.slab?.userData?.veins||scan},carriage:local,person},
    vertexShader:`
      varying vec3 point;
      void main() {
        vec4 p=modelMatrix*vec4(position,1.);
        point=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 point;
      uniform vec3 person;
      uniform sampler2D grain;
      uniform sampler2D veins;
      uniform float carriage;
      ${HAZE_GLSL}
      float line(float d,float w,float feather) {
        return 1.-smoothstep(w,w+feather,abs(d));
      }
      float edge(float t,float n) {return abs(fract(t/n+.5)-.5)*n;}
      float rect(vec2 p,vec2 h,float fuzz) {
        vec2 w=abs(p)-h;
        return 1.-smoothstep(0.,fuzz,max(w.x,w.y));
      }
      void main(){
        vec2 p=vec2(point.x-(${C.x.toFixed(3)}),${C.z.toFixed(3)}-point.z);
        bool metro=point.y<-2.;
        vec2 tile=metro?vec2(.422,.283):vec2(.878);
        vec2 q=p/tile;
        if(metro)q.x+=mod(floor(q.y),2.)*.5;
        vec2 off=floor(q);
        float seed=fract(sin(dot(mod(off,31.),vec2(53.241,21.739)))*315.38);
        vec4 grainA=texture2D(grain,p*.259+seed*.126);
        vec4 grainB=texture2D(grain,p*.61+.145);
        // Light and dark marble are separate scans. Repeating the same
        // roughness over every other tile makes them read as one resin pour.
        vec4 cream=texture2D(veins,p.yx*.361+vec2(.179,.028)*seed);
        float ivory=mod(off.x+off.y,2.);
        float chip=mix(grainA.b*.761+grainB.b*.239,cream.b,.688*ivory);
        float rough=mix(grainA.a,cream.a,.689*ivory);
        vec2 delta=abs(fract(q)-.5);
        float fw=min(.055,max(fwidth(p.x),fwidth(p.y)));
        // Work in metres so the staggered tiles downstairs keep the same
        // width of grout and the same small bevel as the concourse.
        vec2 bevel=(.5-delta)*tile;
        float seam=min(bevel.x,bevel.y);
        float joint=line(seam,.0026,fw)*(1.-smoothstep(.013,.059,fw));
        vec2 lip=vec2(line(bevel.x-.007,.003,fw),line(bevel.y-.007,.003,fw));
        lip*=sign(fract(q)-.5)*(1.-smoothstep(.003,.039,fw));
        vec3 blue=vec3(.014,.025,.052),stone=vec3(.065,.065,.076),gold=vec3(.543,.244,.065);
        vec3 body=metro?mix(stone,blue,.58):mix(blue,stone,ivory*.354);
        float bands=abs(p.x-(metro?2.63:0.));
        float inlay=0.;
        if(metro){
          body=mix(body,vec3(.267,.13,.053),line(p.x-4.367,.152,fw));
          inlay=line(p.x-4.082,.024,fw)+line(p.x-3.932,.012,fw);
          // Small porcelain tesserae alongside the lip of the platform.
          // The triangles repeat every two standard platform tiles.
          float along=edge(p.y,.566);
          float rosette=abs(p.x-3.67)+along*.745;
          float border=line(p.x-3.67,.134,fw);
          vec3 band=mix(vec3(.012,.03,.059),vec3(.133,.101,.069),line(rosette,.088,fw));
          body=mix(body,band,border);
          inlay+=line(abs(p.x-3.67)-.146,.011,fw)+line(rosette-.124,.008,fw);
        }else{
          float h=length(p-vec2(0.,4.93));
          float a=atan(p.x,p.y-4.93);
          float star=.68+.942*pow(abs(cos(4.*a)),5.)+.423*pow(abs(cos(2.*a)),8.);
          inlay=line(h-2.183,.037,fw)+line(h-2.012,.013,fw)+line(h-.393,.024,fw)+line(h-star,.026,fw);
          inlay+=step(2.376,h)*(line(bands-1.785,.026,fw)+line(bands-1.915,.013,fw));
          inlay+=line(bands-7.535,.043,fw)+line(bands-7.718,.021,fw);
          // Split faces on each point of the compass and minute marks
          // polished directly through the black stone outer annulus.
          float face=smoothstep(-fw,fw,sin(8.*a));
          vec3 blade=mix(vec3(.067,.04,.029),vec3(.232,.134,.065),face);
          float compass=line(h,star,fw);
          body=mix(body,blade,.893*compass);
          body=mix(body,blue,line(h,.37,fw));
          inlay+=line(h-2.093,.034,fw)*line(sin(32.*a),.177,fw*10.);
          joint*=1.-line(h,2.205,fw);
          lip*=1.-line(h,2.205,fw);
        }
        body=mix(body,gold,min(.564,inlay*.546));
        body*=mix(.867,1.101,seed)*(.313+1.369*chip)*(1.-.52*joint+dot(lip,vec2(.137,.106)));
        vec3 r=point-cameraPosition;
        vec2 mirror=vec2(r.x,-r.z)/max(.161,-r.y);
        vec2 wave=mix(grainA.rg,cream.gr,.668*ivory)+grainB.rg-1.004;
        mirror+=wave*.361+.033*(seed-.5)+lip*.035;
        float blur=.037+.097*length(mirror)+.119*rough;
        vec3 amber=vec3(1.,.547,.226),frost=vec3(.282,.658,1.);
        vec3 image=vec3(0.);
        if(metro) {
          vec2 a=p+mirror*3.944;
          image+=amber*line(a.x-2.411,.316,blur)*line(edge(a.y-2.134,3.2),.615,blur)*.289;
          image+=amber*line(a.x+4.762,.327,blur)*line(edge(a.y-3.745,3.2),.441,blur)*.147;
          float sx=(5.21-p.x)/max(.04,mirror.x);
          float z=p.y+mirror.y*sx-carriage;
          image+=vec3(1.,.421,.156)*step(0.,z)*step(z,45.)*line(sx-1.692,.417,blur)*line(edge(z-.564,1.627),.549,blur)*.224;
          body*=.725+.29*line(p.x-2.4,.94,2.12);
          vec2 post=vec2(p.x-.465,edge(p.y-4.1,6.4));
          body*=1.-.7*exp2(-3.*dot(post,post));
          // Opal warnings embedded into the edge of the platform. The
          // relief in each brass bezel is modelled in terminalSignals.
          float along=clamp(floor((p.y-2.031)/1.451+.5),0.,21.);
          float socket=2.031+along*1.451;
          vec2 rail=p-vec2(4.366,socket);
          float signal=socket-carriage;
          float occupied=smoothstep(-15.,-4.,signal)*(1.-smoothstep(44.,46.,signal));
          float lamp=occupied*(.522+.428*cos(1.721*signal));
          float enamel=rect(rail,vec2(.11,.086),fw);
          body=mix(body,vec3(.078,.051,.045),enamel);
          vec3 amberEdge=vec3(1.,.347,.096);
          body+=amberEdge*(.075+lamp*1.628)*rect(rail,vec2(.093,.064),fw);
          body+=amberEdge*lamp*.216*exp2(-12.*dot(rail,rail));
        }else{
          vec2 q1=p+mirror*9.16;
          float dz=min(abs(q1.y-6.2),abs(q1.y-26.34));
          image+=amber*line(q1.x,1.367,blur)*line(dz,.538,blur)*.239;
          image+=amber*line(abs(q1.x)-4.652,1.367,blur)*line(q1.y-16.41,.538,blur)*.247;
          float t=(10.144-sign(mirror.x)*p.x)/max(abs(mirror.x),.041);
          vec2 bay=vec2(edge(p.y+t*mirror.y-3.75,4.94),t);
          image+=frost*rect(bay-vec2(0.,6.323),vec2(1.933,2.212),blur)*(.04+.08*line(edge(bay.x,.551),.09,.145));
          image+=amber*rect(bay-vec2(2.416,3.211),vec2(.181,1.148),blur)*.273;
          float hit=(30.82-p.y)/max(.046,mirror.y);
          vec2 wall=vec2(p.x+hit*mirror.x,hit);
          image+=amber*rect(wall-vec2(0.,7.779),vec2(8.22,3.34),blur)*(.044+.039*line(edge(wall.x,.704),.167,.17));
          image+=amber*line(length(wall-vec2(0.,9.488)),1.671,blur)*.205;
          float beam=(11.577-p.y)/max(.077,mirror.y);
          vec2 head=vec2(p.x+beam*mirror.x-4.65,beam-3.899);
          image+=amber*line(length(head),.391,.331+blur)*.644;
          body*=.61+.349*line(bands,.1,6.);
          body+=frost*(.011+.019*line(edge(p.y-.32*p.x-2.,4.94),.969,1.33))*line(bands-4.,1.99,2.284);
          body+=amber*(.033*rect(p-vec2(0.,4.1),vec2(2.,.1),3.76)+.046*rect(p-vec2(3.84,9.58),vec2(.55,.085),2.13));
          body*=1.-.69*rect(p-vec2(4.65,21.),vec2(1.77,10.23),.893);
          body*=1.-.59*rect(p-vec2(-4.45,12.5),vec2(2.03,3.897),.576);
          body*=1.-.63*rect(p-vec2(7.38,8.85),vec2(.554,.917),.541);
          body*=1.-.63*rect(p-vec2(-3.86,18.55),vec2(.933,.597),.589);
          body*=1.-.63*rect(p-vec2(-8.69,23.34),vec2(.659,.967),.59);
          body*=1.-.63*rect(p-vec2(1.57,29.81),vec2(.937,.47),.623);
        }
        float glint=clamp(.249+.134*length(mirror),.214,1.);
        float polish=clamp(.831-.644*rough+.206*(chip-.416),.155,.738);
        vec3 finalColor=body+image*glint*polish*(1.-joint*.817);
        vec3 rel=point-person;
        finalColor*=1.-.61*exp2(-dot(rel,rel)*7.8);
        gl_FragColor=vec4(haze(finalColor,point,.12),1.);
        #include <colorspace_fragment>
      }`
  })
}

export function pave(d) {
  function floor(left,right,front,back,h) {
    d.face([[left,h,-front],[right,h,-front],[right,h,-back],[left,h,-back]],0xffffff,'terminalStone')
  }
  floor(-10.24,10.24,.078,T.start,C.hall+.009)
  floor(-10.24,T.x-T.half,T.start,T.cover,C.hall+.009)
  floor(T.x+T.half,10.24,T.start,T.cover,C.hall+.009)
  floor(-10.24,10.24,T.cover,C.depth,C.hall+.009)
}
export function paveMetro(d){
  d.face([[-9.41,C.lower,-1.123],[4.829,C.lower,-1.123],[4.829,C.lower,-33.392],[-9.41,C.lower,-33.392]],0xffffff,'terminalStone')
}
