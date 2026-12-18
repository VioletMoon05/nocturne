import {TAU,HALF,cos,sin,tint} from './draft.js'
import {wheel,hoop} from './movement.js'
import {lamp} from './ornament.js'
import {print} from './terminalPrint.js'
import {badge, ink, iron, brass, copper, gold, cherry, cream, sides, arc} from './terminalCraft.js'
import {CENTRAL} from './terminalPlan.js'

const steel=0x57657c,green=0x215058,red=0x9f332c,black=0x091120
const railTop=.304
function runningGear(d,x,z,r,crank) {
  d.at(x,railTop+r,z,Math.sign(x)*HALF,()=>{
    wheel(d,0,0,0,r,.177,black,'metal',28)
    hoop(d,0,0,.026,r,.072,steel,'metal',32)
    hoop(d,0,0,.037,r-.073,.057,red,'metal',32)
    wheel(d,0,0,.115,r*.213,.126,copper,'metal',12)
    for(let i=0;i<14;i++) {
      const a=TAU*i/14
      d.rod([0,0,.054],[cos(a)*(r-.121),sin(a)*(r-.121),.054],.042,red,'metal',5,.025)
    }
    const u=cos(crank)*r*.46,v=sin(crank)*r*.46
    d.rod([0,0,.087],[u,v,.087],r*.158,steel,'metal',6,r*.101,true)
    wheel(d,u,v,.248,r*.109,.184,steel,'metal',10)
    wheel(d,u,v,.272,r*.055,.061,brass,'metal',8)
    wheel(d,0,0,.162,r*.121,.096,steel,'metal',12)
    if(r>.6) {
      hoop(d,0,0,.122,r*.201,.016,brass,'metal',18)
      hoop(d,0,0,.041,r-.079,.013,brass,'metal',32)
      for(let i=0;i<7;i++){
        const a=TAU*i/7
        wheel(d,r*.161*cos(a),r*.161*sin(a),.146,.025,.048,ink,'metal',6)
      }
      wheel(d,0,0,.203,.062,.058,brass,'metal',8)
    }
  })
}
function tracks(d) {
  d.block(0,.124,-20.615,4.142,.025,21.218,black,'ashlar')
  for(let t=0;t<36;t++){
    const z=-10.339-t*.59
    d.block(0,.144,z,2.781,.076,.251,0x593740,'ashlar')
    for(const j of sides) {
      d.block(.883*j,.206,z,.392,.032,.288,steel,'metal')
      d.column(.661*j,.219,z,.046,.058,copper,'metal',.046,5)
    }
  }
  for(const j of sides){
    d.block(.883*j,.219,-20.662,.095,.068,21.108,iron,'metal')
    d.block(.883*j,.268,-20.662,.141,.036,21.147,steel,'metal')
    d.block(2.05*j,.135,-20.662,.127,.086,21.222,shaleEdge,'metal')
    d.block(2.12*j,.145,-20.662,.079,.008,21.19,gold,'diffuser')
  }
}
const shaleEdge=0x625c60

