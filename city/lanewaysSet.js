import { Group, Vector3 } from 'three'
import { Draft, TAU, sin, cos, tint, rounded } from './draft.js'
import { obstacle, shadow } from './lanewaysTrade.js'

const pair=[-1,1], ink=0x0d0915, midnight=0x191425, violet=0x281729
const lapel=0x2f1a27,wine=0x690f23,red=0xb62633,velvet=0x8c1834
const brass=0xab653b,gold=0xe19646,honey=0xffc679,silk=0xffe1ac
const piano=[-1.433,.258,-4.318,1.239], sax=[.746,.258,-4.577,-.86]

// The illuminated cyclorama is a radial wash painted directly on the
// mesh. Gold foil stars, a sunburst and irregular velvet folds surround it.
function sunburst(d){
  const beam=d.batch('lamp')
  const ray=(a,y,z=-5.316)=>[a,y,z]
  const c=[.022,.417]
  for(let j=0;j<47;j++){
    const t=j/47,s=(j+1)/47
    const x=(t-.5)*4.41,z=(s-.5)*4.41
    const col=j%3===0?0xd5643e:0xac4231
    const add=(p,q,u,v,bottom,top)=>{
      d.face([p,q,u,v],col,'lamp')
      const g=beam.rgb
      for(let k=0;k<4;k++){
        const i=g.length-12+k*3
        const a=k<2?bottom:top
        g[i]*=a[0];g[i+1]*=a[1];g[i+2]*=a[2]
      }
    }
    const a=ray(x,.26),b=ray(z,.26),v=ray(x,1.794),w=ray(z,1.794)
    const base=[.258,.174,.363],spot=[.892,.741,.763],top=[.055,.036,.135]
    add(a,b,w,v,base,spot)
    add(v,w,ray(z,3.117),ray(x,3.117),spot,top)
  }
  const pt=(t,r,z=-5.26)=>[c[0]+r*cos(t),c[1]+r*sin(t),z]
  for(let j=0;j<42;j++){
    const a=j*Math.PI/42,b=(j+1)*Math.PI/42
    const e=pt(a,1.964),f=pt(b,1.964)
    d.face([pt(a,0),e,f],j%2?0xce6d3a:0xad3c2a,'lamp')
    if(j%2===0){
      d.rod(pt(a,.761,-5.244),pt(a,1.951,-5.244),.009,0xffc486,'lamp',4)
      d.ball(...pt(a+.049,1.838,-5.228),.013,.014,.012,silk,'lamp',6)
    }
    for(const r of [1.201,1.874,1.948])d.rod(pt(a,r,-5.233),pt(b,r,-5.233),.012,honey,'lamp',5)
  }
  d.panel(0,.268,-5.211,3.569,2.531,0xee7432,'bloom',[[0,0],[1,0],[1,1],[0,1]])
  const disk=t=>[c[0]+cos(t)*.741,c[1]+sin(t)*.741,-5.199]
  for(let j=0;j<18;j++){
    const a=j*Math.PI/18,b=(j+1)*Math.PI/18
    d.face([[c[0],c[1],-5.199],disk(a),disk(b)],honey,'lamp')
  }
}

