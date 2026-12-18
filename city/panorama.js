import { DISTRICT } from '../render/district.js'
import { panoramaReach, panoramaNorth } from '../render/district.js'
import { Tower, pitchedWard, meridianTower, foregroundHotel, exchangeCourt, crownCompany } from './highrise.js'
import { RELIEF_GLSL, roomAtlas } from './relief.js'
import { Channel, Triangles, packedBounds } from './packed.js'
import * as THREE from 'three'
import { random, cos, sin } from './draft.js'


// World-angle coverage joins the three districts as one skyline. The same
// stochastic edge is used on the two sets of facade meshes. A turn, a dolly,
// entering the lift and stepping into the basket never exchange them at once.
const relief = /* glsl */ `
  uniform float reliefWeight;
  vec3 districtsAt(vec3 delta) {
    float distanceXZ=max(.001,length(delta.xz));
    vec2 q=delta.xz/distanceXZ;
    float vertical=smoothstep(-1.29,-.769,delta.y/distanceXZ);
    float west=smoothstep(.564,.738,-q.x);
    float east=${panoramaNorth};
    return vec3(max(east,west),0.,0.)*vertical*reliefWeight;
  }
  float drawSample() {
    return fract(52.982192*(fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))));
  }
  // Keep a last, isolated street window from burning a pinhole through
  // the sky during a crossing. Carry the shadow colours right through.
  vec3 crossLight(vec3 color,float coverage) {
    vec3 night=min(color,vec3(.017,.024,.052));
    return mix(night,color,smoothstep(.061,.871,coverage));
  }
`
const discardBase = /* glsl */ `
  #define DISTRICT_CROSSING
  float streetTransmission=1.;
  if(reliefWeight>.0001){
    vec3 mask=districtsAt(reliefPosition-cameraPosition);
    vec2 foot=abs(reliefPosition.xz-vec2(48.,-48.));
    bool ballroom=max(foot.x,foot.y)<14.&&reliefPosition.y<96.1;
    if(!ballroom){
      if(drawSample()<mask.x)discard;
      streetTransmission=1.-mask.x;
    }
  }
`

