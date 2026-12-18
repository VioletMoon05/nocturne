import { HALF, TAU, cos, sin } from './draft.js'
import { wheel, hoop } from './movement.js'
import { lamp } from './ornament.js'
import { trade } from './starSigns.js'

const pair=[-1,1],iron=0x151622,umber=0x47202c,burnished=0x935234,gilt=0xe9a05b
const straw=0xffce8c,jade=0x78e3cf,glass=0x1d7084

// Brass globe over the passage office. The axis and orbit lie at
// different angles and the gilded meridians turn away from the wall.
function globe(d) {
  d.column(0,-1.803,-.004,.973,.146,burnished,'metal',.873,16)
  d.column(0,-1.659,-.004,.702,.191,iron,'metal',.481,16)
  d.column(0,-1.481,-.004,.277,.325,gilt,'metal',.127,12)
  wheel(d,0,0,-.073,1.441,.939,iron,'metal',40)
  wheel(d,0,0,-.019,1.247,.083,0x103552,'diffuser',40)
  hoop(d,0,0,.019,1.364,.048,straw,'diffuser',40)
  const tilt=.418,c=cos(tilt),s=sin(tilt)
  const p=(a,b,h)=>[a*c+b*s,b*c-a*s,h]
  d.rod(p(0,-1.626,.238),p(0,1.66,.238),.036,gilt,'metal',6)
  d.ball(...p(0,1.626,.238),.126,.126,.126,straw,'diffuser',8)
  for(let i=-2;i<=2;i++){
    const a=i*.612,r=1.211
    const line=[]
    for(let j=-7;j<=7;j++){
      const b=HALF*j/7
      line.push(p(r*sin(a)*cos(b),r*sin(b),.131+.557*cos(a)*cos(b)))
    }
    d.chain(line,.022,gilt,'diffuser',4)
  }
  for(const j of [-1,0,1]){
    const b=j*.58,r=1.217,line=[]
    for(let k=-7;k<=7;k++){
      const a=HALF*k/7
      line.push(p(r*sin(a)*cos(b),r*sin(b),.176+.561*cos(a)*cos(b)))
    }
    d.chain(line,.024,0x378b91,'diffuser',4)
  }
  const arc=[[],[]]
  for(let j=0;j<=32;j++){
    const a=TAU*j/32
    for(let i=0;i<2;i++)arc[i].push([
      (2.11+.097*i)*cos(a),.341*sin(a)+.475*cos(a)+.082*i,.142+.749*sin(a)])
  }
  for(let i=0;i<2;i++)d.chain(arc[i],.026,i?gilt:straw,i?'metal':'diffuser',5)
  d.ball(1.468,.661,.721,.123,.123,.123,jade,'lamp',9)
}

// A cut-corner reed and the long lapels of an evening coat.
function evening(d) {
  d.block(0,-1.403,-.331,2.104,2.987,.746,iron,'metal',.124)
  for(const s of pair){
    const p=(u,y,z)=>[u*s,y,z]
    const panel=(pts,c,k='diffuser')=>d.face(s>0?pts:pts.reverse(),c,k)
    panel([p(0,-.936,.336),p(.773,1.385,.138),p(0,1.516,.197)],0xd4c0a4)
    panel([p(0,-1.538,.356),p(1.426,.884,.069),p(.913,1.475,.128)],0x1c4954)
    panel([p(.139,-.867,.436),p(1.214,.718,.311),p(.842,.913,.326)],0x367581)
    d.chain([p(0,-1.552,.353),p(1.421,.921,.138),p(.832,1.496,.143)],.044,straw,'diffuser',5)
    d.rod(p(.929,1.482,.131),p(0,-1.183,.424),.049,jade,'lamp',4)
    for(let j=0;j<5;j++){
      const u=1.211+j*.163,y=.517-j*.224
      d.block(s*u,y-1.013,-.319,.141,1.132,.826,burnished,'metal',.026)
      d.panel(s*u,y-.961,.103,.044,.982,j%2?straw:jade,'diffuser')
    }
    // Bow folds rise away from the collar.
    const knot=p(.068,.749,.463),mid=p(.628,.748,.548)
    panel([knot,p(.549,.401,.331),mid],0x6e2138)
    panel([knot,mid,p(.549,1.026,.311)],0xab4553)
    d.chain([p(.064,.758,.451),p(.568,.397,.337),mid,p(.568,1.034,.313),p(.066,.762,.458)],.032,gilt,'metal',5)
  }
  d.block(0,.578,.381,.269,.367,.238,umber,'metal',.037)
  d.ball(0,.766,.484,.134,.143,.155,0xf29064,'diffuser',8)
  for(let j=0;j<3;j++)d.ball(0,.302-j*.363,.39,.055,.055,.041,iron,'metal',6)
}