function drape(d){
  for(const s of pair){
    const fold=(a,t)=>[
      s*(2.181-.649*a+.156*sin(Math.PI*t)), .202+2.763*t,
      -3.217-.114*a+.059*sin(a*TAU*5-.602*t)
    ]
    for(let i=0;i<31;i++)for(let j=0;j<5;j++){
      const a=i/31,b=(i+1)/31,t=j*.2
      const f=[fold(a,t),fold(b,t),fold(b,t+.2),fold(a,t+.2)]
      d.face(s<0?f:f.reverse(),tint(velvet,.761+.577*sin(a*TAU*5)),'velvet')
    }
    const points=[]
    for(let j=0;j<15;j++){
      const a=j/14
      points.push([s*(2.259-.523*a),1.291+.261*a-.111*sin(a*Math.PI),-3.119-.051*a])
    }
    d.chain(points,.031,gold,'metal',6)
    d.column(2.071*s,1.046,-3.104,.047,.19,brass,'metal',.022,6)
    d.ball(2.071*s,1.235,-3.104,.034,.047,.034,honey,'metal',7)
    d.block(s*2.176,.221,-3.094,.203,2.683,.197,midnight,'metal',.036)
    for(const k of [-1,0,1])d.block(s*2.176+k*.056,.361,-2.987,.021,2.379,.043,brass,'metal')
    for(const y of [.307,.406,2.673,2.759])d.block(s*2.176,y,-3.081,.282,.076,.246,gold,'metal',.039)
    d.block(s*2.091,0,-4.309,.289,2.956,1.936,midnight,'metal')
    for(let k=0;k<14;k++)d.column(1.915*s,.25,-3.386-k*.143,.113,2.661,k%2?wine:velvet,'velvet',.121,9)
  }
  d.block(0,2.884,-3.389,4.514,.194,.671,midnight,'metal')
  for(let j=-2;j<=2;j++) {
    const x=j*.811
    const line=[]
    for(let i=0;i<=13;i++){
      const t=i/13,edge=[x+.891*(t-.5),2.795-.237*sin(Math.PI*t),-3.126+.034*cos(32*t)]
      if(i>0){
        const a=line[i-1],b=edge
        d.face([a,b,[b[0],2.906,b[2]],[a[0],2.906,a[2]]],i%4?velvet:red,'velvet')
      }
      line.push(edge)
    }
    d.chain(line.map(([x,y,z])=>[x,y,z+.013]),.017,gold,'metal',5)
    d.ball(x,2.539,-3.1,.031,.061,.024,honey,'metal',7)
  }
  d.block(0,2.876,-3.058,4.439,.061,.094,gold,'metal',.037)
  d.block(0,2.961,-3.058,4.513,.048,.103,red,'lamp',.031)
}

export function curtain(ctx,d){
  d.block(0,0,-4.34,4.48,.258,2.079,0x642628,'metal',.12)
  for(let i=0;i<19;i++) {
    const x=(i-9)*.217
    d.block(x,.258,-4.346,.213,.002,1.997,i%3?0x522427:0x5c3025,'metal')
  }
  d.block(0,.056,-3.264,4.367,.091,.168,ink,'metal',.047)
  for(const y of [.025,.194,.233])d.block(0,y,-3.239,4.473,.023,.204,y===.194?red:brass,'metal',.063)
  for(let j=-6;j<=6;j++){
    const x=.289*j
    d.column(x,.251,-3.434,.094,.037,ink,'metal',.074,8)
    d.ball(x,.291,-3.434,.067,.068,.074,honey,'lamp',7)
    d.block(x,.281,-3.377,.162,.052,.047,brass,'metal',.022)
    const uv=[[0,0],[1,0],[1,1],[0,1]]
    d.panel(x,.189,-3.327,.32,.253,0xa9451d,'bloom',uv)
    d.face([[x-.141,.263,-3.289],[x+.141,.263,-3.289],[x+.097,.263,-4.524],[x-.097,.263,-4.524]],0x5e2514,'bloom',uv)
  }
  sunburst(d)
  drape(d)
  shadow(d,-1.233,-4.237,.729,.771,.264)
  shadow(d,-.632,-4.024,.471,.629,.264)
  shadow(d,.814,-4.494,.249,.234,.264)
  shadow(d,.536,-4.694,.194,.206,.264)
  d.at(...piano,()=>keys(d))
  d.at(...sax,()=>trousers(d))
  obstacle(ctx,d,0,-4.17,4.637,2.385,3.37)
}

