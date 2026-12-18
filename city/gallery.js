import * as THREE from 'three'
import { Draft, BLUE, BRONZE, BLACK, HALF, sin, cos } from './draft.js'
import { lamp } from './ornament.js'
import { label } from './finishes.js'
import { ROOF } from './navigation.js'

const gold=0xbd7e54, steel=0x23345c
const length=22.90, half=length/2, span=length/8, x=49.70, z=24

// The panes reflect the lamps across the gallery in the mirror-eye direction.
// Distinct real planes in the mullions, vault and floor let the street and
// towers slide past each other as the visitor moves.
function rolledGlass() {
  return new THREE.ShaderMaterial({
    transparent:true, depthWrite:false, side:THREE.DoubleSide, forceSinglePass:true,
    toneMapped:false, vertexColors:true,
    vertexShader:`
      varying vec3 p, pigment, norm;
      void main(){
        vec4 world = modelMatrix*vec4(position,1.);
        p=world.xyz;
        norm=mat3(modelMatrix)*normal;
        pigment=color;
        gl_Position=projectionMatrix*viewMatrix*world;
      }
    `,
    fragmentShader:`
      varying vec3 p, pigment, norm;
      void main(){
        vec3 q=p-vec3(49.70,96.,24.);
        vec3 n=normalize(norm)*(gl_FrontFacing?1.:-1.);
        vec3 view=normalize(cameraPosition-p);
        vec3 ray=reflect(-view,n);
        float skim=pow(1.-abs(dot(view,n)),3.);
        float vertical=step(.57,abs(n.x));
        float t=mix((2.45-q.y)/max(.007,abs(ray.y)),2.75/max(.007,abs(ray.x)),vertical);
        vec3 wall=q+t*ray;
        float band=wall.z/5.725-.5;
        vec2 aperture=vec2(mix(abs(wall.x)-1.24,wall.y-2.45,vertical), (fract(band+.5)-.5)*5.725);
        float clarity=1.-smoothstep(6.,22.,t);
        float lamp=clarity/(1.+dot(aperture*aperture,vec2(26.,93.)));
        float strut=1.-smoothstep(.018,.081,abs(fract(band*2.+.5)-.5));
        float high=1.-smoothstep(.011,.063,abs(ray.y-.059+sin(.3*q.z)*.013));
        float streaks=.5+.5*sin(2.17*q.z+q.y*3.+q.x*.6+ray.z*11.);
        vec3 col=pigment*(.84+.26*streaks+.61*skim)+vec3(.091,.14,.24)*high;
        col+=vec3(1.8,.74,.22)*lamp+vec3(.18,.12,.13)*strut*clarity;
        float alpha=.112+.19*skim+.23*lamp+.066*high;
        gl_FragColor=vec4(col,alpha);
        #include <colorspace_fragment>
      }
    `
  })
}

function vault(d) {
  // Rolled arch follows a shallow ellipse. Chamfered transverse ribs sit
  // proud of the glass, with a second slender batten on each pane edge.
  const arc=(i,j,r=1.425,h=1.011)=>{
    const a=HALF*i/8
    return [r*sin(a),2.69+h*cos(a),j]
  }
  for(let i=-8;i<8;i++) {
    d.face([arc(i,-half),arc(i+1,-half),arc(i+1,half),arc(i,half)],
       i<0?0x6a83c1:0x475597,'glazing')
    if(i%4===0) d.rod(arc(i,-half),arc(i,half),i===0?.055:.019,steel,'metal',6)
  }
  for(let j=0;j<=8;j++) {
    const v=-half+j*span
    const outer=j===0||j===8
    const rib=[],rail=[]
    for(let i=-8;i<=8;i++) {
      rib.push(arc(i,v))
      rail.push(arc(i,v,1.326,.91))
    }
    d.chain(rib,outer?.128:.071,outer?0x1c2749:steel,'metal',6)
    d.chain(rail,.019,gold,'metal',4)
    for(let i=-8;i<=8;i+=2) d.rod(arc(i,v),arc(i,v,1.326,.91),.026,BRONZE,'metal',4)
    d.block(0,3.534,v,.218,.213,.209,BRONZE,'metal',.027)
    for(const s of [-1,1]) {
      const u=s*1.421
      d.block(u,-.436,v,.136,3.16,outer?.234:.138,0x14213e,'metal',.026)
      d.block(u-s*.065,.137,v,.028,2.442,.029,gold,'metal')
      d.block(u,2.554,v,.206,.178,.236,BRONZE,'metal',.024)
      d.block(u,.018,v,.232,.201,.236,BLUE,'marble',.044)
      for(const side of [-1,1]){
        if((j===8&&side===1)||(j===0&&side===-1)) continue
        d.chain([[u,1.814,v],[u,2.118,v+side*.057],[u,2.431,v+side*.295],
          [u,2.619,v+side*.573],[u,2.676,v+side*.851]],.021,gold,'metal',5)
        d.rod([u,2.251,v],[u,2.69,v+side*.438],.012,BRONZE,'metal',4)
      }
    }
  }
}

