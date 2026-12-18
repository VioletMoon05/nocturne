import { HALF, sin, cos, random, tint } from './draft.js'
import { brass, copper, bronze, iron, dark } from './tidework.js'
import { print } from './wharfEtch.js'
import { shades } from './wharfLights.js'

const brick=0xa46856,char=0x141524,brickTrim=0xc37a5d,steel=0x292434,teal=0x1d4650
const ivory=tint(0xffb665,1.421)
const side=[-1,1]

function parcel(d,near,x,y,z,a,draw){
  d.at(x,y,z,a,()=>near.at(x,y,z,a,draw))
}

// Each brick barrel is pierced by an arch of actual radial bricks with a
// recessed dark reveal. The brass rods fan out from the transom mullion.
function vault(d,near,k){
  const pt=(i,f,z)=>[-(1.916+f)*cos(i*Math.PI/19),3.212+(1.443+f)*sin(i*Math.PI/19),z]
  const fin=k>5?brass:k<3?copper:0x967064
  for(let j=0;j<19;j++){
    const a=pt(j,0,.001),b=pt(j+1,0,.001)
    d.face([a,b,[b[0],5.322,.001],[a[0],5.322,.001]],0xcfb9bc,'quayBrick')
    d.face([pt(j,0,-.561),pt(j+1,0,-.561),b,a],j<9?0x814841:0x472535)
    const edge=j===9?.447:.281,v=j===9?.114:.043
    d.face([pt(j+.047,0,v),pt(j+.953,0,v),pt(j+.953,edge,v),pt(j+.047,edge,v)],j===9?fin:j%2?brick:0x8b4540)
    near.rod(pt(j,.313,.046),pt(j+1,.313,.046),.029,fin,'metal',4)
    near.rod(pt(j,.024,.06),pt(j+1,.024,.06),.021,0x8f6452,'metal',4)
    if(j%2===1)d.rod([0,3.178,-.131],pt(j+.5,.028,-.131),.034,iron,'metal',4)
    d.face([[0,3.194,-.169],pt(j+1,.016,-.169),pt(j,.016,-.169)],k===5?0x318983:k>5?0xdc7039:k>2?0x9f5c44:0x543347,'lamp')
    if(j%2===1)near.rod([0,3.143,-.117],pt(j+.5,-.512,-.117),.013,fin,'metal',4)
  }
  d.block(0,3.107,-.026,3.976,.112,.224,steel,'metal')
  d.panel(0,3.119,.091,3.876,.038,fin,'metal')
}

function bayPiers(ctx,d,near){
  for(let i=0;i<=8;i++)parcel(d,near,205.788,0,-1+4.5*i,HALF,()=>{
    d.block(0,.118,-.255,.686,5.195,.599,0xc4bfc4,'quayBrick')
    d.block(0,.124,-.242,.812,.419,.71,0x54323d,'stone',.042)
    d.block(0,.534,-.22,.736,.081,.644,0x9e624f,'metal')
    d.block(0,3.101,-.233,.788,.16,.667,0x916054,'metal',.056)
    d.block(0,3.218,-.255,.82,.048,.726,brass,'metal')
    if(i<8) {
      near.column(.233,.569,.023,.067,4.584,copper,'metal',.067,6)
      for(let j=0;j<5;j++)near.column(.233,.661+1.033*j,.023,.085,.065,brass,'metal',.085,6)
    }
    if(i>0&&i<8){
      const y=2.341+(i%2)*.106
      near.block(0,y+.076,.084,.196,.426,.106,iron,'metal')
      near.rod([0,y+.405,.124],[0,y+.405,.475],.038,bronze,'metal',5)
      shades(ctx,near,0,y,.46,i===5?0x6effdc:0xffb96e,.171)
      const [x,h,z]=d.world(0,y,.611)
      ctx.lights.push({x,y:h,z,color:i===5?0x59dbce:0xffb767,radius:4.45,strength:1.073})
    }
  })
}

