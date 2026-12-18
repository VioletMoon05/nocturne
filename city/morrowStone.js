import { HALF, TAU, cos, sin, tint } from './draft.js'
import { patch } from './pigment.js'
import { lamp } from './ornament.js'
import { hoop, wheel } from './movement.js'
import { print } from './quarterEngraving.js'
import { pair,lead,slate,coal,iron,bronze,brass,lapis,oxidized,gilt,ivory,mint,lagoon,planisphere } from './morrowMechanism.js'

function pointed(d,x,y,z,r,h,thick,c){
  for(const s of pair){
    const p=t=>[x+s*r*(1-t*t),y+h*t,z]
    for(let i=0;i<12;i++)d.rod(p(i/12),p((i+1)/12),thick,c,'metal',6)
  }
}

function pinnacle(d,x,y,z,r,h){
  d.column(x,y,z,r*1.075,.127,bronze,'metal',r*1.076,8)
  d.column(x,y+.119,z,r,h-.118,oxidized,'metal',.03,8)
  for(let j=0;j<8;j++){
    const a=j*TAU/8
    d.rod([x+r*cos(a),y+.132,z+r*sin(a)],[x,y+h,z],.059,brass,'metal',4,.011)
  }
  d.ball(x,y+h,z,.137,.137,.137,gilt,'lamp',8)
  d.rod([x,y+h,z],[x,y+h+.816,z],.087,brass,'metal',6,.006)
}

function spire(ctx,d,x,y,z){
  const r=1.18
  d.block(x,4.939,z-.717,2.294,y-4.728,2.362,lead,'ashlar',.291)
  d.block(x,4.876,z-.715,2.352,.177,2.431,brass,'metal',.292)
  d.block(x,5.047,z-.709,2.323,.194,2.415,oxidized,'metal',.274)
  d.panel(x,5.243,z+.664,1.598,.568,0xd9c590,'company',d.materials.companyUV.filigree)
  for(const h of [5.212,5.79])d.block(x,h,z+.641,1.697,.042,.095,brass,'metal',.014)
  for(const t of pair){
    d.block(x+t*.799,5.223,z+.643,.048,.601,.094,bronze,'metal')
    for(const h of [5.304,5.744])d.ball(x+t*.797,h,z+.704,.024,.024,.016,gilt,'metal',5)
  }
  for(const s of pair){
    d.rod([x+.821*s,4.902,z+.362],[x+.82*s,4.813,z-1.272],.091,bronze,'metal',5)
    d.rod([x+.821*s,4.671,z+.367],[x+.82*s,4.771,z-1.272],.036,gilt,'shade',5)
    d.column(x+.812*s,4.592,z+.348,.133,.296,brass,'metal',.154,8)
    d.ball(x+.812*s,4.586,z+.348,.096,.143,.096,ivory,'diffuser',8)
  }
  d.block(x,4.965,z+.341,1.76,y-5.172,.616,lapis,'metal',.115)
  for(const s of pair){
    d.block(x+s*.93,5.376,z+.433,.282,y-5.173,.471,oxidized,'metal',.078)
    d.block(x+s*.994,5.721,z+.62,.068,y-6.18,.148,brass,'metal')
  }
  for(const v of [5.834,6.103,y-4.56,y-.393,y-.069])d.block(x,v,z+.11,2.414,.182,1.517,bronze,'metal',.2)
  for(const [v,h] of [[6.327,y-11.076],[y-4.24,3.637]]){
    print(d,x<0?'moon':'sun',x,v,z+.684,1.458,h,tint(0xffffff,1.206))
    for(const s of pair)d.block(x+s*.831,v,z+.709,.127,h,.308,brass,'metal',.039)
    pointed(d,x,v+h*.671,z+.755,.822,h*.39,.065,brass)
    for(const s of pair)d.rod([x+s*.717,v,z+.739],[x+s*.717,v+h*.771,z+.739],.028,x<0?mint:gilt,'shade',5)
  }
  for(const s of pair){
    d.rod([x+s*.711,y-.078,z+.178],[x+s*.711,y+1.684,z+.138],.062,brass,'metal',6,.012)
    d.ball(x+s*1.109,y+.101,z+.491,.097,.137,.097,gilt,'lamp',7)
  }
  pinnacle(d,x,y+.102,z-.244,r,4.464)
  for(const s of pair)pinnacle(d,x+s*.89,y-.361,z+.531,.275,1.86)
  lamp(ctx,...d.world(x,y-2.415,z+.976),x<0?lagoon:gilt,8.21,.21)
}