function smokebox(ctx,d) {
  wheel(d,0,2.809,.271,1.313,.364,green,'metal',40)
  for(const [r,z,c] of [[1.273,.308,copper],[1.217,.338,brass],[1.141,.371,black],[1.002,.399,steel],[.942,.419,ink],[.858,.446,iron]]) {
    wheel(d,0,2.809,z,r,.07,c,'metal',40)
  }
  arc(d,0,2.809,.451,.745,.745,.038,brass,'metal',36,0,TAU)
  arc(d,0,2.809,.473,.867,.867,.017,copper,'metal',36,0,TAU)
  for(let i=0;i<20;i++){
    const a=TAU*i/20,u=cos(a),v=sin(a)
    wheel(d,1.083*u,2.809+1.083*v,.45,.041,.092,brass,'metal',6)
    if(i%2===0) {
      d.rod([u*.83,2.809+v*.83,.463],[u*1.017,2.809+v*1.017,.478],.061,steel,'metal',5,.039,true)
      wheel(d,.926*u,2.809+.926*v,.56,.042,.087,copper,'metal',6)
    }
  }
  for(const j of sides){
    for(let k=0;k<4;k++){
      const y=2.534+k*.086
      d.rod([j*.194,y,.538],[j*(1+k*.142),y+.108*k,.568],.042,brass,'metal',5,.022)
    }
    d.block(j*1.42,2.202,.213,.391,.394,.567,black,'metal',.051)
    wheel(d,j*1.42,2.414,.512,.173,.194,copper,'metal',14)
    wheel(d,j*1.42,2.414,.538,.122,.045,cherry,'lamp',14)
    d.rod([j*1.523,2.072,.142],[j*1.523,3.198,.142],.034,brass)
    d.rod([j*1.521,3.168,.142],[j*1.214,3.728,.142],.031,brass)
    d.rod([j*1.216,3.716,.142],[j*.492,4.11,.142],.031,brass)
  }
  wheel(d,0,2.732,.624,.424,.209,brass,'metal',24)
  wheel(d,0,2.732,.65,.37,.046,red,'metal',24)
  print(d,'27',0,2.472,.662,.813,.53)
  d.block(0,3.67,.206,.58,.222,.447,black,'metal')
  for(const [r,z,c,m] of [[.431,.622,ink],[.411,.74,brass],[.363,.792,steel],[.329,.824,black],[.302,.836,cream,'diffuser']])
    wheel(d,0,4.018,z,r,m?.042:.242,c,m||'metal',24)
  arc(d,0,4.018,.841,.281,.281,.019,gold,'lamp',24,0,TAU)
  d.ball(0,4.018,.836,.224,.224,.036,tint(cream,2.681),'lamp',12)
  lamp(ctx,...d.world(0,4.018,.913),0xffda92,7.019,.499,10.825,2.091)
  badge(d,'THE COMET',0,1.811,.558,1.686,.347,red)
}

