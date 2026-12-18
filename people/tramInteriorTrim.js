import { TAU, abs, cos, sin, max, tint } from './form.js'
import { benchRise } from './seating.js'
import { facing, wood, wine, copper, brass, gold, cream, iron, ink } from './tramPaint.js'

const sides=[-1,1]
const burl=0x69332b,reed=0x411d21,dark=0x1e1520,walnut=0x8c472e
const jade=0x1c554c,hide=0x10363a,welt=0x367063
const polished=a=>tint(copper,gold,.18+.77*max(0,cos(a*2-.85))**5)
const milk=[4.26,2.268,.934]

function lining(f) {
  // Light pools follow the ceiling fittings and come back a little cooler
  // in the polished boards. Leave a narrow, dark joint between the planks.
  for(let i=0;i<18;i++) {
    const x=-1.062+i*.118
    const steps=i<4||i>=14?1:16
    f.grid(2,steps,(a,j,k)=>[x+[0,.006,.118][k],.664,(j/steps-.5)*9.926],
      (a,j,k,p)=>{
        const hot=max(0,cos(p[2]*2.55))**2*max(0,1-abs(p[0])*1.28)
        const board=tint(0x3e2025,0x66332a,.51+.36*sin(i*11.723)+.122*cos(i*19.71+j))
        return k===0?ink:tint(board,0x995136,.55*hot)
      },false)
  }
  const arch=(a,z,r=0)=>[(1.056-r)*sin(a),2.742+(.435-r)*cos(a),z]
  f.grid(20,20,(a,j,i)=>arch((i/20-.5)*Math.PI,(j/20-.5)*9.909),
    (a,j,i,p)=>{
      const centre=abs(p[0])<.416
      const light=.5+.48*cos(2.53*p[2])
      const edge=abs(i-10)
      const base=edge===4||edge===9?burl:edge<4?0x783f30:0x442126
      return tint(base,0xffb052,(centre?.439:.093)*light**2)
    },false)
  for(const s of sides)for(const a of [.404,.443,1.165]) {
    const p=arch(a*s,0,.007)
    f.stroke([[p[0],p[1],-4.93],[p[0],p[1],4.93]],a===.404?.019:.008,a===.404?reed:brass,5)
  }
  for(let i=-6;i<=6;i++){
    const z=.817*i
    const row=Array.from({length:21},(_,j)=>arch((j/20-.5)*Math.PI,z,.015))
    f.sweep(row,.029,reed,4,false,[0,0,1])
    f.sweep(row.map(([x,y,z])=>[x*.982,y-.021,z]),.009,polished,4,false,[0,0,1])
  }
}