// Upper-level facade LOD. At a street corner there are only a couple of
// buildings in the view. From the loggias several hundred roofs must fit into
// a fraction of that angle. The three districts below use full relief and the
// same world axes, with window trim, haze and setbacks resolved analytically.
const vertex = /* glsl */ `
  attribute vec4 courses;
  attribute vec3 tones;
  attribute float belowCrown;
  varying float fall;
  varying vec3 world;
  varying vec2 tile;
  flat varying vec4 spec;
  flat varying vec3 paint;
  void main() {
    world=position;
    spec=courses;
    paint=tones;
    fall=belowCrown;
    tile=uv;
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
  }
`
const fragment = /* glsl */ `
  varying vec3 world;
  varying vec2 tile;
  flat varying vec4 spec;
  flat varying vec3 paint;
  varying float fall;
  ${relief}
  ${RELIEF_GLSL}
  uniform float ward;
  uniform float clock;
  float hash(vec2 p) {
    vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
    q+=dot(q,q.yxz+19.19);
    return fract((q.x+q.y)*q.z);
  }
  float cloud(vec2 p){
    vec2 t=fract(p),c=floor(p);
    t=t*t*(3.-2.*t);
    return mix(mix(hash(c),hash(c+vec2(1.,0.)),t.x),mix(hash(c+vec2(0.,1.)),hash(c+1.),t.x),t.y);
  }
  ${DISTRICT}
  float rail(vec2 p, vec2 h,vec2 q){
    vec2 offset=clamp(p+.5*q,-h,h)-clamp(p-.5*q,-h,h);
    return offset.x*offset.y/max(.0000005,q.x*q.y);
  }
  void main(){
    vec3 delta=world-cameraPosition;
    vec3 mask=districtsAt(delta);
    if(drawSample()>=mask.x)discard;
    float dist=max(.001,length(delta.xz));
    float pitch=delta.y/dist;
    vec2 q=delta.xz/dist;
    float theta=atan(q.x,-q.y);
    vec2 coord=vec2(.696*theta+.675,pitch);
    float uptown=smoothstep(-.119,.223,theta);
    float sunset=1.-smoothstep(-1.346,-.646,theta);
    vec2 a=vec2(coord.x-.87*coord.y,coord.y)*vec2(23.,39.);
    float mist=.48*cloud(a+vec2(.042*clock,12.51))+.36*cloud(a*2.43+vec2(.016*clock,1.77))+.16*cloud(a*6.47+5.);
    float wash=clamp(.6*mist+.3,0.,1.);
    float form=spec.z,seed=spec.w;
    vec2 p=clamp(tile,vec2(0.),vec2(1.))*spec.xy;
    // Derive the footprint before clamping the UV. Narrow wall returns
    // can otherwise lose their filter entirely at a silhouette.
    vec2 fw=clamp(fwidth(tile)*spec.xy,.002,2.);
    fw*=1.+.28*smoothstep(vec2(.086),vec2(.446),fw);
    vec2 b=abs(fract(p)-.5);
    float face=paint.x;
    if(form>5.5&&form<7.5){
      vec2 delta=tile-.5;
      float rho=length(delta);
      if(rho>.49)discard;
      vec3 c=form<6.5?vec3(1.32,.641,.198):vec3(1.58,.103,.018);
      float a=.066+.94*(1.-smoothstep(.271,.477,rho))+.31*(1.-smoothstep(.07,.319,rho));
      gl_FragColor=vec4(crossLight(signalGlow(c,a,paint.z,dist),mask.x),1.);
      return;
    }
    float pane=0.;
    vec3 amber=mix(vec3(1.31,.689,.277),vec3(1.47,1.055,.68),hash(vec2(55.,seed)));
    vec3 coal=vec3(.0017,.0029,.0102)*face;
    if(ward>.5&&ward<1.5)coal*=.677;
    vec3 col=coal;
    bool palace=form>9.5&&form<10.5;
    if(form==20.){
      // Brass rain hoods, travertine reveals and keyed arches on the
      // Exchange. A few adjoining rooms share a common light or blind.
      cutStone(p,spec.xy,fw,15.,face,seed,paint.y,col,amber,pane);
      vec2 room=floor(p), uv=fract(p)-.5;
      float floorLight=hash(vec2(seed*.13,room.y));
      float pair=hash(floor(vec2(room.x*.57,room.y))+seed*.77);
      float lamp=hash(room+vec2(1.3,seed));
      float latch=hash(room*1.72+seed);
      float roomLight=smoothstep(.14,.38,.32*floorLight+.33*pair+.35*lamp);
      float occupied=mix(.013,.53+.51*roomLight+.51*lamp,roomLight);
      // Desks, quiet suites and the late bar.
      float curtain=step(.61,latch)*(1.-smoothstep(-.039,.022,b.x-.079-.053*lamp));
      float blind=smoothstep(-.012,.017,uv.y-.154+.231*pair)*step(.788,lamp);
      amber=mix(amber,vec3(1.2,.298,.106),.43*max(step(.83,pair),step(.771,lamp)));
      amber=mix(amber,vec3(.37,.59,.94),.379*step(.858,latch)*step(.53,pair));
      pane*=occupied*(.664+.336*curtain)*(1.-.711*blind);
      // Temper the bloom from the high hall without blanking its windows.
      pane*=mix(.829,.987,step(1.5,spec.y));
      float near=1.-smoothstep(.066,.27,max(fw.x,fw.y));
      float arch=length(vec2(uv.x,max(.0,uv.y-.043)*1.113));
      float r=spec.y<1.5?.183:.216;
      float outer=moulding(arch,r,r+.042,fw.x+fw.y*.4)*smoothstep(-.286,-.196,uv.y);
      float inner=moulding(arch,r-.05,r-.021,fw.x+fw.y*.4)*smoothstep(-.227,-.121,uv.y);
      float post=moulding(b.x,.351,.394,fw.x);
      float flute=moulding(b.x,.439,.473,fw.x);
      float sill=moulding(uv.y,-.236,-.201,fw.y)*moulding(b.x,-.081,.26,fw.x);
      float key=moulding(b.x,-.071,.049,fw.x)*moulding(uv.y,.18,.287,fw.y);
      float spandrel=moulding(b.y,.365,.394,fw.y)+.73*moulding(b.y,.463,.48,fw.y);
      float kick=1.-smoothstep(.026,.233,length(vec2(uv.x+.019,(uv.y+.213)*1.23)));
      vec3 moon=vec3(.029,.057,.149)*(.34+.621*face);
      vec3 aureole=vec3(.451,.142,.035)*(.46+.53*occupied);
      col*=1.-near*(.589*flute+.281*outer+.232*post);
      col+=near*moon*(.353*outer+.714*post*step(0.,uv.x)+.218*flute+.39*sill+.174*spandrel);
      col+=near*aureole*(.18*inner+.137*key+.239*sill+.022*spandrel+.21*kick);
    }else if(form==21.){
      // Arcaded parapet. The grooves return diagonally into a broken fan.
      float aa=max(fw.x,fw.y);
      float flute=moulding(b.x,.203,.306,fw.x);
      float lip=moulding(tile.y,.802,.915,fw.y);
      float key=moulding(tile.y+.791*b.x,.708,.783,aa);
      float tail=moulding(tile.y-.791*b.x,-.067,.013,aa);
      float taper=smoothstep(-.217,.791,tile.y);
      col=vec3(.007,.013,.038)*face*(.532+.477*tile.y);
      col+=vec3(.016,.045,.096)*face*(.423*lip+.216*flute+.071*taper);
      col+=vec3(.199,.092,.034)*(.181*tail+.164*key+.19*lip+.081*flute)*taper;
    }else if(form==22.){
      // Each of the eagle's folded facets gets a different grazing light.
      float goldLevel=clamp(paint.z,0.,2.);
      float thin=1.-smoothstep(.251,1.027,max(fw.x,fw.y));
      float stria=cloud(vec2(13.47*world.y+5.89*world.x,16.48*world.z-11.*world.y));
      float line=cloud(vec2(2.47*world.y+1.89*world.x,1.48*world.z-2.17*world.y));
      float bead=moulding(tile.y,.88,.984,fw.y);
      float glint=pow(max(0.,1.-abs(tile.x*2.-1.)),2.);
      float roll=.71*line+.29*stria;
      float light=goldLevel*(.46+.45*roll+.497*glint+.34*bead*thin);
      vec3 aged=mix(vec3(.56,.217,.067),vec3(.107,.238,.291),smoothstep(.56,.811,roll));
      col=vec3(.006,.012,.032)*face+aged*light*light;
      amber=mix(vec3(.95,.46,.179),vec3(1.31,1.036,.761),smoothstep(.627,1.141,light));
      pane=light*(.068+.143*light+.091*glint);
    }else if(form==23.){
      col=vec3(.147,.043,.012);
      amber=vec3(1.731,.89,.227);
      pane=.837+.211*tile.y;
    }else if(form==24.){
      // The Meridian's observatory. Etched chevrons, a slender transom,
      // and the pair of bronze bars framing each opal-glass light.
      cutStone(p,spec.xy,fw,17.,face,seed,paint.y,col,amber,pane);
      float near=1.-smoothstep(.12,.45,max(fw.x,fw.y));
      float mullion=moulding(b.x,.208,.253,fw.x);
      float transom=moulding(tile.y,.29,.36,fw.y);
      float chevron=moulding(tile.y+.54*b.x,.721,.806,fw.x*.54+fw.y);
      float metal=max(transom,mullion);
      pane*=1.-near*(metal*.76+(1.-metal)*.36*chevron);
      col+=near*(.39*metal+.58*chevron)*vec3(.101,.055,.034);
    }else if(form>10.5){
      cutStone(p,spec.xy,fw,form,face,seed,paint.y,col,amber,pane);
      // The hills don't go dark one room at a time. Group the quieter
      // floors into suites and leave office stairs visible between them.
      if(form==11.||form==19.){
        vec2 room=floor(p);
        float wing=hash(vec2(floor(.593*room.x)+seed,room.y*.213));
        float wardLight=hash(vec2(seed*.374,room.y));
        float shaft=hash(vec2(seed*.47,room.x));
        float distant=smoothstep(.129,.743,max(fw.x,fw.y));
        float floorOpen=smoothstep(.159,.39,.274*shaft+.473*wing+.253*wardLight);
        float sky=step(.854,shaft)*step(.638,wardLight);
        float dusk=step(.841,wing);
        amber=mix(amber,vec3(1.2,.249,.063),dusk*.819);
        amber=mix(amber,vec3(.337,.612,1.03),sky*.843);
        pane*=mix(.133+floorOpen*(.503+.796*wing+.214*wardLight),.878,distant);
        col+=vec3(.007,.016,.064)*smoothstep(.31,.441,b.x)*(.26+.37*face)*(1.-distant);
        // Runs of pale clerestories below the roof, quieter recessed
        // floors down the shaft. A sloping wash catches the high piers.
        float upper=smoothstep(.514,.985,tile.y);
        float litSide=upper*(.47+.53*face)*smoothstep(.07,.86,shaft);
        col+=vec3(.047,.016,.013)*litSide*(.27+.546*wing)*(1.-distant);
        pane*=1.-.414*step(.821,shaft)*smoothstep(3.,9.,spec.y)*(1.-distant);
        amber=mix(amber,vec3(.459,.708,1.137),step(.886,wing)*step(.519,shaft)*.671);
        amber=mix(amber,vec3(1.29,.71,.413),distant);
      }else if(form>11.16&&form<11.43){
        // A few suites behind the glazed lantern are dark. Hold the mean
        // intensity once the windows collapse to a single light.
        vec2 room=floor(p);
        float floorLight=hash(vec2(seed*.71,room.y));
        float wing=hash(vec2(seed+floor(room.x*.619),room.y));
        float quiet=1.-smoothstep(.119,.361,.693*wing+.307*floorLight);
        float fade=1.-smoothstep(.151,.633,max(fw.x,fw.y));
        pane*=1.+fade*(.12*floorLight-.794*quiet);
        amber=mix(amber,vec3(.854,.641,.764),step(.834,wing)*.57);
      }
    }else if((form>.5&&form<1.5)||palace){
      vec2 block=floor(p);
      float x=hash(block+vec2(seed,31.167));
      float stripe=hash(vec2(seed,block.y));
      float brace=smoothstep(.013,.114,min(tile.x,1.-tile.x));
      if(ward>.5&&ward<1.5){
        float district=hash(vec2(seed,block.x));
        float scarlet=step(.86,district)*smoothstep(.61,.824,x);
        float ruby=.138*stripe+.237*district+.383*scarlet;
        amber=mix(amber,vec3(1.15,.306,.134),ruby)+vec3(.088,.017,.012)*scarlet;
      }
      float bright=mix(.652,1.197,x)*mix(.757,1.216,stripe);
      float shade=step(paint.y,x)*.932+.068;
      vec2 width=vec2(.118+.03*hash(vec2(seed,2.17)),.19+.046*stripe);
      if(ward<.5)width*=vec2(1.06,1.17);
      if(ward>.5&&ward<1.5)width*=vec2(.821,.886);
      float lights=rail(fract(p)-.5,width,fw);
      float l2=rail(fract(p)-.5,width+vec2(.078,.034),fw);
      float crowd=smoothstep(.53,1.46,max(fw.x,fw.y));
      lights=mix(lights,4.*width.x*width.y,crowd);
      float glint=bright*shade*brace;
      glint=mix(glint,.93*(1.-.932*paint.y)*brace,smoothstep(.29,.84,max(fw.x,fw.y)));
      col+=vec3(.003,.004,.016)*smoothstep(.428,.494,b.x)*brace;
      col*=mix(.531,1.,brace);
      col+=vec3(.086,.026,.012)*l2*glint;
      pane=lights*glint;
      if(palace){
        float corner=smoothstep(.08,.176,min(tile.x,1.-tile.x));
        float wall=step(.825,hash(vec2(seed*1.061,block.x+.177)));
        float channel=smoothstep(.351,.45,b.x);
        float edgeWindow=smoothstep(.015,.096,min(tile.y,1.-tile.y));
        float fade=mix(.161,1.,corner)*(1.-.79*wall);
        float litStrip=step(.837,hash(vec2(block.x*2.635,seed)));
        pane*=fade*(1.-.468*litStrip*(1.-edgeWindow));
        col*=mix(.371,1.,corner);
        col+=vec3(.002,.004,.017)*channel*(.358+.612*wall);
      }
    }else if(form>1.5&&form<2.5){
      float wick=.31+.69*pow(clamp(1.-tile.y,0.,1.),1.615);
      pane=wick*(1.-.37*smoothstep(.25,.46,b.x));
      amber=mix(vec3(1.378,.802,.332),vec3(.57,.129,.038),smoothstep(.16,.898,tile.y));
    }else if(form>2.5&&form<3.5){
      pane=.84+tile.y*.21;
    }else if(form>3.5&&form<4.5){
      float arch=smoothstep(.06,.112,min(tile.x,1.-tile.x));
      vec2 cut=abs(fract(p)-.5);
      float frame=rail(fract(p)-.5,vec2(.168,.329),fw);
      float door=1.-smoothstep(.154,.17,length(vec2(cut.x,max(0.,fract(p).y-.646))));
      float bar=smoothstep(.013,.03,abs(cut.y-.157))*smoothstep(.011,.028,cut.x);
      pane=frame*door*arch*bar*(.24+.76*step(.122,hash(floor(p)+seed)));
      col+=vec3(.007,.009,.026)*(1.-smoothstep(.003,.009,abs(cut.y-.379)));
      col+=vec3(.004,.008,.022)*smoothstep(.19,.455,cut.x);
    }else if(form>7.5&&form<8.5){
      // Brass arcade with dark ribs, lamp niches and an overhanging cornice.
      float wick=pow(clamp(1.-tile.y,0.,1.),1.667);
      float ribs=1.-smoothstep(.173,.281,b.x);
      float arch=1.-smoothstep(.606,.698,tile.y+.523*b.x);
      float side=smoothstep(.012,.157,min(tile.x,1.-tile.x));
      pane=side*(.053+.33*wick+.683*ribs*arch+.346*ribs*wick);
      amber=mix(vec3(1.277,.664,.227),vec3(.477,.108,.042),smoothstep(.203,.765,tile.y));
    }else if(form>8.5){
      // Riveted girder between escarpments. The lower edge is framed by
      // short lit braces, leaving actual sky visible between the piers.
      float w=abs(fract(p.x)-.5);
      float rib=1.-smoothstep(.036,.071,abs(tile.y-.116));
      col=vec3(.008,.012,.029)+vec3(.012,.011,.023)*rib;
      col+=vec3(.001,.004,.017)*smoothstep(.401,.482,w);
      pane=.049*step(.956,tile.y);
    }else if(form>4.5){
      col+=vec3(.009,.011,.036)*(1.-tile.y);
      col+=vec3(.007,.009,.024)*smoothstep(.38,.473,b.x);
    }
    // The far terraces have separate night shifts. Pick out only some
    // long rows of lamps in ivory and let the rest recede to copper.
    if((form==12.||form==16.||form==17.||form==3.)&&spec.x>=3.){
      float household=hash(vec2(seed*.397,6.187));
      float remote=smoothstep(158.,247.,dist);
      float trim=remote*(1.-smoothstep(.137,.711,household));
      pane*=1.-.624*trim;
      amber=mix(amber,vec3(1.217,.453,.196),.413*trim);
    }
    col=district(col,paint,form==20.?15.:form,seed,tile,pane,amber,dist,theta,pitch,fall,mist,world);
    gl_FragColor=vec4(crossLight(col,mask.x),1.);
    #include <colorspace_fragment>
  }
`

