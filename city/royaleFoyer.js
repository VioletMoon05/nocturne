import { terrazzo } from './royaleStone.js'
import { HALF, TAU, sin, cos, tint } from './draft.js'
import { paint, wash } from './lapidary.js'
import { enamel, uv } from './royalePrint.js'
import { paving, roundel, runner, fanlight } from './royaleWeave.js'

const sides=[-1,1],gold=0xe3a262,brass=0xaf6b47,copper=0x734037
const red=0x611931,jet=0x181225,sea=0x1c4651,opal=0xffd388
const square=[[0,0],[1,0],[1,1],[0,1]]

function lantern(ctx,d,x,big){
  const z=7.404,n=big?24:12,k=big?1:.591
  // Each glass flute is hung twice. The dark bronze rails only interrupt
  // the light at the shoulders, leaving room for the original acorn lamp.
  d.at(x,3.591,z,0,()=>{
    const p=(j,h,r)=>[r*k*sin(j*TAU/n),k*h,r*k*cos(j*TAU/n)]
    for(let i=0;i<n;i++){
      const a=i+.031,b=i+.969
      const top=i%2?0xd87542:0xb66136
      const base=i%3?0xffd493:0xffebb4
      for(const [u,v,h,l,c,f]of [[.343,.609,.121,.352,opal,base],
        [.609,.648,.352,.906,base,top],[.648,.511,.945,1.031,brass,sea],
        [.481,.416,1.024,1.418,base,0xef9756],[.416,.126,1.424,1.781,copper,jet]]){
        paint(d,[p(a,h,u),p(b,h,u),p(b,l,v),p(a,l,v)],[c,c,f,f])
      }
      paint(d,[p(i+.02,.408,.624),p(i+.51,.963,.674),p(i+.98,.408,.624)],
        [0xf4ad5b,0xb96229,0xffdc99])
      paint(d,[p(i+.16,.378,.639),p(i+.5,.631,.674),p(i+.84,.378,.639)],
        [copper,sea,brass])
      if(i%3===0)d.rod(p(i,.984,.647),p(i,1.764,.161),.016,brass,'metal',4)
    }
    for(const [y,r,h,c]of [[.305,.627,.065,brass],[.87,.66,.088,copper],[.927,.668,.022,gold],[1.39,.456,.059,brass]]){
      d.column(0,y*k,0,r*k,h*k,c,'metal',r*k,n,0,false)
    }
    for(const s of sides)d.rod(p(n*.25*s,.924,.659),[s*.224,2.237,0],.015,brass,'metal',4)
    if(big)ctx.glow(...d.world(0,.67,0),0xffac57,3.374,.211,'pendant')
  })
  const r=big?2.13:1.264
  d.column(x,5.986,z,r+.048,.102,jet,'metal',r+.089,24)
  roundel(d,'rosework',x,5.976,z,r,0xd69b74,true)
  d.column(x,5.974,z,.257,.057,brass,'metal',.274,12)
  for(let i=0;i<16;i++){
    const a=TAU*i/16,b=TAU*(i+1)/16
    const p=(t,w,y)=>[x+sin(t)*w,y,z+cos(t)*w]
    paint(d,[p(a,r+.044,5.985),p(b,r+.044,5.985),p(b,r+.129,6.086),p(a,r+.129,6.086)],[gold,brass,jet,copper])
  }
  d.face([[x-2.15,.034,z+2.633],[x+2.15,.034,z+2.633],[x+2.15,.034,z-2.633],[x-2.15,.034,z-2.633]],
    tint(0xee843f,big?.073:.047),'bloom',square)
}

function frieze(d,w){
  const n=Math.round(w/2.356)
  for(let i=0;i<n;i++)enamel(d,'braid',w*((i+.5)/n-.5),5.172,.048,w/n,.371,0xcb876e)
  for(const [y,z,v,h,c]of [[4.988,.039,.073,.058,brass],[5.069,.034,.051,.026,brass],
    [5.549,.049,.094,.037,brass],[5.714,.119,.224,.107,jet],[5.826,.16,.316,.051,copper],
    [5.966,.303,.607,.099,red],[6.052,.482,.966,.058,brass]]){
    d.block(0,y,z,w,h,v,c,'metal')
  }
  wash(d,0,5.877,.303,w,.091,0xfcb764,0xad452b)
  wash(d,0,6.111,.384,w,.13,0xbf642e,0x361729)
}

function murals(d,x,w,flip){
  // Two layers of gilded wood frame the waterline of the lacquer screen.
  const coords=uv('cranes')
  const image=flip?[coords[1],coords[0],coords[3],coords[2]]:coords
  const low=0xc88c78,high=0xffd59c
  const a=x-w*.5,b=x+w*.5
  paint(d,[[a,.777,.011],[b,.777,.011],[b,3.904,.011],[a,3.904,.011]],
    [low,low,high,high],'royaleInlay',image)
  for(const s of sides){
    d.block(x+(w+.043)*.5*s,.716,.036,.061,3.264,.073,brass,'metal')
    d.panel(x+(w-.018)*.5*s,.738,.073,.016,3.222,gold,'shade')
  }
  for(const h of [.668,3.909]){
    d.block(x,h,.034,w+.131,.103,.089,copper,'metal')
    d.panel(x,h+.044,.089,w+.123,.022,gold,'shade')
  }
  wash(d,x,4.036,.018,w,.831,0x411c2e,red)
  for(const s of sides)for(let i=0;i<3;i++){
    const y=4.332+i*.13,v=w*(.393-.061*i)
    d.panel(x+(.328+v*.5)*s,y,.031,v,.021,brass,'metal')
  }
  fanlight(d,x,4.214,.032,.534,.579,0xf49a65)
}

