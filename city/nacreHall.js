import { HALF, TAU, sin, cos, tint } from './draft.js'
import { arch, shell, sides, night, ink, jade, lapis, pearl, brass, gilt, opal, aqua } from './nacreFront.js'
import { floorPanel, notice, tide, shellUV } from './nacreMosaic.js'
import { steam } from './nacreWater.js'
import { goldenVault, grotto } from './nacreLagoon.js'
import { stream } from './nacreCascade.js'
import { linen, locker } from './nacreLinen.js'
import { mitre } from './quarterMould.js'
import { gardenUrn } from './nacreFerns.js'

const cedar=0x713626,cream=0xe4cb91
const line=8.067,bay=line/3
const stations=[-line,-bay,bay,line]

function solid(ctx,d,x,z,w,depth,y=0,h=1){
  const [a,b,c]=d.world(x,y,z),turn=Math.abs(d.s)>.5
  ctx.nav.wall(a,b,c,turn?depth:w,h,turn?w:depth)
}

function pool(ctx,d){
  // The coping is continuous and has its own collision boundary. The
  // visitors' route stays on the same level as both pavements.
  d.face([[-7.644,.049,7.644],[7.644,.049,7.644],[7.644,.049,-7.644],[-7.644,.049,-7.644]],0xffffff,'water')
  solid(ctx,d,0,0,16.296,16.296,0,1.059)
  for(let i=0;i<4;i++)d.at(0,0,0,i*HALF,()=>{
    d.face([[-12.857,.014,12.857],[12.857,.014,12.857],[7.644,.014,7.644],[-7.644,.014,7.644]],0x41675e,'tile')
    mitre(d,7.839,0,.204,.444,jade,'tile')
    mitre(d,7.832,.202,.053,.508,brass)
    mitre(d,7.831,.253,.066,.492,pearl,'tile')
    mitre(d,7.816,.316,.018,.38,cream,'tile')
    for(const z of [7.656,7.976])mitre(d,z,.333,.005,.011,brass)
    for(const v of [8.683,8.764,11.382,11.464]){
      mitre(d,v,.017,.004,.032,brass)
    }
    for(const x of [-5.378,0,5.378]){
      d.face([[x-2.572,.022,8.657],[x+2.572,.022,8.657],[x+2.572,.022,8.11],[x-2.572,.022,8.11]],
        tint(0xffffff,.52),'nacre',floorPanel)
    }
    // Flush brass lips in the deck, with a grab rail at the outer steps.
    if(i===0||i===3)for(const a of sides){
      const x=a*.671
      const rail=[[x,.242,7.941],[x,.934,7.941],[x,.998,7.822],[x,.998,7.353],[x,.884,7.221],[x,.048,7.221]]
      d.chain(rail,.032,brass,'metal',8)
      for(const [u,v,w] of rail.slice(1,-1))d.ball(u,v,w,.034,.034,.034,brass,'metal',6)
      d.column(x,.315,7.941,.072,.087,brass,'metal',.052,8)
    }
  })
  for(const j of [-1,0,1])d.at(7.837,0,j*5,-HALF,()=>spout(ctx,d))
  steam(d)
}

function spout(ctx,d){
  solid(ctx,d,0,-.139,1.478,.618,.209,2.893)
  d.block(0,.323,-.231,1.334,1.907,.379,ink,'tile',.137)
  d.at(0,0,-.437,Math.PI,()=>{
    d.block(0,.283,0,1.374,.177,.216,brass,'metal',.042)
    d.block(0,.496,.016,1.032,1.651,.061,lapis,'tile')
    for(const s of sides)d.column(.521*s,.387,.056,.056,1.934,brass,'metal',.064,7)
    for(let j=-2;j<=2;j++)d.block(j*.187,.452,.071,.041,1.293,.052,brass,'metal')
    d.block(0,2.157,-.037,1.365,.157,.211,gilt,'metal',.06)
    shell(d,0,1.683,.127,.512)
    d.panel(0,.654,.105,.995,.222,0xffd195,'nacre',floorPanel)
  })
  d.block(0,.387,-.071,1.171,1.668,.106,lapis,'tile')
  d.block(0,.918,-.007,1.012,1.123,.137,jade,'tile')
  d.block(0,1.745,-.157,1.444,.286,.277,brass,'metal',.038)
  for(const s of sides){
    d.column(s*.587,.369,-.015,.079,1.841,brass,'metal',.063,8)
    d.panel(s*.582,.577,.082,.039,1.043,gilt,'shade')
    d.panel(s*.351,.372,.081,.023,.977,aqua,'shade')
  }
  shell(d,0,2.313,.081,.781)
  d.block(0,1.799,.108,.586,.137,.243,brass,'metal',.034)
  d.block(0,1.857,.226,.432,.053,.046,night,'metal')
  stream(d)
  ctx.glow(...d.world(0,.189,1.067),0x6dffb7,2.046,.235,'plate')
  ctx.glow(...d.world(0,1.811,.29),0xa1ffcb,1.533,.152,'plate')
}

