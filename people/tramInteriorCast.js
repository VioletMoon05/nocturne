import { hand } from './tramHands.js'
import { tramSeats, seatPose, benchRise, headMark } from './seating.js'
import { eveningPaper } from './tramEdition.js'
import { abs, max, mix, sin, cos, smooth, tint } from './form.js'
import { portrait } from './portrait.js'
import { facing, print, ink, wine, copper, brass, gold, iron } from './tramPaint.js'

const sides=[-1,1]
const tones=[
  [0x293c59,0x10172c,0xf0b181,0x733e39,0x171426],
  [0x603832,0x2f2130,0xcb8963,0x713a34,0x25192a],
  [0x812032,0x3c1426,0xf6bea1,0x96503e,0x261420],
  [0x22565a,0x132738,0xad6449,0x532621,0x491c1f],
  [0x1f2f4b,0x101729,0x975339,0x462127,0x140f1c],
  [0x763b2b,0x331829,0xd5845e,0x7e342e,0x4e2824],
  [0x493450,0x2a1d35,0xf1b898,0x905049,0x1e1529]
]
const chalk=0xead3ae,leather=0x391720

function baggage(f,s,z,hue) {
  const x=s*.757
  const face=facing(f,x-s*.153,z,-s,0)
  const y=1.271
  const shape=(p,a)=>{
    p[0]=x+.151*Math.sign(sin(a))*abs(sin(a))**.355
    p[2]=z+.273*Math.sign(cos(a))*abs(cos(a))**.355
  }
  f.loft([[1.11,.149,.271,z,x],[1.131,.153,.272,z,x],[1.431,.153,.272,z,x],
    [1.456,.14,.269,z,x]],(a,j)=>j===0||j===3?leather:hue,16,shape)
  for(const h of [1.137,1.405,1.439])face.panel(0,h,.537,.011,leather,.002)
  for(const k of sides){
    const u=k*.185
    face.panel(u,y,.05,.334,leather,.005)
    face.panel(u,y,.033,.334,copper,.008)
    face.panel(u,1.392,.058,.073,gold,.012,.009)
    face.panel(u,1.396,.038,.053,leather,.014,.004)
    face.panel(u,1.405,.037,.012,brass,.016)
    for(let j=0;j<8;j++){
      face.disc(u,1.162+j*.024,.0036,leather,.011,7)
      for(const d of sides)face.panel(u+.013*d,1.163+j*.024,.0016,.012,chalk,.01)
    }
    face.line([[u,1.374],[u,1.402]],.0027,gold,.019)
    for(const h of [1.137,1.429]){
      face.panel(k*.238,h,.059,.048,brass,.009,.01)
      face.disc(k*.238,h,.007,leather,.013,6)
    }
    f.stroke([[x-.127,1.459,z+u],[x+.133,1.459,z+u]],.017,leather,7)
  }
  face.panel(0,1.372,.084,.048,brass,.017,.008)
  face.disc(0,1.372,.009,ink,.02,6)
  face.panel(0,1.364,.007,.015,ink,.021)
  face.panel(.081,1.247,.119,.084,copper,.012,.008)
  face.panel(.081,1.247,.108,.074,chalk,.015,.007)
  face.panel(.081,1.247,.099,.065,wine,.017,.005)
  print(face,'OPAL',.081,1.254,.082,.025,chalk,.02,.117)
  face.panel(.081,1.231,.044,.003,gold,.02)
  face.shape([[-.123,1.283],[-.019,1.269],[.012,1.318],[-.098,1.338]],chalk,.013)
  face.shape([[-.104,1.299],[-.019,1.286],[-.014,1.307],[-.098,1.321]],wine,.016)
  f.stroke([[x,1.456,z-.103],[x,1.524,z-.083],[x,1.537,z-.053],
    [x,1.537,z+.053],[x,1.524,z+.083],[x,1.456,z+.103]],.017,leather,7)
  for(const k of sides)f.oval(x,1.466,z+.096*k,.025,.016,.026,brass,7,4)
}

