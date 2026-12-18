import { sin,cos,tint, TAU } from './draft.js'
import { enamel, aureole, glassDrop } from './opalGlass.js'
import { enamelSign } from './quayLitho.js'
import { lamp } from './ornament.js'
import { brass, bronze, gold, pearl, soot, night, sides } from './quayCraft.js'

const wine=0x6c1832,sea=0x125060,copper=0x9d4e3d

// Puddles of coloured return light align with the lanterns on each wall.
// The first edge lies inside the plinth, the last just short of the curb.
export function spill(d,x,z,w,h,c,q=.103){
  const p=(u,v)=>[x+u*w,.129,z+v*h]
  d.face([p(-.5,-.5),p(-.5,.5),p(.5,.5),p(.5,-.5)],tint(c,q),'bloom',[[0,0],[0,1],[1,1],[1,0]])
}

// Deep enamel fascias on little stepped brass castings. The bevels and
// patterned glass below the sign catch the light looking up from the sill.
export function nameplate(d,id,x,y,z,w,hue=brass){
  const h=w/6
  d.block(x,y-.088,z*.5,w+.23,h+.167,z-.04,soot,'metal',.07)
  d.block(x,y-.052,z,w+.131,h+.099,.066,hue,'metal',.021)
  enamelSign(d,id,x,y,z+.038,w)
  d.block(x,y-.139,z*.67,w+.158,.057,z*.858,bronze,'metal',.023)
  for(const s of sides){
    const u=x+s*(w*.5+.071)
    d.column(u,y-.067,z+.031,.024,h+.127,gold,'metal',.024,6)
    glassDrop(d,u,y+.483*h,z+.061,.071,.157,pearl,bronze)
  }
}

export function gildedLamella(d,x,y,z,w,h,n,accent=pearl){
  const p=(j,t,k=0)=>[x+(j/n-.5)*w,y+h*t,z+k]
  for(let i=0;i<n;i++){
    const v=i%2===0?.08:.43
    const a=p(i,0),b=p(i+1,0),U=p(i,1),V=p(i+1,1),m=p(i+.5,v,.082),q=p(i+.5,1-v,.031)
    enamel(d,[a,b,m],[bronze,soot,accent])
    enamel(d,[U,V,q],[gold,bronze,accent])
    enamel(d,[U,a,m,q],[night,soot,gold,bronze])
    enamel(d,[V,b,m,q],[soot,bronze,copper,night])
  }
}

export function pierFlame(ctx,d,x,y,z,color,h=1) {
  // A folded onyx bracket. All of the hardware sits in the existing
  // 42 cm deep stone rebate, including the faceted diffuser.
  d.block(x,y-.86*h,z-.036,.263,1.59*h,.118,soot,'marble',.033)
  for(const s of sides) {
    const bulb=[x,y+.49*h,z+.152]
    const low=[x+.023*s,y-.414*h,z+.116],side=[x+.128*s,y+.154*h,z+.108]
    const front=[x,y+.122*h,z+.235]
    enamel(d,[bulb,side,front],[pearl,color,tint(color,1.92)])
    enamel(d,[side,low,front],[tint(color,.739),bronze,color])
    d.chain([low,side,bulb],.017,brass,'metal',5)
    d.rod([x+s*.093,y-.821*h,z+.019],[x+s*.056,y-.375*h,z+.089],.016,gold,'metal',5)
    d.rod([x+s*.112,y+.237*h,z+.058],[x+s*.147,y+.673*h,z+.082],.019,bronze,'metal',5)
  }
  for(const [u,v,r,c] of [[-.599,.137,.049,gold],[-.453,.072,.078,brass],[.482,.068,.039,bronze]])
    d.column(x,y+u*h,z+.117,r,v*h,c,'metal',r*1.084,7)
  d.rod([x,y-.417*h,z+.122],[x,y+.129*h,z+.236],.009,bronze,'metal',4)
  d.rod([x,y+.121*h,z+.236],[x,y+.491*h,z+.156],.009,bronze,'metal',4)
  aureole(d,x,y+.133*h,z+.241,1.47*h,2.64*h,color,.117)
  spill(d,x,.921,2.754,3.5,color,.11)
  if(ctx)lamp(ctx,...d.world(x,y+.097*h,z+.253),color,2.034*h,.241,4.438*h,.912)
}

