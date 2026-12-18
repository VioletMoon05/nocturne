import {Draft,HALF,oval,sin,cos,tint} from './draft.js'

const navy=0x14172a,wine=0x8c1931,teal=0x10424a,gold=0xc8955e
const pale=0xeac9a8,skin=0xb67151,dark=0x231a23,smoke=0x392635
const pairs=[-1,1]

// Solve each arm in the passenger's local yaw. Keep both palms resting
// on the actual rail even when the guest turns a shoulder to the quay.
function onRail(shoulder,z,y,h,yaw,side){
  const [edge,cap]=y<10?[11.761,9.929]:y<14?[10.89,13.021]:[10.004,19.471]
  const u=.121*side
  const palm=[u,cap+.031-y,(edge-z+u*sin(yaw))/cos(yaw)]
  const span=palm.map((q,i)=>q-shoulder[i])
  const length=Math.hypot(...span),axis=span.map(v=>v/length)
  const a=.323*h,b=.292*h
  const along=(a*a-b*b+length*length)/(2*length)
  const out=Math.sqrt(Math.max(0,a*a-along*along))
  const cosAxis=.641*side*axis[0]-axis[1]
  const bend=[.641*side,-1,0].map((q,i)=>q-cosAxis*axis[i])
  const weight=out/Math.hypot(...bend)
  const elbow=axis.map((q,i)=>shoulder[i]+q*along+bend[i]*weight)
  return [elbow,palm]
}

// Sighted from the quay, a passenger is only 17-24 pixels high. Model
// the silhouette from both directions so the hat, collar and handedness
// still read when a launch draws alongside the promenade.
function portrait(d,x,z,y,h,yaw,type){
  const lady=type===1||type===2,master=type===3,shade=master?pale:lady?type===1?wine:teal:navy
  const hem=lady?type===1?.144:.337:.763
  let pivot
  d.at(x,y,z,yaw,()=>{
    const surface='cloth'
    const coat=(low,r,q,top,end,w)=>d.solid(0,h*low,0,oval(r,q,9),h*(top-low),w||shade,surface,end)
    const arm=(a,b,r,t,c=shade)=>d.rod(a,b,r,c,surface,7,t,true)
    for(const s of pairs) {
      const a=.091*s,b=.132*s
      const foot=.076*s
      d.ball(b,.057,foot+.042,.063,.049,.137,dark,surface,6)
      const knee=[s*.108,h*.476,.038+foot*.541],trouser=lady?smoke:navy
      arm([b,.079,foot],knee,lady?.041:.077,lady?.06:.084,trouser)
      if(!lady)arm([knee[0],knee[1]-.022,knee[2]],[a,h*.929,foot*.339],.084,.108,trouser)
    }
    if(lady){
      coat(hem,.253,.216,.936,.644)
      coat(.906,.165,.151,1.127,.84)
      coat(1.12,.145,.126,1.379,1.326)
      coat(1.06,.157,.143,1.103,.976,dark)
      d.block(0,h*1.061,.14,.069,.042,.021,gold,'nickel',.006)
      for(const s of pairs){
        d.rod([s*.104,h*1.382,.103],[0,h*1.275,.158],.01,pale,surface,4)
        d.rod([s*.024,h*1.113,.125],[s*.137,h*.205,.177],.012,tint(shade,1.79),surface,4)
      }
    }else{
      coat(hem,.201,.149,1.142,.9)
      coat(1.13,.182,.148,1.412,1.24)
      d.face([[-.114,h*1.413,.137],[0,h*1.152,.193],[.114,h*1.413,.137]],pale,surface)
      const lapel=master?gold:0x36415b
      for(const s of pairs){
        d.rod([s*.02,h*1.174,.171],[s*.159,h*1.378,.129],.027,lapel,surface,4,.047,true)
        d.rod([0,h*1.387,.153],[s*.061,h*1.382,.168],.014,dark,surface,5,.035,true)
        for(const y of [.939,1.035,1.135])
          d.panel(s*.067,h*y,.156,.019,.023,master?gold:lapel,'nickel')
      }
      d.panel(.122,h*1.279,.143,.081,.023,master?navy:pale,surface)
    }
    d.ball(0,h*1.381,.012,lady?.187:.223,.076,.131,lady?skin:shade,surface,7)
    arm([0,h*1.385,.017],[0,h*1.553,.051],.071,.063,skin)
    const face=master?0xa4644f:lady?0xc78a6b:0xbb795b
    d.ball(0,h*1.597,.06,.103,.132,.1,face,surface,8)
    d.ball(0,h*1.643,.031,.117,.122,.107,dark,surface,7)
    // Model the profile, hairline and the deep hat shadow so that
    // passengers against the dark pilasters also read from a tender.
    d.rod([0,h*1.619,.134],[0,h*1.567,.167],.011,face,surface,5,.021,true)
    for(const s of pairs){
      d.rod([s*.021,h*1.613,.163],[s*.063,h*1.619,.145],.008,dark,surface,5,.005)
      d.rod([s*.021,h*1.597,.161],[s*.052,h*1.599,.151],.006,smoke,surface,4,.005)
      d.rod([0,h*1.536,.155],[s*.031,h*1.539,.146],.009,lady?wine:smoke,surface,5,.003)
      d.rod([s*.083,h*1.643,.098],[s*.089,h*1.552,.037],.035,dark,surface,5,.031)
    }
    if(lady){
      d.ball(0,h*1.584,-.076,.097,.079,.072,smoke,surface,6)
      for(const s of pairs)d.ball(s*.099,h*1.567,.081,.018,.034,.014,gold,'nickel',5)
      if(type===1){
        d.column(0,h*1.671,.042,.181,.037,wine,surface,.174,10)
        d.column(0,h*1.691,.042,.142,.117,wine,surface,.086,10)
        d.rod([.102,h*1.691,.048],[.199,h*1.913,.069],.041,pale,surface,5,.009)
      }
    }else{
      d.column(0,h*1.676,.068,master?.162:.186,.029,dark,surface,.177,11)
      d.column(0,h*1.693,.049,.128,.114,shade,surface,master?.168:.104,11)
      d.column(0,h*1.718,.05,.144,.032,master?gold:smoke,surface,.142,11)
    }
    for(const s of pairs){
      const wave=s<0&&type===1
      const shoulder=[(lady?.15:.197)*s,h*1.379,.034]
      const [elbow,palm]=wave?[[-.389,h*1.439,.166]]:onRail(shoulder,z,y,h,yaw,s)
      d.ball(...shoulder,lady?.057:.081,lady?.056:.076,lady?.061:.081,lady?skin:shade,surface,6)
      arm(shoulder,elbow,lady?.051:.079,lady?.043:.057,lady?skin:shade)
      d.ball(...elbow,.053,.054,.053,lady?skin:shade,surface,5)
      if(wave){
        pivot=d.world(...elbow)
      }else{
        const along=k=>elbow.map((q,i)=>q+(palm[i]-q)*k)
        arm(elbow,along(.897),lady?.044:.062,lady?.032:.042,lady?skin:shade)
        if(!lady)arm(along(.788),along(.866),.052,.049,pale)
        d.ball(...palm,.047,.042,.078,lady?pale:skin,surface,6)
        d.ball(palm[0],palm[1]-.031,palm[2]+.057,.037,.038,.028,lady?pale:skin,surface,5)
      }
    }
  })
  return pivot
}

