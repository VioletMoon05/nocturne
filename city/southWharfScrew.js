import * as THREE from 'three'
import { TAU, HALF, sin, cos, tint } from './draft.js'
import { Marine, bronze, brass, copper, iron, navy, coal, oxide, amber, ice, pearl, red, sides } from './southWharfAlloy.js'

// Each blade is a twisted foil with a rounded back and a much finer
// trailing edge. Share its interior normals all the way out to the tip.
function blade(d,azimuth){
  const radial=19,chord=12,rows=2*chord,verts=rows*(radial+1)
  const points=[],normals=[]
  for(let j=0;j<=radial;j++){
    const t=sin(j/radial*HALF)
    const r=.643+2.913*t
    const w=.016+(.411+1.517*t**.68)*Math.sqrt(1-t**3.1)
    const pitch=.861-.548*t,lean=.18*t+.521*t*t
    for(let i=0;i<rows;i++){
      const q=i*TAU/rows,u=cos(q),v=sin(q)
      const width=w*(u-.132*t)
      const crown=.169*(1.-u*u)*(1.-.68*t)
      const h=(.066+.198*(1.-t))*(1.+.211*u)*v+crown
      const arc=azimuth+lean+(width*cos(pitch)-h*sin(pitch))/r
      points.push(new THREE.Vector3(r*sin(arc),r*cos(arc),width*sin(pitch)+h*cos(pitch)-.167*t))
    }
  }
  const a=new THREE.Vector3(),b=a.clone(),p=a.clone()
  for(let i=0;i<verts;i++){
    const u=i%rows
    a.subVectors(points[i+(u===rows-1?1-rows:1)],points[i+(u===0?rows-1:-1)])
    b.subVectors(points[i+rows]||points[i],points[i-rows]||points[i])
    normals.push(p.crossVectors(b,a).normalize().clone())
  }
  const batch=d.batch('screw'),first=batch.p.length/3
  for(let i=0;i<verts;i++){
    const j=(i/rows)|0,n=i%rows,z=points[i],normal=normals[i]
    const color=tint(n===0||n===chord?0xffd897:0xee9b57,.739+.331*j/radial)
    d.vertex(batch,z.x,z.y,z.z,normal.x,normal.y,normal.z,color,j/radial,n/rows)
    if(j===radial)continue
    const q=first+i,v=q+(n===rows-1?1-rows:1)
    batch.i.push(q,q+rows,v+rows,q,v+rows,v)
  }
  const tip=first+radial*rows
  for(let k=2;k<rows;k++)batch.i.push(tip,tip+k-1,tip+k)
}

function propeller(d){
  for(let k=0;k<4;k++)blade(d,.364+k*HALF)
  d.rod([0,0,-.644],[0,0,.644],.82,copper,'screw',36,.831,true)
  for(const s of sides)d.at(0,0,0,s>0?0:Math.PI,()=>{
    d.rod([0,0,.64],[0,0,.864],.806,brass,'screw',32,.732,true)
    d.boss(0,0,.852,.686,0x7c452c,'bronze',30,.083)
    d.boss(0,0,.931,.549,brass,'screw',28,.297)
    d.boss(0,0,1.221,.284,iron,'bronze',8,.192)
    d.boss(0,0,1.406,.167,amber,'bronze',16,.037)
    for(let i=0;i<12;i++){
      const t=i*TAU/12
      d.boss(.609*cos(t),.609*sin(t),.944,.041,pearl,'bronze',6,.052)
    }
  })
}

function cradle(d){
  for(const s of sides){
    // Slings run to the axle outside the swept volume of the blades.
    const z=1.131*s
    for(const t of [-.08,.08]){
      const end=(z+t)
      d.rod([-.478,.16,end],[-.329,4.198,z],.052,iron,'plate',6)
      d.rod([.478,.16,end],[.329,4.198,z],.052,iron,'plate',6)
      d.bezel(0,.159,end,.481,.051,iron,'plate',13,Math.PI,TAU)
    }
    d.bar(0,4.294,z,1.347,.336,.46,oxide,'bronze')
    d.rod([0,4.454,z],[0,4.901,.314*s],.113,brass,'bronze',7)
    for(const t of sides)d.boss(t*.431,4.293,z+.247*s,.085,copper,'bronze')
  }
  d.bar(0,4.294,0,1.059,.311,2.566,copper,'bronze')
  d.bar(0,4.933,0,1.049,.48,.753,iron,'plate')
  for(const s of sides)d.at(0,4.935,0,s===1?0:Math.PI,()=>{
    d.boss(0,0,.294,.497,bronze,'bronze',15,.16)
    d.boss(0,0,.454,.376,oxide,'bronze',15,.112)
    d.boss(0,0,.57,.141,brass,'bronze')
  })
}