function awning(d,near,k){
  const bar=k>5
  const n=11,w=4.406/n,c=bar?0x5f1829:k===5?0x164149:0x193d47
  const z=bar?2.09:1.987
  for(let j=0;j<n;j++){
    const x=(j-5)*w
    const cloth=j%2?c:bar?0xb04939:0x42787b
    const lip=j%2?c:bar?0x932f31:0x365365
    const top=[[x-w/2,4.056,.061],[x-w/2,3.16,z],[x+w/2,3.16,z],[x+w/2,4.056,.061]]
    d.face(top,tint(cloth,.614),'shade')
    const border=[[x-w*.5,2.922,z],[x-w*.27,2.874,z],[x+w*.27,2.874,z],[x+w*.5,2.922,z],[x+w*.5,3.175,z],[x-w*.5,3.175,z]]
    d.face(border,tint(lip,.677),'shade')
    near.panel(x,3.023,z+.006,w,.018,0xf09b62,'metal')
    near.rod(top[0],top[1],.014,brass,'metal',4)
    if(j%2===1)d.ball(x,2.863,z-.041,.039,.047,.039,ivory,'lamp',5)
  }
  near.block(0,3.116,z-.047,4.444,.089,.082,copper,'metal')
  for(const s of side){
    const x=2.132*s
    d.rod([x,2.493,.041],[x,3.136,z-.065],.033,copper,'metal',5)
    d.rod([x,4.217,.053],[x,3.162,z-.052],.029,brass,'metal',4)
  }
}

function coldStore(d,near,k){
  const smoke=k===2
  d.block(0,.114,-.646,4.473,3.196,.074,char)
  d.panel(0,.241,-.591,3.777,2.803,smoke?0x552738:0x173340,'metal')
  for(let j=-8;j<=8;j++){
    near.panel(j*.218,.273,-.577,.021,2.746,0x986258,'metal')
    near.panel(j*.218+.04,.274,-.572,.048,2.746,iron)
  }
  for(const s of side){
    const x=s*.91
    d.block(x,.353,-.539,1.724,.073,.119,copper,'metal')
    d.block(x,1.479,-.526,1.724,.077,.134,copper,'metal')
    d.rod([x-.787*s,.418,-.484],[x+.784*s,1.53,-.484],.045,0xa56856,'metal',4)
    d.panel(x,1.714,-.517,1.643,1.116,smoke?0xc45633:k===1?0x6f3840:0x2a6269,'lamp')
    for(let j=-2;j<=2;j++)near.panel(x+.34*j,1.706,-.463,.054,1.126,iron)
    for(const y of [1.683,2.11,2.752])near.block(x,y,-.392,1.675,.061,.121,iron,'metal')
    d.block(s*.083,.224,-.414,.112,2.887,.156,bronze,'metal')
    near.block(s*.136,1.096,-.274,.042,.272,.083,brass,'metal')
  }
  if(k!==1)print(d,smoke?'smoke':'ice',0,3.378,.166,smoke?3.101:1.584,.772,tint(0xffffff,1.345))
  if(k===1){
    d.block(0,1.423,-.153,1.439,1.463,.156,copper,'metal')
    print(d,'brand',0,1.846,-.058,1.369,.493,0x947781)
  }
}

function room(d,near,k){
  const bar=k>=6
  d.block(0,.093,-1.98,4.485,.039,4.174,0x473343)
  d.block(0,3.075,-1.986,4.48,.141,3.892,0x482837)
  for(const s of side){
    if((bar&&k===6&&s<0)||(bar&&k===7&&s>0))continue
    d.block(2.105*s,.113,-2.044,.367,3.117,3.983,0xc38c74,'quayBrick')
    d.block(1.928*s,.198,-2.044,.067,.774,3.876,copper,'metal')
  }
  d.panel(0,.146,-3.968,4.499,3.162,0x361929)
  if(bar){
    print(d,'glass',0,.444,-3.731,4.118,2.818,0xd99f95)
    for(let j=-3;j<=3;j++)d.block(j*.582,.346,-3.682,.054,2.85,.094,iron,'metal')
    for(const y of [.559,1.483,2.634])d.block(0,y,-3.61,4.25,.082,.096,iron,'metal')
  } else {
    d.panel(0,.631,-3.921,3.701,2.335,k===3?0x9c503c:0xaa643e,'lamp')
    for(let j=-4;j<=4;j++)d.panel(j*.394,.616,-3.874,.039,2.349,iron)
    for(const h of [.667,.961,1.571,2.307,2.869])d.panel(0,h,-3.838,3.962,.094,iron)
    print(d,k===4?'brand':'ice',0,1.855,-3.669,1.952,.667,0xa59589)
  }
  if(bar)for(let j=0;j<3;j++){
    const h=1.071+.512*j,v=-2.374
    near.block(0,h,v,3.981,.068,.411,copper,'metal')
    near.panel(0,h+.032,v+.218,3.98,.021,brass,'metal')
    const r=random(121+k*321+j*17)
    for(let n=-8;n<=8;n++){
      if(r()<.163)continue
      const x=n*.206+.064*r(),y=h+.074
      const colour=[0x10182b,0x274349,0x4c1a28][Math.floor(3*r())]
      const high=.187+.129*r()
      near.panel(x,y,v+.121,.134,high,colour)
      near.panel(x,y+high-.01,v+.121,.063,.101,colour)
      near.panel(x+.017,y+.044,v+.128,.069,.087,r()>.5?0x95705a:0x654145)
      near.panel(x+.047,y+.024,v+.135,.008,high-.04,0xda8956,'lamp')
    }
  }
  d.block(0,.119,-2.24,4.173,.814,.736,teal)
  for(let i=-3;i<=3;i++)near.panel(i*.569,.181,-1.862,.068,.739,copper,'metal')
  d.block(0,.944,-2.198,4.217,.076,.814,brass,'metal')
}