// Resolve the visible samples of each urban district before calculating
// its windows, mouldings, fog and reflections. This pass shares the full
// mesh, projected silhouettes, beacon edges and transition pattern.
const panoramaDepth = /* glsl */ `
  varying vec3 world;
  varying vec2 tile;
  flat varying vec4 spec;
  ${relief}
  void main(){
    if(drawSample()>=districtsAt(world-cameraPosition).x)discard;
    if(spec.z>5.5&&spec.z<7.5&&length(tile-.5)>.49)discard;
    gl_FragColor=vec4(0.);
  }
`

class PanoramicDistrict {
  constructor(name,ward,eye,aim,fov) {
    const forward=new THREE.Vector3().subVectors(aim,eye).normalize()
    this.pitch=Math.asin(forward.y)
    this.eye=eye
    this.forward=forward.setY(0).normalize()
    this.right=new THREE.Vector3(-forward.z,0,forward.x)
    this.focal=960/Math.tan(fov*Math.PI/360)
    this.position=new Channel()
    this.uv=new Channel()
    this.spec=new Channel()
    this.tones=new Channel()
    this.drop=new Channel()
    this.layers=[]
    this.name=name
    this.ward=ward
    this.rand=random(7851+ward*23431)
  }
  // The two viewing porches, mirrors and boarding area all lie within
  // this prism. Test its farthest corner against each wall before the wall
  // enters the buffer. Keep silhouettes and all partially visible returns.
  seenFromTerrace(p,q,r) {
    const u=q[0]-p[0],v=q[1]-p[1],w=q[2]-p[2]
    const x=r[0]-p[0],y=r[1]-p[1],z=r[2]-p[2]
    const nx=w*y-v*z,ny=u*z-w*x,nz=v*x-u*y
    const dx=(nx<0?-26.771:24.391)-p[0]
    const dy=(ny<0?88.01:106.51)-p[1]
    const dz=(nz<0?-26.173:19.331)-p[2]
    return nx*dx+ny*dy+nz*dz>=-.0001
  }
  // Submit intact blocks from front to back, without sorting every frame.
  // The three wards are opaque, including the inset windows.
  orderAt(p){
    this.close?.(false)
    this.close=undefined
    const j=Math.min(83,Math.floor(Math.sqrt(p.x*p.x+p.z*p.z)/13.14))
    return this.layers[j]||(this.layers[j]=new Triangles())
  }
  // Specify a surveyed sightline and actual horizontal distance in metres.
  // The builder unprojects it to the tower's site, then works in three axes.
  site(u,v,distance) {
    const y=960-v,s=sin(this.pitch),c=cos(this.pitch)
    const step=distance/(this.focal*c-y*s)
    const height=(this.focal*s+y*c)*step
    const p=this.eye.clone().addScaledVector(this.forward,distance)
      .addScaledVector(this.right,step*(u-540))
    p.y+=height
    return {p,step}
  }
  tower(u,v,distance,angle=0,blackout=.123,power=.976) {
    const {p,step}=this.site(u,v,distance)
    const seed=3+this.rand()*653
    const yaw=Math.atan2(p.x,-p.z)
    // An entire block belongs to a ward. Do not cut through a building
    // when the spectator passes from one loggia to its neighbour.
    if(!this.fold&&((this.ward===0&&(yaw< -1.039||yaw>.233))||
       (this.ward===1&&(yaw<.077||yaw>1.047))||
       (this.ward===2&&(yaw< -2.39||yaw>-.998))))return ()=>{}
    const right=this.right,forward=this.forward,order=this.orderAt(p)
    const along=cos(angle)*step,away=sin(angle)*step
    const place=(i,r,y,offset)=>{
      const x=i===0?r:i===2?-r:0,z=i===1?r:i===3?-r:0
      const dx=along*(offset+x)-away*z,dz=away*(offset+x)+along*z
      return [p.x+dx*right.x+dz*forward.x,p.y-y*step,p.z+dx*right.z+dz*forward.z]
    }
    const face=(quad,columns,rows,kind,light,side)=>{
      const i=this.position.length/3
      for(const point of quad){
        this.position.triple(point[0],point[1],point[2])
        this.tones.triple(side,blackout,light*power)
        this.drop.one(Math.max(0,p.y-point[1]))
        this.spec.quad(columns,rows,kind,seed)
      }
      order.push(i,i+1,i+2,i,i+2,i+3)
      this.uv.square()
    }
    // The roof above a terrace may overhang its support. Keep all faces
    // there, including the underside seen by someone looking steeply up.
    // Only elide hidden planes when the next course closes the footprint.
    let previous
    const close=sealed=>{
      if(!previous)return
      const {top,bottom,width,upperWidth,columns,rows,kind,light,offset}=previous
      const lo=[],hi=[]
      for(let s=0;s<4;s++) {
        hi.push(place(s,upperWidth/2,top,offset))
        lo.push(place(s,width/2,bottom,offset))
      }
      const shut=sealed||lo[0][1]<88.01
      for(let s=0;s<4;s++) {
        const t=(s+1)%4
        if(shut&&!this.seenFromTerrace(hi[s],hi[t],lo[t]))continue
        face([hi[s],hi[t],lo[t],lo[s]],columns,rows,columns?kind:0,light,[1.42,.79,.883,1.73][s])
      }
      if(!shut||hi[0][1]<106.51)face(hi,0,0,0,0,4.73)
    }
    this.close=close
    // Main office and service wings can share a site. Account for both
    // axes when deciding whether one footprint covers another.
    const band=(top,bottom,width,columns=0,rows=0,kind=1,light=1,upperWidth=width,offset=0)=>{
      if(previous){
        const t=(previous.bottom-top)/(bottom-top)
        const span=previous.width+2*Math.abs(previous.offset-offset)
        close(t>=0&&t<1&&upperWidth+(width-upperWidth)*t>=span)
      }
      previous={top,bottom,width,columns,rows,kind,light,upperWidth,offset}
    }
    return band
  }
  // Members of the elevated railways beneath the west window have physical
  // depth. Their bulbs move with the same projected route when viewed from
  // either side of the room, through the glass or from the adjacent terrace.
  beam(x0,y0,x1,y1,d,width,depth=width,kind=0) {
    const {p:a,step}=this.site(x0,y0,d)
    const b=this.site(x1,y1,d).p
    const edge=b.clone().sub(a).normalize()
    const normal=edge.cross(this.forward).normalize().multiplyScalar(width*step*.5)
    const dz=this.forward.clone().multiplyScalar(depth*step*.5)
    const corner=(p,i)=>p.clone().addScaledVector(normal,i<2?1:-1).addScaledVector(dz,i===0||i===3?-1:1)
    const lo=Array.from({length:4},(_,i)=>corner(a,i))
    const hi=Array.from({length:4},(_,i)=>corner(b,i))
    for(let i=0;i<4;i++){
      const j=(i+1)%4,base=this.position.length/3
      for(const p of [lo[i],hi[i],hi[j],lo[j]]){
        this.position.triple(p.x,p.y,p.z)
        this.tones.triple(i===0?2:.719,.9,.61)
        this.spec.quad(Math.max(1,Math.round(a.distanceTo(b)/step/12)),1,kind,9)
        this.drop.one(0)
      }
      this.orderAt(a).push(base,base+1,base+2,base,base+2,base+3)
      this.uv.square()
    }
  }
  bulb(x,y,d,r,red=false,power=1) {
    const {p,step}=this.site(x,y,d)
    const base=this.position.length/3
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]) {
      const q=p.clone().addScaledVector(this.right,(u-.5)*r*step)
      q.y+=(v-.5)*r*step
      this.position.triple(q.x,q.y,q.z)
      this.tones.triple(1,0,power)
      this.drop.one(0)
      this.spec.quad(0,0,red?7:6,1)
      this.uv.pair(u,v)
    }
    this.orderAt(p).push(base,base+1,base+2,base,base+2,base+3)
  }
  finish(ctx) {
    this.close?.(false)
    this.close=undefined
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',this.position.attribute(3))
    g.setAttribute('uv',this.uv.attribute(2))
    g.setAttribute('courses',this.spec.attribute(4))
    g.setAttribute('tones',this.tones.attribute(3))
    g.setAttribute('belowCrown',this.drop.attribute(1))
    const Type=this.position.length>65535*3?Uint32Array:Uint16Array
    const order=new Type(this.position.length/2)
    let cursor=0
    for(const layer of this.layers)if(layer){
      order.set(layer.view(),cursor)
      cursor+=layer.length
    }
    g.setIndex(new THREE.BufferAttribute(order,1))
    packedBounds(g)
    const shader=new THREE.ShaderMaterial({
      uniforms:{ward:{value:this.ward},clock:{value:0},apartments:{value:roomAtlas()}},vertexShader:vertex,fragmentShader:fragment,
      toneMapped:false,side:THREE.DoubleSide
    })
    const mesh=new THREE.Mesh(g,shader)
    mesh.name=this.name
    mesh.visible=false
    ctx.scene.add(mesh)
    return mesh
  }
}