function lanterns(f) {
  // A spun mount, a frosted bowl, and a retaining cage. Keeping the
  // ribs in the same radial profile as the glass avoids floating hoops.
  const opal=[[2.889,.041,.44],[2.895,.077,.66],[2.907,.106,.9],
    [2.924,.142,1],[2.943,.162,.93],[2.964,.177,.8],[2.99,.185,.62],[3.022,.184,.37]]
  for(const z of [-4.087,-2.451,0,2.451,4.087]) {
    // Concentric rings seat a fluted opal shade against the timber rib.
    f.loft([[3.018,.199,.199,z],[3.038,.203,.203,z],[3.047,.222,.222,z],
      [3.06,.231,.231,z],[3.085,.231,.231,z],[3.1,.224,.224,z],
      [3.118,.177,.177,z],[3.128,.121,.121,z],[3.176,.104,.104,z]],
      (a,j)=>[brass,iron,copper,gold,brass,copper,iron,brass,reed][j],20,null,false)
    f.loft(opal.map(([y,r])=>[y,r,r,z]),
      (a,j)=>tint([1.516,.584,.194],milk,opal[j][2]*(.917+.081*cos(12*a))),24,null,false)
    for(const [y,r]of [[3.016,.195],[2.964,.185],[2.904,.102]]){
      f.loft([[y-.007,r-.004,r-.004,z],[y-.003,r+.003,r+.003,z],
        [y+.005,r+.005,r+.005,z],[y+.009,r,r,z]],polished,18,null,false)
    }
    f.loft([[2.841,.012,.012,z],[2.854,.027,.027,z],[2.869,.026,.026,z],
      [2.879,.047,.047,z],[2.885,.048,.048,z],[2.903,.094,.094,z]],polished,16)
    for(let i=0;i<6;i++) {
      const a=TAU*i/6,x=sin(a),w=cos(a)
      f.sweep(opal.map(([y,r])=>[(r+.005)*x,y,z+(r+.005)*w]),.005,copper,5,false)
    }
  }
  for(const s of sides)for(const z of [-2.8595,-1.2255,1.2255,2.8595]) {
    const x=s*.947
    f.stroke([[s*1.045,2.737,z],[x+s*.036,2.748,z],[x+.007*s,2.74,z],[x,2.711,z]],.016,polished,9,7)
    f.loft([[2.623,.093,.093,z,x],[2.635,.095,.095,z,x],[2.644,.082,.082,z,x],
      [2.654,.079,.079,z,x],[2.683,.072,.072,z,x],[2.707,.047,.047,z,x],
      [2.711,.032,.032,z,x],[2.728,.03,.03,z,x]],
      (a,j)=>[copper,gold,brass,iron,copper,brass,reed,polished(a)][j],16,null,false)
    f.loft([[2.564,.014,.014,z,x],[2.571,.043,.043,z,x],[2.581,.059,.059,z,x],
      [2.595,.073,.073,z,x],[2.61,.081,.081,z,x],[2.627,.083,.083,z,x]],
      (a,j)=>tint([1.52,.71,.26],milk,[.63,.94,1,.92,.68,.39][j]*(.9+.1*cos(8*a))),16,null,false)
    f.loft([[2.557,.014,.014,z,x],[2.566,.028,.028,z,x],[2.575,.05,.05,z,x]],polished,16)
    for(let k=0;k<4;k++){
      const a=(k+.5)*TAU/4,u=sin(a),v=cos(a)
      f.sweep([[x+.048*u,2.574,z+.048*v],[x+.077*u,2.595,z+.077*v],
        [x+.086*u,2.612,z+.086*v],[x+.087*u,2.627,z+.087*v]],.0035,copper,4,false)
    }
  }
}

