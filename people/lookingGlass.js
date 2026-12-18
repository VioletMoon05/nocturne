import * as THREE from 'three'
import { abs, clamp, cos, sin } from './form.js'

// All three reflectors share the dashboard draw. A roadster has no
// overhead mount, so only the wing mirrors are visible in that car.
export function mirrors(cabinet,variant) {
  const f=cabinet
  function pane(side) {
    const n=side?28:44
    const x=side*.874,y=side?1.164:1.467,z=side?.547:.312
    const w=side?.067:.127,h=side?.055:.039
    const rim=[[.994,.024,0x253146],[1.017,.011,0x637082],[1.014,.007,0x747f94],[.989,.001,0xa9a8a1],
      [.947,-.001,0xb49c71],[.916,-.001,0x786248],[.887,.001,0x253141],[.864,.002,0x161822]]
    const curve=t=>side?t:Math.sign(t)*abs(t)**.625
    const ring=(a,r,d)=>[x-w*r*curve(sin(a)),y+h*r*curve(cos(a)),z+d]
    f.atlas(2).grid(n,rim.length-1,(a,j)=>ring(a,...rim[j]),(a,j)=>rim[j][2])
    // These pieces sit inside the same removable range as the glass.
    // The upper mirror hangs from the header, with twin springs and a
    // knurled adjustment beneath the frame.
    const silver=0x979da3,dark=0x21202b,brass=0xb08955
    if(!side) {
      const top=variant===3?1.736:variant===1?1.672:1.566
      f.sweep([[0,top+.004,.424,.023],[0,top-.012,.413,.022],[0,top-.02,.406,.011],
        [0,1.526,.363,.009],[0,1.479,.339,.011]],.011,silver,9)
      f.oval(0,1.514,.352,.017,.016,.016,dark,10,6)
      f.sweep([[-.016,1.423,.323],[.016,1.423,.323]],.0067,dark,8)
      for(const s of [-1,1]) {
        const u=.099*s
        f.sweep([[u,y-.032,z+.009],[u,y-.031,z-.002],[u,y-.025,z-.002]],.0027,silver,6)
        f.oval(u,y-.028,z-.002,.003,.0032,.0018,brass,7,3)
      }
    }else{
      f.sweep([[side*.842,1.092,.592],[side*.856,1.116,.584]],.0134,silver,8)
    }
    f.atlas(side<0?8:side?9:7,x,y,w).grid(n,1,(a,j)=>ring(a,j?.0001:.872,j?.001:.002),0x151d29)
  }
  const start=f.triangles.length
  pane(-1)
  const right=f.triangles.length
  pane(1)
  const outside=f.triangles.length
  pane(0)
  const geometry=f.surface()
  const ix=geometry.index.array
  geometry.userData.silver={mask:0,start,plates:[ix.slice(start,right),ix.slice(right,outside),ix.slice(outside)]}
  return geometry
}

// The dashboard is shared. Repack its short tail of glass triangles on
// a car change or a torn mount. Never leave a lens hovering by the sill.
export function reflectors(geometry,car) {
  const {torn}=car
  const mask=(torn?.has('mirror-1')?1:0)|(torn?.has('mirror1')?2:0)|(car.variant===2?4:0)
  const {silver}=geometry.userData
  if(mask===silver.mask)return
  silver.mask=mask
  const {start,plates}=silver
  const index=geometry.index
  let end=start
  for(let i=0;i<3;i++)if(!(mask&(1<<i))){
    index.array.set(plates[i],end)
    end+=plates[i].length
  }
  geometry.setDrawRange(0,end)
  index.clearUpdateRanges()
  if(end>start){
    index.addUpdateRange(start,end-start)
    index.needsUpdate=true
  }
}