function pilot(d) {
  d.block(0,1.198,.572,3.542,.481,.418,red,'metal',.122)
  for(const v of [1.225,1.639])d.block(0,v,.781,3.248,.044,.067,brass,'metal')
  for(let i=-8;i<=8;i++)wheel(d,i*.186,1.404,.822,.041,.08,copper,'metal',6)
  for(const j of sides){
    wheel(d,j*1.21,1.409,.896,.261,.271,ink,'metal',14)
    wheel(d,j*1.21,1.409,1.201,.112,.39,steel,'metal',12)
    wheel(d,j*1.21,1.409,1.264,.243,.097,iron,'metal',16)
    d.rod([j*.013,.429,1.927],[j*1.61,.429,1.316],.078,copper,'metal',6)
    d.rod([j*.018,1.232,1.109],[j*1.583,1.232,.839],.079,steel,'metal',6)
    for(let i=0;i<9;i++){
      const x=(i+.5)/9
      d.rod([j*x*1.584,1.232,1.109-.27*x],[j*x*1.61,.421,1.927-.611*x],.058,iron,'metal',5)
    }
    d.chain([[0,1.492,1.331],[j*.248,1.123,1.362],[j*.417,.973,1.328],[j*.65,1.267,.933]],.042,copper)
  }
  d.rod([0,.429,1.927],[0,1.232,1.109],.094,steel,'metal',8,.089,true)
  d.block(0,1.316,1.069,.298,.232,.812,steel,'metal',.08)
  d.block(0,1.302,1.519,.416,.199,.289,ink,'metal',.078)
}
function upperWorks(d) {
  wheel(d,0,2.801,.103,1.289,10.236,green,'metal',36)
  for(let i=0;i<9;i++) {
    const z=-.201-i*1.163
    wheel(d,0,2.801,z,1.321,.139,i%3===0?brass:copper,'metal',32)
    wheel(d,0,2.801,z+.034,1.333,.036,steel,'metal',32)
    // The half-round rivet heads stand proud of the plate seam. They
    // have different sightlines to the tracer lamps along the running board.
    for(let k=0;k<18;k++){
      const a=(k+.5)*TAU/18
      if(sin(a)<-.55)continue
      const pin=r=>[r*cos(a),2.801+r*sin(a),z-.071]
      d.rod(pin(1.305),pin(1.35),.029,k%2?steel:black,'metal',6,.019,true)
    }
  }
  for(const j of sides) {
    d.block(j*1.256,1.893,-5.672,.914,.171,12.34,steel,'metal')
    d.block(j*1.688,1.958,-5.671,.069,.068,12.33,brass,'metal')
    d.block(j*1.344,1.851,-5.678,.593,.065,12.278,red,'metal')
    d.rod([j*1.384,2.938,-.215],[j*1.384,2.938,-9.954],.049,brass)
    d.rod([j*1.306,2.593,-.642],[j*1.306,2.593,-9.933],.112,iron,'metal',9)
    for(let k=0;k<10;k++){
      const z=-.401-k*1.011
      d.rod([j*1.384,2.938,z],[j*1.14,2.938,z],.066,copper)
      d.rod([j*1.432,2.101,z],[j*1.378,2.957,z],.024,copper)
      d.rod([j*1.193,2.59,z],[j*1.431,2.59,z],.139,steel,'metal',8,.13,true)
      d.rod([j*1.427,2.59,z],[j*1.464,2.59,z],.062,brass,'metal',6,.051,true)
    }
    // Copper feed-water line, unions and two handwheels above the drivers.
    d.at(j*1.471,0,-5.611,j*HALF,()=>{
      d.rod([-4.07,2.25,0],[4.07,2.25,0],.037,copper,'metal',7)
      for(const h of sides){
        const x=h*2.723
        d.rod([h*4.068,2.25,0],[h*4.394,2.054,0],.044,copper,'metal',7)
        d.ball(h*4.068,2.25,0,.051,.051,.051,copper,'metal',7)
        d.rod([x-.157,2.25,0],[x+.157,2.25,0],.071,brass,'metal',8)
        wheel(d,x,2.25,.151,.073,.174,copper,'metal',8)
        wheel(d,x,2.25,.186,.039,.056,steel,'metal',6)
        arc(d,x,2.25,.143,.136,.136,.021,red,'metal',12,0,TAU)
        for(let i=0;i<3;i++){
          const a=TAU*i/3
          d.rod([x+.031*cos(a),2.25+.031*sin(a),.146],[x+.14*cos(a),2.25+.14*sin(a),.146],.016,red,'metal',5)
        }
      }
    })
    wheel(d,j*1.209,1.117,-1.417,.364,1.494,iron,'metal',16)
    wheel(d,j*1.209,1.117,-1.322,.39,.226,brass,'metal',16)
    wheel(d,j*1.209,1.117,-1.283,.319,.086,steel,'metal',16)
    wheel(d,j*1.209,1.117,-1.262,.244,.066,ink,'metal',16)
    wheel(d,j*1.209,1.117,-1.237,.102,.069,copper,'metal',8)
    for(let i=0;i<8;i++) wheel(d,j*1.209+.288*cos(i*TAU/8),1.117+.288*sin(i*TAU/8),-1.243,.031,.088,brass,'metal',6)
    d.chain([[j*1.417,1.379,-1.521],[j*1.558,1.618,-1.761],[j*1.558,1.864,-1.761]],.047,brass)
    d.rod([j*1.276,.921,-1.411],[j*1.399,.686,-1.536],.055,copper,'metal',8)
    d.rod([j*1.354,.724,-1.503],[j*1.484,.654,-1.554],.089,iron,'metal',8,.083,true)
  }
  for(const [r,h,b,t,c] of [[.494,3.877,.544,.318,iron],[.329,4.421,.386,.395,ink],[.447,4.796,.108,.436,brass],[.398,4.902,.083,.4,ink]])
    d.column(0,h,-1.18,r,b,c,'metal',t,16)
  for(const z of [-3.83,-7.962]) {
    d.column(0,3.921,z,.596,.478,green,'metal',.552,16)
    d.column(0,4.132,z,.596,.052,brass,'metal',.592,16)
    d.ball(0,4.419,z,.556,.231,.556,green,'metal',14)
  }
  d.rod([-.321,4.026,-5.647],[-.321,4.691,-5.647],.045,steel)
  d.rod([.321,4.026,-5.647],[.321,4.691,-5.647],.045,steel)
  d.rod([-.321,4.676,-5.647],[.321,4.676,-5.647],.064,brass)
  d.column(0,4.213,-5.647,.264,.421,brass,'metal',.081,12)
}