function panels(f,s) {
  const side=facing(f,s*1.054,0,-s,0)
  side.panel(0,1.175,7.361,1.036,wood)
  side.panel(0,1.608,7.361,.133,reed,.004)
  side.panel(0,1.682,7.361,.048,walnut,.011)
  side.panel(0,1.664,7.36,.014,brass,.013)
  side.panel(0,2.735,7.363,.106,wood,.01)
  side.panel(0,2.702,7.367,.011,gold,.013)
  side.panel(0,2.565,7.356,.034,reed,.004)
  side.panel(0,2.573,7.358,.006,brass,.007)
  for(let i=-5;i<=4;i++) {
    const u=(i+.5)*.817
    side.panel(u,2.197,.079,1.139,reed,.016)
    side.panel(u,2.216,.052,1.058,walnut,.02)
    side.panel(u,2.204,.018,1.069,brass,.022)
    side.panel(u,1.743,.081,.101,copper,.025,.011)
    side.disc(u,1.739,.013,gold,.029,7)
    for(const k of sides){
      const a=u+k*.0395
      f.patch([side.at(a,1.666,-.03),side.at(a,2.781,-.03),side.at(a,2.781,.016),side.at(a,1.666,.016)],wood)
      if((i!==-5||k>0)&&(i!==4||k<0))side.shape([[a,2.581],[a+k*.026,2.647],[a+k*.116,2.686],[a,2.698]],reed,.018)
    }
  }
  for(let i=-4;i<=4;i++) {
    const u=i*.817
    // Raised sill and recessed finger pull set between screwed shoes.
    side.panel(u,1.687,.724,.026,reed,.018,.006)
    side.panel(u,1.696,.71,.006,brass,.019)
    side.panel(u,1.72,.126,.052,copper,.02,.009)
    side.panel(u,1.72,.117,.046,dark,.022,.007)
    f.finish('brass')
    for(const k of sides)side.disc(u+k*.047,1.72,.005,gold,.025,8)
    side.line([[u-.031,1.72,.022],[u-.031,1.72,.039],[u-.026,1.721,.047],
      [u-.018,1.722,.05],[u+.018,1.722,.05],[u+.026,1.721,.047],
      [u+.031,1.72,.039],[u+.031,1.72,.022]],.0065,polished,.012,7)
    f.finish('wood')
  }
  for(const k of sides) {
    const end=facing(f,0,k*4.95,0,-k)
    const u=.523*s
    end.panel(u,1.175,1.056,1.036,reed)
    end.panel(u,1.201,.918,.772,copper,.013,.043)
    end.panel(u,1.201,.904,.747,wood,.019,.044)
    end.panel(u,1.203,.806,.652,burl,.021,.04)
    end.panel(u,1.678,1.066,.077,copper,.024)
    end.panel(u,1.713,1.066,.014,gold,.034)
    end.panel(u,2.543,1.066,.041,wood,.008)
    end.panel(u,2.71,1.063,.071,reed,.007)
    end.panel(u,2.687,1.072,.011,brass,.011)
    end.panel(.617*s,2.194,.061,1.066,wood,.014)
    end.panel(.617*s,2.195,.019,1.042,brass,.017)
    end.shape([[0,2.736],[s*1.056,2.736],[s*.984,2.934],[s*.749,3.074],[s*.42,3.16],[0,3.198]],reed)
    if(s<0){
      end.panel(0,2.197,.064,1.067,wood,.017)
      end.panel(0,2.197,.014,1.068,brass,.019)
    }
    const x=s*1.019,z=k*4.916
    f.stroke([[x,.663,z],[x,2.792,z]],.055,reed,8)
    f.stroke([[x*.966,1.664,z*.994],[x*.966,2.742,z*.994]],.012,brass,6)
    side.panel(k*4.726,1.175,.464,1.036,reed)
    side.panel(k*4.72,1.673,.466,.065,copper,.008)
    side.panel(k*4.72,2.543,.469,.036,wood,.009)
    side.panel(k*4.72,2.709,.471,.077,reed,.009)
  }
}