// The handkerchief follows the elbow. A long rest and a little burst of
// motion immediately after the steam chimes carry across the channel.
export function promenadeGuests(d){
  const x=-30.711,z=11.388,h=9.04,yaw=-.187
  const at=portrait(d,x,z,h,.929,yaw,1)
  portrait(d,-29.973,11.443,h,1.042,-.271,0)
  portrait(d,-11.49,11.419,h,.988,.243,3)
  portrait(d,19.95,11.427,h,.961,.361,2)
  portrait(d,20.646,11.461,h,1.036,-.337,0)
  portrait(d,25.193,10.451,11.949,1.041,-.083,3)
  portrait(d,35.626,9.622,18.436,1.036,.224,3)
  const arm=new Draft(d.materials,'North Star • a last wave')
  arm.rod([0,-.024,0],[0,.249,0],.044,skin,'cloth',6,.033,true)
  arm.ball(.012,.281,0,.038,.076,.047,pale,'cloth',6)
  for(const s of pairs){
    const tip=[-.174,.331,.08*s],a=[.01,.298,.041*s],b=[-.086,.436,.049*s]
    arm.face(s>0?[a,b,tip]:[tip,b,a],pale,'cloth')
  }
  return (ctx,root,age,reflectedRange)=>{
    const motion=arm.finish(root)
    for(const mesh of motion.children)reflectedRange?.(mesh,0)
    motion.position.set(...at)
    motion.rotation.order='YXZ'
    motion.rotation.y=yaw-HALF
    ctx.updates.push((_,t)=>{
      if(!root.visible)return
      const p=ctx.camera.position
      motion.visible=p.x>176&&Math.abs(p.z+9)<143
      if(!motion.visible)return
      const flash=Math.max(0,Math.min(1,age.value*.866,4.773-age.value))
      const greet=Math.max(.5+.5*cos(t*.815),flash)
      motion.rotation.x=.174+.182*sin(3.174*t)-.632*greet
      motion.rotation.z=.788-.527*greet+.533*greet*sin(6.821*t)
    })
  }
}
