import { TAU, sin, cos, abs, tint } from './form.js'
import { tramSeats } from './seating.js'
import { facing, ink, iron, wood, brass, copper, gold, cream } from './tramPaint.js'

const sides=[-1,1]
const silk=0x982f3e, felt=0x201629, hair=0x241828, lapel=0x673732, steelBlue=0x35435c
const coats=[0x111827,0x212034,0x5d1a2b,0x1f3842,0x41293b,0x422638]
const skin=[0xad6443,0x854132,0xbe7354,0x874433,0x693939,0x99543f]

// Pose a piece in the figure's own coordinates, then bake the rotation
// into the coach. Even the smallest guest has depth from the next pane.
function pose(f,x,y,z,yaw,pitch,draw) {
  const n=f.positions.length,a=sin(yaw),b=cos(yaw),c=cos(pitch),d=sin(pitch)
  draw()
  const p=f.positions
  for(let i=n;i<p.length;i+=3) {
    const u=p[i],v=p[i+1],w=p[i+2],h=v*d+w*c
    p[i]=x+b*u+a*h
    p[i+1]=y+v*c-w*d
    p[i+2]=z-a*u+b*h
  }
}

function head(f,id,fine) {
  const c=skin[id],bob=id===2||id===3||id===5
  const face=(a,j)=>tint(c,0x38202c,(1-cos(a))*.29+(j?0:.23)+.19*sin(a))
  const n=fine?10:6
  f.loft([[-.123,.056,.059,.038],[-.072,.086,.098,.012],[.035,.099,.114],
    [.098,.087,.098,-.007],[.131,.056,.065,-.012]],face,n)
  const curls=id===5?0x59282c:hair
  f.loft([[bob?-.098:-.043,.081,.057,-.06],[.023,.104,.085,-.042],
    [.091,.101,.108,-.015],[.137,.059,.073,-.009]],curls,n)
  if(fine){
    // Cheek, ear and the sharp profile of the nose read against the lamp.
    f.loft([[-.049,.021,.016,.111],[-.036,.018,.026,.116],[.022,.012,.011,.108]],c,6)
    const front=facing(f,0,.11,0,1)
    for(const s of sides){
      f.oval(s*.096,-.025,-.008,.017,.029,.019,c,6,4)
      f.patch([[s*.016,.019,.114],[s*.064,.025,.091],[s*.052,.03,.098],[s*.018,.027,.115]],curls)
      f.patch([[s*.018,.003,.114],[s*.038,.012,.109],[s*.061,.008,.096],[s*.049,-.004,.104],
        [s*.033,-.007,.111]],hair)
      if(id===0||id===2||id===4||id===5) {
        f.patch([[s*.022,.003,.115],[s*.036,.007,.111],[s*.057,.005,.101],
          [s*.044,-.003,.111],[s*.031,-.003,.114]],0xca8c60)
        front.disc(s*.04,.002,.0058,hair,.004,7)
        if(id===0)front.disc(s*.04-.002,.005,.0019,cream,.006,5)
      }
      if(bob){
        f.oval(s*.104,-.056,.007,.009,.016,.009,gold,6,3)
        f.oval(s*.087,.009,-.039,.03,.074,.071,curls,7,4)
      }
    }
    if(id===0||id===4){
      for(const s of sides)front.shape([[0,-.059],[s*.014,-.048],[s*.034,-.051],[s*.046,-.064],[s*.019,-.062]],hair,.003)
      front.shape([[-.023,-.072],[0,-.069],[.032,-.073],[.012,-.075]],0x4c1921,.004)
    }
    else front.shape([[-.027,-.073],[.02,-.076],[.032,-.069],[0,-.067]],bob?silk:0x552127,.001)
  }
  if(id===0) {
    f.loft([[.057,.105,.122],[.092,.112,.134,.002],[.133,.132,.15,.016],[.161,.119,.133,.018]],iron,n)
    f.loft([[.066,.11,.128],[.081,.113,.134]],brass,n,null,false)
    f.loft([[.049,.115,.098,.098],[.061,.106,.106,.095]],ink,n)
    if(fine){
      f.oval(0,.111,.153,.023,.029,.012,gold,8,4)
      const cap=facing(f,0,.167,0,1)
      cap.disc(0,.111,.016,brass,0,8)
      cap.shape([[-.012,.111],[0,.127],[.012,.111],[0,.098]],cream,.001)
      for(const s of sides)f.stroke([[s*.029,.105,.149],[s*.061,.115,.132]],.006,brass,4)
    }
  } else if(id===2||id===3){
    const cap=id===2?0x862236:0x392737
    f.loft([[-.01,.133,.149],[.022,.124,.139],[.109,.108,.119],[.157,.065,.074]],
      cap,n,p=>{p[1]+=.23*p[2]+.14*p[0]})
    if(fine){
      f.loft([[.021,.125,.14],[.044,.124,.138]],id===2?0xd48147:brass,n,
        p=>{p[1]+=.23*p[2]+.14*p[0]},false)
      f.oval(-.103,.043,.082,.026,.036,.017,gold,6,4)
    }
  } else if(id===5) {
    if(fine){
      f.loft([[.049,.111,.113],[.087,.108,.113]],silk,10,p=>{p[1]+=.291*p[2]+.098*p[0]},false)
      f.oval(.094,.092,-.033,.027,.049,.058,curls,8,4)
    }
  } else {
    const k=id===1?1:.826
    f.loft([[.045,.178*k,.193*k],[.061,.177*k,.194*k]],felt,n,p=>{p[1]-=.067*p[2]+.125*p[0]})
    f.loft([[.044,.117,.137],[.14,.107,.117,-.019],[.164,.079,.106,-.016]],id===1?0x3d2632:felt,n)
    if(fine)f.loft([[.062,.117,.137],[.085,.116,.137]],id===1?0x794233:0x472438,n,null,false)
  }
}

