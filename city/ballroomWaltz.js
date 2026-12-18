import * as THREE from 'three'
import { openingTime } from './movement.js'
import { Draft, TAU, cos, sin, tint } from './draft.js'
import { enamel, cabochon, aureole, glassDrop } from './opalGlass.js'
import { lamp } from './ornament.js'

const black=0x110e21, lapis=0x1c2842, gold=0xe39d4d, copper=0x8d492d, pearl=0xffe4a3
const turquoise=0x57ddde

// Little cut-metal figures on the face of the illuminated ballroom clock.
// Extrude the outline of each piece separately so the dancer, her skirt,
// the partner's arm and the watch hands overlap correctly from the stairs.
function cut(d,z,c,outline,soft=.052) {
  const points=[]
  for(let j=0;j<outline.length;j++){
    const p=outline[j]
    const edge=k=>{
      const q=outline[(j+k+outline.length)%outline.length],x=q[0]-p[0],y=q[1]-p[1]
      const n=Math.min(.311,soft/Math.max(.00001,Math.hypot(x,y)))
      return [p[0]+x*n,p[1]+y*n]
    }
    const a=edge(-1),b=edge(1)
    points.push(a,[(a[0]+2*p[0]+b[0])/4,(a[1]+2*p[1]+b[1])/4],b)
  }
  const v=points.map(([x,y])=>new THREE.Vector2(x,y))
  const pts=points.map(([x,y])=>[x,y,z])
  for(const ids of THREE.ShapeUtils.triangulateShape(v,[])){
    d.face(ids.map(id=>pts[id]),c,'shade')
  }
  for(let i=0;i<pts.length;i++){
    const a=pts[i],b=pts[(i+1)%pts.length]
    const c=[a[0],a[1],z-.067],e=[b[0],b[1],z-.067]
    d.face([a,b,e,c],i%2?0x693426:0x472031,'shade')
  }
}
function line(d,z,col,r,...points) {
  d.chain(points.map(([x,y])=>[x,y,z]),r,col,'shade',5)
}

