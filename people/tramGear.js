import { TAU, sin, cos, tint } from './form.js'
import { facing, ink, iron, steel, brass, gold, copper, cream } from './tramPaint.js'

const sides=[-1,1]
const nickel=0x767e8f, slate=0x303a53

function truck(f,s,z,fine) {
  const frame=facing(f,.917*s,z,s,0)
  for(const k of sides) {
    const u=k*.609
    const axle=z-s*u
    // .7175 m from the centreline, with the flange on the inboard face.
    const wheel=(x,r)=>[s*x,.325,axle,r]
    if(fine) {
      f.sweep([wheel(.623,.352),wheel(.667,.352),wheel(.683,.338),wheel(.77,.338)],.3,ink,16,false)
      f.sweep([wheel(.766,.338),wheel(.781,.333),wheel(.786,.302)],.3,0x444052,16,false)
      f.sweep([wheel(.784,.304),wheel(.797,.289),wheel(.802,.212),wheel(.835,.166)],.3,iron,16)
      frame.line([[u-k*.167,.477,-.116],[u,.273,-.11],[u+k*.154,.282,-.119]],.041,steel,-.12,5)
    } else f.sweep([wheel(.649,.338),wheel(.823,.338)],.338,iron,12)
    frame.disc(u,.325,.153,ink,-.022,10)
    frame.disc(u,.325,.111,steel,.001,10)
    frame.disc(u,.325,.063,copper,.005,8)
    if(fine){
      frame.disc(u,.325,.043,brass,.009,8)
      frame.disc(u,.325,.028,steel,.012,6)
      frame.panel(u,.465,.267,.046,nickel,.012,.009)
      for(const j of sides)frame.disc(u+.089*j,.468,.014,brass,.016,6)
    }
  }
  frame.panel(0,.442,1.633,.11,iron,-.038,.032)
  if(!fine)return
  frame.line([[-.742,.314],[-.537,.313],[-.326,.231],[.306,.231],[.519,.314],[.751,.317]],.024,slate,-.036)
  frame.line([[-.741,.459],[.742,.459]],.016,slate,-.024)
  // Pairs of springs in the equalising beam.
  for(const k of sides) {
    const u=k*.172
    frame.panel(u,.357,.146,.124,ink,-.03)
    for(let i=0;i<4;i++)frame.panel(u,.298+.037*i,.131,.018,i%2?nickel:0x606074,-.021)
    frame.panel(u,.268,.176,.037,steel,-.018)
    frame.disc(k*.379,.412,.049,slate,-.012,7)
    frame.disc(k*.379,.412,.026,brass,-.009,6)
  }
}

function lamp(f,end,s,fine) {
  const light=s>0
  const c=light?0xfffbe1:0xff3923, y=1.12
  const socket=(z,r)=>[0,y,s*z,r]
  const shade=light?0xe2914d:0x95182a
  end.disc(0,y,.279,ink,.008,18)
  if(fine) {
    f.sweep([socket(5.064,.251),socket(5.099,.262),socket(5.128,.238),socket(5.189,.231)],
      .243,copper,20,false)
    f.sweep([socket(5.189,.232),socket(5.213,.226),socket(5.216,.193)],.231,gold,20,false)
  } else f.sweep([socket(5.057,.232),socket(5.212,.231)],.23,brass,12)
  end.disc(0,y,.198,ink,.169,20)
  f.sweep([socket(5.224,.179),socket(5.243,.165),socket(5.259,.107),socket(5.264,.05)],.177,
    (a,j)=>j===0?shade:j===1?(light?0xffdf8a:0xeb281b):c,fine?20:12)
  if(fine){
    for(let i=0;i<8;i++){
      const a=i*TAU/8
      end.disc(.211*sin(a),y+.211*cos(a),.009,brass,.167,6)
    }
    for(const k of sides) {
      const u=k*.498
      end.disc(u,1.998,.022,ink,.017,7)
      end.line([[u,1.719,.019],[u,1.985,.018]],.009,copper)
      end.line([[u-.023,1.881],[u+.023,1.881]],.009,gold,.022)
    }
  }
}