function newspaper(f,fine) {
  for(const k of sides) {
    const at=(u,v)=>[k*u,-.318+v,.355+.207*v-.327*u]
    const rect=(x,y,w,h,c,off=0)=>f.patch([[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([u,v])=>{
      const p=at(u,v);p[2]+=off;return p
    }),c)
    rect(0,0,.193,.285,k<0?0xd5985b:0xe3b780)
    if(!fine)continue
    rect(.012,.237,.162,.026,0x552731,.003)
    rect(.016,.155,.067,.064,lapel,.003)
    for(let j=0;j<6;j++)rect(.094,.148+j*.013,.081,.006,lapel,.003)
    for(let j=0;j<7;j++)rect(.018,.031+j*.014,j===6?.11:.149,.005,copper,.003)
    f.oval(...at(.179,.081),.023,.037,.021,0x975539,6,4)
  }
}

// Coordinates are relative to the eyes, with the passenger looking down
// local +Z. 0 is the driver, 1 reads the late edition, 3 holds a strap.
function rider(f,x,y,z,turn,look,tilt,id,fine) {
  const jacket=coats[id],small=id===2||id===3||id===5,span=small?.194:.228
  pose(f,x,y,z,turn,0,()=>{
    const rows=[[-.856,.154,.107,-.057],[-.351,span*.944,.159,-.014],
      [-.223,span,.116,-.013],[-.177,.096,.093,.005]]
    f.loft(fine?rows:[rows[0],rows[2],rows[3]],(a,j)=>j===0?0x281a26:jacket,fine?10:6)
    f.loft([[-.221,.076,.075],[-.074,.054,.048,.012]],skin[id],fine?8:5)
    if(fine) {
      f.patch([[-.084,-.174,.068],[0,-.387,.147],[.081,-.179,.074],[0,-.211,.112]],small?silk:0xe7b67a)
      for(const s of sides) {
        f.patch([[s*.062,-.169,.078],[s*.129,-.226,.096],[s*.076,-.243,.119],
          [s*.109,-.268,.113],[s*.009,-.412,.143]],id===0?steelBlue:small?0x9b503a:lapel)
        if(id===0) {
          f.stroke([[s*.109,-.189,.02],[s*.196,-.209,.017],[s*.224,-.237,.022]],.009,brass,4)
          f.oval(s*.054,-.432,.117,.011,.011,.009,gold,6,3)
        }
      }
      if(!small)f.patch([[-.021,-.217,.115],[0,-.374,.152],[.021,-.217,.115]],id===0?ink:silk)
      if(id===0){
        for(const s of sides) {
          f.patch([[s*.061,-.168,.077],[s*.048,-.236,.118],[s*.004,-.211,.119]],0xefd092)
          f.patch([[s*.027,-.199,.122],[s*.031,-.226,.125],[0,-.215,.127]],ink)
        }
      }
      if(id===5||id===2)f.oval(-.13,-.231,.086,.041,.032,.033,silk,7,4)
    }
    for(const s of sides) {
      const start=[s*span*.74,-.239,0,.074]
      let elbow=[s*(span+.017),-.514,.031,.057],hand=[s*.112,-.61,.245,.039]
      if(id===0) {
        elbow=[s*.284,-.47,.154,.061]
        hand=[s*.186,-.321,.432,.042]
      }else if(id===1) {
        elbow=[s*.274,-.489,.12,.066]
        hand=[s*.187,-.244,.301,.037]
      }else if(id===3&&s*x<0) {
        elbow=[s*.342,-.061,.148,.052]
        hand=[s*.124,.161,.128,.036]
      }else if(id===5&&s===-1){
        elbow=[-.221,-.352,.173,.059]
        hand=[-.057,-.131,.093,.033]
      }else if(!fine)continue
      f.sweep([start,elbow,hand],.04,jacket,fine?7:4)
      if(fine){
        f.oval(hand[0],hand[1],hand[2],.04,.05,.041,skin[id],7,4)
        if(id===0) {
          for(let j=0;j<3;j++)f.oval(hand[0]+s*.012,hand[1]-.024+j*.015,hand[2]+.027,.025,.011,.016,skin[id],6,3)
          f.oval(hand[0]-s*.022,hand[1]+.014,hand[2]+.026,.018,.024,.02,skin[id],6,4)
          f.sweep([[hand[0]+s*.017,hand[1]-.049,hand[2]-.067],[hand[0]+s*.015,hand[1]-.037,hand[2]-.051]],.045,brass,8)
        }
      }
    }
    if(id===1)newspaper(f,fine)
    pose(f,0,0,.01,look,tilt,()=>head(f,id,fine))
  })
}

function straps(f,s) {
  const x=s*.603
  f.stroke([[x,2.711,-3.62],[x,2.711,3.62]],.019,copper)
  for(const z of [-3.054,-2.176,-1.594,-.848,.193,1.288,2.09,2.953]) {
    if(s===-1&&z===-1.594){
      // Use the same position and turned grip as the held interior strap.
      const a=-.543,b=-1.532
      f.stroke([[x,2.711,b],[a,2.642,b]],.016,wood,6)
      f.sweep([[a,2.478,b-.056],[a,2.491,b-.076],[a,2.52,b-.08],
        [a,2.628,b-.038],[a,2.652,b],[a,2.628,b+.038],[a,2.52,b+.08],
        [a,2.491,b+.076],[a,2.478,b+.056]],.012,0x995637,6,false)
      f.stroke([[a,2.478,b-.064],[a,2.478,b+.064]],.018,copper,8)
      continue
    }
    const loop=[]
    for(let j=0;j<=9;j++)loop.push([x,2.568+.082*cos(TAU*j/9),z+.063*sin(TAU*j/9)])
    f.stroke([[x,2.716,z],[x,2.636,z]],.014,wood,4)
    f.sweep(loop,.011,0x955636,4,false)
  }
}

function compartment(f,s,fine) {
  // Keep the aisle open. Light now falls from the cove above the straps
  // and the windows on the far side show the moving street beyond.
  f.grid(24,2,(a,j,i)=>[(.07+.331*j)*s,[2.721,2.667,2.728][j],(i-12)*.303],
    (a,j,i)=>tint(0x662c21,[1.54,.718,.295],(.57+.39*cos((i-12)*.791))*[.27,1,.17][j]),false)
  const end=facing(f,0,3.685*s,0,s)
  for(const k of sides) {
    const door=facing(f,1.023*k,s*4.087,-k,0)
    door.panel(0,1.724,.844,.104,wood)
    door.panel(0,2.701,.844,.133,wood)
    door.panel(0,2.206,.079,.91,copper,.01)
    for(const side of sides)door.panel(.363*side,2.206,.105,.91,wood)
    door.panel(0,2.506,.774,.026,wood,.012)
    end.panel(k*.937,2.153,.247,.982,wood,.002)
    if(fine) {
      end.panel(k*.925,2.16,.17,.894,brass,.006)
      end.panel(k*.925,2.16,.149,.875,wood,.008)
      end.panel(k*.406,2.635,.751,.144,wood,.003)
      end.panel(k*.406,2.582,.752,.012,gold,.009)
    }
    if(fine) {
      end.panel(k*.779,2.204,.074,1.118,0x693729,.011)
      end.panel(k*.779,2.204,.016,1.118,brass,.013)
      end.panel(k*.473,2.462,.518,.066,0xdf8a44,.012)
    }
  }
  end.panel(0,2.192,.043,1.101,0x804127,.017)
  end.panel(0,2.568,2.122,.033,0xa65c2f,.021)
  if(!fine) {
    const side=facing(f,.915*s,0,s,0)
    side.panel(0,1.737,7.198,.091,0x662432)
    side.panel(0,1.783,7.198,.012,copper)
    side.line([[s*.848,2.503],[s*.848,2.725]],.016,copper,-.312,4)
  }
  if(fine) {
    straps(f,s)
    for(const z of [-3.342,-1.916,.124,2.748]){
      const x=.551*s
      f.stroke([[x,1.697,z],[x,2.369,z],[x+s*.115,2.576,z],[s*1.061,2.678,z]],.018,copper)
      f.stroke([[x,2.24,z],[x,2.286,z]],.025,gold)
    }
    for(const z of [-2.476,-.153,2.466]){
      const x=.276*s
      f.loft([[2.597,.043,.048,z,x],[2.649,.116,.137,z,x],[2.703,.106,.124,z,x]],[3.57,2.09,.867],9)
      f.loft([[2.697,.133,.147,z,x],[2.733,.13,.136,z,x],[2.753,.049,.062,z,x]],copper,9)
    }
    f.stroke([[s*.91,1.738,-3.597],[s*.91,1.738,3.597]],.047,0x662432,6)
    f.stroke([[s*.897,1.777,-3.599],[s*.897,1.777,3.598]],.012,copper)
  }
}

export function saloon(f,dir,fine) {
  for(const s of sides)compartment(f,s,fine)
  // A brass fare register behind the corner light beside the entry.
  if(fine) {
    const x=-.661,z=4.326
    f.loft([[1.671,.089,.088,z,x],[1.754,.075,.09,z,x],[1.766,.114,.126,z,x],
      [1.915,.104,.116,z,x],[1.935,.091,.089,z,x]],(a,j)=>j===2?brass:iron,8)
    for(const y of [1.817,1.912])f.loft([[y,.112,.127,z,x],[y+.015,.113,.128,z,x]],brass,8)
    f.loft([[1.927,.037,.044,z,x],[1.979,.102,.103,z,x],[1.993,.104,.104,z,x]],copper,8)
    f.loft([[1.984,.108,.11,z,x],[2.004,.102,.106,z,x]],gold,8)
    f.stroke([[x+.089,1.86,z],[x+.149,1.86,z],[x+.149,1.801,z+.061]],.012,brass,5)
  }
  for(const s of sides) {
    const x=.295+s*.186
    f.stroke([[x,1.68,4.838],[x,1.816,4.704]],.021,copper)
    if(fine){
      f.oval(x,1.826,4.704,.034,.032,.035,brass,8,4)
      f.loft([[1.69,.072,.059,4.838,x],[1.744,.063,.065,4.816,x]],iron,9)
      f.loft([[1.737,.068,.063,4.816,x],[1.748,.065,.059,4.816,x]],brass,9)
    }
  }
  // The close car gets its moving cast from the interior. Far silhouettes
  // keep their actual seats instead of changing sides at the LOD boundary.
  if(!fine)tramSeats.forEach(({x,z,eye,turn,look,tilt},id)=>{
    rider(f,x,eye,z,turn,look,tilt,[0,1,2,3,4,5,2][id],false)
  })
}