function blocks(a,u,v,d,w,light=1,form=0) {
  const r=a.rand
  const b=a.tower(u,v,d,(r()-.5)*1.039,.167+r()*.224,light)
  const h=w*(.313+.469*r())
  const rows=Math.floor(3+r()*6)
  const cols=Math.floor(3+r()*4)
  const cap=.5+.5*sin(u*.417+v*.109+d*.21)
  if(form===1&&cap>.563) {
    b(-h*1.114,-h*.145,w*.041)
    b(-h*.148,h*.174,w*.215,4,1,2,.63,w*.074)
    b(h*.173,h*.244,w*.289,3,1,3,.624)
    b(h*.241,h*.719,w*.411,3,1,1)
    b(h*.717,h*1.24,w*.58,cols,2,1,.847)
  } else if(form===0&&cap<.395){
    b(-h*.158,h*.193,w*.307,3,1,2,.643,w*.111)
    b(h*.193,h*.487,w*.385,3,1,1)
    b(h*.487,h*.615,w*.514,4,1,3,.727)
    b(h*.615,h*1.24,w*.63,cols,2,1,.841)
  } else if(form===0) {
    b(-h*.674,h*.58,w*.224,0,0,0,0,w*.011)
    b(h*.072,h*.264,w*.129,4,1,3,.948,w*.081)
    b(h*.566,h*.704,w*.319,5,1,3,.813)
    b(h*.704,h*1.24,w*.518,cols-1,2,1)
  } else if(form===1) {
    b(-h*.31,h*.41,w*.354,3,1,1,.537,w*.283)
    b(h*.41,h*1.24,w*.615,cols,2,1)
  } else {
    b(-h*.916,h*.176,w*.033)
    b(h*.172,h*.536,w*.383,3,1,2,.589,w*.294)
    b(h*.526,h*1.236,w*.513,cols-1,1,1)
  }
  b(h*1.212,h*1.36,w*.78,6,1,5)
  b(h*1.36,h*1.36+w*1.647,w*(.731+.137*cap),cols,rows)
  const bottom=Math.max(h*1.36+w*5.437,(98.415/a.site(u,v,d).step)+962-v)
  const stretch=bottom-(h*1.36+w*1.647)
  const belly=h*1.36+w*1.647
  const neck=Math.min(stretch*.677,w*1.86)
  b(belly,belly+neck,w,cols+1,Math.ceil(rows*neck/(w*1.647)),1,.851)
  b(belly+neck,bottom,w*1.479,cols+3,Math.ceil(rows*(stretch-neck)/(w*1.647)),1,.493)
}

