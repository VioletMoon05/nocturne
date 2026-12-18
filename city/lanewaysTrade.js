import { cooperage, planking } from './cooperage.js'
import { HALF, TAU, sin, cos, random, tint, rectangle } from './draft.js'
import { print } from './lanewaysInk.js'
import { lamp } from './ornament.js'
import { rubyCrown } from './lanewaysForging.js'

const pair=[-1,1],ink=0x090e19,iron=0x192136,glaze=0x242c48,brass=0x89604a,gold=0xc28d5c
const copper=0x714036,wine=0x510923,blood=0xb22532,ivory=0xffcc8b

// Physical boxes use the same nested frames as the draught. Give a turned
// handcart its axis-aligned envelope including the projecting handles.
export function obstacle(ctx,d,x,z,w,depth,h=6.7,bottom=0,circle=false){
  const a=circle?1:Math.abs(d.c),b=circle?0:Math.abs(d.s)
  ctx.nav.wall(...d.world(x,bottom,z),a*w+b*depth,h,a*depth+b*w,circle)
}
export function shadow(d,x,z,u,v,y=.028){
  d.disc(x,y,z,u,v,0x020513,'shadow',13)
  d.disc(x,y+.002,z,u*.73,v*.78,0x020513,'shadow',13)
}
export function scroll(d,x,y,z,r,hand=1){
  const points=[]
  for(let k=0;k<14;k++){
    const t=k*.476,rho=r*(1-.063*k)
    points.push([x+hand*rho*sin(t),y+rho*cos(t),z])
  }
  d.chain(points,.016,brass,'metal',4)
}

export function casement(d,x,y,z,w,h,col=0xe88a52,id='loft',arch=false){
  d.block(x,y-.069,z,w+.198,h+.167,.164,ink,'metal')
  d.block(x,y-.062,z+.096,w+.099,.123,.243,glaze,'metal')
  d.block(x,y+.008,z+.207,w+.13,.037,.086,brass,'metal')
  print(d,id,x,y+.041,z+.088,w-.111,h-.066,col)
  for(const s of pair)d.block(x+w*.481*s,y+.004,z+.107,.079,h,.083,iron,'metal')
  d.panel(x,y+h*.469,z+.125,w,.046,ink,'metal')
  d.panel(x,y+.047,z+.124,.047,h-.039,ink,'metal')
  if(!arch)return
  const r=w*.518,b=y+h
  const arc=(a,R,o)=>[x+R*cos(a),b+R*sin(a)*.61,z+o]
  for(let i=0;i<12;i++){
    const a=i*Math.PI/12,q=a+Math.PI/12
    d.face([arc(a,0,.08),arc(a,r,.08),arc(q,r,.08)],tint(col,.283),'lamp')
    d.face([arc(a,r,.143),arc(a,r+.12,.143),arc(q,r+.12,.143),arc(q,r,.143)],glaze,'metal')
    if(i%2===0)d.rod(arc(a,0,.119),arc(a,r,.119),.023,ink,'metal',4)
  }
  d.block(x,b-.028,z+.101,w+.216,.08,.137,iron,'metal')
}

export function lantern(ctx,d,x,y,z,color=0xffb752,bright=1){
  obstacle(ctx,d,x,z-.049,.398,.517,.713,y-.221)
  d.block(x,y-.092,z-.268,.1,.747,.116,iron,'metal')
  d.rod([x,y+.459,z-.277],[x,y+.459,z],.039,brass,'metal',5)
  d.rod([x,y+.394,z],[x,y+.507,z],.053,gold,'metal',5)
  d.column(x,y+.127,z,.216,.278,iron,'metal',.069,8)
  d.column(x,y+.106,z,.224,.039,brass,'metal',.216,8)
  d.ball(x,y,z,.132,.178,.132,ivory,'lamp',8)
  d.column(x,y-.206,z,.039,.063,brass,'metal',.107,6)
  for(let k=0;k<4;k++){
    const a=(k+.5)*HALF
    d.rod([x+cos(a)*.082,y-.176,z+sin(a)*.082],[x+cos(a)*.151,y+.135,z+sin(a)*.151],.013,ink,'metal',4)
  }
  lamp(ctx,...d.world(x,y,z),color,2.057,.304,4.012,bright,'sconce')
}