export function eastOwl(ctx,d){
  // Layered pinions taper into the shaft of the east gallery. Asymmetric
  // facets turn copper and lapis into a single prismatic silhouette.
  d.block(0,4.203,.493,11.851,2.523,1.531,lead,'metal',.223)
  d.block(0,4.382,1.273,10.594,1.906,.042,coal,'metal')
  print(d,'makers',0,4.622,1.323,8.765,1.518,tint(0xffffff,1.318))
  for(const h of [4.253,6.219])d.block(0,h,.837,11.2,.152,1.266,brass,'metal',.122)
  for(const s of pair){
    // Bronze return plates tie each feather to the wing spar.
    const featherRoot=[s*.77,7.961,.512]
    const returnPlate=[[s*1.342,9.462,.783],[s*8.502,13.408,.908],[s*8.416,10.671,.917],
      [s*6.248,6.214,1.486],[s*1.252,6.293,1.886]]
    for(let i=1;i<returnPlate.length;i++)
      d.face([featherRoot,returnPlate[i-1],returnPlate[i]],coal,'shade')
    d.chain(returnPlate,.096,brass,'metal',6)
    for(let i=0;i<9;i++){
      const x=s*(.412+.167*i),z=1.386+.212*i
      const u=s*(8.761-.293*i),v=13.936-.817*i
      const a=[x,8.418-i*.205,z],b=[u,v,z-.317],c=[u+s*.201,v-1.377,z-.288]
      const f=[x+s*.214,7.821-i*.17,z+.013]
      const center=[s*(6.213-.312*i),v-1.488+i*.225,z+.077]
      const warm=i%3===0
      const colours=warm?[0xcd7e50,bronze,brass]:[oxidized,lapis,slate]
      patch(d,[a,b,center],[lead,colours[1],colours[0]],'shade')
      patch(d,[b,c,center],[colours[1],colours[0],warm?gilt:0x5098ab],'shade')
      patch(d,[c,f,center],[colours[2],coal,warm?0xb88947:0x267a8a],'shade')
      d.face([f,a,center],i%2?coal:iron,'shade')
      d.rod(a,b,.059,i%3?brass:gilt,'metal',6,.018)
      d.rod(a,center,.027,i%3?lagoon:gilt,'lamp',5,.012)
      d.rod(center,b,.017,i%3?mint:ivory,'lamp',5,.011)
      d.rod(c,f,.061,brass,'metal',5,.043)
      const mid=(p,q,w,t)=>p.map((l,j)=>l+(q[j]-l)*w+(j===2?t:0))
      const spine=mid(a,center,.97,.062)
      for(let j=0;j<8;j++){
        const k=.163+.101*j
        const upper=mid(a,center,k+.084,.038),lower=mid(f,c,k,.065)
        d.rod(lower,upper,.026,j%2?bronze:brass,'metal',5,.014)
        if(i%2===0)d.ball(...lower,.049,.047,.043,gilt,'lamp',6)
      }
      const tip=mid(b,c,.47,.041)
      d.chain([spine,mid(b,c,.221,.046),tip,mid(center,c,.516,.049),spine],.027,brass,'metal',4)
      d.ball(...mid(spine,tip,.642,.092),.091,.14,.083,warm?ivory:mint,'diffuser',8)
      d.rod(f,[s*.67,7.234,3.495],.072,brass,'metal',6)
    }
  }
  d.at(0,8.721,3.375,0,()=>{
    for(const s of pair){
      const eye=s*.63
      d.face([[0,-2.018,0],[s*1.897,.23,0],[s*2.12,1.179,0],[0,.601,.312]],lapis,'shade')
      patch(d,[[0,-2.018,0],[s*1.897,.23,0],[s*1.281,-1.516,0],[0,-2.803,0]],
        [bronze,0x573630,0xb48250,0x462621],'shade')
      d.chain([[0,-2.803,0],[s*1.281,-1.516,0],[s*1.897,.23,0],[s*2.12,1.179,0]],.043,brass,'metal',5)
      d.face([[0,.748,.421],[s*2.32,1.901,0],[s*1.321,.384,.673],[0,-.422,.921]],brass,'shade')
      patch(d,[[0,.748,.421],[s*2.32,1.901,0],[s*1.01,.326,.602]],[gilt,brass,bronze],'shade')
      for(let j=0;j<4;j++){
        const brow=.689-.098*j
        d.rod([0,brow,.473+j*.079],[s*(2.32-.24*j),1.901-.286*j,.038+j*.143],.039,
          j%2?bronze:gilt,'metal',6,.011)
      }
      wheel(d,eye,-.382,.687,.774,.093,bronze)
      wheel(d,eye,-.382,.733,.601,.047,coal)
      hoop(d,eye,-.382,.791,.69,.071,gilt,'lamp',32)
      hoop(d,eye,-.382,.801,.447,.062,lagoon,'shade',30)
      d.ball(eye,-.382,.771,.237,.237,.146,tint(mint,1.25),'diffuser',13)
      d.ball(eye-.043*s,-.402,.883,.103,.123,.068,coal,'metal',11)
      d.ball(eye-.074*s,-.354,.939,.024,.024,.016,ivory,'lamp',7)
      for(let k=0;k<20;k++){
        const t=k*TAU/20
        d.rod([eye+.482*cos(t),-.382+.482*sin(t),.791],[eye+.59*cos(t),-.382+.59*sin(t),.808],
          k%2?.014:.022,k%2?brass:gilt,'metal',5)
      }
      for(let i=0;i<4;i++){
        const x=s*(.322+i*.233)
        d.rod([x,-1.133,.278],[x,-2.34+i*.231,.187],.101,i%2?brass:oxidized,'metal',4,.008)
      }
      lamp(ctx,...d.world(eye,-.382,.964),lagoon,3.17,.29)
    }
    d.face([[0,.192,1.048],[-.314,-.82,.798],[0,-1.856,.488]],gilt,'shade')
    d.face([[0,.192,1.048],[.314,-.82,.798],[0,-1.856,.488]],bronze,'shade')
    d.rod([0,1.047,.03],[0,2.503,.112],.195,brass,'metal',4,.011)
    d.rod([0,.939,.414],[0,2.563,.244],.045,gilt,'lamp',6,.013)
    wheel(d,0,1.284,.486,.298,.154,lead,'metal',12)
    hoop(d,0,1.284,.499,.276,.041,gilt,'lamp',16)
    d.face([[0,1.062,.517],[.135,1.284,.517],[0,1.506,.517],[-.135,1.284,.517]],lagoon,'diffuser')
    d.rod([0,-.039,0],[0,-.039,-3.614],.38,bronze,'metal',6)
  })
  for(let i=-3;i<=3;i++){
    const x=i*1.111,h=6.893-1.44*Math.abs(i)
    d.block(x,9.261,.576,.983,h,1.286,lead,'metal',.097)
    print(d,'moon',x,9.57,1.257,.867,h-.516,tint(0xb2f7ff,.929))
    pinnacle(d,x,9.16+h,.835,.428,1.683-.183*Math.abs(i))
  }
}

