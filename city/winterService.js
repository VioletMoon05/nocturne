import { TAU, sin, cos, random } from './draft.js'
import { notice, labelUV } from './winterInk.js'

const brass=0xc78943,clove=0x512334,gold=0xe9bd74,jade=0x195249,pear=0xe2d8b6
const ink=0x151427,cocoa=0x78352b,bronze=0x7b4c36,bronzed=0xa75836
const pair=[-1,1]

// Open profiles make a real hollow rim and a return on the inside of
// the porcelain. The tea catches a strip of the cream lamp above the bar.
function vessel(d,outline,n=14){
  const p=(r,y,j)=>[r*cos(j*TAU/n),y,r*sin(j*TAU/n)]
  for(let i=1;i<outline.length;i++){
    const [r,y]=outline[i-1],[s,h,c,m='metal']=outline[i]
    for(let j=0;j<n;j++)
      d.face([p(r,y,j),p(s,h,j),p(s,h,j+1),p(r,y,j+1)],c,m)
  }
}

function cup(d,x,y,z,angle,rim){
  d.at(x,y,z,angle,()=>{
    d.column(0,0,0,.074,.012,pear,'slab',.111,14)
    d.column(0,.012,0,.111,.004,brass,'metal',.111,14,0,false)
    d.disc(0,.0161,0,.107,.107,pear,'slab',14)
    d.column(0,.016,0,.033,.012,rim,'metal',.036,12)
    vessel(d,[[.034,.027],[.051,.041,0xac864e,'shade'],[.064,.071,0xe9cf99,'shade'],
      [.066,.086,rim],[.069,.094,pear,'shade'],[.066,.097,gold],[.062,.095,pear,'slab'],[.059,.073,pear,'slab']])
    d.disc(0,.079,0,.061,.061,0x41130a,'metal',16)
    d.chain(Array.from({length:9},(_,i)=>[.054+.043*sin(i*Math.PI/8),.065+.023*cos(i*Math.PI/8),0]),.005,pear,'slab',5)
    d.rod([-.031,.02,.067],[.084,.025,.071],.004,brass,'metal',6)
    d.ball(-.041,.021,.067,.021,.006,.013,brass,'metal',7)
  })
}

function samovar(d){
  d.at(.918,.001,.112,-.184,()=>{
    d.column(0,0,0,.126,.041,bronze,'metal',.082,14)
    vessel(d,[[.079,.036],[.158,.059,brass],[.187,.129,gold],[.185,.198,gold],
      [.166,.238,jade],[.103,.276,gold],[.127,.289,bronze],[.117,.304,gold],[.021,.333,brass]],18)
    d.ball(0,.337,0,.033,.037,.033,ink,'walnut',9)
    d.chain(Array.from({length:12},(_,j)=>[.129+.166*sin(j*Math.PI/11),.162+.091*cos(j*Math.PI/11),0]),.017,bronze,'metal',6)
    const spout=[[-.137,.124,0],[-.211,.137,0],[-.26,.188,0],[-.306,.256,0],[-.357,.284,0]]
    const radius=[.059,.043,.031,.023,.025]
    for(let j=0;j<4;j++)d.rod(spout[j],spout[j+1],radius[j],gold,'metal',9,radius[j+1])
    d.rod([-.344,.277,0],spout[4],.018,ink,'metal',9,.018,true)
    for(let j=0;j<10;j++){
      const a=j*TAU/10
      d.ball(.176*cos(a),.217,.176*sin(a),.009,.01,.009,gold,'metal',5)
    }
  })
}