function clothes(f,eye,waist,col,id,lady) {
  const {coat,cloth,skin,trim}=col
  const span=lady?.192:.219
  const neck=eye-.186
  const jacket=[[waist-.086,.163,.114,-.012],[waist-.042,.177,.133,-.008],[waist+.026,.174,.134,-.005],
    [waist+.052,.169,.129,-.005],[waist+.071,.172,.128,-.004],[waist+.089,.165,.126,-.004],
    [waist+.118,lady?.143:.163,.122,-.004],[eye-.424,lady?.148:.167,.135,.001],
    [eye-.335,span*.935,lady?.148:.142,.004],[eye-.291,span,.14,.004],
    [eye-.254,span*1.012,.128,0],[eye-.231,span*.942,.116,0],[eye-.209,span*.746,.103,.004],[neck,.108,.094,.008]]
  f.finish('wool')
  f.loft(jacket,(a,j)=>{
      const armShade=(1-smooth((abs(cos(a))-.19)/.51))*smooth((j-1)/4)*(1-smooth((j-8)/3))
      const hemShade=(1-smooth(j/3))*.18
      const collarShade=smooth((j-10)/3)*.29
      const tone=tint(cloth,coat,.37+.36*max(0,cos(a-.69))+.12*j/13+.053*cos(a*8+j*.15))
      return tint(tone,0x06050c,.43*armShade+hemShade+collarShade)
    },32,
    (p,a,j)=>{
      const ripple=sin(9*a+.33*j)+.6*sin(14*a-.61*j)
      const depth=j<7?.0036:.0014
      p[2]+=depth*ripple*cos(a)
      p[0]+=depth*ripple*sin(a)
    })
  // The fitted portraits supply their own necks down to the collar.
  col.neckStart=f.triangles.length
  f.finish('skin')
  f.loft([[neck-.043,.068,.069,.007],[neck+.021,.054,.057,.001],
    [neck+.05,.046,.048,0],[neck+.074,.042,.044,.001],[eye-.064,.039,.042,.006]],
    (a,j)=>tint(col.shade,skin,(j===2?.6:.43)*max(0,cos(a+.83))),24,p=>{if(lady)p[0]*=.86})
  col.neckEnd=f.triangles.length
  const shirt=lady?(id===6?0x7f777d:id===2?0x451c32:0x663348):0xe4c8a1
  // Follow the chest at every change of slope so the facing stays on
  // the cloth as each passenger turns to look out at the street.
  function onCoat(u,v,depth=.007) {
    const y=neck-v
    let j=1
    while(j<jacket.length-1&&jacket[j][0]<y)j++
    const a=jacket[j-1],b=jacket[j],k=(y-a[0])/(b[0]-a[0])
    const w=mix(a[1],b[1],k),r=mix(a[2],b[2],k)
    return [u,y,mix(a[3],b[3],k)+r*Math.sqrt(max(0,1-u*u/(w*w)))+depth]
  }
  const drops=[0,.05,.104,.151,.219]
  f.finish('satin')
  f.grid(8,4,(a,j,i)=>onCoat((i/4-1)*[.075,.069,.049,.033,.004][j],drops[j],.009),shirt,false)
  for(const s of sides) {
    // The gorge turns under at the notch. A narrowing roll line follows
    // the shirt edge and flattens where the fronts button together.
    const lapel=[[.059,.075,0],[.057,.096,.017],[.054,.117,.037],[.052,.121,.044],
      [.051,.12,.047],[.05,.091,.059],[.049,.087,.062],[.048,.091,.065],
      [.045,.116,.076],[.044,.12,.08],[.043,.119,.087],[.038,.109,.109],
      [.031,.093,.141],[.024,.077,.168],[.016,.054,.207],[.009,.031,.24],[.004,.012,.263]]
    const facingAt=([l,r,v],u,under=0)=>{
      const turn=sin(Math.PI*u**.72)
      const roll=(.004+.007*sin(Math.PI*v/.263))*turn
      return onCoat(s*mix(l,r,u),v,.015+roll+under)
    }
    f.grid(8,lapel.length-1,(a,j,i)=>facingAt(lapel[j],i/8),
      (a,j,i)=>tint(tint(trim,coat,.29+.16*cos(a)),cloth,
        (j===6?.47:.04)+(i===0?.31:0)),false)
    for(const edge of [0,1]){
      f.grid(2,lapel.length-1,(a,j,i)=>facingAt(lapel[j],edge,-.005*i),
        (a,j,i)=>tint(trim,cloth,.46+.26*i),false)
    }
    // Recessed welt and the narrow rolled edge above it.
    f.stroke(lapel.map(([l,r,v])=>onCoat(s*(r+.002),v+.003,.008)),.0054,tint(cloth,ink,.55),6)
    f.stroke(lapel.map(([l,r,v])=>onCoat(s*r,v,.016)),.0019,lady?brass:0x8d6253,6)
    f.stroke(lapel.map(([l,r,v])=>onCoat(s*l,v,.016)),.002,cloth,5)
    f.stroke(lapel.map(row=>facingAt(row,.92,.0006)),.00075,tint(trim,brass,.22),5)
    if(!lady&&s>0){
      const slit=[.39,.47,.56,.65,.73,.81].map((u,i)=>facingAt([.038,.109,.111-.002*i],u,.0014))
      f.stroke(slit,.0021,cloth,6)
      f.stroke(slit.map(([x,y,z])=>[x,y+.002,z]),.0009,trim,5)
    }
    // A welt follows the narrowing waist rather than bridging it.
    const line=Array.from({length:9},(_,i)=>onCoat(s*(.046+.012*i),.331-.002*i,.01))
    f.stroke(line,.006,cloth,6)
    f.stroke(line.map(([x,y,z])=>[x,y+.004,z+.003]),.0031,trim,5)
    if(id!==0)f.stroke([.25,.3,.36,.4,.45].map(v=>onCoat(s*.088,v,.003)),.0015,cloth,5)
  }
  f.finish('brass')
  for(let j=0;j<3;j++){
    const [x,y,z]=onCoat(.008,.277+j*.071)
    f.oval(x,y,z,.009,.009,.004,id===0?gold:brass,12,6)
    f.oval(x,y,z+.003,.0067,.0067,.0028,lady?wine:leather,10,4)
    for(const k of sides)f.oval(x+k*.002,y,z+.006,.001,.001,.0008,brass,6,3)
  }
  f.finish('satin')
  if(lady) {
    // Gathered satin collar with shadow in each tucked seam.
    f.loft([[neck-.053,.124,.12,.014],[neck-.044,.119,.124,.015],[neck-.035,.11,.118,.015],
      [neck-.027,.113,.123,.015],[neck-.014,.106,.117,.015],[neck-.009,.093,.103,.014],
      [neck+.002,.094,.106,.013],[neck+.017,.078,.089,.013],[neck+.021,.071,.077,.013]],
      (a,j)=>tint(shirt,coat,[.18,.82,.12,.87,.59,.09,.86,.38,.14][j]),32,
      (p,a,j)=>{p[1]-=.083*p[0]+.004*sin(4*a+j*.17)})
    if(id===2||id===6) {
      const strand=[]
      for(let j=-6;j<=6;j++)strand.push(onCoat(.0094*j,.109-.056*(j/6)**2,.023))
      f.sweep(strand,.0016,brass,6)
      f.finish('plain')
      for(const p of strand)f.oval(...p,.0044,.005,.0044,0xffdfb7,10,5)
      f.oval(...onCoat(0,.123,.024),.01,.016,.006,brass,12,5)
      f.oval(...onCoat(0,.123,.03),.007,.013,.004,0x7badb5,11,6)
    }
    const [bx,by,bz]=onCoat(-.102,.051,.026)
    for(let i=0;i<7;i++){
      const a=i*2*Math.PI/7
      f.oval(bx+.014*cos(a),by+.014*sin(a),bz+.003*cos(a),.01,.011,.006,i%2?wine:0xda6453,9,5)
    }
    f.finish('brass').oval(bx,by,bz+.008,.011,.011,.005,gold,10,5)
    f.finish('plain').oval(bx,by,bz+.013,.007,.007,.004,chalk,10,5)
  } else {
    f.grid(2,4,(a,j,i)=>onCoat((i-1)*[.024,.013,.018,.023,.002][j],drops[j],.017),wine,false)
    f.loft([[neck-.014,.089,.096,.007],[neck+.021,.082,.089,.007]],(a,j)=>j?chalk:0xc3a38c,12,null,false)
    if(id===1){
      // The reader's folded muffler sits high at the nape, falling away
      // from his beard and shirt studs in front when he bends to the page.
      const damson=0x55243a,flannel=0x994b3e
      f.finish('wool')
      f.loft([[neck-.013,.119,.105],[neck,.112,.106],[neck+.014,.099,.098],
        [neck+.023,.093,.094],[neck+.03,.106,.099],[neck+.046,.102,.092],
        [neck+.056,.089,.083],[neck+.063,.093,.091],[neck+.071,.081,.077],
        [neck+.075,.061,.067]],(a,j)=>tint(damson,j===7?0xcf9158:flannel,
          [.11,.84,.53,.06,.49,.69,.04,.66,.39,.15][j]),28,
        (p,a,j)=>{p[1]+=.011*sin(a+.22*j)-.088*max(0,cos(a))**1.4;p[2]-=.008},
        false)
      f.finish('satin')
    }
    f.stroke([onCoat(-.035,.151,.021),onCoat(.035,.151,.021)],.0031,gold,5)
    f.loft([[neck-.058,.009,.008,.154],[neck-.029,.023,.012,.147],[neck-.011,.021,.01,.134]],wine,12)
    for(const s of sides){
      f.patch([onCoat(s*.011,.013,.024),onCoat(s*.062,.002,.023),onCoat(s*.035,.067,.023)],chalk)
    }
    const welt=Array.from({length:9},(_,j)=>onCoat(.096+j*.009,.127-.0016*j,.014))
    f.stroke(welt,.006,cloth,7)
    f.stroke(welt.map(([x,y,z])=>[x,y+.004,z+.003]),.0022,trim,5)
    if(id!==0)for(let j=0;j<3;j++){
      const x=.109+.015*j
      f.patch([onCoat(x,.12,.017),onCoat(x+.008,.097+j*.004,.022),onCoat(x+.022,.117,.019)],j===1?0xb6a08a:chalk)
    }
  }
  if(id===0) {
    // Tailored conductor's coat. Follow the actual section of the back,
    // including the lumbar curve, so the vent meets the stitched yoke.
    const backAt=(x,y,rise=0)=>{
      let j=1
      while(j<jacket.length-1&&jacket[j][0]<y)j++
      const a=jacket[j-1],b=jacket[j],u=smooth((y-a[0])/(b[0]-a[0]))
      const width=mix(a[1],b[1],u),depth=mix(a[2],b[2],u)
      return [x,y,mix(a[3],b[3],u)-depth*Math.sqrt(max(.01,1-(x/width)**2))-.006-rise]
    }
    f.finish('wool')
    const arc=(y,bow,w,t)=>Array.from({length:25},(_,i)=>{
      const u=(i-12)/12
      return backAt(w*u,y+bow*u*u,t)
    })
    const band=(l,h,c)=>{
      for(let i=1;i<l.length;i++)f.patch([l[i-1],h[i-1],h[i],l[i]],c)
    }
    const yoke=arc(neck-.168,.042,.179,.004)
    band(yoke,arc(neck-.122,.028,.179,.003),0x243553)
    f.stroke(yoke,.003,0x101725,6)
    f.stroke(arc(neck-.161,.042,.179,.006),.0013,0x495473,5)
    for(const s of sides){
      const seam=[]
      for(let j=0;j<=12;j++){
        const u=j/12
        seam.push(backAt(s*(.104-.031*sin(u*3.14)),mix(waist+.122,neck-.151,u),.003))
      }
      f.stroke(seam,.0038,0x10192b,6)
      f.stroke(seam.map(([x,y,z])=>[x+.005*s,y,z]),.0019,0x3c5073,5)
    }
    const y=waist+.091
    band(arc(y,.012,.132,.009),arc(y+.036,.012,.132,.008),0x20314b)
    for(const j of [0,.036])f.stroke(arc(y+j,.012,.132,.011),.0023,0x485373,5)
    f.finish('brass')
    for(const s of sides){
      const [x,h,z]=backAt(s*.101,y+.025,.015)
      f.oval(x,h,z,.011,.011,.005,copper,12,6)
      f.oval(x,h,z-.004,.008,.008,.003,gold,12,6)
    }
    f.finish('wool').loft([[neck-.027,.112,.099,.005],[neck-.019,.113,.102,.004],
      [neck+.014,.094,.091,.003],[neck+.018,.091,.088,.004]],0x17223c,36,null,false)
    f.stroke(Array.from({length:29},(_,j)=>{
      const a=Math.PI*j/28
      return [.096*cos(a),neck+.011,.003-.093*sin(a)]
    }),.002,brass,6)
    for(const s of sides) {
      f.stroke([[s*.084,neck,-.012],[s*.174,neck-.022,-.023],[s*.221,neck-.049,-.016]],.011,brass,6)
      f.stroke([[s*.021,neck,-.087],[s*.075,neck-.024,-.093],[s*.141,neck-.046,-.085],[s*.189,neck-.067,-.073]],.0028,gold,6)
    }
    const back=jacket.slice(1).map(([y,w,d,z])=>[0,y,z-d-.002])
    f.stroke(back,.0028,iron,5)
    for(const s of sides){
      f.stroke(jacket.slice(1,11).map(([y,w,d,z])=>[s*w*.57,y,z-d*.822-.003]),.002,cloth,5)
      for(let j=0;j<3;j++)f.oval(s*(.138+.017*j),neck-.022-.005*j,-.045,.006,.003,.006,gold,8,4)
    }
    f.finish('hide').loft([[waist+.016,.182,.144,-.006],[waist+.045,.182,.144,-.006]],leather,30,null,false)
    for(const offset of [.019,.042])f.stroke(Array.from({length:22},(_,j)=>{
      const a=Math.PI*j/21
      return [.183*cos(a),waist+offset,-.006-.145*sin(a)]
    }),.0014,copper,5)
  }
}