function pier(ctx,d,x,z){
  solid(ctx,d,x,z,.809,.809,.024,4.721)
  for(const [y,r,h,c,t]of [[.017,.442,.136,ink,.44],[.147,.396,.124,brass,.342],
    [.267,.348,.292,lapis,.317],[.545,.367,.072,gilt,.361],[.617,.289,2.161,pearl,.245],
    [2.779,.317,.069,brass,.309],[2.853,.352,.114,lapis,.379],[2.963,.378,.156,brass,.454],
    [3.112,.461,.096,opal,.469],[3.208,.501,.141,ink,.461]]){
    d.column(x,y,z,r,h,c,c===opal?'shade':c===pearl||c===lapis?'tile':'metal',t,10,0,false)
  }
  for(let k=0;k<6;k++){
    const c=cos(k*TAU/6),s=sin(k*TAU/6)
    d.rod([x+.295*c,.635,z+.295*s],[x+.25*c,2.78,z+.25*s],.019,brass,'metal',4)
  }
}

function arcade(d,returning=false){
  const r=2.355,h=1.465,y=3.298
  const p=(a,z)=>[r*cos(a),y+h*sin(a),z]
  for(let j=0;j<14;j++){
    const a=j*Math.PI/14,b=(j+1)*Math.PI/14
    d.face([p(a,.177),p(b,.177),p(b,-.177),p(a,-.177)],jade,'tile')
    for(const s of sides){
      const u=p(a,.177*s),v=p(b,.177*s)
      d.face([u,[u[0],5.129,.177*s],[v[0],5.129,.177*s],v],j%2?0x164e48:0x183f55,'tile')
    }
  }
  for(const s of sides){
    arch(d,0,y,.198*s,r,.061,gilt,'shade',h,14)
    arch(d,0,y,.206*s,r+.082,.142,pearl,'tile',h+.082,14)
    arch(d,0,y,.209*s,r+.23,.022,aqua,'shade',h+.23,14)
    d.block(s*2.511,y-(returning?.058:.03),0,.347,1.894,.352,lapis,'tile')
    d.panel(0,5.131,.191*s,bay*2,.059,gilt,'shade')
  }
}

function pendant(ctx,d,z){
  // A tessellated ceiling rose behind each suspension stem.
  const rose=a=>[.887*cos(a),6.432,z+.887*sin(a)]
  const uv=a=>shellUV(cos(a),sin(a))
  for(let j=0;j<20;j++){
    const a=j*TAU/20,b=a+TAU/20
    d.face([[0,6.432,z],rose(a),rose(b)],0xbee2ed,'nacre',[shellUV(0,0),uv(a),uv(b)])
    d.rod(rose(a),rose(b),.029,brass,'metal',4)
  }
  d.column(0,6.337,z,.119,.095,brass,'metal',.271,10)
  d.rod([0,6.561,z],[0,5.114,z],.026,brass,'metal',6)
  for(const s of sides)for(const a of sides)d.rod([.931*a,6.501,z+.583*s],[.43*a,4.924,z+.33*s],.017,brass,'metal',4)
  for(const [y,r,h,t,c]of [[4.017,.082,.319,.184,brass],[4.315,.154,.143,.371,aqua],
    [4.451,.339,.328,.733,opal],[4.764,.719,.084,.738,brass],[4.84,.666,.207,.421,opal],
    [5.034,.482,.072,.411,brass],[5.103,.364,.319,.122,ink]]){
    d.column(0,y,z,r,h,c,c===opal||c===aqua?'shade':'metal',t,16,0,false)
  }
  for(let j=0;j<8;j++){
    const a=j*TAU/8
    d.rod([.178*cos(a),4.352,z+.178*sin(a)],[.741*cos(a),4.792,z+.741*sin(a)],.024,brass,'metal',4)
  }
  ctx.glow(...d.world(0,4.618,z),0xffb463,4.711,.304,'pendant')
}