// Two shallow displays inside the west glass. They share the backs of
// the actual cabinets, where the walk used to see only their rear boards.
function displayBay(d,j,botanical){
  const x=j*1.066
  for(const s of pair){
    const v=x+s*.454
    d.block(v,1.359,-.622,.061,1.383,.155,cocoa,'walnut',.017)
    d.block(v,1.431,-.526,.022,1.174,.051,gold,'metal')
  }
  const dark=botanical?0x122535:0x261327,warm=botanical?0x756546:0xa76438
  const point=(i,r,z)=>[x+.411*r*cos(i*Math.PI/9),2.252+.351*r*sin(i*Math.PI/9),z]
  for(let k=0;k<9;k++){
    d.face([point(k,1,-.573),point(k+1,1,-.573),point(0,0,-.631)],k%2?dark:warm,'shade')
    d.rod(point(k,1,-.554),point(k+1,1,-.554),.021,brass,'metal',5)
  }
  d.block(x,2.603,-.426,.721,.033,.219,0xffcd88,'shade')
  d.block(x,1.36,-.399,.928,.087,.527,jade,'metal',.028)
  d.block(x,1.439,-.398,.863,.031,.501,brass,'metal',.024)
  if(botanical){
    // Two rows of lithographed paper packets. Shallow brass clips
    // overlap only the foot of each bill.
    for(const side of pair)d.block(x+side*.363,1.445,-.475,.046,.481,.081,bronze,'walnut')
    for(let k=0;k<2;k++){
      const y=1.489+k*.442,z=-.212-k*.159
      d.block(x,y-.033,z-.089,.869,.164,.149,bronze,'walnut',.024)
      for(const t of [-1,0,1]){
        const title=['lily','palm','iris','rose'][(k+j*3+t+4)%4],u=x+t*.271
        notice(d,title,u,y,z,.251,.382)
        d.block(u,y+.031,z+.033,.046,.024,.043,gold,'metal',.004)
      }
      d.block(x,y+.009,z+.028,.848,.031,.021,clove,'metal')
    }
  }else if(j===0){
    d.column(x,1.469,-.376,.263,.258,clove,'walnut',.237,14)
    d.column(x,1.72,-.376,.294,.026,brass,'metal',.262,14)
    d.at(x-.916,1.746,-.488,0,()=>samovar(d))
    notice(d,'cafe',x,1.519,-.15,.388,.155)
  }else{
    for(let k=-1;k<=1;k++){
      const u=x+.255*k,y=1.673+(1-k*k)*.177-.052*k*j
      const dye=k===0?jade:k===j?clove:0x493824
      d.column(u,1.469,-.442,.122,y-1.457,bronze,'walnut',.088,10)
      d.column(u,y,-.442,.119,.347,dye,'metal',.11,10)
      d.column(u,y+.342,-.442,.116,.058,gold,'metal',.094,10)
      d.column(u,y+.396,-.442,.071,.042,dye,'metal',.052,10)
      d.ball(u,y+.446,-.442,.039,.048,.039,gold,'metal',6)
      notice(d,k===0?'palm':k===j?'rose':'iris',u,y+.071,-.338,.136,.211)
      cup(d,u,1.471,-.196,j*.334,k?clove:jade)
    }
  }
}

export function westWindows(d){
  d.at(-12.887,0,0,-Math.PI*.5,()=>{
    for(const s of pair)d.at(s*4.8288,0,0,0,()=>{
      // A dark backing board screens the rear of the counter.
      d.block(0,1.265,-.741,3.11,1.581,.107,ink,'walnut',.04)
      for(const j of [-1,0,1])displayBay(d,j,s>0)
      d.block(0,2.629,-.443,3.115,.077,.633,brass,'metal',.049)
      d.block(0,2.689,-.444,3.132,.099,.666,cocoa,'walnut',.035)
    })
  })
}

