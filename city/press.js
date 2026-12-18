import * as THREE from 'three'
import { Draft, HALF, TAU, tint, random, sin, cos } from './draft.js'
import { lamp } from './ornament.js'
import { standList } from './stands.js'
import { openingTime } from './movement.js'
import { HAZE_GLSL } from '../render/ink.js'
import { cover, paperBanner, seal, enamelTime, printPlates } from './newsprint.js'

const casework=[0x122938,0x411325,0x16294c,0x143632,0x151f36,0x3d1927]
const ochre=0xd19662,copper=0x956043,deep=0x100f1a,edge=0xeecc95
const silk=[0x683644,0x373555,0x561e30,0x153c40,0x59253c,0x1b3345]

function newsInk(clock){
  return new THREE.ShaderMaterial({
    name:'Street • printer’s inks, backlit clocks and painted signs',
    vertexColors:true,toneMapped:false,
    uniforms:{paper:{value:printPlates()},dial:clock},
    vertexShader:`
      varying vec2 sheet;
      varying vec3 world;
      varying vec3 shade;
      void main(){
        sheet=uv;
        world=position;
        shade=color;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 sheet;
      varying vec3 world;
      varying vec3 shade;
      uniform sampler2D paper;
      uniform vec3 dial;
      ${HAZE_GLSL}
      float hand(vec2 q,float angle,float w,float end){
        vec2 axis=vec2(sin(angle),cos(angle));
        vec2 v=q-axis*clamp(dot(q,axis),-.071,end);
        return 1.-smoothstep(w,w+.014,length(v));
      }
      void main(){
        vec3 ink=texture2D(paper,sheet).rgb;
        if(sheet.y<.119&&sheet.x<.078){
          vec2 q=(sheet*vec2(1920.,1280.)-vec2(76.,80.))/144.;
          float heavy=max(hand(q,dial.x,.017,.195),hand(q,dial.y,.012,.335));
          ink=mix(ink,vec3(.013,.011,.022),heavy);
          ink=mix(ink,vec3(.491,.015,.021),hand(q,dial.z,.0031,.383));
        }
        float panel=sheet.y<.324 ? 1. : 0.;
        float y=clamp(world.y*.53,0.,1.);
        vec3 bounce=mix(vec3(.017,.019,.075),vec3(.015,.024,.058),y);
        vec3 color=ink*(shade+bounce)+vec3(.001,.0012,.0032);
        gl_FragColor=vec4(haze(color,world,.053+.773*panel),1.);
        #include <colorspace_fragment>
      }`
  })
}

// The papers lean against the lip of each brass rack. A narrow spine, fore
// edge and stack of folded sheets extend back beneath every printed face.
function periodical(d,x,y,z,w,h,depth,id,level,lean=.066){
  const a=x-w*.5,b=x+w*.5,t=y+h,u=z-lean
  const page=id<3?0xdeb887:0xb27c64
  d.face([[a,y,z],[b,y,z],[b,t,u],[a,t,u]],tint(0xffead8,level),'press',cover(id))
  d.face([[a,t,u],[b,t,u],[b,t,u-depth],[a,t,u-depth]],page,'metal')
  d.face([[a,y,z],[a,t,u],[a,t,u-depth],[a,y,z-depth]],0x692735,'metal')
  d.face([[b,y,z],[b,y,z-depth],[b,t,u-depth],[b,t,u]],page,'metal')
}

function table(d,x,w,edition,angle,h){
  d.at(x,0,.34,angle,()=>{
    const y=1.053
    const t=y+h+.0021
    d.block(0,y,0,w,h,.284,0xd9ab87,'metal')
    for(let i=0;i<4;i++)d.panel(0,y+.012+i*h*.217,.1429,w,.0025,0x825d4d,'metal')
    const a=w*.51
    d.face([[-a,t,.142],[a,t,.142],[a,t,-.142],[-a,t,-.142]],0xffedd5,'press',cover(edition))
    d.rod([-a,t-.002,.141],[a,t-.002,.141],.0053,edge,'metal',6)
  })
}

