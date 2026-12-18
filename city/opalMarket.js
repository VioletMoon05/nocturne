import { TAU, HALF, sin, cos, random, tint } from './draft.js'
import { paint } from './lapidary.js'
import { lamp } from './ornament.js'
import { print } from './quarterEngraving.js'
import { pair, coal, brass, gold, bronze, ivory, port, relief, strut } from './opalLine.js'
import { millinery, bolts } from './opalCloth.js'

const inks=[0x823455,0x122945,0x623842,0x1f5950,0xb1633c,0x30304b,0x4d1b31]
const linen=0xdbb691,leather=0x4e2325,pine=0x533349
const poster=['voyage','silks','shell','diver']

function slip(d,x,y,z,id){
  d.at(x,y,z,0,()=>{
    d.block(0,0,0,.348,.549,.04,leather,'metal')
    print(d,poster[id%4],0,.012,.024,.323,.524)
  })
}

function mapRack(d,s){
  d.column(0,.002,0,.247,.847,0x85524a,'hide',.256,16)
  for(const h of [.054,.269,.763])d.column(0,h,0,.259,.027,brass,'metal',.259,16)
  d.column(0,.836,0,.262,.101,bronze,'metal',.267,16,0,false)
  d.disc(0,.851,0,.258,.258,coal,'shade',16)
  d.ring(0,.939,0,.257,.019,brass,'metal',16)
  d.block(0,.463,.24,.229,.158,.079,brass,'metal',.019)
  print(d,'beacon',0,.507,.286,.201,.08)
  // Island charts unroll from hollow cores. The collars follow the axis
  // of each roll, including the shorter one leaning on the lip of the rack.
  for(let i=0;i<4;i++){
    const angle=i*.895+.267,p=sin(angle),q=cos(angle),h=[.492,.318,.676,.39][i],r=[.047,.063,.041,.059][i]
    const at=t=>[(.125+.169*t)*q*s,.847+t,(.103+.137*t)*p+.01]
    d.rod(at(0),at(h),r,i%2?0xcda970:0xf1d599,'velvet',10,r,true)
    d.rod(at(h-.003),at(h+.004),r*.712,0x593838,'shade',10,r*.712,true)
    d.rod(at(.161),at(.192),r+.004,i%2?port:brass,'metal',9)
    d.rod(at(h-.036),at(h-.031),r+.002,0x714135,'metal',9)
  }
  // A concertina umbrella, ferrule and steam-bent wooden crook.
  const fold=(k,y,r)=>[s*(-.038-(y-.873)*.201+r*sin(k*TAU/20)),y,-.099+r*cos(k*TAU/20)]
  const e=k=>fold(k,1.436+.024*(k%2),k%2?.081:.057)
  for(let k=0;k<20;k++){
    paint(d,[fold(k,.85,.036),fold(k+1,.85,.036),e(k+1),e(k)],
      [coal,coal,k%2?0x161e31:0x37567a,k%2?0x37567a:0x161e31])
    paint(d,[e(k),e(k+1),fold(0,1.434,0)],[0x775345,brass,coal])
  }
  d.rod(fold(0,1.116,0),fold(0,1.145,0),.063,port,'metal',11)
  const top=fold(0,1.562,0)
  d.rod(fold(0,1.405,0),top,.015,brass,'metal',8)
  const hook=i=>[top[0]+s*.067*(1-cos(i*Math.PI/10)),top[1]+.079*sin(i*Math.PI/10),top[2]]
  d.chain(Array.from({length:11},(_,i)=>hook(i)),.016,0x9e602e,'metal',7)
  d.ball(...hook(10),.018,.022,.018,brass,'metal',6)
}