function glassWalls(ctx,d) {
  for(const s of [-1,1]) {
    const u=s*1.421
    d.face([[u,.086,-half],[u,2.696,-half],[u,2.696,half],[u,.086,half]],s>0?0x4669a8:0x6467ab,'glazing')
    d.block(u,2.638,0,.154,.088,length,BLACK,'metal')
    d.block(u,.015,0,.177,.122,length,steel,'marble')
    d.block(u,.158,0,.041,.037,length,gold,'metal')
    d.block(u,.879,0,.041,.041,length,BRONZE,'metal')
    d.block(u,.972,0,.168,.083,length,0x18203e,'metal')
    d.block(u,1.054,0,.171,.019,length,gold,'metal')
    d.block(u,2.578,0,.107,.026,length,0xd48551,'lamp')
    for(let j=0;j<8;j++) {
      const v=(j-3.5)*span
      for(const side of [-1,1]) {
        d.rod([u,.168,v+side*1.385],[u,.874,v],.025,steel,'metal',4)
        d.rod([u,.874,v+side*1.385],[u,.168,v],.016,BRONZE,'metal',4)
      }
      d.block(u,.129,v,.054,.823,.056,steel,'metal')
      d.ball(u,.881,v,.043,.051,.048,gold,'metal',8)
    }
    for(let j=0;j<4;j++) {
      const v=(j-1.5)*span*2
      d.block(u,1.021,v,.056,1.637,.062,0x29385e,'metal')
      d.rod([u,2.513,v],[u-s*.19,2.513,v],.039,gold,'metal',6)
      const a=u-s*.177
      d.column(a,2.167,v,.064,.396,0xffda88,'lamp',.107,8)
      d.column(a,2.563,v,.127,.041,BRONZE,'metal',.146,8)
      d.column(a,2.091,v,.021,.076,gold,'metal',.083,8)
      d.ball(a,2.083,v,.034,.043,.034,0xf7ae66,'lamp',8)
      lamp(ctx,...d.world(a,2.418,v),0xffa65c,1.917,.448,3.57,1.081)
    }
    ctx.nav.wall(x+u,ROOF-.125,z,.169,2.83,length)
  }
  ctx.nav.wall(x,ROOF+3.481,z,1.588,.297,length)
  for(const s of [-1,1]) ctx.nav.wall(x+s*1.054,ROOF+2.918,z,.693,.811,length)
}