function legs(f,waist,shade,lady,standing,driver) {
  const floor=driver?.807:.669
  if(lady) {
    if(standing)f.loft([[.955,.151,.133],[1.029,.167,.134],[1.398,.183,.15],
      [waist+.033,.149,.128]],shade,13)
    else f.loft([[.977,.163,.111,.307],[.984,.164,.111,.307],[.992,.164,.113,.307],
      [1.033,.174,.131,.306],[1.088,.181,.227,.191],[1.107,.182,.253,.149],
      [1.164,.19,.261,.14],[1.207,.195,.242,.133],[1.228,.192,.203,.094],
      [1.241,.175,.164,.044],[1.26,.169,.132]],
      (a,j)=>tint(tint(shade,0x3b2840,j===1?.457:.062),ink,
        .34*max(0,cos(a*9+.13*j))**4+.3*smooth((j-7)/3)),32,
      (p,a,j)=>{
        const crease=.008*sin(9*a+.13*j)+.004*cos(14*a-.18*j)
        p[2]+=crease*cos(a)
        p[0]+=crease*sin(a)
        if(j<=4)p[1]+=.014*sin(3*a+.021*j)
        if(j>=6)p[1]+=.009*sin(6*a+.12*j)-.013*max(0,cos(a))**16
      })
  }
  for(const s of sides){
    const x=standing?.091*s:s*(lady?.063:driver?.186:.103)
    f.finish('wool')
    const leg=lady?0x6a4140:driver?0x1e2940:shade
    const z=standing?.081*s:driver?.395+.027*s:.398
    const ankle=x+(lady&&!standing?.061:0)
    if(!standing&&!lady) {
      f.sweep([[driver?x*.51:x,waist-.019,-.025,.084],[driver?x*.739:x,waist+.009,.164,.103],
        [x,driver?1.296:1.204,.347,.088]],.091,leg,16)
    }
    const shin=lady&&!standing?.315:z-.024
    const below=standing?1.105:lady?1.091:driver?1.31:1.221
    f.sweep([[x,below,standing?z:lady?.321:.343,lady?.049:.086],
      [x+.018,driver?1.154:1.009,shin,lady?.046:.081],[ankle,floor+.183,z-.006,lady?.042:.069],
      [ankle,floor+.123,z+.004,lady?.031:.073],[ankle,floor+.086,z,lady?.029:.064]],.077,leg,14)
    if(!lady){
      f.stroke([[x,below-.026,.424],[x+.018,driver?1.154:1.009,shin+.081],
        [ankle,floor+.183,z+.063],[ankle,floor+.123,z+.077]],.0018,tint(leg,ink,.39),5)
    }
    if(driver) {
      f.loft([[floor+.098,.068,.07,z,x],[floor+.133,.069,.071,z,x]],0x34435a,10)
      f.stroke([[x-.039,floor+.058,z-.048],[x,floor+.061,z-.066],[x+.035,floor+.058,z-.05]],.005,brass,5)
    }
    f.finish('hide')
    f.loft([[floor,.058,.118,z+.042,ankle],[floor+.035,.059,.129,z+.049,ankle],
      [floor+.069,.056,.111,z+.039,ankle],[floor+.116,.044,.061,z,ankle]],(a,j)=>j===0?leather:ink,18)
    f.loft([[floor+.018,.061,.127,z+.049,ankle],[floor+.023,.061,.13,z+.049,ankle]],leather,18,null,false)
    if(!lady)for(let j=0;j<3;j++)f.stroke([[ankle-.022,floor+.095-j*.008,z+.041+j*.013],
      [ankle,floor+.102-j*.008,z+.046+j*.013],[ankle+.022,floor+.09-j*.008,z+.052+j*.013]],.0023,iron,5)
    f.stroke([[ankle-.04,floor+.062,z+.079],[ankle,floor+.075,z+.083],[ankle+.04,floor+.062,z+.079]],.004,lady?brass:iron,4)
  }
}