function gallery(d,near){
  parcel(d,near,205.795,0,17,HALF,()=>{
    d.block(0,5.285,-.74,36,1.615,1.041,0xb1a4aa,'quayBrick')
    // Short returns of both mouldings should wrap the ends of the wall.
    d.block(0,6.657,-.198,36.127,.261,.578,brickTrim,'metal')
    d.block(0,6.918,-.328,36.206,.087,.975,brass,'metal')
    d.block(0,5.086,.687,34.11,.246,1.787,steel,'metal')
    d.block(0,5.14,1.601,34.156,.144,.144,copper,'metal')
    d.block(0,6.128,1.583,34.11,.117,.121,iron,'metal')
    near.block(0,6.194,1.609,34.162,.038,.099,brass,'metal')
    for(let j=0;j<8;j++){
      const x=(j-3.5)*4.5
      d.panel(x,5.445,-.182,3.827,1.029,[0x964231,0xcd6e43,0x744947,0x1b5c66][j%4],'lamp')
      for(let s=-3;s<=3;s++)d.panel(x+s*.542,5.408,-.162,.078,1.125,iron)
      d.panel(x,5.947,-.117,3.891,.07,iron)
      for(let k=0;k<16;k++){
        const a=x-2.25+k*.28125
        if(Math.abs(a)>17.059)continue
        if(k%4===0)d.block(a,5.287,1.612,.077,.873,.112,iron,'metal')
        else near.panel(a,5.305,1.613,.038,.814,steel,'shade')
        if(k%8===0)d.rod([a,4.324,.083],[a,5.076,1.546],.055,copper,'metal',5)
      }
    }
  })
  d.at(205.375,0,24.025,HALF,()=>{
    d.block(0,3.201,-2.013,21.928,6.717,4.045,0xbaa498,'quayBrick')
    d.block(0,9.811,-2.046,22.038,.353,4.397,copper,'metal')
    d.block(0,10.137,-2.061,22.453,.087,4.537,brickTrim,'metal')
    for(const s of side){
      const x=10.337*s
      d.block(x,6.98,.117,.613,3.478,.326,brickTrim,'stone',.031)
      d.panel(x,7.364,.286,.268,2.437,0xc26d48,'lamp')
    }
    const crest=[[0,12.644,.023],[-10.957,10.18,.023],[10.957,10.18,.023]]
    d.face(crest,0xb19c94,'quayBrick')
    for(const s of side){
      const points=[[0,12.626,.132],[11.339*s,10.15,.132],[11.339*s,10.15,-4.348],[0,12.626,-4.348]]
      d.face(s===1?points:points.reverse(),iron,'metal')
      d.rod([0,12.631,.15],[11.331*s,10.143,.15],.09,brass,'metal',5)
    }
    for(let j=-6;j<=6;j++){
      const h=1.876-Math.abs(j)*.235
      d.panel(j*1.057,10.338,.102,.932,h,j%3===0?0x8c4933:0xc77648,'lamp')
      d.panel(j*1.057,10.34,.143,.056,h,dark)
      d.panel(j*1.057,10.331+h*.507,.165,.954,.051,steel)
    }
  })
}

export function arcade(ctx,d,near){
  bayPiers(ctx,d,near)
  gallery(d,near)
  for(let k=0;k<8;k++)parcel(d,near,205.788,0,1.25+k*4.5,HALF,()=>{
    vault(d,near,k)
    if(k<3)coldStore(d,near,k)
    else if(k!==5)room(d,near,k)
    if(k>=3&&k!==5)awning(d,near,k)
  })
  // The gallery crosses a district boundary at z=24.
  for(const z of [11.5,29.5])ctx.nav.wall(206.498,3.854,z,1.93,2.41,z<20?25:11)
  for(const z of [17,30.5])ctx.nav.wall(206.866,2.733,z,2.257,1.521,8.971)
  for(let j=1;j<8;j++)ctx.nav.wall(206.089,2.137,-1+4.5*j,.974,.774,.571)
  ctx.nav.air(204,0,24,5.35,12.794,22.365)
}