function dancers(d) {
  const scarlet=0xcf1836,flame=0xff5338,umber=0x5e1127
  // Legs, folded coat tails and the supporting arm.
  cut(d,.116,black,[[-.657,-.114],[-.17,-.19],[-.49,-.753],[-.977,-1.239],[-1.062,-1.242],[-1.169,-1.113],[-1.106,-1.058],[-1.001,-1.081],[-.727,-.671]])
  cut(d,.12,black,[[-.564,-.228],[-.193,-.112],[.015,-.708],[-.127,-1.348],[.014,-1.429],[.021,-1.488],[-.341,-1.488],[-.323,-1.331],[-.272,-.759]])
  line(d,.141,lapis,.017,[-.271,-.366],[-.113,-.727],[-.217,-1.325])
  cut(d,.159,black,[[-.63,.523],[-.79,.332],[-.564,.251],[-.139,.113],[.134,.161],[.431,.308],[.569,.338],[.452,.416],[.363,.389],[.051,.332]],.069)
  cut(d,.161,black,[[-.325,.629],[-.546,.663],[-.815,.554],[-.754,.113],[-.866,-.224],[-1.311,-.636],[-1.146,-.599],[-1.203,-.698],[-.845,-.569],[-.593,-.405],[-.327,-.204],[-.199,-.207],[-.216,.272]])
  cut(d,.176,lapis,[[-.708,.589],[-.522,.524],[-.334,.102],[-.528,.247],[-.577,.468],[-.653,.443]])
  cut(d,.182,0xd49c65,[[-.467,.648],[-.337,.641],[-.298,.416]])
  // Tilted brim, a curl of ribbon and the profile below the crown.
  cut(d,.187,black,[[-.588,.622],[-.587,.737],[-.632,.849],[-.579,1.051],[-.335,1.009],[-.325,.881],[-.281,.802],[-.318,.798],[-.322,.755],[-.342,.702],[-.399,.699],[-.422,.601]],.032)
  cut(d,.196,black,[[-.819,1.133],[-.566,1.103],[-.549,1.32],[-.209,1.243],[-.271,1.025],[-.072,.942],[-.269,.944],[-.635,1.021]])
  line(d,.204,0x8d4838,.022,[-.574,1.139],[-.248,1.068])
  line(d,.211,0xb67543,.009,[-.544,1.313],[-.213,1.239],[-.247,1.095])
  // Her weight is on the near foot. The other leg sweeps behind the skirt.
  cut(d,.18,black,[[.431,-.468],[.738,-.508],[.633,-.812],[.815,-.949],[.849,-1.039],[.955,-1.091],[1.017,-1.098],[1.02,-1.144],[.937,-1.148],[.92,-1.298],[.857,-1.348],[.844,-1.282],[.86,-1.162],[.681,-1.031],[.562,-.976],[.498,-.877]],.062)
  cut(d,.184,black,[[.429,-.478],[.618,-.612],[.361,-.944],[.359,-1.083],[.245,-1.363],[.307,-1.444],[.289,-1.499],[.246,-1.495],[.237,-1.434],[.151,-1.509],[.081,-1.512],[.066,-1.483],[.153,-1.389],[.198,-1.028],[.266,-.858]],.064)
  cut(d,.194,black,[[.693,.527],[.995,.293],[1.217,.329],[1.533,.706],[1.508,.743],[1.417,.672],[1.476,.809],[1.33,.723],[1.309,.597],[1.123,.489],[.855,.698]])
  cut(d,.202,black,[[.403,.588],[.515,.646],[.526,.718],[.454,.716],[.413,.837],[.366,.862],[.429,.958],[.507,1.08],[.718,1.084],[.842,.97],[.817,.836],[.906,.772],[.88,.684],[.77,.668],[.68,.735],[.656,.638],[.765,.568],[.65,.209],[.457,.22]])
  line(d,.215,scarlet,.027,[.461,1.017],[.645,.971],[.797,.899])
  d.ball(.623,.851,.229,.024,.042,.016,pearl,'lamp',6)
  // A bias-cut red dress. Folds have substantial depth, including the
  // narrow return of the satin at the kicking hem.
  cut(d,.233,umber,[[.411,.606],[.519,.464],[.746,.64],[.733,.465],[.589,.159],[.924,-.093],[1.181,-.146],[1.593,-.042],[1.529,-.357],[1.312,-.588],[1.007,-.693],[.847,-.769],[.482,-.701],[.275,-.755],[-.111,-.594],[.221,-.147],[.398,.126],[.347,.461]])
  const rim=[[-.101,-.59],[.219,-.65],[.273,-.746],[.477,-.63],[.631,-.642],[.831,-.738],[.972,-.58],[1.231,-.481],[1.471,-.271],[1.568,-.073]]
  for(let j=0;j<rim.length-1;j++){
    const a=[...rim[j],.274+j%2*.039],b=[...rim[j+1],.274+(j+1)%2*.039]
    enamel(d,[[.507,.154,.252],a,b],[0x831733,j%2?flame:umber,j%2?scarlet:0xf84340])
    d.rod(a,b,.013,0xffad5a,'shade',4)
  }
  cut(d,.273,scarlet,[[.397,.545],[.493,.43],[.693,.568],[.539,.182],[.437,.199]])
  line(d,.294,gold,.021,[.389,.177],[.617,.143])
  // Joined hands dominate the negative space between the profiles.
  cut(d,.289,black,[[.448,.489],[.538,.594],[.248,.786],[.155,1.161],[.177,1.292],[.119,1.345],[.068,1.311],[.083,1.196],[.131,.717]],.042)
  cut(d,.303,black,[[-.743,.551],[-.617,.318],[-.427,.33],[-.018,.681],[.102,1.216],[.135,1.291],[.071,1.367],[.024,1.313],[-.061,1.179],[-.169,.818],[-.491,.618]],.052)
  line(d,.32,lapis,.025,[-.66,.551],[-.458,.446],[-.087,.755],[-.016,1.091])
  line(d,.331,0xb67543,.024,[-.047,1.175],[.067,1.144])
  line(d,.33,0xf3af64,.012,[.758,.67],[.905,.514],[1.111,.401])
}

function zodiac(d) {
  const n=120
  const p=(i,r,z)=>[r*sin(i*TAU/n),r*cos(i*TAU/n),z]
  for(let j=0;j<n;j++){
    const k=j+1
    const warm=.5+.5*cos(j*TAU/n-.6)
    enamel(d,[p(0,0,0),p(j,1.716,0),p(k,1.716,0)],
      [tint(pearl,1.193),tint(0xff974e,.234+.316*warm),tint(0xff974e,.234+.316*warm)])
    enamel(d,[p(j,1.706,.023),p(k,1.706,.023),p(k,1.957,.077),p(j,1.957,.077)],
      [lapis,0x162338,0x34202c,copper])
    const u=p(j,1.984,.06),v=p(k,1.984,.06),l=p(j,2.152,0),r=p(k,2.152,0)
    enamel(d,[u,v,r,l],[copper,pearl,gold,j%2?0x5e3934:copper])
    for(const [radius,depth,col,width] of [[1.72,.045,gold,.029],[1.955,.079,0xe3ba71,.024],[2.152,.001,copper,.053]]){
      d.rod(p(j,radius,depth),p(k,radius,depth),width,col,'metal',5)
    }
    if(j%2===0){
      d.rod(p(j,j%10?1.839:1.745,.112),p(j,1.929,.112),j%10?.009:.026,j%10?gold:pearl,'shade',4)
    }
    if(j%10===0){
      const m=p(j,2.17,.071)
      cabochon(d,...m,.096,.109,gold,turquoise,0x315359,8)
    }
  }
}