// A hinged leather evening bag sits across the skirt. The arc of the
// two wrists follows the frame rather than crossing the necklace.
function clutch(f,y) {
  f.finish('hide')
  const oxblood=0x4b1423
  f.loft([[y-.157,.119,.024,.258],[y-.147,.139,.042,.258],[y-.129,.147,.047,.261],
    [y-.066,.143,.041,.262],[y-.038,.125,.023,.26],[y-.033,.116,.013,.26]],
    (a,j)=>tint(0x200e20,oxblood,.44+.34*cos(a-.53)+.083*sin(17*a+j*.1)),32,
    (p,a,j)=>{
      p[2]+=.0028*cos(19*a)*sin(j*.64)
    })
  f.finish('brass')
  for(const s of sides){
    f.stroke([[s*.139,y-.096,.262],[s*.132,y-.047,.265],[s*.116,y-.032,.265],[0,y-.031,.265]],.0046,brass,8)
    f.oval(s*.008,y-.022,.265,.008,.008,.008,gold,10,5)
    f.stroke([[s*.123,y-.074,.285],[s*.089,y-.092,.295],[s*.066,y-.103,.301],[0,y-.126,.31]],.0014,copper,5)
  }
}

function arms(f,eye,coat,skin,id,lady,hold) {
  const span=lady?.19:.216
  if(id===2)clutch(f,eye-.536)
  for(const s of sides){
    let elbow=[s*(span+.023),eye-.513,.076,.06]
    let wrist=[s*(lady?.076:.107),lady?1.265:1.322,.249+.016*s]
    if(id===0) {
      elbow=[s*.269,eye-.499,.138,.063]
      wrist=[s*.186,1.823,.427]
    } else if(id===1){
      elbow=[s*.254,eye-.526,.129,.064]
      wrist=[s*.206,eye-.305,.326]
    } else if(id===3&&s<0){
      elbow=[-.285,eye-.038,.152,.053]
      wrist=[-.178,2.417,.058]
    } else if(id===3)wrist=[s*.198,eye-.758,.066]
    else if(id===2){
      elbow=[s*.217,eye-.551,.047,.055]
      wrist=[s*.099,eye-.540,.227+s*.001]
    } else if(id===6&&s>0)wrist=[s*.151,eye-.462,.281]
    const [x,y,z]=wrist
    const length=Math.hypot(x-elbow[0],y-elbow[1],z-elbow[2])
    const behind=d=>wrist.map((v,i)=>mix(v,elbow[i],d/length))
    const sleeve=behind(lady?.034:.046)
    const raised=id===3&&s<0
    const body=f.bone
    // Hands in contact with the carriage stay put through braking and
    // sway. Transfer the movement gradually along the forearm into wool.
    if(raised||id===0||id===4||id===5||id===6&&s<0){
      f.at((px,py,pz)=>{
        const d=Math.hypot(px-x,py-y,pz-z)
        return [body,hold,1-smooth((d-.126)/.157)]
      })
    }
    const upper=[s*(span-.014),eye-(raised?.268:.305),.009,lady?.07:.076]
    const round=(p,k,r=elbow[3])=>[mix(elbow[0],p[0],k),mix(elbow[1],p[1],k),mix(elbow[2],p[2],k),r]
    f.finish('wool')
    const fold=tint(coat,0x0a1121,.519)
    // A tangent-continuous bend reserves space for the inside of the
    // elbow on the newspaper reader. Place the folds along the curve.
    const a=round(upper,.49),b=round(sleeve,.54)
    const bend=(t,r)=>[...wrist.map((_,i)=>mix(mix(a[i],elbow[i],t),mix(elbow[i],b[i],t),t)),r]
    const arm=[[s*(span-.078),eye-.266,-.013,.046],[s*(span-.058),eye-.269,-.006,.056],
      [s*(span-.041),eye-.275,.001,.063],[s*(span-.025),eye-(raised?.273:.286),.006,.069],
      upper,round(upper,.85,upper[3]+.001),round(upper,.67,upper[3]-.002),
      bend(0,.067),bend(.12,.065),bend(.17,.061),bend(.24,.065),
      bend(.36,.062),bend(.5,.061),bend(.64,.059),bend(.7,.055),bend(.78,.06),
      bend(.88,.058),bend(1,.055),round(sleeve,.718,.051),round(sleeve,.799,.049),
      round(sleeve,.85,.051),round(sleeve,.916,.048),[...sleeve,.046]]
    const start=f.positions.length
    f.sweep(arm,.064,(a,j)=>tint(fold,coat,j===9||j===14?.33:.65+.23*max(0,cos(a))+.08*sin(a*5+j*.23)),22,true,[0,0,1])
    // Cloth is pulled smooth over the point of the elbow, compressed
    // into diagonal ridges inside. Keep the cuff circular for its trim.
    const pos=f.positions
    for(let j=3;j<19;j++)for(let k=0;k<22;k++){
      const i=start+3*(j*22+k),theta=k*Math.PI/11
      const strain=Math.exp(-((j-12)**2)/17)
      const ripple=.017*sin(5*theta-.23*j)+strain*.047*sin(2.2*j+3*sin(theta))
      for(let axis=0;axis<3;axis++)pos[i+axis]+=(pos[i+axis]-arm[j][axis])*ripple
    }
    f.sweep([round(sleeve,.929,.049),round(sleeve,.945,.05),round(sleeve,.988,.049),
      round(sleeve,1.004,.047),round(sleeve,1.005,.039)],.046,fold,18,false)
    f.sweep([round(sleeve,.95,.0507),round(sleeve,.965,.0507)],.047,lady?copper:tint(fold,coat,.62),18,false)
    if(id!==3){
      // Three graduated sleeve buttons line up with the worn outer
      // seam. Stay perpendicular to the forearm even on a raised cuff.
      const dx=x-elbow[0],dy=y-elbow[1],dz=z-elbow[2]
      const k=dx/(dx*dx+dy*dy+dz*dz),r=s/Math.sqrt(1-k*dx)
      const outer=(u,m)=>{
        const [px,py,pz]=round(sleeve,u)
        return [px+r*m*(1-k*dx),py-r*m*k*dy,pz-r*m*k*dz]
      }
      f.stroke([outer(.35,.057),outer(.55,.055),outer(.8,.049),outer(.91,.05)],.0017,fold,5)
      f.finish('brass')
      for(const u of [.64,.745,.85]){
        const [bx,by,bz]=outer(u,.051)
        f.oval(bx,by,bz,.006,.007,.007,brass,8,4)
        f.oval(...outer(u,.055),.004,.0047,.0047,lady?wine:ink,7,4)
      }
    }
    f.finish('satin')
    const lining=lady?tint(coat,leather,.45):chalk,edge=lady?.018:.021
    f.sweep([[...behind(edge+.02),.04],[...behind(edge+.012),.039],
      [...behind(edge+.004),.037],[...behind(edge+.001),.0375],
      [...behind(edge),.036],[...behind(edge+.001),.028],[...behind(edge+.005),.026]],
      .038,(a,j)=>tint(lining,ink,[.72,.22,.14,.03,.23,.71,.94][j]),18,false)
    f.sweep([[...behind(edge+.006),.0377],[...behind(edge+.004),.0376]],
      .037,lady?copper:0xab8a79,18,false)
    hand(f,wrist,behind(edge+.014),s,id,lady,skin)
    f.at(body)
  }
}