function seats(f,s) {
  const side=facing(f,s*.558,0,-s,0)
  f.finish('wood')
  side.panel(0,.851,6.899,.39,dark,.01)
  side.panel(0,.933,6.89,.176,burl,.016)
  f.finish('brass')
  side.panel(0,.852,6.887,.018,brass,.022)
  side.line([[-3.435,.764],[3.435,.764]],.016,copper,.068,6)
  const squash=v=>Math.sign(v)*abs(v)**.43
  // Put the sampling rows on the button centres and either side of the welt.
  // The front and rear panels meet along their radiused ends.
  const marks=[0,.118,.204,.244,.282,.333,.365,.378]
  const rows=[
    [1.077,.378,.058,hide],[1.185,.378,.074,jade],[1.3,.378,.077,0x246050],
    [1.339,.378,.077,jade],[1.36,.378,.076,0x205950],[1.381,.378,.076,jade],
    [1.432,.378,.077,0x266058],[1.541,.373,.064,hide],[1.55,.374,.069,welt],
    [1.558,.371,.059,jade],[1.579,.361,.056,welt],[1.603,.342,.031,hide]
  ]
  for(let i=-4;i<=4;i++) {
    const z=.768*i,x=.788*s
    f.finish('hide')
    // The welt follows a continuous rounded edge. Two shallow folds and
    // inset studs make each padded section catch its own strip of light.
    f.loft([[.981,.252,.376,z,x],[1.024,.263,.383,z,x],[1.042,.269,.384,z,x],
      [1.079,.261,.374,z,x],[1.109,.195,.313,z,x]],
      (a,j)=>[reed,hide,welt,jade,0x22665b][j],20,
      (p,a,j)=>{p[0]=x+[.252,.263,.269,.261,.195][j]*squash(sin(a));p[2]=z+.383*squash(cos(a))},true)
    let pull=0
    f.grid(28,rows.length-1,(a,j,k)=>{
      const [h,w,d]=rows[j]
      const u=marks[abs(k%14-7)]*Math.sign(cos(a))/.378
      const edge=Math.sign(sin(a))*Math.pow(max(0,1-u**6),1/3)
      const offset=.378*abs(u)
      const radius=Math.hypot(Math.min(offset,abs(offset-.244)),h-1.36)
      pull=s*edge<0?Math.exp(-(radius*radius)/.00137):0
      return [s*(.931+(h-1.33)*.149+.014*pull)+d*edge,h,z+w*u]
    },(a,j)=>tint(rows[j][3],0x061626,.54*pull+.32*abs(cos(a))**7),true,true)
    // The contrasting piping rolls around the front corners.
      const seam=Array.from({length:11},(_,index)=>{
        const a=(index/10-.5)*3.92
      return [x-s*.269*squash(cos(a)),1.042,z+.382*squash(sin(a))]
    })
    f.sweep(seam,.0057,welt,4,false,[0,1,0])
    f.finish('brass')
    for(const u of [-.244,0,.244]) {
      const face=facing(f,s*(u?.868:.865),z,-s,0)
      face.disc(u,1.36,.018,copper,.001,12)
      face.disc(u,1.36,.012,brass,.004,12)
      face.disc(u,1.364,.006,gold,.005,8)
    }
    const u=z
    side.panel(u,.928,.477,.115,brass,.019,.019)
    side.panel(u,.928,.464,.104,dark,.021,.016)
    for(let k=-3;k<=3;k++) {
      side.panel(u+.057*k,.929,.018,.088,copper,.023)
      side.panel(u+.057*k-.005,.929,.004,.087,brass,.024)
    }
  }
  for(const k of sides) {
    const end=facing(f,s*.782,k*3.451,0,k)
    f.finish('wood')
    end.panel(0,.886,.504,.43,reed,0,.044)
    end.panel(0,.899,.456,.291,copper,.004,.039)
    end.panel(0,.899,.436,.267,wood,.008,.036)
    f.finish('brass')
    const z=k*3.456
    f.sweep([[s*.55,1.015,z],[s*.55,1.244,z],[s*.56,1.286,z],
      [s*.586,1.319,z],[s*.628,1.339,z],[s*.675,1.345,z],[s*1.043,1.345,z]],
      .019,polished,10,true,[0,0,1])
    f.sweep([[s*.682,1.345,z,.026],[s*.696,1.345,z,.031],
      [s*.722,1.345,z,.032],[s*.938,1.345,z,.032],[s*.961,1.345,z,.027]],
      .03,walnut,10,false,[0,0,1])
    for(const a of [.68,.957])f.sweep([[s*a,1.345,z],[s*(a+.015),1.345,z]],.03,gold,10,true,[0,0,1])
    end.panel(0,.896,.386,.218,brass,.01,.031)
    end.panel(0,.896,.378,.209,reed,.011,.028)
    for(const sign of sides)for(let j=0;j<3;j++){
      const v=sign*(.129-.035*j)
      end.shape([[v,.893],[v+.025,.929],[v,.969],[v-.025,.929]],j===2?copper:walnut,.012)
    }
  }
}

export function woodwork(f) {
  lining(f.finish('wood'))
  lanterns(f.finish('brass'))
  for(const s of sides) {
    panels(f.finish('wood'),s)
    const start=f.positions.length
    seats(f.finish('hide'),s)
    for(let i=start+1;i<f.positions.length;i+=3)
      f.positions[i]+=benchRise*Math.min(1,Math.max(0,(f.positions[i]-.665)/.335))
  }
}