export function casework(d,x,style,col=wine,edge=gold){
  const high=style===8?.951:.566
  const wide=2.431
  d.block(x,high-.056,.246,wide+.084,.071,.234,bronze,'metal',.036)
  d.block(x,high+.012,.27,wide,.043,.194,col,'metal',.021)
  d.panel(x,high+.027,.372,wide-.033,.018,edge,'shade')
  d.block(x,high-.323,.265,wide,.246,.078,night,'marble',.036)
  const f=(v,h,k=.316)=>[x+v,high+h,k]
  // Flat tray inside a straight bead, with the enamel panel ending in
  // two triangular wedges at the corners. No second layer of glass.
  for(const s of sides){
    const p=(v,h,k)=>f(s*v,h,k)
    const a=p(.31,-.211),b=p(1.147,-.211),m=p(1.147,-.277)
    enamel(d,[a,b,m],[soot,edge,col])
    d.rod(p(.142,-.151),p(1.128,-.151),.009,brass,'metal',4)
    d.chain([p(1.207,0),p(1.207,.31),p(1.128,.192),p(1.128,.026)],.013,brass,'metal',4)
  }
  glassDrop(d,x,high-.184,.317,.117,.138,edge,bronze)
  // A narrow line of reflected gold travels up the quarter-round.
  for(const s of sides){
    const u=x+s*1.193
    d.rod([u,high+.051,.283],[u,2.799,.283],.019,bronze,'metal',5)
    d.panel(u+s*.017,high+.122,.296,.007,1.683,brass,'shade')
    d.rod([u,2.784,.283],[x+s*.972,3.012,.287],.014,edge,'metal',4)
  }
}

export function curbLight(d,x,z,y,c,r=1) {
  // The polished bronze carrier is visible beneath the canvas awning.
  d.at(x,y,z,0,()=>{
    d.column(0,.058*r,0,.078*r,.133*r,bronze,'metal',.021*r,8)
    d.column(0,-.013*r,0,.129*r,.084*r,brass,'metal',.078*r,8)
    d.column(0,-.114*r,0,.082*r,.093*r,c,'shade',.12*r,8)
    d.column(0,-.136*r,0,.037*r,.024*r,gold,'metal',.088*r,8)
    for(let j=0;j<4;j++){
      const a=TAU*j/4
      d.rod([.087*r*cos(a),-.109*r,.087*r*sin(a)],[.128*r*cos(a),-.013*r,.128*r*sin(a)],.011*r,bronze,'metal',4)
    }
    aureole(d,0,-.037*r,.141*r,.823*r,.92*r,c,.286)
  })
  spill(d,x,z+.198,3.133*r,2.175,c,.068)
}

export function tailor(ctx,d){
  for(const s of sides){
    const x=3.017*s
    for(let j=1;j<=3;j++){
      const u=s*(j+.5)*3.017
      casework(d,u,7,sea)
      // Thin etched metal rosettes under the older curved blind.
      curbLight(d,u,.443,3.119,pearl,1.124)
      d.rod([u,3.179,.443],[u,3.756,.443],.021,brass,'metal',5)
      d.panel(u,4.397,.203,2.323,.763,night,'marble')
      d.block(u,4.281,.211,2.526,.104,.248,brass,'metal',.053)
      d.block(u,5.105,.214,2.501,.082,.229,bronze,'metal',.037)
      if(j===1)nameplate(d,s<0?1:2,u,4.582,.458,2.241)
      else gildedLamella(d,u,4.447,.272,2.187,.517,9)
    }
    pierFlame(ctx,d,x,2.267,.179,0xff9d5c,1.37)
    d.block(x,.139,.281,.513,.453,.238,soot,'marble',.048)
    d.block(x,.594,.263,.489,.069,.293,bronze,'metal',.048)
    for(const j of [-1,0,1]){
      const w=x+j*.121
      d.rod([w,.669,.363],[w,1.389,.363],.022,brass,'metal')
      d.rod([w,3.073,.366],[w,5.256,.366],.026,bronze,'metal')
    }
    glassDrop(d,x,3.673,.369,.251,.726,0x82d4d8,sea)
    d.block(x,5.149,.374,.649,.151,.579,bronze,'metal',.072)
    // Shoulder brackets arch outward to support the winter garden.
    d.chain([[x,4.001,.419],[x,4.716,1.066],[x,5.156,2.178],[x,5.319,3.13]],.059,brass,'metal',6)
    d.rod([x,4.313,.288],[x,5.258,1.656],.036,bronze,'metal',5)
    d.rod([x,4.969,.42],[x,4.967,1.67],.031,gold,'metal',5)
    d.block(x,4.722,.622,.397,.377,.286,night,'marble',.067)
    aureole(d,x,2.579,.459,1.4,3.594,0xe68837,.153)
  }
  d.block(0,4.879,.336,5.327,.073,.281,brass,'metal',.075)
  d.block(0,3.947,.328,5.482,.067,.343,bronze,'metal',.088)
  for(let i=-12;i<=12;i++)d.column(i*.206,4.918,.443,.036,.073,pearl,'shade',.043,6)
  for(const sign of sides){
    d.panel(sign*2.439,4.087,.429,.023,.767,gold,'shade')
    d.panel(sign*2.497,4.138,.431,.012,.665,brass,'shade')
    d.panel(sign*2.105,4.011,.427,.782,.012,brass,'shade')
  }
  spill(d,0,.648,5.672,4.78,0xf8853b,.135)
}