export function teaTray(d){
  const y=1.098
  for(const s of pair){
    const x=1.234*s
    d.block(x,.104,.558,.741,.786,.039,cocoa,'walnut',.018)
    for(let j=-2;j<=2;j++){
      d.block(x+.133*j,.168,.581,.031,.664,.019,brass,'metal')
      d.block(x+.133*j,.618,.596,.048,.117-Math.abs(j)*.039,.018,gold,'shade')
    }
  }
  // One tray ready for a couple, a saucer out of line, a brass urn.
  d.at(0,y,0,0,()=>{
    d.block(-.554,0,.153,1.237,.026,.563,cocoa,'walnut',.069)
    for(const s of pair)d.block(-.554,.021,.153+s*.269,1.128,.015,.016,brass,'metal')
    for(const s of pair)d.block(-.554+s*.603,.021,.153,.023,.023,.401,brass,'metal')
    cup(d,-.853,.026,.099,.429,jade)
    cup(d,-.527,.026,.229,-.325,jade)
    cup(d,-.227,.026,.056,.619,jade)
    cup(d,.364,0,.379,-.762,clove)
    d.at(-1.487,0,.181,-.157,()=>{
      for(let j=0;j<4;j++)d.block(j*.003,.012*j,0,.313,.012,.384,j%2?0x9c8767:0x8a3627,'brocade',.008)
      d.block(.006,.046,0,.331,.016,.398,clove,'hide',.013)
      d.block(.079,.064,.01,.016,.003,.373,gold,'metal')
      d.block(-.07,.064,.01,.006,.003,.373,gold,'metal')
    })
    samovar(d)
    d.at(.225,0,-.064,-.349,()=>{
      vessel(d,[[.071,0],[.082,.026,pear,'slab'],[.122,.089,pear,'slab'],[.114,.094,gold],[.105,.071,pear,'slab']])
      d.disc(0,.074,0,.107,.107,0xb28159,'slab',14)
      for(let i=0;i<7;i++){
        const x=.056*cos(i*2.08),z=.062*sin(i*2.08)
        d.at(x,.069+.013*Math.floor(i/3),z,i*.921,()=>d.block(0,0,0,.041,.036,.038,pear,'slab',.004))
      }
    })
    for(let i=0;i<2;i++){
      const x=1.397+i*.234,h=.213+i*.036
      d.column(x,.004,.29,.098,h,clove,'walnut',.099,11)
      for(const a of [.033,h-.039])d.column(x,a,.29,.103,.021,brass,'metal',.103,11)
      d.column(x,h,.29,.104,.041,jade,'metal',.087,11)
      d.ball(x,h+.058,.29,.014,.023,.014,gold,'metal',7)
    }
  })
}

export function specimenDrawers(d){
  for(const s of pair){
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      const x=s*(1.151+j*.683),y=.127+.289*i
      d.block(x,y,1.451,.631,.256,.032,cocoa,'walnut',.015)
      d.block(x,y+.034,1.474,.561,.179,.034,bronzed,'walnut',.015)
      d.block(x,y+.08,1.492,.17,.087,.024,brass,'metal')
      const title=['rose','iris','lily','palm'][(i+j+(s>0?2:0))%4]
      d.panel(x,y+.1,1.506,.133,.046,0xffdab3,'botanical',labelUV(title,17,278,239,329))
      for(const p of pair)d.ball(x+p*.172,y+.118,1.502,.034,.034,.029,brass,'metal',7)
    }
  }
  const rand=random(9182)
  for(const i of [-2,0,2]){
    const x=i*.813
    d.block(x,1.181,1.264,.676,.063,.232,cocoa,'walnut',.019)
    for(let j=-1;j<=1;j++){
      const h=1.317+.067*rand(),u=x+.203*j
      d.column(u,1.218,1.269,.064,h-1.203,0xb68446,'walnut',.092,10)
      d.column(u,h,1.269,.092,.014,brass,'metal',.092,10)
      d.disc(u,h+.0141,1.269,.081,.081,0x1b0a04,'walnut',10)
      for(let k=0;k<4;k++){
        const a=TAU*(rand()+k*.25),r=.097+rand()*.036
        const tip=[u+r*cos(a),h+r*1.351,1.269+r*sin(a)]
        const leaf=[u+r*.487*cos(a),h+r*.951,1.269+r*.487*sin(a)]
        for(const s of pair){
          const pt=[leaf[0]-.042*s*sin(a),leaf[1]-.018,leaf[2]+.042*s*cos(a)]
          d.face([[u,h,1.269],leaf,pt],s>0?0x2c7751:0x36584a,'brocade')
          d.face([pt,leaf,tip],s>0?0x2e7556:0x69824a,'brocade')
        }
      }
      if(j===0){
        d.block(u,1.292,1.309,.013,.196,.012,bronze,'metal')
        notice(d,['iris','rose','lily'][i/2+1],u,1.434,1.317,.091,.131)
      }
    }
  }
}