function humidNight(a) {
  const r=a.rand
  // A silt bank, a low industrial island and the telegraph exchange.
  // Tie the distant lights to those contours so the horizon never
  // becomes an uninterrupted dotted line behind the nearer crowns.
  const hummock=(u,p,d)=>Math.exp(-(((u-p)/d)**2))
  const quay=u=>7.3*sin(.013*u-.7)+5.2*cos(.032*u)+
    11.*hummock(u,758,91)+18.*hummock(u,1047,77)-
    13.8*hummock(u,894,38)-16.31*hummock(u,651,47)
  const lantern=x=>.392+.531*hummock(x,681,73)+.568*hummock(x,918,57)+
    .218*cos(.041*x)+.263*hummock(x,1112,81)
  for(let layer=0;layer<10;layer++) {
    const d=779-layer*73
    const budget=layer<4?186:105
    for(let i=0;i<budget;i++){
      const u=-1384+(i+r())*4198/budget
      const w=(8.9+.369*layer**2)*(1+r()*.951)
      const v=990+quay(u)*(1.-layer*.081)+layer*2.11+layer**2*(5.386+2.39*r())+(r()-.48)*w*3.63+13.6*sin(.011*u)+9.14*cos(.053*u-.819*layer)
      if(Math.abs(u-848)<w*.547+87&&v<1411&&layer>6)continue
      if(layer>=8&&u>643&&u<1134&&v>1271)continue
      blocks(a,u,v,d+43*r(),w,1.142,Math.floor(3*r()))
    }
  }
  for(let i=0;i<1129;i++){
    const x=2986*r()-508
    const y=984+quay(x)+.89*sin(.0293*x)+24.63*r()**1.57
    a.bulb(x,y,424+r()*181,1.19+r()*3.13,false,Math.max(.013,lantern(x))*(.213+r()*.39))
  }
  // Pinpricks on the more distant escarpment are interspersed with almost
  // unlit stacks. Their density follows the topography of the low roof line.
  for(let i=0;i<433;i++){
    const x=324+r()*1484,d=359+63*r(),y=989+quay(x)+32.4*(r()-.61)+4.1*cos(x*.023)
    if(i<118){
      const stack=a.tower(x,y+2+r()*9,d,.13+r()*.251,.16,.481)
      stack(-3,2,2.313,1,1,3,.861)
      stack(1,41,3.2+6.1*r(),3,9,1,.611)
      stack(41,631,12,4,108,1,.381)
    }else a.bulb(x,y,d,1.37+r()*2.98,false,Math.max(.09,lantern(x))*(.171+r()*.349))
  }
  for(const [u,v,w,d] of [[1203,1041,45,181],[1318,961,49,161],[1629,1113,88,186],[1861,953,46,222],[2019,1072,97,147],[1445,1232,99,132],[1758,1163,76,159],[1112,1043,35,177],[1721,1002,43,162],[1914,1427,186,102]])blocks(a,u,v,d,w,1.138,0)
  // A flat, five-window lantern and two dark shoulders form a solitary
  // silhouette between the music stand and the softer horizon.
  const b=new Tower(a,849.75,82,-.782,.001,1.412,1285)
  b.step(1096,1142,1.47,1,1,18)
  b.step(1123,1127,2.7,1,1,16,.78)
  b.step(1137,1174,24,3,1,12,2.061,3.19)
  b.step(1152,1155,13.9,1,1,16,1.161,12.8)
  b.step(1174,1206,29,3,1,18,1,19)
  b.step(1207,1211,36,6,1,17,.861)
  b.step(1211,1236,51,6,1,18,.826,39)
  b.trim(1234,1238,66)
  b.octagon(1237,1277,94,16,4,2,11.26,1.488,.881,2)
  b.octagon(1276,1282,131,21,8,1,14,.8)
  b.octagon(1281,1397,136,21,4,5,11.26,1.55,1,1)
  for(const s of [-1,1]){
    const x=s*70
    b.box(1373,1402,x-13,-57,x+13,53,2,1,17,.957,.792,6)
  }
  b.octagon(1397,1404,193,27,14,1,14,.714)
  b.octagon(1403,1836,192,28,5,17,11.26,1.328,1,1)
  b.octagon(1834,2194,217,37,6,14,11.26,.84,1,1)
  // Four short, copper-tipped piers carry the dark lantern floor. Keep
  // them below the beacon so the reference to the horizon stays clear.
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=s*44,z=t*43
    b.box(1224,1291,x-5,z-5,x+5,z+5,1,1,13,.818,1,1)
    b.box(1217,1233,x-6,z-6,x+6,z+6,1,1,22,.841,.19,1)
  }
  b.octagon(1392,1399,164,19,11,1,17,.793)
  b.octagon(1453,1466,198,31,13,1,21,.652)
  const edge=new Tower(a,1121,63,-.581,.185,1.123,1584)
  edge.step(1337,1398,14,1,1,18,0,1)
  edge.step(1398,1433,79,4,1,18)
  edge.step(1433,1536,119,4,3,11.26,1.044)
  edge.trim(1533,1545,163)
  edge.step(1544,2194,169,6,21,11.26,.956)
  edge.step(1389,1407,47,4,1,13,1,24)
  edge.trim(1423,1435,88,true,.618)
  edge.ribs(1421,1544,119,[.041,.944],5.32,9.21,true)
  edge.box(1461,1644,44,-69,89,-34,2,6,19,.843,1,2)
  edge.box(1437,1467,51,-64,79,-43,2,1,12,.851,.414,2)
  edge.box(1541,1806,-86,61,-46,92,1,8,11,.937,1,1)
  edge.box(1496,1548,-82,66,-51,86,1,1,13,.676,.571,1)
  const farEdge=a.tower(1085,1002,192,.022,.229,.756)
  farEdge(-37,21,11,0,0,0,0,1)
  farEdge(21,86,24,4,2,1)
  farEdge(86,643,41,4,43,1)
  // A staggered belt of rooftop pinnacles, each with a dark sleeve
  // between its pale lamp and its occupied floors.
  for(const [u,y,d,w,k] of [
    [781,947,219,17,1],[851,963,224,15,0],[914,1039,212,15,1],
    [898,965,306,9,1],[973,1086,173,19,1],[954,1117,153,27,0],
    [887,1078,162,25,0],[760,1162,157,21,1],[981,1293,107,26,1],
    [730,1003,198,11,0],[1011,1018,185,12,1],[926,1074,177,17,1]
  ]){
    const t=a.tower(u,y,d,.117,.267,y>1250?.591:.816)
    t(-w*.403,.11*w,w*.051)
    t(0,.44*w,.317*w,4,1,k?12:18,1.047,.07*w)
    t(.43*w,.511*w,.469*w,4,1,3,1.211)
    t(.51*w,.91*w,.536*w,4,1,18,.685)
    t(.89*w,1.16*w,.773*w,5,1,17,.783,.589*w)
    t(1.14*w,1.92*w,w,3,2,1,.791)
    t(1.91*w,2.73*w,1.13*w,4,3,11,.569)
    t(2.71*w,637,1.36*w,4,Math.ceil(624/(w*.37)),1,.448)
  }
  blocks(a,989,1087,231,23,.53,2)
  blocks(a,1011,1182,192,26,.541,2)
  blocks(a,943,1013,292,16,.534,2)
  blocks(a,1024,981,224,16,.997,0)
  blocks(a,960,1026,203,18,.852,2)
  blocks(a,1061,1147,176,31,.607,2)
}

