import { HALF, tint } from './draft.js'

const iron=0x1a2831,cream=0xe8be83,brass=0xce8451,brown=0x784432
const coal=0x101423,wine=0x922e36,blue=0x3a5667,gold=0xffba68

// Carry handles fold flat against the lid seam. Match all four leather
// belts to the straps on the front transfer, including around the sides.
function trunk(kit,x,y,z,w,h,b,angle,c){
  const {block,d,foil,wire}=kit
  d.at(x,y,z,angle,()=>{
    block(0,0,0,w,h,b,c,.022)
    for(const s of [-1,1]){
      d.at(0,0,0,s===1?0:Math.PI,()=>{
        const r=w*.5-.018,z=b*.5+.004
        const tone=c===wine?[1.23,.726,.798]:c===blue?[.36,1.234,2.311]:[.97,.997,.906]
        foil(4,[[-r,.005,z],[r,.005,z],[r,h-.005,z],[-r,h-.005,z]],tone)
        d.chain([[-.084,h*.47,b*.51],[-.086,h*.56,b*.5+.049],[.086,h*.56,b*.5+.049],[.084,h*.47,b*.51]],.012,brass,'metal',4)
        const u=w*.5+.003
        wire([u,h*.636,-b*.471],[u,h*.636,b*.471],.008,cream)
        for(const side of [-1,1])block(u,.006,side*(b*.5-.054),.012,h-.012,.04,brass)
      })
      block(s*w*.258,h-.002,0,.048,.009,b-.013,0x391e20)
    }
  })
}
function packet(kit,x,y,z,w,h,b,angle,crate=false){
  const {d,block,card,foil,wire}=kit
  d.at(x,y,z,angle,()=>{
    const r=w*.5,u=b*.5
    block(0,0,0,w,h,b,crate?brown:0xbf875d,.01)
    for(const s of [-1,1]){
      d.at(0,0,0,s===1?0:Math.PI,()=>{
        card(crate?6:angle<0?21:5,0,.005,u+.004,w-.018,h-.01,angle<0?.92:.846)
        if(crate){
          for(const k of [-1,1])block(r,.003,(u-.031)*k,.015,h-.006,.036,0xc18754)
          block(r,.008,0,.013,.049,b-.039,0x8c502f)
        }else wire([r,h*.554,-u],[r,h*.554,u],.007,cream,4)
      })
      if(!crate)wire([w*.215*s,h,-u],[w*.215*s,h,u],.006,cream,4)
    }
    const p=(a,v)=>[r*a,h+.006,u*v]
    foil(3,[p(-.31,.69),p(.56,.515),p(.43,-.381),p(-.419,-.273)],tint(0xffffff,.845))
  })
}
function sack(kit,x,y,z,h,w,angle){
  const {d,card,posts}=kit
  d.at(x,y,z,angle,()=>{
    const fabric=0xc3a47b
    posts(0,0,0,w*.79,h*.224,fabric,w,11)
    posts(0,h*.224,0,w,h*.452,fabric,w*.903,9)
    posts(0,h*.674,0,w*.904,h*.189,0xae8b62,w*.243,9)
    posts(0,h*.84,0,w*.319,h*.047,wine,w*.319,9)
    posts(0,h*.887,0,w*.268,h*.113,0xd5b383,w*.58,8)
    for(const s of [-1,1])d.at(0,0,0,s===1?0:Math.PI,()=>{
      card(7,0,h*.29,w*.981,w*1.034,h*.278,.883)
    })
  })
}
function wheels(kit,x,r){
  const {d,wire}=kit
  wire([x,r,-.376],[x,r,.376],.023,iron,6)
  for(const sign of [-1,1]){
    const p=(a,b,t)=>[x+b*Math.cos(a),r+b*Math.sin(a),sign*(.324+t)]
    const ring=(v,t,c)=>d.rod([x,r,sign*(.324+v)],[x,r,sign*(.327+v)],t,c,'metal',10,t,true)
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,b=(i+1)*Math.PI/6
      const rim=[p(a,r,-.028),p(b,r,-.028),p(b,r,.028),p(a,r,.028)]
      const side=[p(a,r,.028),p(b,r,.028),p(b,r-.028,.028),p(a,r-.028,.028)]
      d.face(sign>0?rim:rim.reverse(),coal,'metal')
      d.face(sign>0?side:side.reverse(),brown,'metal')
      if(i%2===0)wire(p(a,0,0),p(a,r-.013,0),.009,brass,4)
    }
    ring(.028,.047,iron)
    ring(.036,.027,brass)
    d.disc(x,.002,.324*sign,.092,.042,coal,'metal',8)
  }
}
export function despatch(kit){
  const {d,block,wire,posts,foil,light,stop}=kit
  // A low, four-wheeled truck with two curved shafts and a hurricane light.
  for(const s of [-1,1]){
    wheels(kit,s*.677,.158)
    for(const k of [-1,1]){
      wire([s*.677,.155,k*.26],[s*.756,.318,k*.26],.027,iron)
      wire([s*.677,.155,k*.26],[s*.519,.318,k*.26],.021,brass)
    }
    block(0,.292,.294*s,1.951,.092,.047,wine,.012)
    d.chain([[-.888,.332,s*.268],[-.963,.592,s*.277],[-1.031,1.028,s*.28],[-1.103,1.122,s*.28],[-1.223,1.16,s*.285]],.031,iron,'metal',6)
    wire([-.47,.335,s*.322],[-.97,.818,s*.322],.024,brass)
    for(const u of [-.178,.884])wire([u,.333,s*.313],[u,.609,s*.313],.022,iron)
    wire([-.178,.587,s*.313],[.884,.587,s*.313],.018,brass)
  }
  wire([-1.22,1.16,-.307],[-1.22,1.16,.307],.041,brown,7)
  block(0,.313,0,1.924,.068,.589,brown,.035)
  trunk(kit,-.527,.381,-.003,.72,.321,.498,.053,wine)
  trunk(kit,-.497,.712,-.035,.659,.262,.459,-.093,blue)
  packet(kit,-.521,.984,-.031,.543,.228,.395,.121)
  packet(kit,-.457,1.213,-.02,.352,.168,.324,-.096)
  packet(kit,.199,.381,.005,.651,.394,.486,-.083,true)
  packet(kit,.206,.777,.041,.561,.271,.398,.131)
  sack(kit,.675,.382,-.036,.739,.239,.221)
  packet(kit,.122,1.049,.019,.367,.217,.302,-.219)
  const x=-1.032,z=-.266
  posts(x,1.036,z,.029,.282,brass)
  posts(x,1.267,z,.109,.057,iron)
  for(let j=0;j<3;j++)d.at(x,1.319,z,j*Math.PI/3,()=>{
    foil(19,[[-.065,0,0],[.065,0,0],[.065,.162,0],[-.065,.162,0]],tint(gold,3.79))
  })
  posts(x,1.481,z,.154,.073,wine,.057)
  posts(x,1.554,z,.05,.041,brass)
  light(x,1.386,z-.101,gold,3.93,.671,1.774)
  stop(-.099,0,0,2.142,1.171,.721)
  stop(-.526,1.171,-.01,.657,.228,.423)
  stop(.122,1.171,.019,.376,.097,.341)
  stop(x,1.171,z,.292,.436,.291,true)
}
export function pillarBox({d,block,posts,wire,card,light,stop}){
  // Letters feed in from the pavement. A two-sided lantern addresses traffic.
  posts(0,0,0,.299,.126,iron,.303,12)
  posts(0,.123,0,.283,.247,0x37232c,.258,12)
  posts(0,.368,0,.262,1.045,wine,.262,12)
  posts(0,1.413,0,.301,.081,brown,.307,12)
  posts(0,1.489,0,.312,.143,wine,.186,12)
  posts(0,1.632,0,.141,.437,iron,.102,10)
  for(const [y,r] of [[.369,.269],[1.296,.269],[1.459,.313],[1.649,.167]])posts(0,y,0,r,.028,brass,r,12)
  for(const s of [-1,1])d.at(0,0,0,s===1?0:Math.PI,()=>{
    block(0,1.119,.234,.312,.106,.085,coal,.018)
    block(0,1.223,.245,.351,.026,.147,brass,.015)
    card(3,0,.736,.272,.259,.157,.822)
    for(let j=0;j<3;j++)wire([.125,1.653+j*.044,0],[.174+j*.036,1.677+j*.049,0],.012,brass,5)
    d.at(0,0,0,HALF,()=>card(2,0,1.813,.223,.647,.413,2.114))
  })
  block(0,1.781,0,.429,.48,.713,iron,.029)
  block(0,2.253,0,.506,.061,.764,brass,.043)
  for(const s of [-1,1])d.at(0,0,0,s===1?0:Math.PI,()=>card(20,0,1.885,.363,.379,.231,.946))
  light(-.292,2.086,0,0xffaa5c,3.424,.49)
  stop(0,0,0,.617,1.63,.617,true)
  stop(0,1.471,0,.269,.336,.286)
  stop(0,1.783,0,.5,.54,.76)
  stop(0,1.662,0,.513,.116,.123)
}
export function shipping(kit){
  const {d,block,wire,card,light,stop}=kit
  // Hand-painted steamer sailings over the travelling trunks, separate
  // from the lettering in the Pacific windows.
  const x=-.64
  block(x,0,0,.941,.146,.46,iron,.051)
  for(const u of [x-.39,x+.39]){
    block(u,.144,0,.071,2.227,.117,blue,.012)
    wire([u,.117,.18],[u,.714,0],.026,brass)
  }
  block(x,.803,0,.754,1.594,.149,brown,.042)
  d.at(x,0,0,Math.PI,()=>card(12,0,.864,.083,.683,1.454,1.99))
  card(13,x,.866,.079,.685,1.446,1.503)
  block(x,2.348,0,.918,.089,.367,brass,.052)
  block(x,2.422,0,.804,.071,.297,iron,.039)
  light(x,2.292,-.144,0xffb56a,3.757,.541)
  trunk(kit,.251,0,0,.673,.358,.514,-.178,brown)
  trunk(kit,.311,.364,-.011,.594,.287,.481,.069,blue)
  trunk(kit,.284,.657,.005,.472,.298,.406,-.156,wine)
  block(.948,0,0,.542,.097,.459,iron,.031)
  packet(kit,.948,.097,.011,.516,.335,.419,.109,true)
  packet(kit,.942,.432,.007,.431,.183,.328,-.182)
  stop(x,0,0,.933,2.481,.414)
  stop(.239,0,0,.826,.952,.614)
  stop(.952,0,0,.567,.618,.481)
}
// A departure cage at the other end of Orchard, by the Night Mail hall.
// The brass register sits clear of the top rails and the contents are visible
// through both long sides of the low cast body.
export function nightMail(kit){
  const {d,stop,block,card,posts,light,wire,foil}=kit
  const w=1.034
  block(0,.203,0,2*w,.154,.659,blue,.04)
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      const x=s*(w-.073),z=k*.281
      block(x,0,z,.113,.222,.117,iron,.017)
      wire([x,.347,z],[x,1.306,z],.023,brass)
      posts(x,1.212,z,.043,.101,iron,.052)
    }
    for(let j=0;j<4;j++)wire([-.979,.425+j*.257,s*.293],[.979,.425+j*.257,s*.293],.016,j===3?brass:iron)
    for(const y of [.446,1.183])wire([s*.961,y,-.278],[s*.961,y,.278],.021,brass)
  }
  sack(kit,.651,.355,-.006,.776,.247,.391)
  packet(kit,.002,.352,.017,.622,.348,.416,-.02,true)
  packet(kit,.024,.707,.026,.516,.214,.432,-.174)
  sack(kit,-.621,.355,.019,.81,.237,-.591)
  const x=-.961
  block(x,1.158,0,.097,.068,.581,blue,.025)
  posts(x,1.209,0,.063,.48,brass,.062)
  block(x,1.652,0,.271,.042,.594,brass,.014)
  block(x,1.677,0,.131,.838,.697,blue,.04)
  for(const s of [-1,1])d.at(x,0,0,s*HALF,()=>card(22,0,1.721,.071,.652,.703,2.11))
  block(x,2.461,0,.329,.114,.776,brass,.041)
  block(x,2.566,0,.281,.057,.682,brown,.029)
  foil(19,[[x-.115,1.647,-.259],[x+.115,1.647,-.259],[x+.115,1.647,.259],[x-.115,1.647,.259]],tint(cream,2.243))
  stop(0,0,0,2.058,1.317,.667)
  stop(x,1.193,0,.141,.518,.143)
  stop(x,1.654,0,.266,.977,.753)
  light(x+.211,1.631,.034,0xffb05b,4.717,.873,2.142)
}