function keys(d){
  d.block(0,.014,0,1.381,1.213,.476,ink,'dark',.046)
  d.block(0,.184,.237,1.229,.486,.031,0x281a29,'dark')
  d.block(0,1.203,0,1.437,.046,.547,0x6a3c33,'dark',.046)
  for(const side of pair) {
    d.block(side*.692,.131,0,.014,.951,.355,0x281728,'dark',.006)
    d.block(side*.703,.165,0,.008,.885,.284,0x150e1e,'dark')
    d.block(side*.708,.525,0,.005,.142,.016,brass,'dark')
    d.block(side*.693,.785,.013,.036,.394,.052,0x643531,'dark')
    for(const z of [-.18,.18])d.block(side*.696,.082,z,.016,1.108,.011,0x784a46,'dark')
  }
  for(const y of [.087,.618,.756,.862,1.132,1.201])
    d.block(0,y,0,1.438,.038,.541,y===1.201?brass:0x341d2b,'dark',.052)
  d.block(0,.654,.405,1.403,.081,.406,midnight,'dark',.043)
  d.block(0,.706,.593,1.361,.019,.026,gold,'dark')
  for(let j=0;j<45;j++){
    const x=(j-22)*.0278
    d.block(x,.73,.398,.026,.024,.294,0xe6b584,'dark')
    if(j<44&&![2,6].includes(j%7))d.block(x+.0139,.75,.352,.016,.019,.199,ink,'dark')
  }
  for(const s of pair){
    d.column(s*.653,.074,.456,.036,.632,ink,'dark',.049,8)
    d.block(s*.645,.671,.376,.089,.137,.416,violet,'dark',.029)
    d.block(.111*s,.098,.331,.044,.036,.199,brass,'dark',.019)
    d.block(.149*s,.886,.291,.286,.188,.008,0xdfa879,'dark')
    for(let j=0;j<7;j++)d.block(.149*s,.916+j*.019,.297,.214,.004,.006,ink,'dark')
  }
  d.block(0,.846,.306,.757,.046,.17,midnight,'dark',.018)
  d.block(0,1.255,.103,.378,.062,.177,violet,'dark')
  d.rod([0,1.279,.123],[0,1.42,.123],.013,gold,'dark',6)
  d.block(0,1.421,.139,.414,.047,.113,brass,'dark',.031)
  d.block(0,1.415,.171,.318,.007,.041,honey,'lamp')
  d.block(0,.413,.909,.711,.101,.418,wine,'dark',.033)
  d.block(0,.41,.909,.709,.019,.419,brass,'dark',.035)
  for(const s of pair)for(const t of pair)d.column(s*.311,.008,.91+t*.144,.023,.411,ink,'dark',.039,6)
  for(const s of pair) {
    d.rod([s*.131,.564,.893],[s*.178,.451,.557],.091,ink,'dark',8,.073,true)
    d.rod([s*.178,.451,.557],[s*.12,.109,.497],.073,midnight,'dark',8,.046,true)
    d.ball(s*.121,.088,.433,.059,.054,.121,ink,'dark',8)
  }
}

function trousers(d){
  const c=ink
  for(const s of pair){
    const sole=.217*s,z=s>0?-.123:.087,hip=.083*s,knee=sole*.814
    d.rod([hip,.934,0],[knee,.509,z+.078],.103,c,'dark',10,.08,true)
    d.rod([knee,.556,z+.073],[sole,.096,z],.082,c,'dark',10,.062,true)
    d.ball(knee,.514,z+.076,.077,.081,.085,midnight,'dark',8)
    d.ball(sole,.066,z+.054,.068,.066,.151,c,'dark',9)
    d.rod([sole-.067,.037,z+.062],[sole-.041,.041,z+.159],.006,brass,'dark',4)
  }
  d.ball(0,.899,.005,.181,.152,.129,ink,'dark',10)
}