function millinery(f,col,id) {
  const silk=id===2?0xa9223c:0x185657
  const skew=p=>{p[1]+=.243*p[2]+.137*p[0]}
  f.loft([[1.672,.146,.159],[1.686,.145,.161],[1.739,.127,.151],
    [1.804,.106,.129],[1.843,.077,.089],[1.854,.039,.044]],(a,j)=>tint(col.shade,silk,j?.803:.417),18,skew)
  f.loft([[1.696,.143,.162],[1.718,.137,.16]],brass,18,skew,false)
  f.loft([[1.702,.147,.164],[1.717,.139,.162]],wine,18,skew,false)
  for(const s of sides)f.oval(-.114,1.734+s*.021,.089,.026,.031,.022,silk,8,5)
  f.oval(-.127,1.73,.105,.016,.017,.014,gold,8,4)
}

// At this distance the passenger under the reading light can be seen
// almost in profile. Round her chin into the cheek, and keep the faint
// reflection on the far iris inside its dark edge as she turns.
function readingLight(f,first,iris) {
  const p=f.positions,c=f.colors.view(),weights=f.skin.view()
  for(let i=first;i<p.length;i+=3) {
    const x=p[i],y=p[i+1],z=p[i+2]
    const bone=weights[4*i/3]
    if(bone===iris[-1]||bone===iris[1]) {
      const far=bone===iris[1],u=(far?1:-1)*.03478
      p[i]=u+(x-u)*(far?1.14:1.08)
      p[i+1]=1.656+(y-1.656)*1.078
      if(c[i]>.65) {
        const glint=far?.26:.68
        c[i]*=glint;c[i+1]*=glint;c[i+2]*=glint
      }
    } else if(y<1.607&&z>.016&&abs(x)<.087) {
      const jaw=smooth((1.609-y)/.051)
      p[i]*=1+.117*jaw
      p[i+1]+=.007*smooth((1.576-y)/.036)
      p[i+2]-=.003*smooth((1.578-y)/.041)
    } else if(z>.128&&y>1.608&&y<1.667) {
      p[i+2]-=.0047*smooth((z-.128)/.018)
    }
  }
}

