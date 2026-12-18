import * as THREE from 'three'
import { HALF,TAU,cos,sin,tint } from './draft.js'
import { Works,steel,ink,coal,pine,sea,brass,bronze,rust,amber,bone,sides } from './lockWorksSkin.js'
import { chart } from './lockWorksType.js'

const crank=.583,throwBar=1.827
const hot=0xff7b31,lime=0x79ffd5

function saddle(d){
  // Two angles take the torque into riveted chairs in the bridge deck.
  // A back shield and polished spindle cap face the inland approach.
  d.bar(0,-2.528,-.452,6.524,.276,1.023,steel,'iron',.092)
  d.bar(0,-2.697,-.438,6.803,.106,.881,bronze,'copper',.061)
  for(const s of sides){
    for(const x of [1.647,2.814]){
      d.bar(x*s,-2.179,-.542,.381,.653,1.107,ink,'iron',.041)
      d.bar(x*s,-1.807,-.542,.529,.126,1.134,brass,'brass',.059)
      d.rod([s*x,-1.774,-.898],[s*x,.572,-.207],.131,steel,'iron',8)
      d.rod([s*x,-1.774,-.156],[s*x,.472,-.296],.084,bronze,'copper',8)
      for(const k of sides)d.column(x*s+.161*k,-1.75,-.942,.051,.087,bronze,'copper',.053,6)
    }
    d.rod([s*2.799,-.924,-.072],[s*2.792,-.364,.761],.113,steel,'iron',8)
    d.rod([s*2.297,-.069,-.133],[s*2.728,.371,.665],.092,bronze,'copper',8)
    d.rod([s*2.624,-1.945,-.651],[s*1.113,1.292,-.219],.137,ink,'iron',9)
    d.rod([s*2.624,-.619,-.507],[s*1.028,-1.218,-.478],.109,brass,'brass',8)
  }
  d.at(0,0,-.36,Math.PI,()=>{
    d.rim(0,0,.074,1.772,.24,.189,pine,'enamel',32)
    d.rim(0,0,.11,1.619,.045,.061,brass,'brass',32)
    d.rim(0,0,.102,1.293,.119,.173,bronze,'copper',32)
    d.pin(0,0,-.047,.623,blueSteel,'iron',.399,18)
    d.rim(0,0,.367,.538,.098,.158,brass,'brass',22)
    for(let j=0;j<16;j++){
      const a=TAU*j/16
      d.rod([.511*cos(a),.511*sin(a),.212],[1.723*cos(a),1.723*sin(a),-.017],.088,steel,'iron',6,.046)
      d.pin(1.679*cos(a),1.679*sin(a),.081,.046,brass,'brass',.04)
    }
    d.pin(0,0,.356,.341,lime,'pane',.057,18)
    d.pin(0,0,.407,.233,coal,'iron',.089,8)
    d.pin(0,0,.483,.151,brass,'brass',.079,6)
  })
}
const blueSteel=0x275364