function crownDistrict(a) {
  const r=a.rand
  // Keep wide shots populated well beyond the narrow portrait composition.
  for(let i=0;i<204;i++){
    const u=-1360+r()*4155
    if(u>156&&u<1468)continue
    const d=249+r()*387,w=27+56*r()
    const v=Math.max(126,751-u*.359)+(656-d)*.773+209*r()
    blocks(a,u,v,d,w,.693+.261*r(),i%3)
  }
  crownCompany(a)
  meridianTower(a)
  foregroundHotel(a)
  exchangeCourt(a)
  for(const [x,y,d,g] of [[278,1094,75,.726],[393,1168,64,.762],[548,1531,85,.973],[814,1372,64,.862],[914,1488,73,.746],[311,1401,47,.764]]) {
    const stairs=a.tower(x,y,d,.173,.203,g)
    stairs(-28,13,31,2,1,1)
    stairs(13,68,79,4,2,1)
    stairs(68,246,129,5,6,1)
    stairs(246,1051,178,8,29,1)
  }
}

function westernLights(a) {
  const r=a.rand
  const dip=x=>26.1*Math.exp(-(((x-393)/52)**2))+18.4*Math.exp(-(((x-591)/61)**2))
  for(let i=0;i<184;i++) {
    const u=-484+2074*r(),d=147+536*r()
    const y=972+(.49-r())*103+(756-d)*.148+dip(u)
    blocks(a,u,y,d,13+26*r(),.697+.983*r(),Math.floor(3*r()))
  }
  for(const [u,y,w] of [[388,949,43],[410,966,39],[309,959,46],[693,962,39],[723,981,26],[579,994,36]])blocks(a,u,y,341,w,1,2)
  // A dark blue pinnacle rises clear of the more distant apartment roofs.
  a.rand=random(17311)
  for(const [x,v,d,w] of [[388,908,368,22],[412,924,393,24],[692,925,354,19]]) {
    const pin=new Tower(a,x,d,-.071,.391,.667,914)
    pin.step(v-5.1,v+8,1.106)
    pin.step(v+1.3,v+4.53,3.441,1,1,16,2.316,.872)
    pin.step(v+4,v+16,w*.447,1,1,18,1,1.61)
    pin.step(v+15,v+44,w*.638,2,2,13,.74)
    pin.step(v+42,v+121,w*.891,3,5,19,.381)
    pin.step(v+121,1462,w,3,23,19,.477)
  }
  a.rand=r
  const b=new Tower(a,497,238,.057,.285,1.371,927)
  b.step(842,858,1.067)
  b.step(851,863,16,3,1,18,1,.067)
  b.step(863,870,22,3,1,18)
  b.step(869,882,27,3,1,11.26,1.836)
  b.step(882,892,29,3,1,18)
  b.step(892,906,33,3,1,11.26,1.781)
  b.step(906,914,37,3,1,13,1,34)
  b.step(914,938,53,4,2,11,1.148)
  b.box(909,917,-24,16,-16,23,1,1,17,1.47,.117)
  b.box(908,917,17,-24,23,-17,1,1,17,1.46,.128)
  b.step(937,959,56,4,2,11,1.113)
  b.step(958,1231,58,4,19,11,.926)
  b.box(863,941,-17,-18,-12,-14,1,1,18)
  b.trim(886,894,31,true,1.01)
  b.trim(953,961,61)
  b.ribs(926,1094,57,[.013,.964],3.787,4.781)
  for(const s of [-1,1]){
    const x=28*s,z=-x,r=s<0?968:941
    b.box(r,1136,x-12,z-12,x+12,z+12,2,13,19,.952,1,2)
    b.box(r-16,r+2,x-10,z-10,x+10,z+10,2,1,12,1.178,.569,2)
    b.box(r-34,r-15,x-3,z-3,x+3,z+3,1,1,18,.471,.217,1)
  }
  const c=new Tower(a,494,152,.173,.367,.957,1012)
  c.box(1017,1043,-71,-55,69,56,6,1,11,.968,1,6)
  c.box(1042,1357,-72,-57,78,63,5,16,19,.591,1,4)
  c.box(994,1009,-57,-21,-36,-2,1,1,12,2.269,.031)
  c.box(1004,1014,-56,-17,-39,-4,1,1,16,2.183,.046)
  c.box(1008,1161,-62,-28,-32,2,1,1,13,.417)
  c.box(1011,1167,-29,-52,44,-15,2,1,18)
  c.box(986,1019,37,-14,62,23,2,2,19,.86,1,3)
  c.box(978,988,39,-11,59,19,3,1,17,1.109,.712,3)
  c.box(971,979,44,-5,54,12,1,1,18,1,.537,2)
  for(let i=0;i<137;i++){
    const x=159+r()*678,d=143+247*r(),w=11+r()*22
    const h=935+r()*109+Math.max(0,198-d)*.616+dip(x)
    blocks(a,x,h,d,w,.829+1.017*r(),i%3)
  }
  for(const [d,start,end,level] of [[78,-231,1240,1241],[105,-206,1240,1165],[126,-206,1240,1141]]){
    a.beam(start,level,end,level,d,14,11,9)
    a.beam(start,level-9,end,level-9,d,2.46,14)
    for(let j=0;j<13;j++) {
      const x=start+j*118
      a.beam(x,level+6,x,level+721,d,17,16)
      // Land each brace inside the upright on its own side of the web.
      a.beam(x+4.2,level+39,x+49,level+7,d,7,5)
      if(j)a.beam(x-4.2,level+39,x-49,level+7,d,7,5)
    }
  }
  const signal=(x,y,d,r,red=false,intensity=1)=>{
    const deck=d===78?1241:d===105?1165:1141
    // Red markers are fixed to the near flange. Their feet clear the
    // neighbouring signal standards even where the projected lights cross.
    const line=red?d-.143:d
    a.beam(x,y+2,x,deck,line,2.15,2.16)
    a.beam(x,deck-12,x,deck,line,4.17,4.17)
    a.bulb(x,y,line-.071,r,red,intensity)
  }
  for(let i=-19;i<=19;i++){
    signal(505+36*i,1196,78,9.49,false,.86)
    signal(505+36*i+8*(r()-.5),1126+15*(r()-.5),105,9.8+r()*6.43,false,.818+r()*.418)
    signal(504+33*i+11*r(),1105+14*(r()-.5),126,5.34+r()*3.71,true,.454+r()*.716)
    if(i%3===0)signal(478+37*i,1114+8*r(),126,6.69,false,.951)
  }
  // Buildings at each abutment and behind the rows of drop lights.
  for(const [x,y,d,w] of [[-215,1062,81,146],[1227,1057,83,146],[215,1014,159,48],[818,1009,142,71],
    [546,1032,186,78],[746,980,238,48],[349,1028,183,64],[513,1030,231,48],[602,1049,171,53]]) {
    blocks(a,x,y,d,w,.981,1)
  }
}