function dash(f,s,fine) {
  const end=facing(f,0,5.052*s,0,s)
  for(const k of sides){
    const corner=facing(f,.757*k,4.952*s,.5*k,.866*s)
    // Three flying strips turn away from the bull's-eye and round the
    // corner. A small route light sits above the boarding rail.
    for(let j=-1;j<=1;j++){
      const y=1.122+j*.083
      end.shape([[k*.21,y-.028],[k*.585,y+.039],[k*.585,y+.073],[k*.215,y+.026]],
        j===0?gold:brass,.013)
      corner.shape([[-s*k*.202,y+.039],[-s*k*.202,y+.073],[s*k*(j?.086:.182),y+.096]],
        j===0?gold:brass,.014)
    }
    corner.disc(0,1.411,.074,ink,.009)
    corner.disc(0,1.411,.061,brass,.013)
    corner.disc(0,1.411,.044,s>0?0xffb655:0xff4833,.019)
    if(fine) {
      for(const y of [.813,1.447])end.disc(k*.544,y,.013,brass,.009,6)
      corner.disc(0,1.421,.026,s>0?cream:0xff7941,.023)
      end.disc(k*.425,.88,.041,copper,.005,8)
      end.line([[k*.425,.88,.005],[k*.5,.88,.099],[k*.689,.88,.09],[k*.893,.891,-.044],[k*.923,.91,-.161]],.019,gold,.077)
      end.line([[k*.592,1.415,.002],[k*.69,1.427,.075],[k*.768,1.335,.069],[k*.817,.63,.067]],.02,iron,.062)
      end.line([[k*.704,1.406,.079],[k*.77,1.334,.075],[k*.791,1.144,.074]],.011,brass)
    } else {
      end.line([[k*.425,.88,.012],[k*.649,.88,.09],[k*.892,.891,-.049]],.018,gold,0,4)
      end.line([[k*.651,1.423,.042],[k*.816,.634,.067]],.017,iron,0,4)
    }
  }
  lamp(f,end,s,fine)
  const edge=[[-.962,.566,-.039],[-.773,.566,.112],[-.462,.566,.182],[.462,.566,.182],[.773,.566,.112],[.962,.566,-.039]]
  end.line(edge,.079,iron,.07,fine?8:5)
  if(fine)end.line(edge.map(([u,y,d])=>[u,y+.039,d+.059]),.015,nickel)
  // Split-brace fender, swept under the bumper and tied to its lower rail.
  const n=fine?6:3
  for(let j=-n;j<=n;j++) {
    const u=.745*j/n,d=.377-.088*(u/.745)**2
    end.line([[u*.897,.549,.099],[u,.171,d]],.018,ink,.137,4)
  }
  for(const [v,d] of fine?[[.171,.378],[.306,.259]]:[[.171,.378]]){
    end.line([[-.795,v,d-.084],[-.362,v,d-.011],[.362,v,d-.011],[.795,v,d-.084]],v<.19?.032:.016,slate)
  }
  if(fine)for(const k of sides){
    end.line([[k*.741,.273,-.544],[k*.772,.168,.273],[k*.832,.493,.04]],.027,iron)
    end.line([[k*.76,.172,.264],[k*.839,.494,.062]],.012,copper)
  }
}