function luggage(ctx,d,s){
  const trunk=(x,y,z,w,h,t,angle,c,i)=>{
    d.at(x,y,z,angle,()=>{
      d.block(0,.004,0,w,h,t,c,'hide',.036)
      d.block(0,.132,0,w+.007,.013,t+.009,leather,'hide',.033)
      for(const a of pair){
        const u=a*w*.368
        d.block(u,.006,0,.065,h+.013,t+.023,leather,'hide',.013)
        d.block(u,.102,t*.5+.017,.081,.084,.012,brass,'metal',.005)
        d.panel(u,.119,t*.5+.025,.043,.05,bronze,'metal')
        d.panel(u,.133,t*.5+.027,.021,.039,0xc99654,'shade')
        for(const y of [.059,h-.067])d.panel(u,y,t*.5+.014,.012,.012,0xc18c59,'shade')
        for(const v of pair){
          d.panel(u+v*.024,.017,t*.5+.012,.005,h-.019,0x6b4339,'shade')
          d.panel(a*(w*.5-.099)+.009*v,.034,t*.5+.002,.004,h-.058,tint(c,1.11),'shade')
        }
        for(const v of [.02,h-.052]){
          d.block(a*(w*.5-.044),v,t*.5-.02,.092,.064,.068,brass,'metal',.018)
          d.ball(a*(w*.5-.046),v+.032,t*.5+.014,.009,.009,.006,brass,'metal',6)
        }
        d.block(.109*a,.173,t*.5,.029,.027,.126,brass,'metal')
      }
      strut(d,[-.113,.188,t*.5+.062],[.113,.188,t*.5+.062],.017,leather)
      print(d,'tally',0,.041,t*.5+.009,.216,.058)
      if(i===1)print(d,'beacon',0,.236,t*.5+.009,.177,.075)
      if(i===1)print(d,'voyage',-.193,.178,t*.5+.008,.098,.173)
      if(i===2)print(d,'shell',.186,.113,t*.5+.013,.077,.139)
      if(i===3)print(d,'diver',-.167,.142,t*.5+.009,.067,.118)
    })
  }
  trunk(0,0,0,1.293,.467,.711,.048*s,0x603535,1)
  trunk(.057,.479,-.009,1.118,.346,.586,-.173*s,0x1a635f,2)
  trunk(-.16*s,.837,-.011,.693,.316,.472,.207*s,0xb9713e,3)
  d.at(.978*s,0,-.069,.114*s,()=>mapRack(d,s))
  relief(ctx,d,.289*s,.006,0,1.939,1.093,.752)
}

function books(ctx,d,index,s,rand){
  // Glazed paper jackets on the trestle, varnished spines behind.
  d.block(0,.077,0,2.668,.802,.619,pine,'walnut',.049)
  d.block(0,.138,.309,2.481,.587,.047,coal,'metal')
  for(const a of pair){
    d.block(a*1.226,.002,0,.118,.976,.685,bronze,'metal',.039)
    d.block(a*1.226,.194,.356,.035,.513,.017,brass,'metal')
    d.block(a*1.226,.721,0,.176,.091,.731,brass,'metal',.048)
  }
  for(let i=0;i<32;i++){
    const x=-1.101+.071*i,y=.187,h=.29+.19*rand(),z=.342+rand()*.019
    d.block(x,y,z,.066,h,.034,inks[Math.floor(rand()*7)],'hide')
    for(const v of [.034,h-.068,h-.039])d.panel(x,y+v,z+.019,.064,.009,i%3?gold:linen,'shade')
    d.panel(x,y+h*.51,z+.02,.033,h*.19,i%4?0xb1835d:0x777459,'shade')
  }
  d.block(0,.821,0,2.824,.117,.74,0x813e28,'walnut',.038)
  d.block(0,.893,.376,2.747,.021,.039,brass,'metal')
  d.block(0,1.102,-.196,2.641,.331,.066,bronze,'metal')
  for(let j=0;j<4;j++)slip(d,(j-1.5)*.429,.945,-.149,j+index)
  d.block(0,.96,-.109,2.641,.057,.072,brass,'metal')
  for(let i=0;i<5;i++){
    const x=-1.017+.511*i,n=(i===0&&s<0||i===4&&s>0)?2:1+Math.floor(5*rand())
    for(let j=0;j<n;j++){
      d.at(x+.043*(rand()-.5),.94+.068*j,.143+.04*rand(),.379*(rand()-.5),()=>{
        const w=.312+rand()*.066,c=inks[(i+index+j)%7]
        d.block(0,0,0,w,.067,.26,c,'hide',.008)
        if((i+j+index)%3===0){
          d.block(0,.006,.127,w-.004,.055,.021,c,'hide',.007)
          for(const s of pair)d.panel(s*w*.372,.008,.139,.006,.051,brass,'shade')
          for(let l=-3;l<=3;l++)d.panel(l*.019,.026,.14,.009,.019,gold,'shade')
        }else{
          d.panel(0,.011,.131,w-.018,.046,j%2?0xb89b70:0x99856c,'shade')
          for(const h of [.021,.042])d.panel(0,h,.132,w-.023,.003,0x5c3741,'shade')
          d.panel(.046,.007,.133,.017,.048,port,'shade')
        }
        if(j===n-1){
          d.block(0,.0677,.009,w*.519,.002,.117,brass,'metal',.011)
          d.block(0,.07,.009,w*.499,.002,.103,c,'hide',.009)
          for(let k=0;k<3;k++)
            d.block(0,.073,.038-.031*k,w*(k===0?.183:.358),.001,.009,gold,'shade')
        }
      })
    }
  }
  d.block(1.034*s,.937,-.091,.622,.471,.087,brass,'metal',.011)
  print(d,'telegram',1.034*s,1.205,-.039,.599,.14)
  relief(ctx,d,0,.017,0,2.826,1.417,.732)
}