function caseOf(d,x,y,z,w,h,depth,id='stencil'){
  const wood=id==='cart'?0x794e35:id==='stencil'?0x603f33:0x62453a
  const tone=id==='cart'?0x8f6138:0x745145
  d.block(x,y,z,w,h,depth,wood,'metal',.016)
  for(let k=0;k<4;k++)d.at(x,y,z,k*HALF,()=>{
    const [a,b]=k%2?[depth,w]:[w,depth],edge=b*.5+.002
    planking(d,a-.16,h,edge-.001,4,wood,'metal',a+h+k+y)
    for(let i=1;i<4;i++)d.panel(0,h*i/4,edge,a,.009,ink,'metal')
    for(const s of pair)d.panel((a*.5-.049)*s,0,edge+.003,.079,h,tone,'metal')
    for(const u of [.009,h-.069])d.panel(0,u,edge+.006,a,.058,tone,'metal')
    if(k===1||k===3)d.rod([-.41*a,.039,edge+.024],[.41*a,h-.039,edge+.024],.054,tone,'metal',4)
    else {
      for(const s of pair){
        const u=s*a*.381
        d.panel(u,.01,edge+.013,.034,h-.022,0x2d2325,'metal')
        for(const v of [.041,h-.053]){
          const q=s*(a*.5-.048)
          d.panel(q,v-.014,edge+.008,.026,.026,ink,'metal')
          d.panel(q,v+.002,edge+.009,.012,.009,gold,'metal')
        }
      }
      if(k===2&&id!=='stencil') {
        d.panel(-.13,h*.342,edge+.015,.218,.139,0xb19167,'metal')
        for(let i=0;i<4;i++)d.panel(-.135,h*.38+i*.021,edge+.017,.126+i*.009,.008,ink,'metal')
        d.panel(.151,h*.327,edge+.014,.046,.141,brass,'metal')
      }else if(id==='stencil'&&y<.738) {
        for(const s of pair){
          const u=s*.134
          d.panel(u,h*.281,edge+.016,.031,h*.264,0x241b23,'metal')
          d.face([[u-.082,h*.52,edge+.017],[u+.082,h*.52,edge+.017],[u,h*.677,edge+.017]],0x241b23,'metal')
        }
        d.panel(0,h*.256,edge+.016,.468,.026,0x241b23,'metal')
      }else print(d,id,0,h*.331,edge+.014,a*.577,h*.324,id==='stencil'?0x715342:0x92715f)
    }
  })
  for(const s of pair)d.block(x+s*w*.381,y+h,z,.037,.01,depth,0x2d2325,'metal')
  for(let j=-1;j<=1;j++)d.block(x,y+h+.002,z+j*depth*.249,w-.049,.005,.009,ink,'metal')
}

export function boxes(ctx,d,x,z,count=2,y=0){
  d.at(x,y,z,0,()=>{
    for(let j=0;j<count;j++)d.at(.017*j,.581*j,0,sin(x+j)*.027,()=>{
      caseOf(d,0,0,0,1.06,.563,.733,(j%2?'stencil':'cart'))
    })
    shadow(d,0,0,.947,.65,y>0?.007:.032)
    obstacle(ctx,d,.011,0,1.135,.795,.581*count)
  })
}

function barrel(ctx,d,x,z,height=.985){
  d.at(x,0,z,0,()=>{
    shadow(d,0,0,.613,.544)
    cooperage(d,0,0,0,.356,height,tint(0x854635,1+.208*sin(x*33+z)),iron)
    obstacle(ctx,d,0,0,.73,.73,height,0,true)
  })
}