function trolley(d){
  d.block(0,16.321,0,2.388,.318,3.817,coal,'plate',.149)
  d.block(0,16.636,0,2.928,.526,3.891,oxide,'plate',.147)
  for(const s of sides)d.at(0,0,0,s>0?0:Math.PI,()=>{
    d.bar(0,16.871,1.933,2.687,.087,.095,brass,'bronze')
    for(const u of sides){
      d.boss(u*.734,16.649,1.83,.316,navy,'plate',10,.198)
      d.boss(u*.734,16.649,2.028,.213,copper,'bronze',10,.077)
      d.boss(u*.734,16.649,2.113,.084,red,'bulb')
    }
  })
}

function tower(d,x){
  const dist=11.223
  // The bridge crane runs between the two bonded warehouses. The outer
  // toes sit on heavy masonry corbels above the existing shop cornices.
  d.block(x*dist,5.463,0,1.276,15.692,5.712,iron,'plate',.127)
  for(const z of [-2.546,2.546]){
    const p=y=>[x*(10.793-.031*y),y,z]
    const a=p(6.693),b=p(20.371)
    d.rod(a,b,.419,oxide,'plate',6,.267)
    d.rod([a[0]-x*.34,a[1],a[2]],[b[0]-x*.218,b[1],b[2]],.074,copper,'bronze',5)
    d.rod(p(10.563),[x*6.237,17.427,z],.371,oxide,'bronze',5,.26)
    d.rod(p(13.563),[x*6.624,17.427,z],.176,copper,'bronze',5)
    d.rod(p(8.316),[x*6.187,17.439,z],.104,iron,'plate',4)
    for(let j=0;j<7;j++) {
      const h=6.95+j*1.721
      d.rod(p(h),[x*11.23,h,z],.103,brass,'bronze',4)
    }
    d.block(x*10.539,5.596,z,1.782,1.821,1.028,bronze,'bronze',.056)
    for(let j=0;j<4;j++)d.bar(x*10.516,6.003+j*.317,z,1.833-j*.064,.113,1.112,amber,j===1?'bulb':'bronze')
  }
  for(let i=-2;i<=2;i++){
    const z=i*.911
    d.block(x*10.613,7.338,z,.262,9.537,.521,i%2?iron:oxide,'bronze')
    d.block(x*10.435,7.646,z,.088,8.776,.126,amber,i%2?'bronze':'bulb')
  }
  for(let j=0;j<=7;j++){
    const y=7.225+j*1.361
    d.bar(x*10.238,y,0,.561,.136,5.477,copper,'bronze')
  }
  d.block(x*10.327,20.451,0,2.13,.631,6.4,oxide,'bronze')
  d.block(x*10.327,21.098,0,1.762,.33,6.068,brass,'bronze')
  for(const v of sides){
    d.column(x*10.158,21.391,v*2.415,.284,.431,red,'bulb',.271,8)
    d.column(x*10.158,21.821,v*2.415,.313,.087,copper,'bronze',.146,8)
  }
  // The load is carried past the glass by a pair of shoe castings.
  // Show their pin heads to the pedestrian directly below the girder.
  d.at(x*10.178,6.281,0,-x*HALF,()=>{
    d.bar(0,.377,0,5.579,.696,.534,oxide,'plate')
    d.bar(0,.237,.314,4.557,.529,.392,navy,'plate')
    d.print(9,0,.044,.519,3.742,.392,pearl)
    for(const s of sides){
      d.boss(s*2.537,.317,.456,.509,bronze,'bronze',14,.094)
      d.boss(s*2.537,.317,.543,.399,iron,'plate',13,.174)
      d.boss(s*2.537,.317,.718,.243,brass,'screw',8,.113)
      d.boss(s*2.537,.317,.831,.114,copper,'bronze',6,.023)
      for(const h of [-.383,-.562]){
        d.bar(s*2.499,h,.247,.813,.091,.756,copper,'bronze')
      }
      d.bar(0,.254+s*.221,.548,3.968,.047,.056,brass,'bronze')
      d.rod([s*2.531,.512,.423],[s*2.531,2.134,1.441],.082,copper,'bronze',5)
    }
  })
}