// The performers are sculpted as profiles against the cyclorama.
// Their backs stay a single deep tone with fine rims on the cuffs, keys
// and lacquered brass, like the two small cutouts in the street windows.
function dinnerCoat(d,seated){
  const rows=[
    [-.037,.156,.117,0],[.061,.173,.123,0],[.203,.139,.112,.01],
    [.394,.181,.119,.019],[.522,.203,.093,.011],[.569,.141,.08,.009],[.601,.081,.078,0]
  ]
  for(let j=0;j<rows.length-1;j++)for(let k=0;k<12;k++){
    const q=(i,u)=>{
      const [y,w,r,z]=rows[i],a=TAU*u/12
      return [w*cos(a),y,z+r*sin(a)]
    }
    d.face([q(j,k),q(j+1,k),q(j+1,k+1),q(j,k+1)],k>3?ink:midnight,'dark')
  }
  d.column(0,.53,0,.064,.165,violet,'dark',.052,10)
  d.column(0,.552,0,.093,.049,0xb06843,'dark',.077,10)
  d.face([[-.081,.556,.098],[0,.359,.151],[.081,.556,.098]],0x9f5843,'dark')
  for(const s of pair){
    d.face([[.155*s,.516,.077],[.091*s,.388,.143],[.001,.226,.135],[.091*s,.56,.096]],lapel,'shade')
    d.ball(s*.038,.533,.117,.042,.022,.023,ink,'dark',7)
  }
  d.ball(0,.739,.01,.105,.134,.112,midnight,'dark',11)
  d.ball(0,.668,.057,.084,.077,.071,midnight,'dark',10)
  d.rod([0,.733,.101],[0,.694,.136],.013,violet,'dark',7,.015,true)
  d.ball(0,.671,.126,.028,.013,.013,lapel,'dark',8)
  d.ball(-.096,.713,.003,.021,.037,.02,violet,'dark',7)
  if(seated) {
    d.ball(0,.772,-.018,.119,.119,.124,ink,'dark',10)
    d.ball(.022,.839,.052,.104,.063,.081,ink,'dark',9)
    d.ball(.014,.691,-.114,.083,.072,.082,ink,'dark',10)
    d.ball(.098,.698,.009,.015,.026,.021,violet,'dark',8)
    d.ball(.107,.676,.018,.009,.011,.008,honey,'dark',7)
    d.ball(.107,.648,.018,.009,.021,.009,gold,'dark',7)
    for(const r of [.109,.121]) {
      const p=[]
      for(let j=0;j<15;j++){
        const a=j*TAU/14
        p.push([sin(a)*r,.809+.014*cos(a),cos(a)*r-.006])
      }
      d.chain(p,.005,wine,'dark',4)
    }
    d.chain([[.09,.812,.026],[.112,.898,-.002],[.113,.946,-.06],[.102,.959,-.101]],.006,brass,'dark',5)
    d.face([[.095,.832,.021],[.113,.897,-.024],[.104,.967,-.137],[.109,.901,-.015],[.101,.886,.02]],red,'shade')
    d.face([[.104,.849,.005],[.099,.898,.018],[.113,.956,-.028],[.115,.917,.025]],wine,'shade')
    const pearls=[]
    for(let i=0;i<=14;i++){
      const u=i*Math.PI/14
      pearls.push([.131*cos(u),.545-.091*sin(u),.042+.103*sin(u)])
    }
    d.chain(pearls,.006,gold,'dark',4)
  } else {
    d.solid(0,.793,.014,rounded(.384,.411,.159,5),.017,ink,'dark')
    d.solid(0,.801,0,rounded(.256,.289,.097,5),.149,ink,'dark',.841)
    d.solid(0,.818,.003,rounded(.259,.291,.099,5),.046,wine,'dark',.944)
    d.solid(0,.813,.004,rounded(.26,.292,.097,5),.007,brass,'dark',.99)
    for(const s of pair){
      d.rod([.101*s,.733,-.017],[.093*s,.745,.107],.004,0x603129,'dark',5)
      d.ball(.053*s,.741,.106,.044,.028,.016,ink,'dark',8)
      d.rod([.094*s,.754,.113],[.021*s,.762,.111],.003,0x744133,'dark',4)
    }
  }
}

