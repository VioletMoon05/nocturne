import * as THREE from 'three'
import { waterStocks } from './tideSkin.js'
import { HAZE_GLSL } from '../render/ink.js'

// The canvas is a stencil on the curved sailcloth, rather than a flat
// sign floating in front of the ring. The second half is the cargo mark.
function quayStencil(){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas');c.width=1024;c.height=512
  const g=c.getContext('2d')
  g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)
  g.textAlign='center';g.textBaseline='middle'
  g.fillStyle='#271f22'
  for(const [x,word] of [[256,'RIVERGATE'],[768,'HARBOUR']]){
    g.save()
    g.translate(x,128)
    if(x===768)g.rotate(Math.PI)
    g.scale(.498,1.482)
    g.font='900 42px Georgia,serif'
    for(let i=0;i<word.length;i++)g.fillText(word[i],(i-word.length*.5+.5)*39,0)
    g.restore()
  }
  const labels=[['MUREX','DAY BOAT   /  46 LB'],['BLUE POINT','OYSTERS    •    KEEP ON ICE'],['RIVERGATE','HARBOUR BOARD    •    Nº 7'],['LIVE CATCH','THIS SIDE UP']]
  labels.forEach(([brand,sub],i)=>{
    g.save()
    g.translate((i%2)*512,i<2?384:256)
    g.fillStyle='#182124';g.strokeStyle='#182124';g.lineWidth=4
    g.strokeRect(8,6,496,116)
    if(i<3){
      g.lineWidth=1.8;g.strokeRect(15,13,482,102)
      g.lineWidth=3
      for(const s of [1,-1]){
        g.save()
        g.translate(256+s*194,65)
        g.beginPath()
        if(i===0){
          g.ellipse(0,0,28,11,0,0,Math.PI*2)
          g.moveTo(-18,0);g.lineTo(-34,-15);g.lineTo(-34,15);g.closePath()
        }else if(i===1){
          for(let k=-4;k<=4;k++){
            g.moveTo(0,18);g.lineTo(37*Math.sin(k*.273),18-37*Math.cos(k*.273))
          }
        }else{
          for(let k=0;k<=16;k++)g.lineTo((k%2?9:31)*Math.sin(k*Math.PI/8),(k%2?9:31)*Math.cos(k*Math.PI/8))
          g.closePath()
        }
        if(i===1)g.stroke();else g.fill()
        g.restore()
      }
    }else{
      for(const x of [57,455]){
        g.fillRect(x-7,39,14,58)
        g.beginPath();g.moveTo(x,20);g.lineTo(x+25,48);g.lineTo(x-25,48);g.fill()
      }
    }
    g.font=i===0?'italic 900 64px Georgia,serif':'900 53px Georgia,serif'
    g.fillText(brand,256,50,296)
    g.font='900 22px Georgia,serif'
    g.fillText(sub,256,93,289)
    g.restore()
  })
  const map=new THREE.CanvasTexture(c)
  map.anisotropy=4
  return map
}