// Along the south return of West Quay the railway disappears behind the
// rising print district. The first four roof axes coincide with their full
// city counterparts, so the corner retains the same profile on foot or aloft.
function westQuay(a) {
  const stream=a.rand,fold=a.fold
  a.rand=random(82047)
  a.fold=true
  const c=cos(a.pitch),s=sin(a.pitch)
  for(const [x,z,h,width,roof,turn] of [
    [-347,453,295,34,1,.15],[-264,325,254,27,0,-.23],
    [-332,395,216,22,2,-.43],[-229,265,177,22,1,-.12],
    [-193,263,170,16,2,-.2],[-336,359,221,24,3,.03],
    [-405,388,234,28,0,.244],[-294,310,189,22,1,-.32],
    [-127,188,145,18,2,.207],[-153,185,151,17,0,-.05],
    [-189,210,148,15,3,.39],[-228,235,139,22,2,-.16],
    [-393,307,160,22,1,.34],[-371,330,168,25,0,-.047],
    [-267,229,129,18,3,.058],[-183,156,146,17,1,-.42],
    [-172,137,114,13,2,.11],[-128,101,111,13,0,-.34],
    [-94,106,99,11,1,-.24],[-129,123,104,14,3,.283],
    [-83,89,94,11,2,-.43],[-95,69,96,12,3,.31],
    [-71,61,84,13,0,-.36],[-72,49,81,9,1,-.416]
  ]) {
    const dx=x-a.eye.x,dz=z-a.eye.z,dy=h-a.eye.y
    const d=dx*a.forward.x+dz*a.forward.z,t=dx*a.right.x+dz*a.right.z
    const k=a.focal/(d*c+dy*s)
    const u=540+t*k,v=960-(dy*c-d*s)*k
    const story=3.18+.641*a.rand(),bay=1.87+.223*a.rand()
    const b=a.tower(u,v,d,turn,.125+.163*a.rand(),.942+.773*a.rand())
    // A narrow lighthouse, a hipped gallery, a dark mechanical penthouse
    // and an arc of clerestory lights. These courses descend from the finial.
    const course=(start,end,size,form=11,light=1,neck=size,one=false)=>{
      const n=form?Math.max(1,Math.round(width*size*.619/bay)):0
      const rows=one?1:Math.max(1,Math.round((end-start)/story))
      b(start*k,end*k,width*size*k,n,rows,form,light,width*neck*k)
    }
    const f=width*.58
    if(roof===0){
      course(0,.36*f,.044,0,0,.013)
      course(.36*f,.47*f,.143,16,1.84,.081,true)
      course(.47*f,.79*f,.353,18,.8,.123)
      course(.79*f,1.05*f,.536,12,1.19,.366,true)
    }else if(roof===1){
      course(0,.19*f,.186,18,.7,.134)
      course(.19*f,.63*f,.488,12,.82,.21,true)
      course(.63*f,.72*f,.564,16,.693,.564,true)
      course(.72*f,1.05*f,.543,13,1.33)
    }else if(roof===2){
      course(0,.368*f,.344,18)
      course(.368*f,.511*f,.469,17,.683)
      course(.511*f,1.05*f,.564,19,1.22)
    }else{
      course(0,.232*f,.126,0)
      course(.232*f,.838*f,.487,18,1,.224)
      course(.838*f,1.05*f,.61,12,1.27,.577,true)
    }
    course(1.05*f,1.141*f,.702,17,.842)
    course(1.141*f,1.883*f,.669,11,1.137)
    course(1.883*f,1.989*f,.806,17)
    course(1.989*f,h*.462,.84,1,.861)
    course(h*.462,h*.734,1.09,1,.768)
    course(h*.734,h+.18,1.297,1,.639)
  }
  a.rand=stream
  a.fold=fold
}