function casing(d){
  saddle(d)
  // The bedplate is through-bolted to the north fascia of the old viaduct.
  // Lipped pressure casings and two fixed crosshead guides flank the wheel.
  d.mould(0,-2.223,.192,6.811,.851,.503,coal,'iron',.111)
  d.mould(0,-2.197,.226,5.807,.693,.119,bronze,'copper',.081)
  chart(d,'power',0,-2.478,.238,5.696,.577,tint(bone,1.221))
  for(const f of sides){
    d.bar(0,-2.219+.431*f,.154,6.712,.092,.163,brass,'brass',.024)
    for(let j=-14;j<=14;j++)d.pin(.223*j,-2.219+f*.433,.236,.022,j%3?amber:bone,'hot',.024,6)
  }
  for(const s of sides){
    const x=s*3.113
    d.pin(x,-2.203,.196,.279,bronze,'copper',.097,16)
    d.rim(x,-2.203,.332,.226,.062,.073,brass,'brass',18)
    d.pin(x,-2.203,.301,.145,pine,'verdigris',.058,13)
    d.pin(x,-2.203,.346,.085,s>0?amber:sea,'opal',.047,12)
    d.mould(s*2.777,-.66,-.042,.751,2.517,.219,ink,'iron',.116)
    d.mould(s*2.776,-.616,.028,.514,2.313,.194,rust,'rust',.112)
    for(let j=0;j<4;j++){
      const v=-1.896+.143*j
      d.mould(s*2.802,v,.127-j*.021,.997-.117*j,.148,.471,brass,'brass',.044)
    }
    for(const dy of [-1,1]){
      const y=dy*.378
      d.rod([s*1.09,y,.738],[s*3.242,y,.738],.063,brass,'brass',10)
      d.rod([s*1.25,y,.732],[s*1.35,y,.732],.097,bronze,'copper',8,.095,true)
    }
    d.rod([s*2.515,0,.742],[s*3.128,0,.742],.418,rust,'rust',18,.454,true)
    d.rod([s*3.005,0,.742],[s*3.362,0,.742],.482,steel,'iron',18,.239,true)
    d.rod([s*3.211,0,.742],[s*3.825,0,.742],.204,bronze,'copper',12,.121,true)
    d.rod([s*3.461,0,.742],[s*3.617,0,.742],.236,brass,'brass',12,.19,true)
    for(const u of [2.578,2.714,2.998,3.112]){
      d.rod([s*(u-.046),0,.742],[s*(u+.039),0,.742],.484,brass,'copper',16,.482,true)
      d.rod([s*(u-.013),0,.742],[s*(u+.009),0,.742],.499,brass,'brass',17,.496,true)
    }
    for(const u of [2.795,2.881])d.rod([s*u,0,.742],[s*(u+.021),0,.742],.433,pine,'verdigris',18)
    for(let j=0;j<11;j++){
      const a=TAU*j/11,b=.419*cos(a),h=.742+.419*sin(a)
      d.rod([s*2.531,b,h],[s*2.469,b,h],.031,brass,'brass',6,.026,true)
    }
    d.rod([2.897*s,.269,.742],[2.897*s,.874,.742],.138,bronze,'copper',10)
    for(let j=0;j<3;j++)d.column(2.897*s,.622+.158*j,.742,.193,.088,brass,'brass',.189,12)
    const tube=i=>[s*(2.521+.376*cos(i*HALF/8)),.827+.376*sin(i*HALF/8),.742]
    for(let j=0;j<8;j++)d.rod(tube(j),tube(j+1),.122,bronze,'copper',12)
    d.rod(tube(8),[s*1.588,1.203,.742],.122,bronze,'copper',12)
    for(const u of [1.887,2.323])d.rod([s*u,1.203,.742],[s*(u+.097),1.203,.742],.176,brass,'brass',11,.177,true)
    d.rod([1.673*s,1.204,.772],[1.673*s,1.204,-.209],.184,coal,'iron',12,.186,true)
    for(const u of [-1,1]){
      d.rod([s*2.8,-.242,.445+u*.188],[s*2.803,-1.74,.075+u*.092],.074,bronze,'copper',8)
    }
    d.rod([s*2.021,-.666,.076],[s*3.287,-1.828,.068],.096,steel,'iron',8)
    for(let i=0;i<4;i++){
      const u=1.859+i*.246,top=2.732-i*.377
      d.mould(s*u,top*.5-.264,.048,.237,top+.234,.294,pine,'verdigris',.083)
      d.bar(s*u,top*.5-.227,.081,.049,top+.059,.044,brass,'brass')
      d.pin(s*u,top-.247,.061,.065,lime,'opal',.033,8)
    }
  }
  d.pin(0,0,-.352,1.813,ink,'iron',.207,56)
  d.pin(0,0,-.158,1.698,0x1c5b5c,'verdigris',.071,56)
  for(const [r,z,w,h,c,k] of [
    [2.09,.033,.212,.228,steel,'iron'],[2.027,.092,.124,.107,bronze,'copper'],
    [1.953,.119,.024,.037,amber,'hot'],[1.949,.086,.191,.222,coal,'iron'],
    [1.872,.162,.088,.132,brass,'brass'],[1.772,.085,.049,.109,hot,'neon'],
    [1.512,-.051,.095,.058,pine,'verdigris'],[1.42,-.037,.051,.07,brass,'brass'],
    [1.344,-.017,.054,.13,lime,'neon'],[.706,-.028,.056,.149,bronze,'copper']])
    d.rim(0,0,z,r,w,h,c,k,48)
  for(let j=0;j<48;j++){
    const a=TAU*j/48,u=cos(a),v=sin(a)
    d.pin(1.997*u,1.997*v,.087,.039,j%3?brass:bone,j%3?'brass':'hot',.035,7)
    d.rod([.819*u,.819*v,-.041],[1.271*u,1.271*v,-.041],.031,j%3?brass:sea,j%3?'copper':'opal',5)
  }
  // Raised prow above the housing. Individual shoulders and shaded
  // folds keep a strong silhouette against the blue sky behind the bridge.
  for(let j=-5;j<=5;j++){
    const a=HALF+j*.137,h=3.544-.227*Math.abs(j)
    const p=(r,b,z)=>[r*cos(a+b),r*sin(a+b),z]
    const u=p(1.96,-.066,-.131),v=p(1.96,.066,-.131),top=p(h,0,-.273),ridge=p(2.29,0,.012)
    d.face([u,top,ridge],j%2?0x35576c:brass,j%2?'verdigris':'brass')
    d.face([ridge,top,v],j%2?pine:bronze,j%2?'verdigris':'copper')
    d.rod(ridge,top,.031,j%2?sea:amber,'opal',6,.017)
    d.rod(u,top,.034,copperTone,'brass',6)
    d.rod(v,top,.034,copperTone,'brass',6)
    d.rod([0,-.839,-.296],top,.074,steel,'iron',6)
  }
}
const copperTone=0xc78347