// Sweep a common set of sections along the crook. Adjacent rings share
// their edge, so the dark side of a bend never shows through a joint.
function bell(d){
  const path=[[.036,.533,.263,.02],[.067,.338,.293,.027],[.128,-.017,.349,.037]]
  for(let i=0;i<=13;i++){
    const a=Math.PI*i/13
    path.push([.137-.016*sin(a),-.104-.098*sin(a),.459-.097*cos(a),.04+.003*i/13])
  }
  path.push([.129,.043,.544,.054],[.11,.126,.568,.072],[.092,.168,.593,.091],[.089,.196,.613,.119])
  const bands=16
  const v=path.map(p=>new Vector3(...p))
  const rings=v.map((p,j)=>{
    const t=v[Math.min(j+1,v.length-1)].clone().sub(v[Math.max(j-1,0)]).normalize()
    const u=new Vector3().crossVectors(t,new Vector3(1,0,0)).normalize()
    const w=new Vector3().crossVectors(u,t).normalize()
    return Array.from({length:bands},(_,k)=>p.clone()
      .addScaledVector(w,path[j][3]*cos(TAU*k/bands))
      .addScaledVector(u,path[j][3]*sin(TAU*k/bands)).toArray())
  })
  for(let j=1;j<rings.length;j++){
    const p=rings[j-1],q=rings[j]
    for(let k=0;k<bands;k++){
      const m=(k+1)%bands,a=k*TAU/bands
      const hot=Math.max(0,cos(a-j*.052))**16
      const warm=.276+.448*(1+sin(a*2+.492))+.512*hot
      const c=tint(0xe7a04f,warm)
      c[1]+=.312*hot;c[2]+=.171*hot
      d.face([p[k],p[m],q[m],q[k]],c,'dark')
    }
  }
  const rim=rings[rings.length-1]
  d.face(rim,0x4e1c23,'dark')
  d.chain([...rim,rim[0]],.008,honey,'dark',6)
  for(const j of [1,3,15,17]){
    const q=rings[j]
    d.chain([...q,q[0]],.0031,gold,'dark',4)
  }
}

function reed(d){
  dinnerCoat(d,false)
  // Bell, bow, body, crook, mouthpiece. The throat, lower hand and bell
  // rotate about the same pivot to keep a continuous seal as he sways.
  d.chain([[0,.669,.121],[.006,.665,.179],[.057,.651,.226],[.081,.597,.243]],.013,ink,'dark',7)
  d.chain([[.052,.649,.22],[.081,.597,.243],[.066,.566,.257],[.038,.526,.263]],.018,honey,'dark',8)
  bell(d)
  for(let j=0;j<9;j++){
    const t=j*.107
    d.ball(.039+.089*t,.451-.552*t,.306+.091*t,.021,.015,.014,j%3?gold:silk,'dark',7)
  }
  d.rod([.021,.503,.27],[.11,-.094,.375],.008,silk,'dark',4)
  for(const s of pair){
    const upper=s>0
    const a=[s*.177,.494,.038],b=[s*.219,.177,upper?.143:.096]
    const c=upper?[.092,.377,.289]:[.071,.126,.32]
    d.rod(a,b,.073,midnight,'dark',8,.055,true)
    d.ball(...a,.075,.082,.071,midnight,'dark',8)
    d.ball(...b,.059,.058,.056,midnight,'dark',7)
    d.rod(b,c,.061,midnight,'dark',8,.043,true)
    d.ball(...c,.038,.039,.047,violet,'dark',8)
    for(let j=0;j<4;j++)d.rod([c[0]+s*.024,c[1]+j*.014-.016,c[2]],[c[0]-(upper?.031:-.024),c[1]+j*.016-.01,c[2]+.031],.009,lapel,'dark',5)
    d.rod([s*.053,.599,.011],[.068,.339,.263],.006,brass,'dark',4)
  }
}