function operatorFloor(d){
  d.at(-6.648,13.641,0,0,()=>{
    // The grated trap and two inspection lamps are visible from the
    // raised kerb. The side platform on the right wraps into the cab.
    d.block(0,-.192,0,4.027,.223,4.337,iron,'plate',.352)
    d.block(0,-.264,0,3.872,.097,4.209,bronze,'bronze',.393)
    d.bar(0,-.229,0,2.948,.129,3.128,navy,'plate')
    for(let j=-6;j<=6;j++){
      const x=j*.212
      for(const s of sides)d.bar(x,-.327,s*.683,.126,.163,1.317,copper,'bronze')
    }
    for(const z of [-1.434,0,1.434])d.bar(0,-.344,z,3.226,.188,.158,bronze,'bronze')
    for(const s of sides){
      d.bar(1.478*s,-.336,0,.167,.143,2.876,brass,'bronze')
      for(const t of sides){
        const x=s*1.238,z=t*1.729
        d.column(x,-.413,z,.221,.201,bronze,'bronze',.236,12)
        d.column(x,-.481,z,.137,.126,pearl,'glass',.204,12)
        d.column(x,-.497,z,.119,.042,copper,'bronze',.137,11)
      }
      for(let i=0;i<3;i++){
        const x=s*(1.638+.078*i),z=-1.537+.057*i
        const p=[[x,-.266,z],[x+.144*s,-.418-i*.061,z+.427],[x+.144*s,-.418-i*.061,1.03],[x,-.266,1.69]]
        d.chain(p,.039,brass,'bronze',5)
      }
      d.bar(s*1.468,2.858,0,.157,.193,4.774,iron,'plate')
      d.block(s*1.468,3.019,0,.221,.397,4.821,bronze,'bronze')
      d.bar(s*1.461,2.917,0,.167,.037,4.919,amber,'bulb')
      for(let i=-1;i<=1;i++){
        const z=1.091*i
        d.bar(1.967*s,1.919,z,.138,2.251,.114,bronze,'bronze')
        d.bar(2.023*s,1.673,z,.059,1.647,.051,brass,'bronze')
      }
    }
    d.at(1.976,.114,0,HALF,()=>{
      d.bar(0,.201,0,3.338,.383,.235,iron,'plate')
      d.print(4,0,.039,.129,2.268,.319,tint(pearl,1.432))
      for(const s of sides){
        d.boss(s*1.371,.209,.121,.092,red,'bulb',8,.037)
        d.bar(0,2.739+s*.343,.106,3.633,.117,.162,copper,'bronze')
      }
      d.bar(0,1.644,.133,3.537,.079,.089,iron,'plate')
      for(let j=-5;j<=5;j++)d.bar(j*.281,2.716,.149,.127,.528,.068,bronze,'bronze')
    })
  })
}