function passenger({f,pivot,bones,portraits},id,x,z,eye,turn,look,tilt) {
  const lady=id===2||id===3||id===5||id===6
  const standing=id===3
  const [coat,shade,skin,shadeSkin,hair]=tones[id]
  const col={coat,cloth:shade,shade:shadeSkin,skin,hair,hat:shade,trim:tint(coat,brass,.178),edge:copper,
    ribbon:id===1?0x8a5038:0x4b353c,shine:id===5?0xc08751:0x74434b}
  const lift=standing||id===0?0:benchRise
  const c=cos(turn),s=sin(turn),waist=standing?1.493:id===0?1.361:1.215+lift
  const body=pivot('Shoulders',x,waist,z,0)
  const hold=pivot('Hand release',x,waist,z,0)
  const head=pivot('Glance',x,eye-.097,z,body)
  const lids=pivot('Blink',x+.113*s,eye,z+.113*c,head)
  const iris=id===2||id===6?{}:null
  if(iris)for(const k of sides)iris[k]=pivot('Gaze',x+.113*s,eye,z+.113*c,lids)
  const first=f.positions.length
  f.at(0)
  legs(f.finish('wool'),waist-lift,shade,lady,standing,id===0)
  // Raise the cushion and seated thigh together. Heels stay on the deck.
  if(lift)for(let i=first+1;i<f.positions.length;i+=3)
    f.positions[i]+=lift*smooth((f.positions[i]-.737)/.31)
  f.at(body)
  clothes(f,eye,waist,col,id,lady)
  arms(f,eye,coat,skin,id,lady,hold)
  f.tailor(first,waist)
  f.finish('paper')
  const paper=id===1?eveningPaper(bones[body],eye,waist,turn):null
  if(id===6){
    const ticket=facing(f,.095,.334,0,1)
    ticket.panel(0,eye-.453,.171,.087,0xeaca97,0,.007)
    ticket.panel(0,eye-.426,.154,.009,wine,.001)
    ticket.panel(0,eye-.487,.151,.004,wine,.001)
    for(let j=-2;j<=2;j++)ticket.disc(-.063,eye-.455+j*.013,.003,copper,.003,6)
    print(ticket,'24',-.003,eye-.455,.061,.042,ink,.003)
  }
  f.at(head)
  const face=f.positions.length
  const start=f.triangles.length
  const far=id===4||id===5
  portrait(f.finish('portrait',eye),col,{woman:lady,hat:!lady,detail:id!==0&&!far,dance:id===2,role:id===0?'usher':'gent'},
    {head,face:{lids,iris,brow:head,lip:head,smile:id===2?head:undefined}})
  if(id===2)readingLight(f,face,iris)
  if(far) {
    f.at(lids)
    for(const k of sides) {
      f.patch([[k*.016,1.656,.123],[k*.04,1.661,.115],[k*.06,1.665,.096],[k*.037,1.651,.117]],ink)
      f.patch([[k*.015,1.677,.125],[k*.046,1.682,.113],[k*.062,1.678,.096],[k*.048,1.687,.113]],hair)
    }
    f.at(head)
    f.oval(0,1.585,.124,.022,.008,.005,wine,8,3)
    if(lady)for(const k of sides)f.oval(k*.091,1.593,.013,.007,.019,.007,gold,6,3)
  }
  if(id===2||id===3) {
    const p=f.positions
    for(let i=face;i<p.length;i+=3){
      const t=smooth((p[i+1]-1.681)/.056)
      p[i]*=1-.22*t
      p[i+2]*=1-.263*t
      p[i+1]-=.024*t
    }
    millinery(f.finish('wool'),col,id)
  }
  if(id===1) {
    f.finish('brass')
    for(const sign of sides) {
      const rim=[]
      for(let j=0;j<=14;j++) {
        const a=j*Math.PI/7
        rim.push([sign*(.037+.029*sin(a)),1.655+.025*cos(a),.124-.013*sin(a)])
      }
      f.stroke(rim,.0024,brass,4)
      f.stroke([[sign*.066,1.661,.109],[sign*.092,1.669,.052],[sign*.093,1.664,.001]],.0026,brass,4)
    }
    f.stroke([[-.009,1.66,.135],[0,1.663,.138],[.009,1.66,.135]],.002,brass,4)
  }
  const sitter={id,head,body,x,z,eye,turn,start,end:f.triangles.length,
    neckStart:col.neckStart,neckEnd:col.neckEnd,attention:0}
  portraits?.push(sitter)
  const p=f.positions
  for(let i=first;i<p.length;i+=3){
    const u=p[i],v=p[i+2]
    p[i]=x+u*c+v*s
    p[i+2]=z-u*s+v*c
    if(i>=face)p[i+1]+=eye-1.655
  }
  f.at(0)
  const seed=id*3.172
  return (time,run,swing,passing,wait,avenue,tram,target=bones)=>{
    const h=target[head],b=target[body],eyes=target[lids]
    if(target===bones)paper?.(time,swing,wait,avenue)
    const pose=seatPose(tram,id)
    const fall=pose?.fall||0,guard=pose?.guard||0,side=pose?.side||1
    const rhythm=time+seed,breath=sin(1.829*rhythm)*(1-fall)
    const blink=(time+id*1.615)%(3.349+.12*id)
    const glance=smooth((cos(.839*rhythm)-.315)*1.84)
    const nod=id===1?.082*sin(2.3*time):.031*breath
    const watch=id===2?passing:0
    // A staggered response to the opening doors. The reader first lifts
    // his eyes off the page, then turns towards the aisle. Across from
    // him the woman in the cloche glances over towards the new arrival.
    const since=2.66-wait-(id===1?.18:id===2?.62:id===6?.36:.04)
    const station=smooth(since/.49)*smooth(wait/.56)
    if(target===bones)sitter.attention=smooth((since+.14)/.21)*smooth(wait/.33)*(1-fall)
    const rest=mix(look+(id===1?.063:id===0?-.286:id===2?.189:id===3?.174:.347)*glance,-.114,watch)
    const yaw=mix(rest,id===1?.57:id===2?-.58:id===0?-.43:id===6?-.17:rest,station)
    const pitch=tilt+nod+.061*swing-.063*watch-station*(id===1?.247:id===6?.28:id===2?.071:0.)
    b.rotation.x=(id===3?.12:1)*(swing*.146+run*.007*sin(time*5.03+seed))
    b.rotation.z=.006*breath+.009*run*cos(time*3.314+seed)
    if(id===0){
      // Follow the driver's glance with the coat, keeping his hands on
      // their weighted control grips as he leans into braking.
      b.rotation.y=.21*yaw
      b.rotation.x+=.057+.013*breath-.12*swing
    }
    h.rotation.set(pitch*c,yaw,-pitch*s+.029*breath,'YXZ')
    if(fall||guard) {
      // A seated torso folds towards the aisle. The standing passenger
      // reaches the platform by bending across it, not through the glass.
      const bend=(id===0?.37:id===3?1.34:.83)*fall+.24*guard
      const lean=side*(.17*fall+.088*guard)
      b.rotation.x=b.rotation.x*(1-fall)+c*bend+s*lean
      b.rotation.z=b.rotation.z*(1-fall)-s*bend+c*lean
      h.rotation.x=h.rotation.x*(1-fall)+c*(.747*fall+.297*guard)
      h.rotation.y=h.rotation.y*(1-fall)+side*(.247*guard+.181*fall)
      h.rotation.z=h.rotation.z*(1-fall)-s*(.747*fall+.297*guard)+side*.21*fall
    }
    // Hands that are normally planted on the rail must release with
    // their shoulders. Otherwise the sleeve stretches across the aisle.
    target[hold].quaternion.identity().slerp(b.quaternion,smooth(fall*3.6+guard*1.55))
    eyes.scale.y=1-.959*max(fall,smooth(1-abs(blink-.113)/.109))
    if(pose&&!pose.down)headMark(pose).set(0,.097,0).applyQuaternion(h.quaternion)
      .add(h.position).applyQuaternion(b.quaternion).add(b.position)
    if(iris)for(const k of sides) {
      const u=(k>0?.0025:.0041)*watch+.00124*sin(rhythm)-.00066*k,w=-.506*k*u
      target[iris[k]].position.set(u*c+w*s,(id===6?-.001:.0004)+.00054*breath,w*c-u*s)
    }
  }
}

export function travelers(rig) {
  const {fixed}=rig
  fixed.finish('hide')
  baggage(fixed,1,1.539,0x79472c)
  baggage(fixed,-1,-.016,0x7b2230)
  const guests=tramSeats.map(({x,z,eye,turn,look,tilt},id)=>passenger(rig,id,x,z,eye,turn,look,tilt))
  return (time,run,swing,passing,wait=0,avenue=0,tram,target)=>{
    for(const guest of guests)guest(time,run,swing,passing,wait,avenue,tram,target)
  }
}