export function lateSet(ctx,parent,mats,origin){
  const batch=(name,build,root=parent)=>{
    const d=new Draft(mats,'The Ruby • '+name)
    build(d)
    // A low copper light catches the edges of the silhouettes without
    // leaking onto the large unlit faces as a visitor crosses the room.
    const shade=d.data.get('dark')
    if(shade){
      const rgb=shade.rgb,normals=shade.n.view()
      for(let i=0;i<rgb.length;i+=3)if(rgb[i]<.057&&rgb[i+1]<.047){
        const reflect=Math.max(0,.488*normals[i]+.646*normals[i+1]-.592*normals[i+2])
        const light=reflect**6
        rgb[i]+=.079*light;rgb[i+1]+=.024*light;rgb[i+2]+=.016*light
      }
    }
    return d.finish(root)
  }
  const horn=batch('tenor',reed)
  horn.position.set(origin[0]+sax[0],origin[1]+sax[1]+.889,origin[2]+sax[2])
  const stool=new Group()
  stool.name='The Ruby • keyboard'
  parent.add(stool)
  const player=batch('pianist',d=>dinnerCoat(d,true),stool)
  stool.position.set(origin[0]+piano[0]+.903*sin(piano[3]),origin[1]+piano[1],origin[2]+piano[2]+.903*cos(piano[3]))
  stool.rotation.y=piano[3]+Math.PI
  player.position.set(0,.556,0)
  const bone=(part,r,b)=>batch(part,d=>d.column(0,0,0,r,1,midnight,'dark',b,8),stool)
  const arms=pair.map(s=>{
    const sleeve=bone('sleeve',.065,.052),cuff=bone('forearm',.054,.033)
    const hand=batch('wrist',d=>{
      d.ball(0,0,.031,.047,.023,.057,violet,'dark',8)
      d.ball(0,0,-.002,.036,.026,.023,brass,'dark',7)
      for(let k=-2;k<=2;k++){
        const x=k*.018
        d.rod([x,0,.054],[x*1.197,-.036,.117-.013*Math.abs(k)],.009,violet,'dark',5)
      }
    },stool)
    const a=new Vector3(),b=new Vector3(),axis=new Vector3(0,1,0),dir=new Vector3()
    const link=(mesh,start,end)=>{
      dir.subVectors(end,start)
      mesh.position.copy(start)
      mesh.scale.y=dir.length()
      mesh.quaternion.setFromUnitVectors(axis,dir.normalize())
    }
    return (beat,song,dt)=>{
      const key=s>0?song?.leftKey:song?.rightKey
      const strength=(s>0?song?.left:song?.right)??Math.max(0,sin(TAU*(beat+s*.094)))
      const wander=key>34&&key<86 ? Math.max(-.14,Math.min(.14,(key-(s>0?48:69))*.013)) : .037*sin(beat*3.7+s)
      const p=hand.position
      p.x+=(s*.168-wander-p.x)*(1-Math.exp(-dt*16))
      p.y=.816-.029*strength
      p.z=.317+.017*sin(beat*2.9+s)
      a.set(s*.174,.481,.037).applyQuaternion(player.quaternion).add(player.position)
      b.set(s*.221+p.x*.137,.781+.019*sin(beat*3.14+s),.093)
      link(sleeve,a,b)
      link(cuff,b,p)
    }
  })
  return (t,dt)=>{
    const song=ctx.sound?.performance
    const beat=song?.beat??t*76/60, pulse=beat*Math.PI
    const breath=song?.breath??.523+.44*sin(.529*pulse)
    horn.rotation.set(.031-.043*breath+.016*sin(2*pulse),sax[3]+.136*sin(pulse*.293),.071*sin(.493*pulse),'YXZ')
    player.rotation.set(.151+.032*sin(pulse+.73),-.126+.094*sin(.25*pulse),.043*sin(.446*pulse),'YXZ')
    for(const animate of arms)animate(beat,song,dt)
  }
}