function crossbeam(d){
  for(const s of sides)d.at(0,0,0,s<0?Math.PI:0,()=>{
    d.block(0,17.022,2.432,21.613,.714,.743,oxide,'plate')
    d.block(0,19.752,2.432,21.943,.491,.69,iron,'plate')
    for(const h of [17.049,17.706,19.786,20.238])d.bar(0,h,2.589,21.883,.092,.537,copper,'bronze')
    d.bar(0,17.183,2.841,20.027,.079,.093,amber,'bulb')
    for(let i=-6;i<=6;i++) {
      const x=i*1.551
      d.bar(x,18.684,2.41,.219,2.128,.326,oxide,'bronze')
      d.rod([x-.762,17.507,2.473],[x+.762,19.838,2.473],.144,copper,'bronze',4)
      d.rod([x+.762,17.507,2.329],[x-.762,19.838,2.329],.128,iron,'plate',4)
      for(let j=0;j<3;j++)d.boss(x+j*.397,17.474,2.822,.043,brass,'bronze')
      d.bar(x,20.605,2.631,.076,.824,.076,bronze,'bronze')
      if(!(i%2))d.boss(x,17.535,2.849,.096,ice,'bulb',7)
    }
    for(const y of [20.703,21.047])d.bar(0,y,2.631,20.659,.069,.069,copper,'bronze')
    d.block(0,17.861,2.649,10.74,1.721,.344,navy,'plate',.076)
    d.print(2,0,17.989,2.836,10.426,1.458,tint(pearl,1.776))
    for(const h of [17.924,19.499])d.bar(0,h,2.844,10.851,.097,.156,brass,'bronze')
    for(const x of [-7.116,7.116]){
      d.block(x,18.082,2.776,2.761,1.233,.131,oxide,'plate')
      for(let i=-1;i<=1;i++){
        const u=x+.608*i
        d.rod([u-.287,18.251,2.896],[u+.287,19.141,2.896],.134,amber,'sail',4)
      }
      d.column(x,16.385,2.422,.222,.671,coal,'plate',.148,8)
      d.column(x,16.247,2.422,.491,.197,bronze,'bronze',.199,8)
      d.column(x,16.172,2.422,.411,.086,pearl,'bulb',.423,8)
    }
  })
  for(let i=-4;i<=4;i++){
    const x=2.124*i
    d.bar(x,17.341,0,.316,.439,5.238,bronze,'bronze')
    d.rod([x-1.023,17.398,-2.231],[x+1.023,17.398,2.231],.128,iron,'plate',5)
  }
  // Operator's cabin with two bent glazing returns and lamps inside.
  d.block(-6.648,13.641,0,3.877,3.367,4.143,oxide,'plate',.363)
  for(const f of sides)d.at(-6.648,0,0,f>0?0:Math.PI,()=>{
    for(let j=-2;j<=2;j++)d.panel(.576*j,14.742,2.082,.498,1.927,j%2?0xffbb6e:0xe59350,'glass')
    d.print(3,0,13.888,2.09,3.206,.591,tint(0xfff0cd,1.441))
    d.bar(0,14.667,2.11,3.297,.11,.276,brass,'bronze')
    d.bar(0,15.821,2.109,3.181,.082,.124,iron,'plate')
    d.bar(0,13.703,2.11,3.32,.164,.271,iron,'plate')
    d.bar(0,16.656,2.239,3.612,.177,.583,copper,'bronze')
  })
  for(let j=-2;j<=2;j++)d.block(-4.711,14.742,j*.674,.029,1.817,.594,amber,'glass')
  operatorFloor(d)
}

export function wharfHoist(ctx,d,group,coat,phase){
  const X=168,Z=96
  d.at(X,0,Z,0,()=>{
    for(const s of sides)tower(d,s)
    crossbeam(d)
  })
  ctx.nav.air(X,16.95,Z,22.547,4.931,6.4)
  ctx.nav.air(X+.23,6.137,Z,10.679,10.813,3.14)
  ctx.nav.air(X-6.648,13.031,Z,4.087,4.046,4.926)
  const build=(name,draw)=>{
    const part=new Marine(coat,name)
    draw(part)
    return part.finish(group)
  }
  const carriage=build('travelling crab',trolley)
  const sling=build('lifting sling',cradle)
  const screw=build('four blade screw',propeller)
  const ropes=build('wire falls',w=>{
    for(const s of [-.436,.436])for(const t of [-.21,.21])
      w.rod([s,0,t],[s,1,t],.046,bronze,'rope',6)
  })
  ctx.updates.push(()=>{
    const t=phase.value*.331
    const x=X+.312+1.037*cos(t),y=10.228+.674*cos(t*2+.517)
    carriage.position.set(x,0,Z)
    ropes.position.set(x,y+4.861,Z)
    ropes.scale.y=16.447-ropes.position.y
    sling.position.set(x,y,Z)
    screw.position.copy(sling.position)
    // The swivel at the hook lets the whole sling yaw. Keeping the
    // straps aligned to the axle prevents the blades passing through.
    sling.rotation.y=.16+.137*cos(t+.4)
    screw.rotation.set(.018*sin(t*2),sling.rotation.y,.239*sin(t+.624))
  })
}