function handcart(ctx,d){
  d.at(-4.478,0,3.672,.249,()=>{
    d.block(0,.413,0,1.491,.098,.738,iron,'metal')
    for(const s of pair) {
      const z=.447*s
      for(let j=0;j<18;j++){
        const a=j*TAU/18,b=a+TAU/18
        const rim=t=>[.123+.354*cos(t),.369+.355*sin(t),z]
        d.rod(rim(a),rim(b),.041,ink,'metal',5)
        if(j%2===0)d.rod([.123,.369,z],rim(a),.016,brass,'metal',4)
      }
      d.rod([.123,.369,z],[.123,.369,z+.063*s],.076,copper,'metal',8,.063,true)
      d.rod([.509,.457,.334*s],[1.227,.93,.334*s],.041,brass,'metal',5)
      d.rod([1.2,.924,.334*s],[1.46,.987,.334*s],.052,ink,'metal',5)
    }
    d.rod([.123,.369,-.462],[.123,.369,.462],.045,iron,'metal',6)
    d.block(-.572,.019,0,.092,.401,.587,iron,'metal')
    caseOf(d,-.179,.514,0,1.039,.628,.616,'cart')
    caseOf(d,-.106,1.161,0,.879,.502,.597,'entrance')
    obstacle(ctx,d,.184,0,1.866,.97,1.665)
    shadow(d,.107,.032,1.117,.806)
  })
  barrel(ctx,d,-6.034,3.447,.861)
  barrel(ctx,d,-6.133,4.332)
}

function bottle(d,x,y,z,c=0x1d4337){
  d.column(x,y,z,.043,.174,c,'metal',.043,6)
  d.column(x,y+.171,z,.043,.062,c,'metal',.017,6)
  d.column(x,y+.226,z,.017,.078,c,'metal',.014,6)
  d.column(x,y+.287,z,.021,.021,brass,'metal',.022,6)
  d.column(x,y+.041,z,.045,.082,0xd8a873,'metal',.045,6)
}

function stoop(ctx,d){
  for(let k=0;k<3;k++){
    const depth=2.329-k*.293,w=4.333-k*.21
    d.block(0,.108*k,depth*.5,w,.108,depth,glaze,'metal',.051)
    d.block(0,.108*k+.079,depth-.038,w-.037,.019,.102,k===2?gold:brass,'metal',.027)
  }
  d.block(0,.325,.904,1.392,.013,1.687,wine,'metal')
  for(const s of pair){
    const x=1.856*s
    obstacle(ctx,d,x,1.1,.122,1.987,1.35)
    for(const v of [.41,1.633,2.111]){
      d.column(x,.173,v,.042,1.261-(v>2?.201:0),iron,'metal',.039,6)
      d.ball(x,v>2?1.19:1.42,v,.067,.081,.067,gold,'metal',6)
    }
    for(const y of [.488,1.286]){
      d.rod([x,y,.373],[x,y,1.634],.039,brass,'metal',6)
      d.rod([x,y,1.634],[x,y-.241,2.11],.039,brass,'metal',6)
    }
    d.at(x,.896,.995,HALF,()=>{
      for(const t of pair){
        scroll(d,.27*t,0,0,.273,t)
        d.rod([.526*t,-.351,0],[.526*t,.346,0],.025,iron,'metal',4)
      }
    })
  }
}