export function clockHouse(ctx,d,parent){
  const y=10.728,r=4.146
  d.block(0,5.946,.214,11.364,8.714,1.827,lead,'ashlar',.34)
  d.block(0,6.321,.912,10.338,8.016,.972,coal,'metal',.218)
  for(let j=-6;j<=6;j++){
    const v=16.679-Math.abs(j)*.834
    const x=j*.82
    d.block(x,7.175,1.132,.812,v-7.175,.69,lapis,'metal',.064)
    d.block(x,7.514,1.447,.124,v-7.626,.133,brass,'metal',.013)
    d.ball(x,v,1.448,.097,.129,.082,ivory,'lamp',7)
  }
  for(const s of pair){
    spire(ctx,d,s*6.361,15.249,1.507)
    for(let j=0;j<3;j++){
      const x=s*(4.367+.379*j)
      d.block(x,6.33,1.321,.352,6.911,.761,j%2?oxidized:bronze,'metal',.059)
      d.block(x,6.621,1.694,.068,6.394,.053,j%2?gilt:lagoon,'shade')
    }
  }
  pointed(d,0,11.021,1.719,5.076,6.363,.342,oxidized)
  pointed(d,0,11.021,2.022,5.076,6.363,.078,brass)
  pointed(d,0,11.021,1.951,4.847,5.91,.052,bronze)
  pointed(d,0,11.021,2.016,4.767,5.777,.021,gilt)
  for(const s of pair){
    for(let i=0;i<6;i++){
      const t=i/6,x=s*(1-t*t)*5.163,v=11.691+6.301*t
      d.rod([x,v,1.827],[x+s*.401,v+.586,1.88],.152,brass,'metal',6,.005)
    }
    d.rod([s*5.69,9.061,1.67],[s*7.075,15.141,1.078],.316,slate,'metal',6)
  }
  pinnacle(d,0,17.191,1.697,.693,3.746)
  for(const s of pair)pinnacle(d,s*1.138,16.542,1.637,.351,1.852)
  planisphere(ctx,parent,d,0,y,2.681,r)
  for(const s of pair){
    const x=s*4.812
    d.rod([x,6.041,2.616],[x,9.517,2.616],.136,bronze,'metal',6,.079)
    d.ball(x,8.637,2.616,.145,.177,.146,gilt,'lamp',8)
    d.ball(x,6.061,2.664,.327,.276,.327,brass,'metal',10)
  }
}