const petals=[
  [0xe37b84,0xb71436,0x65172b],[0xebac5d,0x852837,0x531329],
  [0x92c4ed,0x634fb2,0x3f1b66],[0xefa0b4,0xb63f75,0x571843],
  [0xd5d8c4,0x7289b5,0x433559]
]
function petal(d,p,q,w,h,a,b,c){
  const x=(q[0]+p[0])*.5,y=(q[1]+p[1])*.5,z=(q[2]+p[2])*.5
  const mid=[x,y,z+h]
  for(const s of pair){
    const tip=[x+s*w*cos(a),y+s*w*sin(a),z]
    paint(d,[p,tip,mid],[c,b,c])
    paint(d,[mid,tip,q],[c,b,b])
  }
}

// Sculpted blooms and leaves share a center line. Turning each stalk
// separately makes the cut flowers readable both above and below eye level.
export function posies(d,x,y,z,r,count,theme,rand){
  for(let i=0;i<count;i++){
    const a=TAU*i/count+rand()*.43,h=(.514+.346*rand())*r
    const dx=.413*r*sin(a),dz=.381*r*cos(a)
    const q=[x+dx,y+h,z+dz],p=[x+dx*.18,y,z+dz*.18]
    strut(d,p,q,.008*r,0x447953)
    for(const s of pair){
      const b=[x+dx*.53,y+h*.51,z+dz*.56]
      const u=[q[0]+s*r*.19,q[1]+.135*r,q[2]-.044*r]
      petal(d,b,u,.074*r,.027*r,a,0x659b66,0x173834)
    }
    const [light,c,dark]=petals[(theme+(i%4===1?1:0))%petals.length]
    const size=r*(.137+rand()*.053)
    for(let j=0;j<6;j++){
      const a=j*TAU/6+i*.168
      const b=[q[0]+size*cos(a),q[1]+size*sin(a)*.76,q[2]+size*(.34-.43*sin(a))]
      petal(d,q,b,size*.393,size*.257,a+HALF,j%3===1?light:c,dark)
    }
    paint(d,[[q[0]-.037*r,q[1],q[2]+.042*r],[q[0],q[1]-.04*r,q[2]+.064*r],
      [q[0]+.047*r,q[1],q[2]+.055*r],[q[0],q[1]+.056*r,q[2]+.059*r]],
      [c,light,ivory,gold])
  }
}
function garlands(ctx,d,id,rand){
  for(let j=-1;j<=1;j++){
    const x=j*.699,h=j===0?.784:.566+rand()*.109,z=j===0?.077:-.038
    d.column(x,0,z,.199,h,0x464653,'metal',.286,10)
    for(const y of [.049,h-.126,h-.046]){
      const r=y<.1?.213:.29
      d.column(x,y,z,r,.027,brass,'metal',r,10)
    }
    d.column(x,h,z,.184,.361,0xc69062,'velvet',.324,9)
    for(let k=0;k<7;k++){
      const a=TAU*k/7,b=a+TAU/7
      paint(d,[[x+.32*sin(a),h+.352,z+.32*cos(a)],
        [x+.352*sin(b),h+.352+rand()*.164,z+.352*cos(b)],
        [x+.317*sin(b),h+.351,z+.317*cos(b)]],
        [0xa7694d,linen,0x794530])
    }
    d.column(x,h+.213,z,.278,.031,port,'metal',.29,9)
    d.block(x,h*.451,z+.229,.209,.111,.026,bronze,'metal')
    print(d,'tally',x,h*.451+.036,z+.249,.193,.043,0xffd3a1)
    posies(d,x,h+.013,z,.819,9,(id+j+1)%5,rand)
  }
  relief(ctx,d,0,.006,0,2.028,1.221,.691)
}

export function pavement(ctx,d,kind,id,s){
  const rand=random(771+167*id)
  const x=s*(id%4===3?7.542:4.522)
  d.at(x,0,.642,0,()=>{
    if(kind===6)luggage(ctx,d,s)
    else if(kind===5)books(ctx,d,id,s,rand)
    else if(kind===3)garlands(ctx,d,id,rand)
    else if(kind===1&&id!==5)bolts(ctx,d,id,rand)
    else millinery(ctx,d,id)
    lamp(ctx,...d.world(0,2.079,.821),kind===3?0xffbc93:0xffbb77,1.476,.058,3.836,1.821,'plate')
  })
}