// Backlit cutouts behind the leaded glass. A singer at a stand and a
// trumpeter face one another across the stage entrance.
function musician(d,x,singer) {
  const col=0x3c0b1c
  const oval=(x,y,w,h,a=0)=>{
    const p=[]
    for(let i=0;i<18;i++){
      const u=w*cos(i*TAU/18),v=h*sin(i*TAU/18)
      p.push([x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),0])
    }
    d.face(p,col,'lamp')
  }
  d.at(x,.709,.193,0,()=>{
    if(singer) {
      d.face([[-.467,0,0],[.126,0,0],[.179,.393,0],[.032,.742,0],[-.212,.691,0],[-.403,.372,0]],col,'lamp')
      oval(-.081,.929,.173,.217,-.193)
      oval(-.166,.989,.189,.211,-.229)
      oval(-.299,.843,.087,.131,-.429)
      oval(-.047,.738,.087,.129)
      oval(.087,.931,.037,.036)
      oval(.038,.832,.039,.053)
      oval(.147,.468,.079,.23,.377)
      oval(.31,.549,.051,.243,-.452)
      oval(.415,.762,.048,.086)
      d.panel(.438,0,.002,.021,.942,col,'lamp')
      oval(.438,.919,.067,.104)
      oval(.081,1.164,.036,.158,-.496)
    } else {
      d.face([[-.143,0,0],[.571,0,0],[.475,.496,0],[.217,.776,0],[.128,.776,0],[-.109,.503,0]],col,'lamp')
      oval(.153,.94,.167,.218,.092)
      oval(.176,1.103,.163,.126,.151)
      oval(.157,1.063,.305,.035,.052)
      oval(.012,.91,.057,.051)
      oval(.036,.727,.067,.243,-.84)
      oval(-.206,.779,.049,.247,1.28)
      d.panel(-.279,.857,.001,.589,.027,col,'lamp')
      d.panel(-.357,.772,.001,.336,.028,col,'lamp')
      for(let j=0;j<3;j++)d.panel(-.413+.036*j,.755,.002,.019,.178,col,'lamp')
      d.face([[-.693,.737,0],[-.52,.831,0],[-.52,.912,0],[-.693,1.016,0]],col,'lamp')
    }
  })
}

export function theRuby(ctx,d){
  d.at(-7.5,0,-.6,HALF,()=>{
    stoop(ctx,d)
    d.block(0,2.61,.096,2.61,.218,.185,ink,'metal',.046)
    for(const s of pair){
      d.block(1.214*s,.318,.03,.172,2.509,.443,ink,'metal',.029)
      d.block(1.241*s,.298,.21,.194,2.678,.186,brass,'metal')
      d.column(s*1.213,.346,.352,.076,2.311,ink,'metal',.063,8)
      lantern(ctx,d,s*1.568,2.422,.316,0xff482e,1.385)
      casement(d,s*3.027,.659,.094,2.017,1.876,0xffb68f,'velvet',true)
      musician(d,s*3.027,s<0)
      for(let k=0;k<7;k++){
        const x=s*3.027+(k-3)*.264
        d.rod([x,.222,.349],[x,1.441,.349],.022,ink,'metal',4)
        d.column(x,1.418,.349,.043,.142,copper,'metal',.004,5)
      }
      for(const y of [.42,1.234])d.block(s*3.03,y,.345,1.92,.052,.074,iron,'metal')
      obstacle(ctx,d,3.03*s,.179,2.181,.427,3.277)
      for(const j of [-1,1])scroll(d,s*3.027+j*.289,.842,.37,.266,j)
    }
    for(const s of pair)obstacle(ctx,d,1.521*s,.235,.852,.46,2.963)
    obstacle(ctx,d,0,.87,3.928,1.721,.296,3.006)
    obstacle(ctx,d,0,.475,4.761,.316,1.858,3.302)
    d.block(0,2.607,.32,2.746,.484,.211,ink,'metal')
    print(d,'stage',0,2.659,.434,1.98,.333,0xffbb84)
    // The cut copper canopy is hollow. Light can be seen from directly
    // underneath, including the brass pins between the little globes.
    d.block(0,3.082,.858,3.931,.177,1.698,wine,'metal',.41)
    d.block(0,3.027,.858,3.972,.061,1.746,brass,'metal',.417)
    d.block(0,3.011,.815,3.713,.018,1.596,0xcf3426,'lamp',.371)
    for(let i=-4;i<=4;i++)d.block(i*.358,3.002,.842,.027,.024,1.267,copper,'metal')
    for(const k of [0,1,2])d.block(0,2.996,.287+.522*k,3.108,.033,.038,copper,'metal')
    d.block(0,3.237,.858,3.997,.031,1.776,0xff7540,'lamp',.418)
    for(let j=-7;j<=7;j++)d.ball(.21*j,3.159,1.704,.031,.031,.031,ivory,'lamp',5)
    for(const s of pair)d.rod([s*1.57,3.286,1.461],[s*1.57,4.032,.039],.034,brass,'metal',4)
    d.block(0,3.412,.493,4.718,1.819,.209,ink,'metal',.071)
    print(d,'ruby',0,3.443,.605,4.63,1.772,0xffffff)
    rubyCrown(ctx,d,obstacle)
    for(const s of pair){
      d.rod([s*2.076,3.421,.041],[s*2.076,3.421,.439],.078,iron,'metal',5)
      d.rod([s*2.076,4.876,.041],[s*2.076,4.876,.439],.078,iron,'metal',5)
      for(let j=0;j<3;j++)d.block(s*(2.59-j*.067),4.023+j*.157,.499,.377+j*.142,.055,.081,j===1?gold:blood,'lamp')
      ctx.glow(...d.world(s*1.07,4.208,.736),0xff1239,4.5,.399,'plate')
    }
    lamp(ctx,...d.world(0,2.17,1.087),0xff352a,3.785,.388,5.548,1.914,'tube')
    // Reading both approaches, the blade is visible from under the
    // arches before the visitor can see the more oblique stage door.
    d.at(-3.518,0,1.164,0,()=>{
      obstacle(ctx,d,0,0,.283,1.022,2.714,3.281)
      for(const y of [3.577,5.541])d.block(0,y,-.384,.086,.096,1.519,brass,'metal')
      d.block(0,3.327,0,.212,2.622,.931,ink,'metal',.047)
      for(const s of pair)d.at(.109*s,0,0,s*HALF,()=>print(d,'jazz',0,3.392,.003,.882,2.49))
      for(const y of [3.314,5.903])d.block(0,y,0,.272,.06,1.017,gold,'metal')
      ctx.glow(...d.world(0,4.29,.507),0xff1f35,2.907,.36,'tube')
    })
  })
  handcart(ctx,d)
}

