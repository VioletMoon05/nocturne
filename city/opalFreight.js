import { sin, random } from './draft.js'
import { pair, coal, iron, brass, gold, bronze, warm, jade, port } from './opalLine.js'
import { lamp } from './ornament.js'
import { hoop, wheel } from './movement.js'

const pine=0xae733f,linen=0xc4a17c,steel=0x36425a,teal=0x245358
function ticket(d,label,x,y,z,w,h,tint){
  d.panel(x,y,z,w,h,tint,'etched',d.materials.etchedUV[label])
}
function roll(d,x,y,z,id){
  // Rolled steel awaiting the coastal service. The polished lip is
  // open at both ends and its inner return is almost black.
  const r=.224-.021*id
  for(const h of [.081,.031,-.023]){
    hoop(d,x,y,z+h,r,.061,bronze,'metal',15)
    hoop(d,x,y,z+h+.009,r*.744,.038,coal,'metal',15)
  }
  for(let i=0;i<4;i++){
    d.rod([x,y,z-.117-.173*i],[x,y,z-.27-.173*i],r+.017,i%2?bronze:steel,'metal',13)
  }
}

function mailBag(d,x,y,z,stamped){
  d.at(x,y,z,.103*x,()=>{
    d.block(0,0,0,.483,.299,.356,stamped?teal:linen,'brocade',.041)
    for(const e of pair)d.block(e*.18,0,0,.018,.311,.364,brass,'metal')
    ticket(d,stamped?'post':'cargo',0,.083,.182,.226,.122,0xb7987f)
  })
}

function trolley(d,post,s){
  const x=s*3.198
  d.at(x,.018,-1.816,-s*.091,()=>{
    for(const j of pair)for(const a of pair){
      const z=j*.46,u=a*1.192
      d.block(u,.173,z,.21,.346,.074,bronze,'metal')
      wheel(d,u,.211,z,.197,.083,iron,'metal',12)
      hoop(d,u,.211,z+.053,.119,.033,brass,'metal',10)
    }
    d.block(0,.407,0,3.446,.181,1.193,pine,'walnut',.037)
    d.block(0,.413,.598,3.456,.077,.067,bronze,'metal',.019)
    for(const t of pair){
      const x=1.573*t
      d.block(x,.487,-.426,.113,3.397,.121,bronze,'metal')
      d.rod([x,3.858,-.436],[x,3.858,.758],.06,brass,'metal',7)
      d.rod([x,3.851,.678],[x,3.257,-.417],.033,brass,'metal',5)
    }
    d.block(0,3.831,.133,3.324,.128,1.328,iron,'metal',.049)
    d.block(0,3.769,.61,2.101,.08,.215,post?0xcce9b9:0xf4be6e,'shade')
    d.block(0,.571,-.487,3.121,3.286,.134,0x621736,'walnut')
    for(const j of [-1,0,1]){
      const x=j*.974
      d.block(x,.763,-.346,.868,2.846,.041,post?0x965942:0x63514d,'shade')
      for(const y of [1.452,2.218,2.783,3.362])d.block(x,y,-.301,.878,.047,.062,iron,'metal')
    }
    if(post){
      for(const j of [-1,0,1]){
        const x=j*.986
        d.block(x-.486,.572,.043,.081,2.432,1.051,bronze,'metal')
        for(let i=0;i<3;i++){
          const y=.584+i*.549
          if(i>0)d.block(x,y,.036,.933,.046,1.018,pine,'walnut')
          mailBag(d,x-.247,y+.043,.24,(i+j+s)%2)
          if(i!==1||j!==s)mailBag(d,x+.232,y+.043,.232,(i+j-s+1)%2)
        }
      }
      d.block(1.479,.572,.043,.081,2.432,1.051,bronze,'metal')
      d.block(0,2.225,.041,3.111,.093,1.064,pine,'walnut')
      for(let j=-4;j<=4;j++){
        const x=j*.323
        d.column(x,2.3,.121,.115,.462+.247*sin(j),j%2?linen:teal,'brocade',.119,9)
      }
    }else if(s<0){
      const rand=random(323)
      for(let i=0;i<3;i++)for(let j=0;j<4-i;j++){
        const x=(j-(3-i)/2)*.631
        d.at(x,.589+i*.437,.04,rand()*.086,()=>{
          d.block(0,.003,0,.611,.421,.791,rand()>.5?pine:linen,'walnut')
          for(const j of pair){
            d.block(.238*j,.001,0,.029,.43,.823,bronze,'metal')
            d.block(0,.189+.169*j,.401,.616,.033,.033,bronze,'metal')
          }
          ticket(d,'cargo',0,.131,.402,.314,.169,0xb09772)
        })
      }
      d.block(0,1.943,.011,2.769,.076,.997,pine,'walnut')
      for(let j=-2;j<=2;j++)roll(d,.49*j,2.267,.401,Math.abs(j%2))
    }else{
      for(let j=-3;j<=3;j++)d.block(j*.414,.571,.414,.401,.711,.186,0x60312a,'walnut')
      d.block(0,1.247,.329,3.201,.099,.798,bronze,'metal',.034)
      d.block(0,1.37,-.246,2.446,1.973,.093,teal,'marble')
      ticket(d,'tide',0,1.43,-.178,2.299,1.823,0xe4c5a1)
      d.column(-.923,1.324,.151,.213,.154,gold,'metal',.219,12)
      for(let j=0;j<4;j++)d.block(.686+j*.013,1.348+j*.081,.21,.449,.08,.368,j%2?port:bronze,'hide')
    }
  })
}