export function buttress(d,x,h,z,w,trim=brass){
  d.block(x,0,z,w*1.094,.334,.777,slate,'marble',.126)
  d.block(x,.327,z,w*1.051,.263,.661,iron,'marble',.064)
  d.block(x,.585,z,w,h-.481,.574,lead,'ashlar',.056)
  for(const v of [.304,.606,h-.211,h-.721]){
    d.block(x,v,z,w*1.111,.086,.805,trim,'metal',.052)
  }
  for(const s of pair){
    d.block(x+s*.304*w,.645,z+.312,.093,h-1.354,.109,bronze,'metal',.032)
    d.rod([x+s*.326*w,h-1.284,z+.351],[x+s*.732*w,h-.179,z+.228],.083,trim,'metal',5,.03)
  }
  d.block(x,.774,z+.303,.055,h-1.693,.071,trim,'metal',.026)
  d.block(x,h-.216,z,w*1.287,.231,.81,iron,'metal',.067)
}

export function piercedBay(d,x,y,z,w,h,key){
  print(d,key,x,y,z,w,h)
  for(const s of pair){
    d.block(x+s*w*.494,y,z+.039,.119,h,.164,oxidized,'metal')
    d.block(x+s*w*.39,y,z+.072,.031,.749*h,.084,brass,'metal')
  }
  pointed(d,x,y+h*.689,z+.067,w*.472,h*.291,.069,bronze)
  pointed(d,x,y+h*.696,z+.108,w*.427,h*.24,.029,brass)
  d.block(x,y-.137,z,w+.313,.143,.29,brass,'metal',.042)
}

export function sconce(ctx,d,x,y,z,col,light=false){
  d.block(x,y-.292,z-.169,.116,.23,.413,bronze,'metal')
  d.column(x,y-.162,z,.155,.096,brass,'metal',.233,8)
  d.column(x,y-.066,z,.176,.623,col,'diffuser',.221,8)
  for(let i=0;i<6;i++){
    const a=TAU*i/6
    d.rod([x+.181*cos(a),y-.049,z+.181*sin(a)],[x+.223*cos(a),y+.56,z+.223*sin(a)],.018,bronze,'metal',4)
  }
  d.column(x,y+.559,z,.273,.219,brass,'metal',.074,8)
  d.rod([x,y+.774,z],[x,y+.981,z],.052,brass,'metal',6,.007)
  lamp(ctx,...d.world(x,y+.243,z+.061),col,2.84,.28,light?4.717:0,.997)
}

export function tradeBlade(ctx,d,x,y,z){
  d.at(x,y,z,0,()=>{
    d.block(0,0,0,.273,5.534,1.876,lapis,'metal',.125)
    for(const s of pair){
      d.at(.148*s,0,0,HALF*s,()=>{
        print(d,'blade',0,.081,0,1.756,5.387,tint(0xffffff,1.27))
        for(const t of pair){
          d.block(t*.926,0,0,.07,5.58,.113,brass,'metal')
          for(let j=0;j<11;j++)d.ball(t*.931,.218+.513*j,.058,.046,.046,.042,gilt,'lamp',5)
        }
      })
      d.rod([0,2.68+2.521*s,-.817],[0,3.3+2.521*s,-z],.104,bronze,'metal',6)
    }
    lamp(ctx,...d.world(0,2.781,.627),lagoon,6.226,.168)
  })
}