// On the lighter setting use the two nearest pairs of rearward lights
// in coach coordinates, with a soft approximation of the shop windows.
export function lookingGlass() {
  const facing=new THREE.Vector2(0,1)
  const trail=[new THREE.Vector4(0,0,0,0),new THREE.Vector4(0,0,0,0)]
  let cars=[]
  function reflectTraffic(neighbours){cars=neighbours}
  function update(driver) {
    const a=sin(driver.yaw),b=cos(driver.yaw)
    facing.set(a,b)
    let near=Infinity,next=Infinity
    trail[0].w=trail[1].w=0
    for(const c of cars) {
      const dx=c.position.x-driver.position.x,dz=c.position.z-driver.position.z
      const d=dx*dx+dz*dz
      if(d<8||d>44*44||d>=next)continue
      const along=-(dx*a+dz*b)
      if(along<2.5||abs(dx*b-dz*a)>1.7+.385*along)continue
      const front=-(dx*c.fx+dz*c.fz)/Math.sqrt(d)
      if(abs(front)<.42)continue
      const lamp=front>0?(c.bus?3.407:2.31):c.bus?-3.561:-2.412
      const line=a*c.fx+b*c.fz
      const depth=along-lamp*line
      if(depth<1.8)continue
      const u=dx*b-dz*a+lamp*(b*c.fx-a*c.fz)
      const width=(c.bus?(front>0?.764:.834):front>0?.57:.709)*abs(line)
      const intensity=clamp((abs(front)-.42)*2.62)*clamp((44-Math.sqrt(d))*.127)
      const light=front>0?intensity:-(c.stop?.88:.36)*intensity
      if(d<near) {
        next=near
        near=d
        trail[1].copy(trail[0])
        trail[0].set(u,depth,width,light)
      } else {
        next=d
        trail[1].set(u,depth,width,light)
      }
    }
  }
  return {reflectTraffic,update,uniforms:{aftHeading:{value:facing},aftLights:{value:trail},
    aftStreet:{value:null},aftLive:{value:new THREE.Vector3()},aftEye:{value:new THREE.Vector3()}}}
}