// Retain the old retractable grille as the first of three layers. The
// wicket catches street light, freight sits under the shed's own lamps.
export function cargo(ctx,d,post){
  const c=post?jade:warm
  for(const s of pair){
    trolley(d,post,s)
    const x=s*3.202
    lamp(ctx,...d.world(x,3.536,-.926),c,2.711,.171,4.391,1.953,'plate')
    d.block(x,.243,.161,5.711,.067,.114,brass,'metal')
    d.block(x,.391,.136,5.711,.026,.077,bronze,'metal')
    for(const y of [.614,2.623,3.047])d.block(x,y,.104,5.721,.043,.071,brass,'metal')
    for(let j=1;j<6;j++){
      const u=s*j*1.052
      wheel(d,u,1.678,.073,.078,.094,brass,'metal',8)
      wheel(d,u,1.678,.121,.035,.023,iron,'metal',6)
      for(const y of [.61,2.62])d.ball(u,y,.151,.032,.041,.027,bronze,'metal',5)
    }
    // Counterweight chains and saddles above the grille.
    const lift=s*1.195
    for(let i=0;i<13;i++){
      const y=3.264+i*.209
      if(i%2===0)hoop(d,lift,y,.252,.111,.026,brass,'metal',9)
      else d.rod([lift,y-.144,.261],[lift,y+.144,.261],.019,bronze,'metal',5)
    }
    d.rod([lift,5.812,.261],[lift,6.372,.177],.036,bronze,'metal',6)
    d.block(s*.131,.108,.109,.141,3.09,.218,iron,'metal',.024)
    d.block(s*.127,.244,.23,.042,2.664,.065,brass,'metal')
    d.block(s*.203,1.062,.299,.087,.687,.061,bronze,'metal')
    for(const y of [1.131,1.69])d.rod([s*.21,y,.267],[s*.21,y,.463],.027,brass,'metal',7)
    d.column(s*.21,1.064,.447,.028,.705,gold,'metal',.027,8)
  }
  d.block(0,2.439,.211,2.74,.797,.135,post?teal:port,'marble',.025)
  for(const y of [2.479,3.161])d.block(0,y,.308,2.728,.037,.09,brass,'metal')
  ticket(d,post?'receiving':'freight',0,2.527,.299,2.514,.623,0xf9d8ae)
  for(const j of [-1,0,1]){
    const x=j*.891
    d.rod([x,3.111,.197],[x,3.416,.547],.027,brass,'metal',6)
    d.block(x,3.374,.586,.534,.069,.183,bronze,'metal',.028)
    d.block(x,3.339,.571,.451,.047,.141,c,'shade')
  }
}