export function layTable(d,s){
  d.column(0,.717,0,.097,.027,bronze,'metal',.077,12)
  d.column(0,.742,0,.047,.061,jade,'metal',.025,10)
  d.column(0,.799,0,.019,.164,brass,'metal',.015,10)
  d.ball(0,.879,0,.031,.044,.031,bronze,'metal',8)
  // Ribbed linen shade and matching turned cap. Its pleat edges catch
  // the amber lamp, leaving the return and the finial in half shadow.
  const p=(j,y,r)=>[r*sin(TAU*j/24),y,r*cos(TAU*j/24)]
  for(let j=0;j<24;j++){
    const rim=k=>p(k,.944,k%2?.139:.156),head=k=>p(k,1.079,k%2?.066:.079)
    d.face([rim(j),rim(j+1),head(j+1),head(j)],j%2?0xe4964c:0xffefb9,'shade')
    d.rod(rim(j),rim(j+1),.004,bronze,'metal',4)
    if(j%4===0)d.rod(rim(j),head(j),.003,brass,'metal',4)
  }
  d.column(0,1.079,0,.077,.018,brass,'metal',.038,12)
  d.ball(0,1.103,0,.017,.021,.017,jade,'metal',7)
  d.rod([.067,1.064,.022],[.109,.867,.038],.0025,brass,'metal',4)
  d.ball(.109,.867,.038,.008,.016,.008,gold,'metal',6)
  cup(d,.194,.716,.165,.57*s,jade)
  d.at(-.189,.718,.031,.461*s,()=>{
    d.block(0,0,0,.196,.029,.297,clove,'hide',.012)
    d.block(0,.006,.142,.163,.018,.015,pear,'slab')
    d.block(-.071,.029,0,.009,.002,.279,brass,'metal')
    d.block(.043,.029,0,.019,.002,.279,brass,'metal')
    d.face([[-.05,.031,.074],[.028,.031,.074],[.028,.031,-.074],[-.05,.031,-.074]],0xcfb589,'botanical',labelUV(s<0?'orchid':'wings'))
  })
}

export function seatDetails(d,side){
  for(const s of pair){
    const x=1.112*s
    // Return from each armrest down into a tapered, cast-iron scroll.
    d.column(x,.004,.277,.061,.243,bronze,'metal',.033,8)
    d.column(x,.003,-.279,.061,.243,bronze,'metal',.033,8)
    d.rod([x,.283,-.261],[x,.425,.294],.023,brass,'metal',5)
    d.rod([x,.283,.261],[x,.425,-.294],.023,brass,'metal',5)
    d.column(x,1.042,-.316,.057,.049,brass,'metal',.041,8)
    d.ball(x,1.102,-.316,.047,.056,.047,bronze,'metal',8)
    d.block(s*1.158,.785,.013,.069,.018,.76,0xb2733c,'walnut',.021)
    const arm=j=>{
      const a=TAU*.781*j/10,r=.117-.008*j
      return [x+.047*s,.608+r*cos(a),.113+r*sin(a)]
    }
    d.chain(Array.from({length:11},(_,i)=>arm(i)),.014,brass,'metal',6)
    d.ball(...arm(10),.019,.024,.024,gold,'metal',7)
    for(let i=0;i<4;i++){
      d.rod([x,.633+i*.131,-.347],[x,.633+i*.131,-.276],.013,brass,'metal',6,.013,true)
    }
    for(let j=0;j<5;j++)d.column(x,.491,.136*(j-2),.012,.006,bronze,'metal',.013,6)
  }
  // A pair of small exhibition cards left on the seat.
  const card=(id,w,h,y)=>{
    d.face([[-w,y,h],[w,y,h],[w,y,-h],[-w,y,-h]],0xb79983,'botanical',labelUV(id))
  }
  d.at(side*.643,.495,.053,.263*side,()=>{
    d.block(0,0,0,.244,.011,.342,0xceb288,'slab',.005)
    card(side<0?'wings':'orchid',.119,.168,.012)
    d.at(.082,0,.016,-.375*side,()=>card(side<0?'iris':'rose',.087,.119,.014))
  })
}