function maskStreetLevel(parent,service,aurora,weight) {
  // The large shared facade material already has an unmodified position.
  // Only clone the few smaller roof finishes also used inside the hotel.
  const touched=new Set()
  const apply=m=>{
    if(!m||touched.has(m)||!m.isShaderMaterial)return
    touched.add(m)
    m.uniforms.reliefWeight=weight
    m.fragmentShader=relief+'\n'+m.fragmentShader.replace('void main() {','void main() {\n'+discardBase.replaceAll('reliefPosition','world'))
  }
  parent.traverse(o=>{
    if(Array.isArray(o.material))o.material.forEach(apply)
    else apply(o.material)
  })
  const clones=new Map()
  const maskRoof=o=>{
    if(!o.material)return
    let m=clones.get(o.material)
    if(!m) {
      const source=o.material
      // Material.clone JSON-serializes userData. Leave the shared surface
      // texture out of that copy to avoid encoding an entire canvas to PNG
      // while the skyline shaders are compiling. Never mutate the original.
      const veins=source.userData.veins
      if(veins?.isTexture){
        const settings=Object.create(source)
        settings.userData={...source.userData}
        delete settings.userData.veins
        m=settings.clone()
        m.userData.veins=veins
      }else m=source.clone()
      m.customProgramCacheKey=()=>source.customProgramCacheKey()+'-tower'
      m.onBeforeCompile=(shader,r)=>{
        source.onBeforeCompile(shader,r)
        const varying='varying vec3 reliefPosition;\n'
        shader.uniforms.reliefWeight=weight
        shader.vertexShader=varying+shader.vertexShader.replace(/void main\s*\(\s*\)\s*\{/,'void main(){reliefPosition=position;\n')
        shader.fragmentShader=varying+relief+shader.fragmentShader.replace(/void main\s*\(\s*\)\s*\{/,'void main(){\n'+discardBase)
      }
      clones.set(source,m)
    }
    o.material=m
  }
  service.traverse(maskRoof)
  aurora?.traverse(maskRoof)
}

// At altitude many windows lie behind a nearer wall. Resolve depth with
// the original vertex shader and live index ranges. During the terrace
// crossover, keep the exact same samples as the stone colour pass.
function prepareMasonry(parent,materials,weight) {
  // The outer city uses the first finish alone. The nine central wards
  // use both finishes on a single index buffer and one matching depth draw.
  const material=materials[0]
  const common={
    vertexShader:material.vertexShader,side:material.side,
    colorWrite:false,toneMapped:false
  }
  const solid=new THREE.ShaderMaterial({
    ...common,fragmentShader:'void main(){gl_FragColor=vec4(0.);}'
  })
  const crossing=new THREE.ShaderMaterial({
    ...common,uniforms:{reliefWeight:weight},
    fragmentShader:/* glsl */ `
      varying vec3 world;
      ${relief}
      void main(){
        ${discardBase.replaceAll('reliefPosition','world')}
        gl_FragColor=vec4(0.);
      }
    `
  })
  const layers=[]
  parent.traverse(o=>{
    if(o.isMesh&&(o.material===materials||o.material===material))layers.push(o)
  })
  const fronts=layers.map((layer,i)=>{
    // Expose both materials to the initial compile, before the first move.
    const first=new THREE.Mesh(layer.geometry,i===0?crossing:solid)
    first.name=layer.name+' • depth'
    first.visible=false
    first.renderOrder=layer.renderOrder-1
    layer.add(first)
    return first
  })
  let current=null
  return enabled=>{
    const pass=enabled?(weight.value>.0001?crossing:solid):null
    if(current===pass)return
    current=pass
    for(const finish of materials){
      finish.depthWrite=!enabled
      finish.depthFunc=enabled?THREE.EqualDepth:THREE.LessEqualDepth
    }
    for(const first of fronts){
      if(pass)first.material=pass
      first.visible=enabled
    }
  }
}

export function buildPanoramas(ctx,parent,service,tenements) {
  const vec=(x,y,z)=>new THREE.Vector3(x,y,z)
  const districts={}
  const weight={value:0}
  // Share an earlier opaque pass across all three wards. Each colour
  // pass keeps its original shader, edge tests and draw order.
  const mask=new THREE.ShaderMaterial({
    uniforms:{reliefWeight:weight},vertexShader:vertex,fragmentShader:panoramaDepth,
    side:THREE.DoubleSide,colorWrite:false,toneMapped:false
  })
  for(const [name,ward,eye,aim,fov,build] of [
    ['sax',0,vec(-1.905,97.376,-11.959),vec(-2.805,97.395,-14.18),49.2,humidNight],
    ['skyline',1,vec(4.47,98.57,-8.67),vec(6.39,97.689,-15.95),54,crownDistrict],
    ['window',2,vec(-2.94,97.732,5.383),vec(-12.48,98.554,5.628),63.6,westernLights]
  ]){
    const a=new PanoramicDistrict('Opal • '+name,ward,eye,aim,fov)
    build(a)
    pitchedWard(a)
    if(ward===2)westQuay(a)
    districts[name]=a.finish(ctx)
  }
  const aurora=ctx.scene.getObjectByName('Aurora • six silver fans')
  maskStreetLevel(parent,service,aurora,weight)
  const stoneDepth=tenements&&prepareMasonry(parent,tenements,weight)
  const view=new THREE.Vector3()
  const meshes=Object.values(districts)
  const fronts=meshes.map(m=>{
    m.material.uniforms.reliefWeight=weight
    const first=new THREE.Mesh(m.geometry,mask)
    first.name=m.name+' • depth'
    first.renderOrder=m.renderOrder-1
    m.add(first)
    return first
  })
  ctx.updates.push((dt,time)=>{
    weight.value=panoramaReach(ctx.camera.position)
    ctx.camera.getWorldDirection(view)
    const f=THREE.MathUtils.degToRad(ctx.camera.fov*.5)
    const half=Math.atan(Math.tan(f)*Math.max(1,ctx.camera.aspect))
    const limit=half+Math.abs(view.y)+.268
    const yaw=Math.atan2(view.x,-view.z)
    // The lift shaft and the mirrored Observatory have relatively few
    // overlapping walls. Keep their original single pass.
    const {x,y,z}=ctx.camera.position
    const observatory=x>75&&x<111&&Math.abs(z)<16&&y>96&&y<106.5
    const masonry=weight.value<1&&y>10&&view.y>-.8&&!observatory
    stoneDepth?.(masonry)
    // From the eastern porch, only the skyline ward needs a depth
    // pass. The west window frames just a sliver of the district.
    const east=weight.value===1&&x>0&&view.x>0
    const west=weight.value===1&&z>0&&view.x<-.7
    for(const [i,m] of meshes.entries()) {
      const center=[-.395,.443,-1.577][i],radius=[.731,.638,.916][i]
      const width=Math.min(Math.PI,radius+limit)
      m.visible=weight.value>.0001&&Math.cos(yaw-center)>=Math.cos(width)
      const depth=m.visible&&view.y>-.8&&!west&&(!east||m===districts.skyline)
      fronts[i].visible=depth
      m.material.depthWrite=!depth
      m.material.depthFunc=depth?THREE.EqualDepth:THREE.LessEqualDepth
      m.material.uniforms.clock.value=time
    }
  })
}