function crown(d,i,base){
  const lampShade=0xffdda6
  // A ribbed, tented canopy with a brass-bound hem. The rear cornice
  // doubles as a second masthead readable from the tram and road.
  d.block(0,2.182,0,2.479,.127,1.188,deep,'metal',.055)
  d.block(0,2.296,.023,2.534,.048,1.251,ochre,'metal',.032)
  d.block(0,2.339,.013,2.492,.243,1.211,base,'metal',.049)
  d.block(0,2.575,0,2.526,.033,1.217,copper,'metal',.026)
  d.block(0,2.605,0,2.376,.057,1.093,base,'metal',.065)
  d.block(0,2.662,0,2.049,.073,.906,base,'metal',.047)
  for(const s of [-1,1]){
    d.at(0,0,.622*s,s===1?0:Math.PI,()=>{
      d.panel(0,2.349,0,1.788,.221,[1.176,.89,.763],'press',paperBanner(i))
      for(const t of [-1,1]){
        for(let l=-1;l<=1;l++){
          const w=.209-.041*Math.abs(l)
          d.panel(t*1.052,2.45+l*.051,.001,w,.018,ochre,'metal')
        }
        d.column(t*1.185,2.35,0,.019,.217,copper,'metal',.016,6)
      }
      d.block(0,2.631,-.352,.445,.172,.212,base,'metal')
      d.block(0,2.794,-.337,.354,.158,.137,deep,'metal',.036)
      for(const t of [-1,1])for(let j=0;j<3;j++){
        const a=t*(.183+.169*j)
        d.panel(a,2.744+j*.042,-.269,.171,.021,ochre,'metal')
      }
      const y=2.85
      d.rod([0,y,-.379],[0,y,-.23],.196,copper,'metal',24,.192,true)
      const face=[],uv=[]
      for(let k=0;k<28;k++){
        const a=TAU*k/28,c=cos(a),s=sin(a)
        face.push([c*.175,y+s*.175,-.229])
        uv.push([enamelTime[0][0]+(c+1)*.5*(enamelTime[1][0]-enamelTime[0][0]),
          enamelTime[0][1]+(s+1)*.5*(enamelTime[2][1]-enamelTime[0][1])])
      }
      d.face(face,[1.22,.97,.814],'press',uv)
    })
  }
  for(let j=0;j<17;j++){
    const a=2.556*(j/17-.5),b=a+2.556/17,m=(a+b)*.5
    const c=j%2?silk[i]:0xaf774e
    d.face([[a,2.129,.734],[b,2.129,.734],[b,2.31,.579],[a,2.31,.579]],c,'metal')
    d.face([[a,2.129,.734],[a,2.098,.734],[m,2.064,.734],[b,2.098,.734],[b,2.129,.734]],c,'metal')
  }
  d.rod([-1.275,2.129,.736],[1.275,2.129,.736],.012,ochre,'metal',5)
  for(const s of [-1,1]){
    d.face([[s*1.28,2.129,.735],[s*1.28,2.31,.579],[s*1.28,2.129,.579]],base,'metal')
    d.ball(.776*s,2.071,.425,.094,.046,.094,lampShade,'lamp',6)
    d.column(.776*s,2.072,.425,.112,.082,copper,'metal',.058,8)
    d.column(.776*s,2.15,.425,.043,.049,ochre,'metal',.041,7)
  }
}
function stall(d,ctx,i,place){
  const rand=random(240+i),base=casework[i]
  const hero=i%3
  const magazine=n=>3+(n+9+i*4)%9
  d.block(0,.016,0,2.365,.097,1.089,deep,'metal',.027)
  d.block(0,.107,0,2.347,.019,1.061,copper,'metal')
  d.block(0,.123,.296,2.291,.865,.305,base,'metal',.024)
  d.block(0,.984,.366,2.367,.054,.357,deep,'metal',.024)
  d.block(0,1.035,.356,2.364,.017,.366,0x633537,'metal',.016)
  d.panel(0,1.036,.542,2.312,.013,ochre,'metal')
  d.block(0,.121,-.461,2.196,2.076,.091,deep,'metal')
  for(const s of [-1,1])d.block(1.082*s,.121,0,.114,.927,.931,base,'metal')
  // A weatherproof back and a shallow display across the inner wall.
  for(let r=0;r<2;r++){
    const y=1.183+r*.472
    for(let j=0;j<7;j++){
      const x=(j-3)*.302
      d.panel(x,y,-.409,.293,.401,tint(0xf2c2a0,.318+r*.114),'press',cover(magazine(j+r*4)))
    }
    d.block(0,y-.075,-.379,2.193,.071,.152,base,'metal')
    d.panel(0,y-.019,-.3,2.11,.012,ochre,'metal')
  }
  // Alternating enamel on each side. The outward posters face the street
  // beyond the cab queue and the sides are visible along the pavement.
  d.at(0,0,-.512,Math.PI,()=>{
    d.panel(0,.158,0,2.21,1.949,base,'metal')
    for(const s of [-1,1]){
      d.panel(s*.55,.432,.008,.984,1.352,tint(0xffdcc7,.414),'press',cover(magazine(s*2)))
      for(const y of [.392,1.789])d.panel(s*.55,y,.018,1.036,.027,copper,'metal')
      d.panel(s*.55,.216,.014,.326,.145,0xc6a381,'press',seal(i))
    }
    d.panel(0,1.887,.019,1.468,.213,tint(0xffddba,.782),'press',paperBanner(i))
  })
  for(const s of [-1,1]){
    d.at(1.082*s,0,0,HALF*s,()=>{
      d.block(0,1.042,0,.817,1.179,.114,base,'metal')
      d.panel(0,1.196,.059,.736,.989,tint(0xffecd7,.654),'press',cover(magazine(3*s+1)))
      for(const x of [-.383,.383])d.panel(x,1.135,.062,.022,1.041,copper,'metal')
      for(let q=0;q<2;q++)periodical(d,(q-.5)*.401,.337,.079,.389,.559,.023,q?hero:magazine(4),.455,.025)
      for(const y of [.294,.923,1.128,2.145])d.panel(0,y,.081,.834,.031,copper,'metal')
    })
    for(const z of [-.452,.433]){
      d.column(1.126*s,1.041,z,.059,1.173,copper,'metal',.052,8)
      for(const y of [1.04,2.086])d.column(1.126*s,y,z,.072,.061,ochre,'metal',.066,8)
    }
    for(const x of [.72,1.047])d.column(x*s,1.052,.282,.012,1.12,ochre,'metal',.012,6)
    for(let k=0;k<3;k++){
      const y=1.113+k*.321
      const id=k===1&&s>0?hero:magazine(k+s*3)
      periodical(d,s*.894,y,.379,.246,.331,.058,id,.843+.071*k,.07)
      d.block(s*.894,y-.021,.316,.378,.021,.174,ochre,'metal')
      d.panel(s*.894,y+.014,.397,.342,.011,copper,'metal')
    }
  }
  // Two overlapping rows are inclined towards the reader. The upper
  // papers overhang the bottom inches of the covers just like a street rack.
  for(let i=0;i<8;i++){
    const x=(i-3.5)*.274
    periodical(d,x,.155,.535,.266,.379,.031,magazine(i),.476+.212*rand(),.073)
  }
  for(let j=0;j<6;j++){
    const x=(j-2.5)*.365
    const id=j%2?(hero+(j-1)/2)%3:magazine(2-j)
    periodical(d,x,.533+rand()*.013,.542,.359,.461,.05,id,.75+.132*rand(),.083)
  }
  for(const y of [.145,.517]){
    d.block(0,y,.515,2.261,.026,.075,copper,'metal')
    d.panel(0,y+.003,.553,2.26,.006,edge,'metal')
    d.rod([-1.131,y+.049,.549],[1.131,y+.049,.549],.0065,ochre,'metal',4)
  }
  for(const s of [-1,1]){
    table(d,s*.798,.271,s<0?hero:magazine(2),s*.041,.064)
    table(d,s*.402,.247,s<0?magazine(5):(hero+1)%3,-s*.117,.034)
  }
  d.block(.027,1.052,.488,.179,.093,.024,ochre,'metal')
  d.panel(.027,1.056,.502,.172,.086,0xffdbac,'press',seal(i))
  crown(d,i,base)
  lamp(ctx,...d.world(0,2.016,.455),0xffc373,1.57,.062,2.654,1.32,'sconce')
  for(const s of [-1,1])ctx.glow(...d.world(.776*s,2.024,.422),0xffd294,.588,.361)
  const {x,z,yaw}=place,orient=Math.abs(sin(yaw))>.5
  ctx.nav.wall(x,.119,z,orient?1.104:2.38,2.183,orient?2.38:1.104)
  ctx.nav.wall(x,2.293,z,orient?1.196:2.49,.532,orient?2.49:1.196)
}

export function buildPress(ctx){
  const group=new THREE.Group()
  group.name='Street • newsstands'
  ctx.scene.add(group)
  const dial={value:new THREE.Vector3()}
  const materials={...ctx.materials,press:newsInk(dial)}
  // Per-stall culling, shared inks and papers. Clock hands are drawn in the
  // same pass as the covers and read the city's working master escapement.
  const stores=standList.map((place,i)=>{
    const {x,z,yaw}=place
    const d=new Draft(materials,'Night edition '+(i+1))
    d.at(x,.12,z,yaw,()=>stall(d,ctx,i,place))
    const kiosk=d.finish(group)
    ctx.reflectionLimits.push({mesh:kiosk,x,z,range:49})
    return {kiosk,x,z}
  })
  ctx.updates.push(()=>{
    const eye=ctx.camera.position
    group.visible=eye.y<49
    if(!group.visible)return
    const t=ctx.clock.tick+openingTime
    dial.value.set(TAU*(t%43200)/43200,TAU*(t%3600)/3600,TAU*(t%60)/60)
    for(const s of stores)s.kiosk.visible=(s.x-eye.x)**2+(s.z-eye.z)**2<117*117
  })
  return group
}
