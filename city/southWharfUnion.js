import { HALF, TAU, sin, cos, tint } from './draft.js'
import { bronze, copper, brass, iron, navy, amber, ice, pearl, sides } from './southWharfAlloy.js'

const walnut=0x7e4531,ebony=0x291b23,green=0x14443f

// Two through-bolted ears and a different print on the outbound and
// inbound faces. Hang at the sightline of the long crossing and leave
// the door and the full length of the canopy's downlights unobstructed.
export function board(d,x,y,z,w,h,front,back){
  d.at(x,y,z,HALF,()=>{
    d.block(0,-h*.5-.119,0,w+.233,h+.219,.167,navy,'plate',.036)
    for(const s of sides){
      d.at(0,0,0,s===1?0:Math.PI,()=>{
        d.print(s>0?front:back,0,-h*.5,.097,w,h,tint(pearl,1.46))
        for(const j of sides){
          const u=j*(w*.5+.034)
          d.bar(u,0,.092,.058,h+.067,.057,brass,'bronze')
          d.bar(u+j*.056,0,.103,.038,h+.163,.038,copper,'bronze')
          for(const k of sides){
            d.boss(u,k*h*.429,.128,.016,iron,'plate',6,.011)
            d.boss(u+j*.051,k*h*.301,.136,.024,amber,'bulb',6,.013)
          }
          d.bar(0,(h*.5+.042)*j,.088,w+.077,.058,.077,copper,'bronze')
          d.bar(0,(h*.5+.081)*j,.116,w+.111,.018,.028,brass,'bronze')
        }
      })
      const u=s*w*.384
      d.bar(u,h*.5+.162,0,.164,.074,.114,copper,'bronze')
      const top=h*.5+.141
      const h0=5.736-y
      d.rod([u,top,0],[u,h0,0],.023,bronze,'bronze',6)
      d.column(u,h0-.074,0,.081,.106,brass,'bronze',.104,8)
      for(let j=0;j<4;j++)d.column(u,top+.089+j*.197,0,.042,.048,brass,'bronze',.044,6)
    }
    d.bar(0,-h*.5-.159,0,w+.301,.102,.29,ebony,'walnut')
    d.bar(0,-h*.5-.212,0,w+.221,.028,.214,brass,'bronze')
    d.bar(0,-h*.5-.233,0,w-.049,.021,.095,pearl,'glass')
    for(let i=-3;i<=3;i++)d.column(i*w*.131,-h*.5-.147,0,.043,.093,iron,'plate',.037,7)
  })
}

function valise(d,x,y,z,w,h,c,stamp){
  const band=0x592e28
  d.at(x,y,z,0,()=>{
    d.block(0,0,0,w,h,.357,c,'hide',.036)
    d.bar(0,h*.698,.182,w-.051,.013,.02,ebony,'plate')
    for(const s of sides){
      const u=s*w*.327
      d.bar(u,h*.503,.186,.048,h-.007,.014,band,'hide')
      d.bar(u,h-.009,.003,.047,.033,.385,band,'hide')
      d.bar(u,h*.681,.209,.059,.076,.027,brass,'bronze')
      d.boss(u,h*.7,.219,.014,bronze,'plate',6)
      for(const k of sides){
        const a=s*(w*.5-.063),b=h*.5+(h*.5-.047)*k
        d.bar(a,b,.181,.081,.062,.038,copper,'bronze')
        d.boss(a,b,.205,.012,brass,'bronze',5)
      }
      d.boss(.104*s,h*.745,.189,.026,brass,'bronze',8)
      d.rod([.104*s,h*.749,.212],[.084*s,h*.867,.241],.012,ebony,'walnut',6)
    }
    d.bar(0,h*.5,.207,.139,.081,.022,brass,'bronze')
    d.boss(0,h*.5,.218,.019,ebony,'plate',8)
    d.rod([-.086,h*.867,.241],[.086,h*.867,.241],.018,ebony,'walnut',6)
    if(stamp!==null)d.print(stamp,w*.164,h*.147,.216,.182,.123,0xffc691)
  })
}