function catwalk(d) {
  // Meet the cuts in the Meridian and Royale slabs at grade. Only the
  // supporting trusses run underneath the balconies at either landing.
  const start=13.031-z,end=48-13.038-z
  for(const s of [-1,1]) {
    d.block(s*1.027,-.201,(start+end)*.5,1.011,.201,end-start,0x34436b,'marble')
    d.block(s*1.394,-.552,0,.296,.394,length,BLUE,'metal')
    d.block(s*1.406,-.618,0,.327,.094,length-.034,BRONZE,'metal')
    d.block(s*.543,-.229,0,.116,.221,length,0x172340,'metal')
    // A narrow glazing bead covers the join. The glass used to share
    // the horizontal plane of the marble for 32.5 mm on both sides.
    d.block(s*.518,-.024,(start+end)*.5,.046,.032,end-start+.011,0x46323a,'metal')
    d.block(s*.593,.001,0,.057,.013,length,gold,'metal')
    d.block(s*1.222,.001,0,.027,.012,length,BRONZE,'metal')
    d.block(s*1.286,.001,0,.017,.012,length,gold,'metal')
    const truss=[]
    for(let j=0;j<=16;j++) {
      const v=-half+j*span/2
      const y=-.771-3.867*((j-8)/8)**2
      const point=[s*1.413,y,v]
      d.rod(point,[s*1.413,-.524,v],.054,steel,'metal',4)
      if(j!==16)d.rod(point,[s*1.413,-.524,v+span/2],.047,BLUE,'metal',4)
      truss.push(point)
    }
    d.chain(truss,.151,steel,'metal',5)
  }
  d.face([[-.511,-.004,start],[-.511,-.004,end],[.511,-.004,end],[.511,-.004,start]],0x789acf,'glazing')
  for(let j=0;j<=16;j++) {
    const v=-half+j*span*.5
    d.block(0,-.324,v,2.91,.299,j%2?.109:.186,BLUE,'metal')
    d.block(0,.002,v,2.776,.009,j%2?.046:.076,BRONZE,'metal')
    if(j%2===0) {
      for(const s of [-1,1]) {
        d.block(s*.958,-.027,v,.365,.043,.174,0x142342,'metal')
        for(const sign of [-1,1]) d.ball(.958*s+sign*.132,.015,v,.023,.009,.023,gold,'metal',6)
      }
    }
  }
  // Raking moonlight through each rib. As the eye drops the broad shadows
  // on the deck give way to the support structure and moving traffic below.
  for(let j=0;j<8;j++) {
    const v=-half+j*span
    const shadow=(from,into,at,width,slant)=>{
      const p=(a,b)=>[a,.020,Math.min(half,at+(1.44-a)*slant+b)]
      d.face([p(from,0),p(into,0),p(into,width),p(from,width)],BLACK,'shadow')
    }
    for(const s of [-1,1]) {
      shadow(.525*s,1.415*s,v,.133,.617)
      shadow(.525*s,1.415*s,v+.196,.018,.617)
      shadow(.525*s,1.415*s,v+.321,.022,.617)
      shadow(.525*s,1.415*s,v+1.089,.033,.541)
    }
    for(const side of [-1,1]) {
      const inlay=[[side*.775,.015,v+.34],[side*1.187,.015,v+.746],
        [side*1.187,.015,v+.836],[side*.775,.015,v+.421]]
      d.face(side>0?inlay.reverse():inlay,0x866650,'metal')
    }
  }
}

function archways(d) {
  for(const side of [-1,1]) d.at(0,0,side*half,side<0?Math.PI:0,()=>{
    d.block(0,2.66,0,2.961,.084,.26,0x151a33,'metal')
    d.block(0,2.748,0,2.337,.46,.231,0x141c32,'marble',.057)
    for(const y of [2.731,3.186]) d.block(0,y,0,2.383,.036,.25,gold,'metal',.061)
    label(d,side<0?5:42,0,2.744,.121,2.186,.447,0xffdb8d)
    d.at(0,0,0,Math.PI,()=>label(d,side<0?42:5,0,2.744,.121,2.186,.447,0xffdb8d))
    for(const s of [-1,1]) {
      d.block(s*1.559,0,0,.259,2.77,.343,steel,'marble',.044)
      d.block(s*1.559,.168,.163,.059,2.294,.026,0xc78659,'lamp')
      d.block(s*1.559,2.631,0,.349,.12,.371,gold,'metal',.039)
    }
  })
}

export function buildGallery(ctx) {
  const materials={...ctx.materials,glazing:rolledGlass()}
  const d=new Draft(materials,'The Royale • glazed tramway crossing')
  d.at(x,ROOF,z,0,()=>{
    catwalk(d)
    glassWalls(ctx,d)
    vault(d)
    archways(d)
  })
  d.finish(ctx.scene)
}