export function galley(ctx,d){
  d.at(7.5,0,.3,-HALF,()=>{
    d.block(0,.178,.112,4.407,2.972,.228,iron,'metal',.078)
    print(d,'glass',-.947,.835,.233,1.986,1.96,0xffe8ab)
    print(d,'glass',.947,.835,.235,1.986,1.96,0xffbf8c)
    d.block(0,0,.464,4.495,1.027,.963,0x1a3942,'metal',.117)
    d.block(0,.981,.469,4.561,.137,1.067,0xad7958,'metal',.122)
    d.block(0,.296,.926,4.285,.481,.073,ink,'metal')
    print(d,'cafe',0,.308,.97,2.764,.453,0xffdb91)
    d.block(0,.241,.983,4.221,.055,.064,brass,'metal')
    d.block(0,1.956,.412,3.845,.061,.41,copper,'metal')
    d.block(0,2.796,.418,4.119,.237,.41,iron,'metal')
    for(const s of pair){
      d.block(2.094*s,1.101,.517,.18,1.756,.611,brass,'metal')
      d.rod([s*2.094,2.808,1.387],[s*2.094,3.742,.034],.028,brass,'metal',5)
    }
    for(let i=0;i<11;i++){
      const x=i*.426-2.342
      d.face([[x,2.879,1.466],[x+.426,2.879,1.466],[x+.426,3.489,.039],[x,3.489,.039]],i%2?0x79343a:0xc69b6b,'metal')
      d.block(x+.213,2.71,1.468,.426,.191,.076,i%2?0x9e4141:0xc49e71,'metal',.024)
    }
    for(let j=0;j<12;j++)bottle(d,-1.761+j*.224,2.017,.533,j%3?0x234742:0x731c27)
    print(d,'menu',1.374,1.267,.652,.797,1.429)
    for(let j=0;j<4;j++){
      const x=-.359+j*.341,z=.701+.124*sin(1.961*j)
      d.column(x,1.121,z,.116,.023,0xdcaa85,'metal',.131,10)
      d.column(x,1.144,z,.059,.088,0xeecc97,'metal',.078,10)
      d.disc(x,1.234,z,.065,.065,0x23121e,'metal',10)
      d.rod([x+.066,1.211,z],[x+.109,1.19,z],.016,0xf5c385,'metal',4)
      d.rod([x+.109,1.19,z],[x+.057,1.163,z],.016,0xf5c385,'metal',4)
    }
    for(let j=0;j<5;j++)d.column(-.813,1.118+j*.032,.658,.19,.031,0xc49a78,'metal',.228,10)
    for(const [y,r,h,rt,c] of [[1.119,.239,.126,.187,brass],[1.245,.185,.099,.239,copper],[1.343,.239,.486,.233,brass],[1.829,.249,.083,.062,copper]])
      d.column(-1.449,y,.753,r,h,c,'metal',rt,12)
    for(const s of pair){
      const x=-1.449+.236*s
      d.chain([[x,1.723,.746],[x+.086*s,1.762,.746],[x+.113*s,1.706,.746],[x+.109*s,1.564,.746],[x+.046*s,1.519,.746],[x,1.54,.746]],.019,gold,'metal',5)
    }
    d.ball(-1.449,1.931,.753,.043,.043,.043,iron,'metal',7)
    for(const y of [1.371,1.72,1.807])d.ring(-1.449,y,.753,.236,.013,gold,'metal',12)
    d.rod([-1.449,1.613,.963],[-1.449,1.613,1.007],.071,copper,'metal',10,.071,true)
    d.rod([-1.449,1.613,1.009],[-1.449,1.613,1.013],.056,0xf7c994,'metal',10,.056,true)
    d.rod([-1.449,1.613,1.018],[-1.419,1.649,1.018],.005,ink,'metal',4)
    d.rod([-1.439,1.437,.938],[-1.439,1.437,1.134],.034,iron,'metal',6)
    d.rod([-1.439,1.496,1.119],[-1.439,1.362,1.119],.024,brass,'metal',6)
    d.ball(-1.439,1.543,1.119,.044,.047,.044,copper,'metal',6)
    // A supplier's receipt slipped under the saucer by the till.
    d.at(1.141,1.119,.771,.313,()=>{
      d.block(0,0,0,.192,.006,.267,0xe8be87,'metal')
      for(let k=0;k<6;k++)d.block(-.008,.007,-.078+k*.021,.111+.027*sin(k),.003,.005,brass,'metal')
      d.disc(.047,.011,.089,.021,.021,copper,'metal',9)
    })
    lamp(ctx,...d.world(.107,2.433,1.119),0xffb052,3.084,.267,4.903,1.481)
    obstacle(ctx,d,0,.527,4.558,1.166,2.826)
    obstacle(ctx,d,0,.811,4.672,1.433,.233,2.711)
    obstacle(ctx,d,0,.339,4.672,.839,.556,2.933)
    for(const x of [-3.284,3.284]){
      casement(d,x,.624,.104,1.178,1.938,0xe09c74,x<0?'shutters':'panes',true)
      obstacle(ctx,d,x,.139,1.434,.354,3.081)
    }
  })
}