function flywheel(d){
  d.rim(0,0,.284,1.676,.177,.173,rust,'rust',48)
  d.rim(0,0,.317,1.654,.063,.062,brass,'brass',48)
  d.rim(0,0,.333,1.527,.044,.063,brass,'brass',48)
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    const p=(u,r,z)=>[cos(a+u)*r,sin(a+u)*r,z]
    d.rod(p(-.237,.286,.193),p(.014,1.57,.217),.132,bronze,'copper',10,.069)
    d.rod(p(-.219,.322,.313),p(.024,1.583,.304),.047,brass,'brass',6,.019)
    d.rod(p(-.137,.712,.19),p(-.227,1.547,.174),.054,brass,'brass',6,.043)
    d.pin(...p(0,1.562,.323),.071,coal,'iron',.052)
    d.pin(...p(0,1.562,.381),.034,amber,'hot',.027)
    d.pin(...p(-.216,1.562,.309),.044,brass,'brass',.031)
    d.rod(p(.081,1.682,.19),p(.081,1.774,.191),.061,bronze,'copper',5,.054)
  }
  d.pin(0,0,-.055,.364,rust,'rust',.448,20)
  d.rim(0,0,.444,.367,.074,.123,brass,'brass',24)
  d.pin(0,0,.401,.267,blueGreen,'verdigris',.121,20)
  d.pin(0,0,.526,.162,brass,'brass',.086,8)
  d.pin(0,0,.612,.114,ink,'iron',.061,8)
  for(const s of sides){
    d.rod([s*.196,0,.416],[s*crank,0,.461],.093,bronze,'copper',8,.153)
    d.pin(s*crank,0,.422,.145,ink,'iron',.32,14)
  }
}
const blueGreen=0x195477

function rod(d){
  d.rod([0,0,.763],[throwBar,0,.763],.103,bronze,'copper',9,.064)
  d.rod([0,0,.862],[throwBar,0,.835],.029,brass,'brass',6,.022)
  for(const x of [0,throwBar]){
    d.pin(x,0,.655,.166,coal,'iron',.252,13)
    d.rim(x,0,.962,.151,.049,.076,brass,'brass',16)
    d.pin(x,0,.909,.101,rust,'rust',.064)
    d.pin(x,0,.975,.066,bone,'ivory',.037,6)
  }
}

function plunger(d){
  d.mould(0,0,.782,.219,.713,.168,pine,'verdigris',.054)
  for(const s of sides)d.rod([-.135,s*.378,.738],[.135,s*.378,.738],.105,bronze,'copper',9,.101,true)
  d.rod([0,0,.731],[1.367,0,.731],.067,brass,'brass',12)
}

export function hydraulicWheel(ctx,group,coat,fixed){
  const x=208.835,y=7.572,z=-92.979
  fixed.at(x,y,z,Math.PI,()=>casing(fixed))
  const mount=new THREE.Group()
  mount.position.set(x,y,z)
  mount.rotation.y=Math.PI
  group.add(mount)
  const assemble=(name,make)=>{
    const d=new Works(coat,name)
    make(d)
    return d.finish(mount)
  }
  const rotor=assemble('cast flywheel',flywheel)
  const rod1=assemble('big end and crank',rod),rod2=rod1.clone()
  const ram1=assemble('crosshead and shoe',plunger),ram2=ram1.clone()
  mount.add(rod2,ram2)
  ram2.rotation.z=Math.PI
  function turn(t){
    // Two revolutions of the bridge compressor per three strokes of No. 4.
    // Keep the two big ends on the same crank and solve the pinned rods.
    const a=TAU*t/(2.64*1.5),u=crank*cos(a),v=crank*sin(a)
    const alpha=-Math.asin(v/throwBar)
    rotor.rotation.z=a
    rod1.rotation.z=alpha;rod2.rotation.z=Math.PI+alpha
    rod1.position.set(u,v,0);rod2.position.set(-u,-v,0)
    const stroke=u+Math.sqrt(throwBar*throwBar-v*v)
    ram1.position.x=stroke;ram2.position.x=-stroke
  }
  turn(0)
  ctx.updates.push((_dt,t)=>{
    if(!group.visible)return
    const eye=ctx.camera.position
    mount.visible=(eye.x-x)**2+(eye.y-y)**2+(eye.z-z)**2<111**2
    if(mount.visible)turn(t)
  })
}