function rear(ctx,d){
  d.at(0,0,2.224,0,()=>{
    frieze(d,23.459)
    for(const s of sides){
      murals(d,8.768*s,4.193,s>0)
      const x=4.625*s
      wash(d,x,2.972,.011,1.558,1.929,red,jet)
      fanlight(d,x,3.757,.016,.653,.769,0xefb891)
      for(const t of sides){
        const u=x+t*.812
        d.block(u,.031,.053,.123,2.814,.102,jet,'metal')
        d.panel(u,.084,.108,.04,2.683,brass,'shade')
        d.panel(u,1.456,.111,.023,1.317,0xf5b065,'shade')
        d.block(u,.028,.06,.145,.539,.128,copper,'metal')
        for(let k=0;k<3;k++)d.block(u,2.541+.071*k,.064,.164+k*.068,.037,.157,brass,'metal')
      }
      d.block(x,2.871,.086,2.121,.105,.164,copper,'metal')
      d.panel(x,2.898,.176,2.071,.018,gold,'shade')
    }
    for(let j=-1;j<=1;j++){
      const x=j*2.424
      d.block(x,.481,.063,2.288,4.465,.105,red,'marble')
      for(const s of sides){
        d.block(x+s*1.129,.478,.122,.039,4.432,.091,brass,'metal')
        d.panel(x+s*1.125,.593,.173,.012,4.214,gold,'shade')
      }
      d.block(x,.471,.128,2.278,.113,.204,copper,'metal')
      d.block(x,4.879,.147,2.344,.083,.275,jet,'metal')
      d.block(x,4.849,.181,1.968,.03,.167,opal,'shade')
      ctx.glow(...d.world(x,4.819,.294),0xffaf63,2.018,.139,'pendant')
    }
  })
  for(const s of sides)d.at(s*11.803,0,7.529,-s*HALF,()=>{
    for(const t of sides){
      murals(d,t*2.431,4.443,t<0)
      for(let i=0;i<6;i++)d.panel(t*(i*.788+.349),.31,.021,.73,.188,brass,'metal')
    }
    frieze(d,10.419)
    d.block(0,.311,.05,.12,4.581,.094,red,'marble')
    d.panel(0,.376,.099,.032,4.428,brass,'shade')
    d.panel(0,.783,.103,.013,3.094,gold,'shade')
  })
}

// The playbill cases are two-sided. The inner print faces the patrons
// leaving the picture. Its brass frame is still behind the plate glass.
function windows(d){
  d.at(0,0,12.684,Math.PI,()=>{
    frieze(d,23.593)
    for(const s of sides){
      for(const [x,w,y,z,id]of [[3.194,1.338,.468,13.251,s>0?2:0],[10.101,1.369,.433,13.268,1]]){
        const a=(id+.003)/3,b=(id+.997)/3,k=12.684-z+.069
        d.panel(s*x,y,k,w,w*2,0xffd297,'playbill',[[a,.001],[b,.001],[b,.999],[a,.999]])
        for(const t of sides)d.block(s*x+t*(w+.031)*.5,y-.021,k,.031,2*w+.056,.021,brass,'metal')
        for(const f of [y-.036,y+2*w])d.block(s*x,f,k,w+.051,.041,.021,brass,'metal')
      }
      for(const x of [3.194,6.811,10.101]){
        fanlight(d,x*s,3.473,-.084,1.251,1.176,0xd88761)
        d.block(s*x,3.396,-.081,2.71,.071,.086,brass,'metal')
      }
      for(const x of [1.476,5.006,8.614,11.83]){
        enamel(d,'pilaster',s*x,.579,.044,.343,2.282,0xaf704e)
        enamel(d,'rose',s*x,3.682,.042,.322,.399,0xb48365)
      }
    }
    fanlight(d,0,3.361,-.089,1.181,1.217,0xffcc84)
    d.block(0,3.178,-.026,2.544,.176,.077,jet,'metal')
    d.panel(0,3.251,.023,2.401,.023,gold,'shade')
  })
}

function rug(d){
  runner(d,0,5.348,.024,6.016,5.923,6,6,0xffecdb,1.18)
  runner(d,0,10.331,.023,2.29,3.95,3,4,0xffdfba,1.113)
  roundel(d,'rosework',0,.029,5.634,1.313,0xc77b62)
  for(const s of sides){
    for(let j=-1;j<=1;j++)d.at(s*.921,0,10.323+j*1.309,HALF,()=>paving(d,'braid',0,.028,0,1.31,.218,0xea966a))
    for(let j=-2;j<=2;j++){
      const z=5.348+j*1.152
      d.at(2.784*s,0,z,HALF,()=>paving(d,'braid',0,.027,0,1.153,.264,0xe09c72))
      if(Math.abs(j)===2){
        const x=(j>0?1.891:1.417)*s
        paving(d,'braid',x,.026,5.348+1.39*j,j>0?1.841:2.836,.244,0xd29a6d)
      }
    }
    for(const u of [7.708,9.621,11.534]){
      const x=s*2.643
      for(const [y,w,h,c]of [[.075,.116,.039,copper],[.119,.061,.081,brass],[.806,.057,.044,copper],[.854,.063,.024,brass]])
        d.column(x,y,u,w,h,c,'metal',w*.87,8,0,false)
    }
  }
}

export function foyer(ctx,d){
  rear(ctx,d)
  windows(d)
  for(let j=-2;j<=2;j++)lantern(ctx,d,j*4.337,j===0)
  terrazzo(d)
  rug(d)
}