export function southTravel(ctx,d,east){
  const s=east?1:-1,x=7.554*s,idx=east?6:7
  const color=east?jade:straw
  d.at(x,8.401,1.148,0,()=>east?evening(d):globe(d))
  const h=east?4.194:4.177,r=east?2.059:1.374
  const anchor=8.002*s
  d.block(anchor,h,r*.5,7.632,.184,r,umber,'metal',.175)
  d.block(anchor,h+.074,r*.5,7.673,.042,r+.041,color,'diffuser',.197)
  d.block(anchor,h-.042,r*.816,7.179,.064,.142,burnished,'metal',.038)
  ctx.nav.wall(...d.world(anchor,h-.058,r*.5),r+.047,.251,7.673)
  for(let j=0;j<23;j++){
    const u=anchor+.311*(j-11)
    d.ball(u,h+.041,r+.013,.034,.034,.021,j%3?gilt:color,'lamp',5)
    if(j%4===0)d.column(u,h-.057,r*.813,.066,.033,straw,'diffuser',.078,6)
  }
  for(const sign of pair){
    const v=sign===s,xx=x+2.774*sign,y=east?2.488:2.739,z=.331
    d.block(xx,y,z-.12,1.031,.318,.237,umber,'metal',.034)
    trade(d,idx,v?'right':'left',xx,y+.026,z+.017,.962,.266)
    d.block(xx,y+.334,z-.106,1.087,.049,.259,burnished,'metal',.026)
    const t=x+1.516*sign
    d.block(t,.512,.331,.21,2.48,.097,burnished,'metal',.024)
    d.block(t,.694,.341,.176,2.169,.108,iron,'metal')
    d.panel(t,.744,.405,.024,1.986,color,'diffuser')
    for(const yy of [.871,1.164,2.127,2.439]){
      d.block(t,yy,.353,.194,.055,.135,gilt,'metal',.013)
    }
  }
  lamp(ctx,...d.world(x,3.222,.706),east?0xcbdccc:0xff8f43,2.89,.135,5.273,.534)
  ctx.nav.air(...d.world(anchor,4.114,1.051),2.161,6.113,7.759)
}

// Encased corner lamps make the mitred junction legible from the cross
// street. The broadest ribs are still above the open pedestrian path.
export function cornerTorch(ctx,d,east,south){
  const stem=east?glass:umber,bright=south?straw:jade
  for(let j=-1;j<=1;j++){
    const a=.277*j,w=j===0?.266:.194,h=j===0?3.842:3.077
    d.block(a,3.722,-.181,w,h,.893,iron,'metal',.067)
    d.panel(a,4.027,.273,.056,h-.412,stem,'diffuser')
    d.panel(a,6.485,.284,.043,h-2.844,bright,'diffuser')
  }
  d.block(0,3.709,.011,.801,.121,.682,burnished,'metal',.149)
  d.block(0,3.849,.017,.911,.039,.733,gilt,'metal',.167)
  const z=.39
  d.column(0,4.096,z,.209,.416,gilt,'metal',.346,8)
  d.column(0,4.45,z,.294,1.24,0xf7b266,'diffuser',.439,8)
  d.column(0,5.673,z,.481,.149,burnished,'metal',.396,8)
  d.column(0,5.813,z,.404,.093,iron,'metal',.445,8)
  d.column(0,5.896,z,.439,.041,gilt,'metal',.433,8)
  d.column(0,5.941,z,.413,.231,stem,'metal',.161,8)
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    const p=(r,y)=>[r*sin(a),y,z+r*cos(a)]
    d.rod(p(.298,4.487),p(.443,5.693),.024,umber,'metal',5)
    d.rod(p(.301,4.512),p(.229,4.182),.017,gilt,'metal',4)
  }
  lamp(ctx,...d.world(0,5.147,.807),0xffb570,2.822,.26)
  ctx.nav.wall(...d.world(0,3.709,.293),1.014,2.436,1.014,true)
}