export function handrails({fixed,f,pivot,bones}) {
  const straps=[]
  fixed.finish('brass')
  f.finish('hide')
  for(const s of sides) {
    const x=s*.543
    fixed.stroke([[x,2.788,-3.587],[x,2.788,3.587]],.022,polished,12)
    for(const z of [-3.463,-.388,3.463]) {
      const u=(z>3?.782:.499)*s
      const radius=.157
      const bend=Array.from({length:8},(_,j)=>{
        const a=Math.PI*j/14
        return [u+s*radius*(1-cos(a)),2.554+radius*sin(a),z]
      })
      fixed.sweep([[u,.663,z],...bend,[s*1.045,2.711,z]],.021,polished,12,true,[0,0,1])
      for(const y of [.682,1.016,2.418,2.533])fixed.loft([[y,.022,.022,z,u],[y+.005,.032,.032,z,u],
        [y+.014,.033,.033,z,u],[y+.026,.028,.028,z,u],[y+.032,.022,.022,z,u]],
        (a,j)=>j===2?gold:polished(a),12,null,false)
      fixed.loft([[.664,.065,.065,z,u],[.675,.061,.061,z,u],[.684,.038,.038,z,u]],copper,12)
      fixed.loft([[1.043,.024,.024,z,u],[1.359,.024,.024,z,u]],burl,8,null,false)
      fixed.loft([[1.355,.031,.031,z,u],[1.371,.031,.031,z,u]],gold,8)
    }
    for(let i=-4;i<=4;i++) {
      const z=i*.766
      if(!(i%2)) {
        fixed.stroke([[x,2.777,z],[x,3.112,z]],.018,polished,6)
        fixed.loft([[2.78,.032,.032,z,x],[2.823,.031,.031,z,x]],brass,8)
      }
      if(i===4)continue
      const id=pivot('Grip',x,2.788,z,0)
      const held=s===-1&&i===-2
      straps.push({bone:bones[id],held,phase:i*1.381+s*.42})
      f.at(id)
      f.sweep([[x,2.823,z,.024,.019],[x,2.771,z,.021,.018],[x,2.678,z,.012,.017]],.02,walnut,7)
      const face=facing(f,x,z,-s,0)
        for(const y of [2.71,2.744]){
          face.disc(0,y,.009,reed,.02,10)
          face.disc(0,y,.006,gold,.022,10)
        }
      f.loft([[2.647,.026,.026,z,x],[2.683,.018,.018,z,x]],polished,8)
      const loop=[[0,2.652],[.019,2.65],[.031,2.641],[.038,2.628],
        [.08,2.52],[.081,2.505],[.076,2.491],[.066,2.482],[.053,2.478]]
      loop.push(...loop.slice().reverse().map(([v,y])=>[-v,y]))
      f.sweep(loop.map(([v,y])=>[x,y,z+v]),.012,
        a=>tint(0x66321f,cream,.133+.46*max(0,cos(a+1.026))**3),8,false)
      // One lathed grip with recessed knurling instead of floating rings.
      f.sweep(Array.from({length:11},(_,j)=>[x,2.478,z+(j-5)*.0095,
        .0165+(j%2)*.0018+.0015*cos((j-5)*.28)]),.018,
        (a,j)=>j%2?wine:reed,8,false)
      f.finish('brass')
      for(const k of sides)f.sweep([[x,2.478,z+.044*k,.019],[x,2.478,z+.048*k,.021],
        [x,2.478,z+.057*k,.02],[x,2.478,z+.062*k,.013]],.018,polished,9,false)
      f.finish('hide')
    }
  }
  f.at(0)
  return (time,run,swing)=>{
    for(const {bone,held,phase} of straps){
      if(held)continue
      bone.rotation.x=swing*(1+.053*sin(phase))+run*.018*sin(time*4.49+phase)
      bone.rotation.z=.024*sin(phase)+run*.014*sin(time*3.31+phase)
    }
  }
}