// Salt, oil and worn nickel behave very differently in the same pool
// of light. All fixtures use the original world-space lamp positions.
export function quayFoundry(ctx){
  const {wood,plate,hide}=waterStocks(ctx.ink)??{},m=ctx.materials
  const time={value:0}
  ctx.updates.push((_,t)=>{time.value=t})
  return new THREE.ShaderMaterial({
    name:'Rivergate • pitch, sailcloth and gunmetal',vertexColors:true,side:THREE.DoubleSide,toneMapped:false,
    uniforms:{wood:{value:wood??null},plate:{value:plate??null},canvasMap:{value:hide??null},
      stone:{value:m.ashlar?.userData?.veins??null},opal:{value:m.diffuser?.userData?.veins??null},
      stamp:{value:quayStencil()},undertow:{value:new THREE.Vector3()},time},
    vertexShader:/* glsl */`
      attribute float finishID;
      flat out float surface;
      varying vec3 p,face,paint;
      varying vec2 chart;
      void main(){
        vec4 point=modelMatrix*vec4(position,1.);
        p=point.xyz;
        face=mat3(modelMatrix)*normal;
        paint=color;
        chart=uv;
        surface=finishID;
        gl_Position=projectionMatrix*viewMatrix*point;
      }`,
    fragmentShader:/* glsl */`
      ${HAZE_GLSL}
      uniform sampler2D wood,plate,canvasMap,stone,opal,stamp;
      uniform vec3 undertow;
      uniform float time;
      flat in float surface;
      varying vec3 p,face,paint;
      varying vec2 chart;

      void main(){
        vec3 n=normalize(face),v=normalize(cameraPosition-p);
        if(dot(n,v)<0.)n=-n;
        float q=surface;
        if(q==6.){
          vec4 g=texture2D(opal,chart*vec2(.657,.887)+p.zx*.349);
          float edge=pow(abs(chart.x*2.-1.),5.);
          float rib=pow(.5+.5*cos(chart.x*50.26548),6.);
          float heat=1.-smoothstep(.039,.546,abs(chart.y-.459));
          vec3 core=mix(vec3(.806,.329,.091),vec3(1.86,1.16,.571),heat);
          core*=(1.+(g.b-.447)*.61+.294*rib-.649*edge)*(.522+.478*dot(v,n));
          gl_FragColor=vec4(haze(core,p,.739),1.);
        }else if(q==12.){
          vec2 u=vec2(p.x*.67+p.z,p.y);
          vec4 glass=texture2D(opal,u*.813);
          float fog=.739+.586*(glass.b-.413);
          float shadow=1.-smoothstep(.024,.123,abs(sin(u.x*5.3+.413)));
          float roof=smoothstep(5.544,5.963,p.y);
          vec3 cabin=paint*fog*(1.249-.268*shadow-.707*roof);
          vec3 tint=vec3(.249,.343,.468)*pow(1.-clamp(dot(n,v),0.,1.),2.);
          gl_FragColor=vec4(haze(cabin+tint,p,.561),1.);
        }else{
          bool alloy=q<2.||q==5.;
          bool grain=q==2.||q==9.;
          bool fiber=q==8.||q==11.;
          bool wall=q==3.;
          vec2 uv=abs(n.x)>.68?p.zy:abs(n.y)>.665?p.xz:p.xy;
          if(q==2.&&p.x<212.1&&p.y>.88)uv=vec2(p.z,p.y+p.x*.743);
          bool dock=q==2.&&p.x>212.&&p.x<227.&&p.z>45.89&&p.z<50.11&&p.y>.101&&p.y<.131;
          if(dock){
            // Vesper's 63 planks run across the landing. Give the knot and
            // grain on each board their own origin on the shared scan.
            float board=floor((p.x-212.)*4.2);
            uv=vec2((p.z-48.)*.634+fract(board*.381966)*2.31,
                    (p.x-212.)*.431+fract(board*.243878)*.472);
          }
          vec4 f=grain?texture2D(wood,uv*vec2(.43,1.99)):
            wall?texture2D(stone,uv*.887):
            fiber?texture2D(canvasMap,uv*1.643):texture2D(plate,uv*1.312);
          vec4 grit=texture2D(stone,(uv.yx+.037*p.zx)*vec2(.644,1.186));
          float score=f.b-.432;
          float pits=grit.b-.441;
          float wet=1.-smoothstep(-.41,.136,p.y+score*.243+pits*.265);
          vec3 c=paint;
          float cord=0.;
          if(q==11.){
            float turns=chart.x*3.-chart.y*143.;
            float fade=1.-smoothstep(.18,.64,fwidth(turns));
            cord=sin(turns*6.283)*fade;
            float twist=.5+.5*cos(turns*6.283);
            float yarn=sin(turns*37.699+chart.x*43.982)*(.2+.8*(1.-smoothstep(.01,.16,fwidth(turns))));
            c*=mix(.866,.434+.666*pow(twist,.284),fade)+yarn*.096;
          }
          if(q==8.||q==9.){
            vec2 st=vec2(chart.x,.5*chart.y+(q==8.?.5:0.));
            c*=mix(.139,1.,smoothstep(.06,.9,texture2D(stamp,st).r+score*.379+pits*.445));
          }
          vec3 a=cross(dFdy(p),n),b=cross(n,dFdx(p));
          vec2 x=dFdx(uv),y=dFdy(uv);
          vec3 t=a*x.x+b*y.x,s=a*x.y+b*y.y;
          vec2 dh=(f.rg-.502)*(fiber?1.372:wall?2.45:grain?1.324:.795)+(grit.gr-.504)*(wall?.567:.178);
          dh.x+=cord*.243;
          n=normalize(n+(t*dh.x+s*dh.y)*inversesqrt(max(1.e-19,max(dot(t,t),dot(s,s)))));
          float facing=clamp(dot(n,v),0.,1.);
          float rag=(grit.a-.572)*.396+(f.a-.631)*.741;
          float rough=clamp((q==1.?.345:alloy?.526:grain?.588:fiber?.876:.751)+rag-.108*wet,.164,.927);
          float stain=clamp(1.+score*(wall?2.242:1.475)+pits*(grain?.547:1.217),.422,1.824);
          if(alloy){
            float oxide=smoothstep(.076,.216,pits+.569*score+.023*rag);
            float salt=smoothstep(.112,.285,-score+pits*.33);
            c=mix(c,vec3(.017,.095,.086),oxide*(q==1.?.64:.469));
            c+=vec3(.092,.038,.014)*(salt*(.513+wet));
          }
          if(grain){
            // Salt bleaching at the crests of the fibres, pitch in their
            // recesses. The long rubbed strip on the rail is cooler.
            float worn=smoothstep(.092,.281,score+.379*pits);
            float soak=1.-smoothstep(-.044,.089,grit.b-.333);
            c=mix(c,vec3(.242,.191,.135),.253*worn);
            c*=1.+.534*score-.219*soak;
            if(p.x<212.04&&p.y>1.041&&p.y<1.264)c*=vec3(.687,.71,.791);
          }
          c*=stain*(1.-.462*wet);
          if(p.y<.154)c=mix(c,vec3(.021,.037,.024)*stain,wet*smoothstep(-.088,.139,pits+score)*.618);
          vec3 L=vec3(211.619,3.748,24.25+13.5*floor((p.z-17.5)/13.5))-p;
          if(p.z>45.732&&p.z<50.24&&p.x>211.99){
            vec3 left=vec3(215.66,2.737,46.043)-p;
            vec3 right=vec3(220.02,2.737,49.957)-p;
            L=dot(left,left)<dot(right,right)?left:right;
          }
          float d2=dot(L,L);L*=inversesqrt(max(.0001,d2));
          float light=1./(1.+d2*.131);
          float shop=1.-smoothstep(.6,7.18,abs(p.z-15.2));
          vec3 dusk=vec3(.233,.369,.607)*(.68+.295*n.y+.224*n.x);
          vec3 gas=vec3(1.,.504,.173)*(.159+light*(.413+1.966*max(0.,dot(n,L)))+.169*shop);
          vec3 fill=vec3(.188,.107,.073)*(.31+.69*max(0.,-n.x));
          float bounce=1.-smoothstep(.06,1.332,p.y);
          float wave=sin(p.z*1.96+p.x*.851-p.y*5.524-time*1.859)+sin(p.y*3.214+p.z*3.11+time*1.298);
          float ripple=pow(.5+.5*sin(wave*1.648-p.z*1.53+p.y*7.41),5.);
          vec3 sea=vec3(.179,.431,.632)*bounce*(.06+.43*ripple)*(.529+.471*n.x);
          vec3 r=reflect(-v,n);
          float gloss=1.-rough;
          vec3 hot=vec3(1.,.594,.258)*light*pow(max(0.,dot(r,L)),mix(7.,99.,gloss*gloss));
          vec3 rim=vec3(.191,.429,.733)*pow(max(0.,dot(r,vec3(-.416,.514,-.749))),mix(8.,75.,gloss*gloss));
          float longLight=1.-smoothstep(.008,.064+.121*rough,abs(r.y-.164));
          vec3 strip=mix(vec3(.105,.172,.341),vec3(.65,.341,.149),.5+.48*r.x)*longLight;
          vec3 fresnel=vec3(.154,.273,.442)*pow(1.-facing,3.);
          float metal=q==1.?.923:q==5.?.616:q==0.?.358:grain?.234:wall?.092:.056;
          vec3 polish=(hot*1.614+rim+strip+fresnel)*gloss*(metal+wet*.17);
          c=c*(dusk+gas+fill+sea)+polish;
          if(dock){
            float edge=abs(p.z-48.);
            float lamp=min(distance(p.xz,vec2(215.66,46.043)),distance(p.xz,vec2(220.02,49.957)));
            vec2 bolt=vec2(abs(p.x-213.774)-1.123,p.z-49.802);
            float base=min(lamp,length(bolt));
            float shade=smoothstep(.096,.414,base)*(.612+.388*(1.-smoothstep(1.758,2.11,edge)));
            float wash=smoothstep(-.067,.102,pits-.086*score+.027*wave+.045*edge-.034);
            float shine=pow(clamp(dot(r,L),0.,1.),23.);
            float across=1.-smoothstep(.034,.194,abs(r.y-.131-.07*pits));
            vec3 lightline=mix(vec3(.12,.287,.461),vec3(.434,.279,.118),.5+.435*r.x);
            c*=mix(vec3(.62,.734,.84),vec3(.337,.482,.662),wash)*(.238+.762*shade);
            c+=(.129+.871*wash)*shade*(.751+.249*ripple)*(
               (.103+.897*gloss)*(.413*across*lightline+vec3(.725,.373,.124)*shine)
               +.389*fresnel+.034*vec3(.133,.436,.634));
          }
          if(p.x<212.13&&p.z>18.5&&p.z<45.731){
            vec3 support=p-vec3(211.773,.742,29.083);
            float hoop=abs(length(support.yz)-.333);
            float shade=(1.-smoothstep(.055,.205,hoop))*smoothstep(.038,.143,support.x);
            c*=1.-.597*shade;
            float returnLip=smoothstep(.889,1.014,p.y)*(1.-smoothstep(1.06,1.135,p.y));
            c*=1.-.286*returnLip;
          }
          if(p.x>212.12&&p.x<220.22&&p.y<.22&&p.y>.01&&p.z>3.&&p.z<18.5){
            vec2 pad=max(abs(p.xz-vec2(216.31,10.763))-vec2(1.511,3.599),vec2(0.));
            c*=.432+.568*smoothstep(.041,.779,length(pad));
            c+=vec3(.086,.14,.184)*wet*pow(1.-facing,3.);
            float shine=pow(max(0.,r.z*.072-.956*r.x+.26*r.y),17.);
            c+=vec3(.244,.155,.062)*shine*(1.-rough);
          }
          // Passing green glass is a broad source, reflected as separate
          // streaks on the facets of the iron and polished timber.
          if(undertow.z>.012){
            vec3 path=vec3(undertow.x-p.x,2.34-p.y,undertow.y-p.z);
            float exposure=undertow.z*undertow.z*(1.-smoothstep(31.,54.,length(path)));
            vec3 source=normalize(path);
            float lift=max(0.,dot(n,source));
            float beam=pow(clamp(dot(r,source),0.,1.),14.);
            float scattering=(.471+.529*ripple)*exposure;
            vec3 wash=vec3(.109,.687,.602)*scattering;
            c+=wash*(c*(.182+.641*lift)+(.037*lift+.618*beam)*gloss+fresnel*.612);
          }
          gl_FragColor=vec4(haze(c,p,0.),1.);
        }
        #include <colorspace_fragment>
      }`
  })
}