function reservation(d,s){
  const w=3.461
  d.at(s*3.983,0,.467,0,()=>{
    d.block(0,.166,-.193,w+.186,3.568,.422,walnut,'walnut',.041)
    d.bar(0,2.252,.012,w,2.493,.119,green,'plate')
    const lo=1.431,hi=3.016
    d.print(s===1?25:24,0,lo,.093,3.133,hi-lo,tint(0xffedd9,1.131))
    for(const y of [lo,hi])d.bar(0,y,.11,w,.061,.096,brass,'bronze')
    d.bar(0,3.281,.071,3.128,.361,.128,navy,'plate')
    d.print(s>0?4:15,0,3.149,.144,2.131,.263,0xffde99)
    d.bar(0,.59,.062,w,.761,.212,0x432a24,'walnut')
    for(let j=-5;j<=5;j++){
      d.bar(j*.269,.532,.162,.225,.574,.044,walnut,'walnut')
      d.boss(j*.269,.531,.184,.037,copper,'bronze',6,.016)
    }
    for(const f of sides){
      const u=f*1.638
      d.bar(u,1.954,.131,.094,3.347,.158,copper,'bronze')
      for(const k of sides)d.bar(u+k*.054,2.112,.187,.026,2.64,.051,brass,'bronze')
      for(const y of [.423,.961,1.391,3.067,3.549])d.bar(u,y,.144,.247,.084,.222,bronze,'bronze')
      d.rod([u,3.499,.116],[u,3.728,.47],.029,copper,'bronze',6)
      d.rod([u,3.321,.121],[u,3.618,.483],.021,bronze,'bronze',5)
    }
    d.bar(0,3.719,.294,3.719,.159,.601,walnut,'walnut')
    d.bar(0,3.621,.489,3.341,.079,.111,brass,'bronze')
    d.bar(0,3.572,.493,2.736,.029,.063,pearl,'glass')
    d.bar(0,.923,.132,w+.087,.121,.39,walnut,'walnut')
    d.bar(0,.983,.146,w+.126,.061,.405,brass,'bronze')
    for(let k=-1;k<=1;k++){
      const x=1.003*k
      if(k===s){
        d.bar(x,1.151,.126,.666,.137,.071,iron,'plate')
        d.print(4,x,1.108,.167,.596,.104,pearl)
        d.column(x,1.0,.143,.037,.102,copper,'bronze',.017,6)
      }else valise(d,x,1.013,.071,k?.76:.826,k?.296:.341,k?0x592922:0xb47044,k?16:18)
    }
  })
}

function wicket(d,x){
  d.at(x,0,.379,0,()=>{
    d.bar(0,1.714,.012,3.289,3.079,.418,navy,'slate')
    d.bar(0,2.123,.221,2.994,2.017,.044,0xb4693f,'glass')
    d.bar(0,1.933,.263,2.63,1.496,.089,0x642422,'walnut')
    for(let i=-4;i<=4;i++)d.bar(i*.309,2.038,.328,.039,1.678,.041,copper,'bronze')
    for(const y of [1.619,2.152,2.654])d.bar(0,y,.329,2.894,.049,.082,bronze,'bronze')
    const P=a=>[.414*cos(a),1.432+.529*sin(a),.403]
    d.panel(0,1.213,.383,.841,.411,0x130d16,'plate')
    for(let i=0;i<14;i++){
      const a=i*TAU/28,b=(i+1)*TAU/28
      d.face([[0,1.321,.402],P(a),P(b)],0x130d16,'plate')
      d.rod(P(a),P(b),.038,brass,'bronze',6)
    }
    for(const s of sides){
      d.bar(s*.407,1.308,.402,.074,.324,.083,brass,'bronze')
      d.bar(s*1.361,1.641,.302,.142,2.779,.123,brass,'bronze')
      d.bar(s*1.506,1.664,.259,.082,2.994,.109,copper,'bronze')
      for(let j=0;j<7;j++)d.boss(s*1.35,.556+j*.373,.369,.043,navy,'plate',7)
      for(let j=0;j<3;j++)d.bar(s*(.537+j*.191),.701,.264,.163,.629,.033,walnut,'walnut')
    }
    d.bar(0,2.82,.362,1.826,.304,.057,green,'plate')
    d.print(4,0,2.714,.402,1.719,.211,pearl)
    d.bar(0,1.129,.219,3.033,.177,.552,walnut,'walnut')
    d.bar(0,1.166,.479,3.073,.047,.048,brass,'bronze')
    d.bar(0,3.208,.286,3.266,.11,.247,copper,'bronze')
    d.bar(0,3.161,.379,2.788,.042,.096,pearl,'bulb')
  })
}

export function bookings(ctx,d){
  d.at(178.793,0,72,-HALF,()=>{
    for(const s of sides){
      board(d,s*6.162,4.212,1.566,1.748,.887,s<0?25:24,s<0?24:25)
      d.bar(s*4.839,4.974,.379,7.711,.381,.277,ebony,'walnut')
      for(const y of [4.796,5.159])d.bar(s*4.894,y,.538,7.671,.041,.076,brass,'bronze')
      for(let j=0;j<27;j++)d.stud(s*(1.201+.279*j),4.981,.547,.033,j%4?amber:ice,j%4?1.063:1.741)
      ctx.nav.air(177.222,3.431,72+s*6.162,2.271,2.371,.474)
      ctx.glow(177.055,3.524,72+s*6.162,amber,1.7,.327)
    }
    d.front={s:-1,c:0,mid:d.batch('plate').i.length}
    for(const s of sides){
      reservation(d,s)
      wicket(d,s*7.728)
      ctx.nav.wall(178.116,.141,72+s*5.87,.504,3.54,7.218)
    }
  })
}