export function goods(ctx,d){
  // A dead-stop lift, only partway loaded. Half the gate is still down.
  d.at(1.417,0,-.756,0,()=>{
    const top=3.36
    d.block(0,0,0,2.415,.186,2.07,iron,'metal',.09)
    d.block(0,.145,0,2.447,.071,2.101,brass,'metal',.092)
    d.block(0,top,0,2.563,.192,2.173,iron,'metal',.089)
    d.block(0,top-.059,0,2.532,.061,2.17,copper,'metal',.071)
    for(const s of pair)for(const k of pair){
      const x=1.117*s,z=.942*k
      d.block(x,0,z,.143,6.531,.141,iron,'metal')
      d.block(x+.064*s,0,z,.044,6.531,.243,brass,'metal')
      for(const y of [.31,2.867,3.56,5.47])d.block(x,y,z,.231,.176,.229,copper,'metal')
    }
    for(const s of pair)d.at(s*1.127,.214,0,s*HALF,()=>{
      d.block(0,.036,.017,1.831,.568,.091,glaze,'metal')
      for(let i=0;i<4;i++){
        const x=(i-1.5)*.448
        for(const y of [.577,1.436,2.295]){
          d.rod([x-.21,y,.004],[x+.21,y+.86,.004],.021,brass,'metal',4)
          d.rod([x+.21,y,.034],[x-.21,y+.86,.034],.021,iron,'metal',4)
        }
      }
      for(const y of [.62,1.34,2.104])d.block(0,y,.019,1.826,.086,.046,iron,'metal')
      print(d,'caution',0,.147,.078,1.396,.326,0xe2bf93)
    })
    for(const s of pair)d.at(0,.207,s*.969,s>0?0:Math.PI,()=>{
      const y=s>0?2.074:.18
      for(let j=0;j<10;j++)d.block((j-4.5)*.212,y,0,.036,3.137-y,.038,iron,'metal')
      for(const h of [y,2.991])d.block(0,h,0,2.256,.091,.079,brass,'metal')
      d.block(0,2.487,.034,1.794,.425,.078,ink,'metal')
      print(d,'dock',0,2.501,.079,1.736,.398,0xfac58e)
      d.block(0,2.902,.127,1.578,.081,.219,iron,'metal')
      d.block(0,2.878,.157,1.327,.032,.094,0xffb14d,'lamp')
    })
    for(const x of [-.83,0,.83])d.rod([x,3.527,-.413],[x,6.58,-.413],.035,iron,'metal',5)
    for(let j=0;j<2;j++)caseOf(d,-.437,.218+j*.693,.276,1.028,.675,.784,'stencil')
    caseOf(d,-.278,.219,-.515,1.386,1.011,.646,'cart')
    caseOf(d,.533,.219,.367,.811,.789,.819,'record')
    caseOf(d,.621,1.026,.319,.762,.67,.809,'entrance')
    // A jar of old shellac and two loose sides in their paper sleeves.
    for(let j=0;j<2;j++) {
      const x=.641+.033*j,y=1.711+.019*j
      d.at(x,y,.312,-.244+j*.417,()=>{
        d.block(0,0,0,.396,.011,.396,0xb98e62,'metal')
        d.disc(.043,.013,-.11,.196,.196,ink,'metal',20)
        d.disc(.043,.015,-.11,.061,.061,blood,'metal',12)
        d.disc(.043,.017,-.11,.013,.013,ivory,'metal',8)
      })
    }
    bottle(d,.348,1.714,.171,0x45222b)
    lamp(ctx,...d.world(0,2.67,.564),0xff8741,1.637,.179,3.498,.96)
    shadow(d,0,0,2.239,1.568)
    obstacle(ctx,d,0,0,2.482,2.131,3.578)
  })
  boxes(ctx,d,3.626,.946,2)
  boxes(ctx,d,3.626,1.799,1)
  boxes(ctx,d,4.85,-4.992,3)
  boxes(ctx,d,3.734,-5.032,1)
  barrel(ctx,d,5.803,-4.381)
  barrel(ctx,d,5.159,-4.099,.791)
  const r=random(889)
  for(const [x,z] of [[-2.634,4.069],[4.6,1.352],[-4.825,-4.979],[.414,-5.647],[1.64,9.608],[-4.866,-7.389],[4.976,4.199]]){
    for(let i=0;i<19;i++){
      const u=x+(r()-.5)*1.349,v=z+(r()-.5)*1.121
      d.at(u,.016+r()*.013,v,r()*TAU,()=>{
        const a=.029+r()*.121
        if(i%5===0){
          d.face([[-.104,.013,.145],[.104,.004,.145],[.104,.007,-.145],[-.104,.017,-.145]],i===0?0x77434a:0x685747,'metal')
          for(let j=0;j<5;j++)d.block(.019,.017,-.083+j*.027,.133,.006,.007,ink,'metal')
        } else d.solid(0,0,0,rectangle(a,a*.633,.014),.019+r()*.082,i%2?glaze:0x603433,'metal',.622)
      })
    }
  }
}