function cab(d) {
  d.block(0,1.797,-11.262,3.317,1.298,2.903,green,'metal',.127)
  d.block(0,3.01,-11.383,3.101,1.277,2.62,ink,'metal',.086)
  for(const j of sides) {
    d.at(j*1.633,0,-11.236,HALF*j,()=>{
      d.block(0,3.073,0,2.569,1.149,.11,0xffbd78,'diffuser')
      for(const u of [-1.302,-.40,.385,1.28])d.block(u,3.051,.112,.106,1.295,.084,iron,'metal')
      d.block(0,3.018,.079,2.741,.102,.083,brass,'metal')
      d.block(0,3.946,.092,2.743,.06,.083,copper,'metal')
      for(const side of sides){
        d.block(side*1.134,3.117,.072,.036,.829,.061,copper,'metal')
        d.block(side*1.292,2.165,.079,.061,.763,.067,copper,'metal')
      }
      for(const y of [2.129,2.923])d.block(0,y,.047,2.678,.036,.074,brass,'metal')
      for(let i=-5;i<=5;i++)wheel(d,i*.222,2.014,.069,.026,.057,copper,'metal',6)
      badge(d,'27',0,2.256,.046,1.281,.562,red)
      for(const side of sides){
        const x=-1.068*j+side*.288
        d.rod([x,.568,.125],[x,2.027,.125],.041,iron,'metal')
        d.rod([x,1.987,.128],[x,1.987,.006],.041,iron,'metal')
      }
      for(let i=0;i<4;i++){
        const x=-1.068*j,y=.566+i*.381
        d.block(x,y,.122,.662,.059,.224,steel,'metal')
        d.block(x,y+.032,.236,.642,.021,.019,brass,'metal')
        for(let step=0;step<3;step++)d.block(x,y+.056,.063+.059*step,.616,.011,.022,ink,'metal')
      }
    })
  }
  d.block(0,4.178,-11.227,3.71,.21,3.31,steel,'metal',.137)
  d.block(0,4.384,-11.214,3.441,.127,3.093,iron,'metal',.22)
  d.block(0,1.438,-15.469,3.23,2.198,5.118,green,'metal',.124)
  for(const j of sides)d.at(j*1.644,0,-15.48,j*HALF,()=>{
    badge(d,'NIGHT  MAIL',0,2.032,0,3.629,.844)
    for(const y of [1.68,3.331,3.488])d.block(0,y,0,4.958,.045,.073,brass,'metal')
    for(let k=0;k<15;k++)d.block(-2.283+k*.329,1.821,-.036,.064,1.394,.106,steel,'metal')
  })
}
export function buildEngine(ctx,d) {
  d.at(CENTRAL.track,0,0,0,()=>{
    tracks(d)
    d.at(0,0,-12.52,0,()=>{
      d.block(0,1.369,-8.996,2.166,.457,18.104,ink,'metal',.13)
      d.block(0,.897,-15.454,1.731,.473,5.028,iron,'metal',.148)
      upperWorks(d)
      for(const j of sides) {
        const phase=j>0?.63:HALF+.63
        for(const z of [-.64,-1.814,-10.634,-11.82,-13.792,-14.909,-16.461,-17.604])
          runningGear(d,.952*j,z,.481,phase)
        for(const z of [-3.372,-5.334,-7.296,-9.258])
          runningGear(d,.952*j,z,.92,phase)
        const y=railTop+.92+.423*sin(phase),z=-3.372-j*.423*cos(phase)
        d.rod([1.12*j,y,z],[1.12*j,y,z-5.886],.081,steel,'metal',6)
        d.rod([1.23*j,y,z-1.962],[1.23*j,1.112,-2.381],.091,copper,'metal',6,.063)
      }
      pilot(d)
      smokebox(ctx,d)
      cab(d)
      for(const j of sides) lamp(ctx,...d.world(j*1.421,2.416,.632),0xff4126,1.299,.258,3.2,.718)
      lamp(ctx,...d.world(-1.976,1.317,-1.846),0xffb758,1.913,.066,5.713,1.002)
    })
  })
}