// The three marker stones travel around the perimeter, preserving the
// silhouettes in the centre. They share the hotel escapement, including
// when the player winds the city forward to midnight.
function perimeterClock(ctx) {
  if(!ctx.clock)return
  const d=new Draft(ctx.materials,'Dancing room • jewelled watch hands')
  const hands=[]
  for(const [period,tip,depth,w,c] of [[43200,1.506,.138,.156,0xef4837],[3600,1.647,.178,.118,0xffdfa6],[60,1.742,.218,.069,0x52fceb]]){
    const batch=d.batch('shade'),start=batch.p.length
    const inner=[0,tip,depth],top=[0,1.982,depth],m=[0,1.849,depth+.047]
    for(const s of [-1,1]){
      const edge=[s*w,1.837,depth]
      enamel(d,[inner,m,edge],[c,tint(c,s>0?.489:1.748),0x7e3929])
      enamel(d,[m,top,edge],[tint(c,1.296),c,0x893e29])
    }
    hands.push({period,start,end:batch.p.length})
  }
  const group=d.finish(ctx.scene),g=group.children[0].geometry
  group.position.set(55.4,103.565,-35.486)
  const attr=g.attributes.position,original=attr.array.slice()
  attr.setUsage(THREE.DynamicDrawUsage)
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),2.14)
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    group.visible=p.z> -35.79 && p.y>39 && p.distanceToSquared(group.position)<175**2
    if(!group.visible)return
    for(const {period,start,end} of hands){
      const elapsed=period===60?ctx.clock.tick:ctx.clock.elapsed
      const t=TAU*(openingTime+elapsed)/period,u=sin(t),v=cos(t)
      for(let i=start;i<end;i+=3){
        const x=original[i],y=original[i+1]
        attr.array[i]=x*v+y*u
        attr.array[i+1]=y*v-x*u
      }
    }
    attr.needsUpdate=true
  })
}

export function waltz(ctx,d) {
  perimeterClock(ctx)
  d.at(55.4,103.565,-35.486,0,()=>{
    // The rim rests in a stepped brass cradle above the nameboard.
    for(let j=-5;j<=5;j++){
      const x=.232*j,h=.586+.314*Math.abs(j)
      d.block(x,-2.618,-.351,.207,h,.518,0x252039,'marble',.026)
      d.block(x,-2.601,-.068,.086,h-.033,.054,j%2?gold:copper,'metal')
      glassDrop(d,x,-2.489+.039*Math.abs(j),.058,.096,.216,j%2?pearl:turquoise,copper)
    }
    d.rod([0,0,-.741],[0,0,-.009],1.995,0x241a2b,'metal',48,2.153,true)
    zodiac(d)
    dancers(d)
    for(const s of [-1,1]){
      // Swept fins of the lacquer bezel turn around the entrance. The
      // outermost stand proud of the dark right wall.
      for(let j=0;j<8;j++) {
        const angle=.399+.268*j
        const point=(t,r,z)=>[s*r*sin(t),r*cos(t),z]
        const a=point(angle-.13,2.127,0),b=point(angle+.128,2.127,0)
        const peak=point(angle,2.483+.156*(j%2),.119)
        const m=point(angle,2.243,.218)
        enamel(d,[a,b,m],[0x10203c,0x19394a,0x80cee5])
        enamel(d,[a,m,peak],[0x193e5d,0x337e99,gold])
        enamel(d,[peak,m,b],[0xffd685,turquoise,0x3b6375])
        d.rod(a,peak,.036,copper,'metal',5)
        d.rod(b,peak,.027,gold,'shade',4)
      }
    }
    aureole(d,-.583,.529,.374,5.47,5.13,0xff7b46,.077)
    lamp(ctx,...d.world(0,-1.841,.391),0xff8b42,4.28,.16)
  })
}