function roof(f,fine) {
  // Raised ventilator with a clipped end, behind the observation hood.
  const rim=[[.547,3.973],[.637,3.631],[.637,-3.631],[.547,-3.973],[0,-4.209],
    [-.547,-3.973],[-.637,-3.631],[-.637,3.631],[-.547,3.973],[0,4.209]]
  const profile=[[3.272,.984],[3.375,1],[3.529,1],[3.58,1.077],[3.638,.833]]
  f.grid(rim.length,profile.length-1,(a,j,i)=>{
    const [x,z]=rim[i],[y,r]=profile[j]
    return [x*r,y,z*(.82+.18*r)]
  },(a,j)=>[iron,ink,iron,steel,0x26344c][j],true,true)
  for(const s of sides){
    const face=facing(f,.642*s,0,s,0)
    for(let i=-4;i<=4;i++){
      const z=i*.753
      face.panel(z,3.448,.632,.136,p=>tint(0x643126,0xffb056,(3.545-p[1])*4.17),.003)
      if(fine) {
        face.panel(z,3.452,.638,.018,copper,.008)
        face.panel(z,3.45,.023,.141,brass,.009)
      }
    }
    f.stroke([[s*.826,3.289,-4.517],[s*.826,3.289,4.517]],.022,steel)
    if(fine){
      for(const z of [-3.945,-2.757,-1.518,0,1.518,2.757,3.945])
        f.stroke([[s*.651,3.333,z],[s*.911,3.278,z],[s*1.164,3.112,z]],.012,slate,4)
      f.stroke([[s*.617,3.552,-3.754],[s*.617,3.552,3.754]],.014,brass)
      f.stroke([[s*.461,3.64,-3.694],[s*.461,3.64,3.694]],.018,slate)
      for(const z of [2.058,3.271,-1.334,-2.864]){
        const x=s*.226
        f.loft([[3.622,.129,.142,z,x],[3.667,.094,.106,z,x],[3.697,.091,.108,z,x],
          [3.716,.152,.171,z,x],[3.768,.093,.123,z,x]],(a,j)=>j===2?ink:steel,8)
      }
    }
  }
  f.loft([[3.622,.271,.371,.412],[3.708,.223,.29,.412],[3.783,.143,.163,.412]],iron,10)
  f.sweep([[0,3.735,.428,.059],[0,4.353,-1.238,.044],[0,5.397,-4.163,.031]],.043,iron,6)
  if(!fine)f.stroke([[0,3.781,.416],[0,4.249,-1.009]],.047,copper,5)
  if(fine) {
    for(const s of sides) {
      const x=s*.114
      for(const y of [3.64,3.677,3.718])f.loft([[y,.069,.079,-.193,x],[y+.026,.047,.069,-.193,x]],nickel,8)
      f.stroke([[x,3.741,-.193],[x,3.918,.021],[x,3.758,.426]],.024,brass)
      f.sweep([[x,3.74,.444,.036],[x,3.963,-.238,.044],[s*.073,4.143,-.75,.044],
        [s*.064,4.329,-1.225,.014],[0,4.509,-1.659,.013]],.036,copper,6)
      f.stroke([[x,3.774,-.194],[s*.061,4.291,-1.238]],.018,iron)
    }
    f.sweep([[-.187,3.759,.412],[.187,3.759,.412]],.097,brass,9)
    f.stroke([[0,5.357,-4.091],[0,4.089,-4.485],[0,3.233,-4.985],[0,3.131,-5.128]],.008,copper,4)
  }
  // The wire is at world y=5.52 and the car rides .013 above the street.
  // The grooved contact wheel cradles the underside of the copper.
  f.sweep([[-.086,5.417,-4.209,.086],[-.032,5.417,-4.209,.086],[0,5.417,-4.209,.069],
    [.032,5.417,-4.209,.086],[.086,5.417,-4.209,.086]],.078,brass,12)
  if(fine)for(const s of sides)f.stroke([[0,5.34,-4.003],[s*.094,5.417,-4.209]],.019,slate)
}

export function fittings(f,fine) {
  for(const s of sides){
    dash(f,s,fine)
    for(const z of [-2.585,2.585])truck(f,s,z,fine)
    const under=facing(f,.796*s,0,s,0)
    under.panel(0,.355,2.675,.301,ink,-.071,.058)
    under.panel(-.528,.342,1.286,.234,iron,-.049,.031)
    if(fine) {
      under.line([[-1.447,.454],[-1.074,.321],[.547,.321],[1.462,.452]],.022,copper,-.023)
      under.line([[.142,.347],[1.269,.347]],.112,iron,-.061,8)
      for(const z of [.273,1.14])under.line([[z-.024,.348],[z+.024,.348]],.122,steel,-.062,8)
    }
  }
  roof(f,fine)
}