function chamber(ctx,d){
  // The long roof is an elliptical barrel within the tower's deep beams.
  // Its brass ribs sit beneath the tiles and return to the twelve piers.
  const point=(a,z,f=0)=>[line*cos(a),5.119+(1.369+f)*sin(a)+.019*f,z]
  for(let j=0;j<22;j++){
    const a=j*Math.PI/22,b=(j+1)*Math.PI/22
    const strip=(u,v,f,c,m)=>d.face([point(a,u,f),point(b,u,f),point(b,v,f),point(a,v,f)],c,m)
    strip(-line,line,0,j%3===1?0x15555c:0x193553,'tile')
    if(j===10||j===11)strip(-line,line,-.016,0x267584,'tile')
    for(const z of stations)strip(z-.095,z+.095,-.087,brass,'shade')
    for(const z of [-5,0,5])strip(z-.041,z+.041,-.059,0x9aa681,'shade')
  }
  for(const s of sides){
    for(const x of stations) {
      pier(ctx,d,x,line*s)
      if(Math.abs(x)<line)pier(ctx,d,line*s,x)
    }
    for(const x of [-2*bay,0,2*bay]){
      d.at(x,0,s*line,0,()=>arcade(d))
      d.at(line*s,0,x,HALF,()=>arcade(d,true))
    }
    for(let j=0;j<22;j++){
      const a=j*Math.PI/22,b=(j+1)*Math.PI/22,z=s*line
      const u=point(a,z),v=point(b,z)
      d.face([u,[u[0],5.119,z],[v[0],5.119,z],v],jade,'tile')
    }
    d.block(0,5.149,s*line,16.417,.189,.577,brass,'metal',.069)
    d.block(s*line,5.142,0,.57,.143,16.471,brass,'metal',.084)
    d.block(s*line,5.229,0,.347,1.438,16.562,lapis,'tile')
    d.block(s*10.514,6.288,0,4.866,.274,25.553,ink,'tile')
    d.block(0,6.293,s*10.513,16.182,.269,4.87,ink,'tile')
    for(const x of [-9.882,-6.18,-2.284,2.284,6.18,9.882]){
      d.block(x,6.179,s*10.561,.166,.116,4.947,brass,'metal')
      d.block(s*10.562,6.174,x,4.941,.118,.163,brass,'metal')
    }
  }
  for(const sign of sides){
    d.block(sign*1.151,6.406,0,.101,.067,16.103,brass,'metal')
    d.block(sign*1.037,6.412,0,.022,.051,16.103,gilt,'shade')
  }
  for(const z of [-5,0,5])pendant(ctx,d,z)
}

function sconces(ctx,d,x,y){
  d.block(x,y-.796,.178,.181,1.5,.286,ink,'metal')
  d.column(x,y-.429,.327,.102,.977,opal,'shade',.133,8)
  d.column(x,y+.536,.327,.19,.213,brass,'metal',.037,8)
  d.column(x,y-.714,.327,.036,.284,brass,'metal',.131,8)
  ctx.glow(...d.world(x,y,.491),0xffae5b,2.336,.331,'sconce')
}

function bench(ctx,d,row){
  solid(ctx,d,0,.422,3.936,.871,0,1.132)
  d.block(0,.022,.386,3.857,.362,.752,lapis,'tile',.061)
  d.block(0,.378,.414,3.957,.119,.866,brass,'metal',.069)
  for(let k=0;k<5;k++)d.block(0,.499,.073+k*.174,3.89,.059,.153,cedar,'walnut',.023)
  d.block(0,.522,.062,3.948,.554,.132,cedar,'walnut')
  d.block(0,1.068,.065,3.976,.096,.161,brass,'metal',.041)
  linen(d,row)
}

function gallery(ctx,d,fish){
  d.block(0,0,-.254,25.472,fish?6.686:6.643,.547,ink,'tile')
  d.block(0,fish?.044:.023,.049,25.182,.996,.137,jade,'tile')
  d.block(0,1.026,.112,25.174,.107,.136,brass,'metal')
  d.block(0,5.946,.092,25.16,.097,.151,gilt,'metal')
  for(const a of sides){
    d.block(11.917*a,.01,.067,.716,6.628,.277,night,'metal')
    const row=(fish?0:2)+(a>0?1:0)
    d.at(a*7.933,0,.346,0,()=>bench(ctx,d,row))
    d.panel(a*8.002,3.61,.231,1.776,.637,0xffffff,'nacre',notice(fish?2:3))
    for(const x of [5.471,10.469])sconces(ctx,d,a*x,3.467)
    for(let j=0;j<9;j++){
      const x=a*(6.055+j*.481)
      locker(d,x,row*9+(a>0?j:8-j))
    }
  }
  if(fish){
    d.block(0,.894,.14,8.477,5.051,.199,brass,'metal')
    d.panel(0,.983,.249,8.292,4.861,0xffffff,'nacre',tide)
  }else grotto(d)
}

export function interior(ctx,d){
  pool(ctx,d)
  chamber(ctx,d)
  goldenVault(d)
  d.at(0,0,12.063,Math.PI,()=>gallery(ctx,d,true))
  d.at(12.063,0,0,-HALF,()=>gallery(ctx,d,false))
  for(const s of sides)for(const a of sides)d.at(s*10.905,0,a*10.902,0,()=>{
    solid(ctx,d,0,0,1.223,1.223,0,2.06)
    gardenUrn(d,s,a)
  })
  for(const x of [-12.21,11.894])for(const z of [-12.218,11.924]){
    d.block(x,0,z,1.198,6.701,1.192,lapis,'tile',.031)
  }
}