export const MIRROR=/* glsl */ `
  uniform vec2 aftHeading;
  uniform vec4 aftLights[2];
  uniform sampler2D aftStreet;
  uniform vec3 aftLive,aftEye;
  vec3 roadGlass(vec2 q,float side,bool middle,vec3 world,vec3 view){
    // Horizontal coordinates are in vehicle space. In the forward view
    // this places the driver's side, positive local X, on the left.
    vec2 ray=middle?q*vec2(.37,.113)+vec2(0.,-.024)
      :q*vec2(.246,.192)+vec2(.119*side,-.019);
    // Between exposures, project today's ray back into the retained
    // frame at a following car's distance. The two wings have different
    // origins. Turning the wheel keeps the lane markings in motion.
    vec3 d=world-aftEye;
    d.xz+=13.5*(ray.x*vec2(aftHeading.y,-aftHeading.x)-aftHeading);
    d.y+=13.5*ray.y;
    vec2 captured=aftLive.yz;
    vec2 lens=vec2(dot(d.xz,vec2(captured.y,-captured.x)),d.y)/max(1.,-dot(captured,d.xz));
    vec2 uv=.5+lens*vec2(1./1.108,1./.554);
    vec3 streetView=texture2D(aftStreet,uv).rgb;
    float backing=.89-.24*smoothstep(.4,.91,length(q));
    float rake=1.-smoothstep(.015,.18,abs(.18*q.x+q.y-.47+view.y*.52));
    return sqrt(max(vec3(0.),streetView))*streetView*.18
      +streetView*vec3(.67,.702,.752)*backing+vec3(.006,.009,.015)*(1.+rake);
  }
  vec3 sketchGlass(vec2 q,float side,bool middle,vec3 world,vec3 view){
    vec2 slope=middle?q*vec2(.322,.105)-vec2(0.,.032)
      :q*vec2(.23,.173)+vec2(.128*side,-.033);
    vec2 lateral=vec2(aftHeading.y,-aftHeading.x);
    vec2 dir=lateral*slope.x-aftHeading;
    float h=middle?1.467:1.164;
    vec2 start=world.xz;
    // Soft silhouettes of the wall, arcade and wet paving on the 48 m grid.
    vec2 pos=start*sign(dir);
    vec2 t=(48.*ceil((pos+13.)/48.)-13.-pos)/max(abs(dir),vec2(.001));
    vec2 crossing=start.yx+dir.yx*t;
    vec2 valid=1.-smoothstep(vec2(11.),vec2(15.),abs(mod(crossing+24.,48.)-24.));
    bool east=t.x+46.*valid.y<t.y+46.*valid.x;
    float limit=clamp(east?t.x:t.y,3.,42.);
    float width=east?crossing.x:crossing.y;
    float visible=(east?valid.x:valid.y)*(1.-smoothstep(18.,65.,limit));
    float up=h+slope.y*limit;
    float street=1.-smoothstep(-.91,.76,up);
    vec3 picture=mix(vec3(.014,.026,.049),vec3(.039,.024,.029),street);
    float row=1.-smoothstep(.22,.45,abs(fract(width*.236)-.5));
    float strips=1.-smoothstep(.04,.162,abs(fract(width*.55)-.5));
    float ceiling=1.-smoothstep(.04,.45,abs(up-3.05));
    picture+=visible*vec3(.209,.081,.024)*(ceiling+(.16+.36*row)*strips)*(1.-street*.67);
    picture+=vec3(.053,.07,.103)*(1.-smoothstep(.0,.057,abs(slope.y+.016)))*.362;
    // The curb and reflected shop bands converge on the same moving road
    // as the lamps. Keep the dark median clear between the two rails.
    float pavement=h/max(.01,-slope.y);
    vec2 lane=start+dir*pavement;
    vec2 crossRoad=abs(mod(lane,48.)-24.);
    float verge=min(crossRoad.x,crossRoad.y);
    float distanceFade=1.-smoothstep(13.,48.,pavement);
    float curb=1.-smoothstep(.042,.24,abs(verge-6.42));
    float rail=1.-smoothstep(.026,.12,abs(verge-.83));
    float edge=smoothstep(6.32,7.46,verge);
    float shop=1.-smoothstep(.0,.48,abs(fract(dot(lane,aftHeading)*.172)-.5));
    picture+=distanceFade*(vec3(.052,.042,.032)*curb+vec3(.023,.037,.063)*rail
      +edge*vec3(.138,.061,.023)*(.17+.67*shop));
    vec2 farPoint=start+dir*47.;
    float rowHeight=h+slope.y*47.;
    vec2 gap=abs(mod(farPoint,48.)-24.);
    float sideWall=smoothstep(5.74,9.9,min(gap.x,gap.y));
    float lit=1.-smoothstep(.19,.43,abs(fract(dot(farPoint,lateral)*.261)-.5));
    float store=1.-smoothstep(.67,1.85,abs(rowHeight-2.24));
    picture+=sideWall*store*vec3(.091,.045,.019)*(.133+.784*lit);
    for(int i=1;i>=0;i--) {
      vec4 light=aftLights[i];
      float amber=step(.0,light.w);
      float power=abs(light.w);
      float d=light.y+(middle?.312:.547);
      vec2 p=slope*d+vec2(.874*side-light.x,h-mix(.636,.851,amber));
      vec2 pair=vec2(abs(p.x)-light.z,p.y);
      float lens=1.-smoothstep(.049,.13+.0019*d,length(pair));
      float glare=1./(1.+26.*dot(pair,pair));
      float streak=(1.-smoothstep(.04,.21,abs(pair.x)))*smoothstep(.05,.58,-pair.y)
        *(1.-smoothstep(1.56,4.,-pair.y));
      float roof=1.-smoothstep(.53,.78,abs(p.x));
      float car=(1.-smoothstep(.78,1.18,abs(p.x)))*(1.-smoothstep(.14,.37,p.y-.418*roof))
        *smoothstep(-.74,-.44,p.y);
      vec3 colour=mix(vec3(.963,.029,.013),vec3(1.,.525,.176),amber);
      picture*=1.-.72*car*smoothstep(.0,.23,power);
      float roofLight=1.-smoothstep(.02,.169,abs(p.y-.55+.063*abs(p.x)));
      float backPane=(1.-smoothstep(.37,.55,abs(p.x)))*(1.-smoothstep(.1,.21,abs(p.y-.382)));
      picture+=car*power*vec3(.048,.07,.107)*(.51*roofLight+.336*backPane);
      picture+=colour*power*(.578*lens+.218*glare+.046*streak);
    }
    float dark=middle?1.-.79*smoothstep(.41,.817,abs(q.y)):1.;
    float pane=middle?smoothstep(.029,.081,abs(q.x+.182)):1.;
    float glint=1.-smoothstep(.024,.16,abs(.18*q.x+q.y-.47+view.y*.52));
    return picture*dark*(.19+.81*pane)+vec3(.007,.01,.024)*glint;
  }
  vec3 silvering(vec3 frame,vec3 world,vec3 view) {
    bool middle=frame.z<7.5;
    float side=middle?0.:frame.z<8.5?-1.:1.;
    vec2 q=frame.xy*vec2(1.,middle?3.256:1.218);
    vec3 picture=vec3(0.);
    if(aftLive.x>.5)picture=roadGlass(q,side,middle,world,view);
    else picture=sketchGlass(q,side,middle,world,view);
    float rim=middle?max(abs(q.x),abs(q.y)):length(q);
    float tarnish=smoothstep(.744,.897,rim);
    return picture*(1.-.247*tarnish)+vec3(.017,.012,.007)*tarnish;
  }
`
