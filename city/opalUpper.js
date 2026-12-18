import { HALF } from './draft.js'
import { wash } from './lapidary.js'
import { print } from './quarterEngraving.js'
import { pair, coal, iron, verdigris, brass, bronze, ivory, warm, jade, strut, relief } from './opalLine.js'

// Rise from behind the one-storey sheds on the quayside. Carry the fluted
// piers all the way down past their parapet. The offices below the hoarding
// have different blinds still pulled down and a staggered late shift.
function nightDesks(d,travel,half,top){
  const base=3.148,rows=travel?3:2,cols=travel?4:6,end=travel?13.462:9.555
  const pitch=(end-base)/rows,w=(2*half-4.175)/cols
  d.block(0,base,.044,2*half-.454,top-base-.184,.189,coal,'ashlar')
  for(let i=0;i<rows;i++){
    const y=base+pitch*i,h=pitch-1.125
    d.block(0,y+.309,.199,2*half-2.577,.221,.369,iron,'marble',.073)
    d.block(0,y+.428,.379,2*half-2.537,.041,.062,brass,'metal')
    for(let j=0;j<cols;j++){
      const x=(j-(cols-1)*.5)*w,lit=(3*j+5*i+cols)%7
      const hi=[0x4f696a,0xf0bd83,0xa4492e,0x1e374b,0xeca65c,0x233849,0xb57249][lit]
      const lo=lit===4||lit===1?0x723423:0x111725
      d.block(x,y+.574,.161,w-.116,h+.231,.174,iron,'marble')
      wash(d,x,y+.657,.262,w-.311,h,lo,hi)
      d.block(x,y+.597,.292,.058,h+.152,.076,coal,'metal')
      d.block(x,y+.561+h*.73,.283,w-.297,.067,.095,coal,'metal')
      if(lit===2||lit===4||lit===5){
        const count=lit===2?4:lit===5?9:2
        for(let k=0;k<count;k++)d.panel(x,y+.539+h-.115*k,.27,w-.319,.101,lit===4?0x74402d:0x2a212b,'shade')
      }
      const u=x-w*.5
      d.block(u,y+.124,.203,.113,pitch-.015,.232,bronze,'metal')
      d.block(x,y+.077,.243,w*.691,.147,.135,travel?bronze:verdigris,'metal')
    }
  }
  d.block(0,end-.079,.253,2*half-2.634,.152,.373,brass,'metal',.051)
}

// Two of the little river towers once protruded right through the street
// halls. Read the adjusted blocks from the water: chimney linings, a band
// of night offices, condenser tubes and a painted travel-office hoarding.
export function riverRooms(ctx,d,travel){
  const top=travel?21:15,half=travel?6:8,step=travel?7.695:9.219
  const hue=travel?warm:jade,side=travel?0x631931:0x19495d
  nightDesks(d,travel,half,top)
  for(const s of pair){
    const x=s*(half-.805)
    d.block(x,3.066,.077,1.123,top-2.191,.792,iron,'marble',.063)
    d.block(x,3.422,.477,.683,5.228,.113,bronze,'metal')
    for(let j=-1;j<=1;j++)d.block(x+j*.183,3.473,.533,.051,5.104,.057,brass,'metal')
    d.block(x,8.746,.118,1.288,.376,.918,iron,'marble',.087)
    d.block(x,8.977,.579,1.114,.048,.044,brass,'metal')
    for(let j=-1;j<=1;j++){
      const h=top-(j===0?.281:1.187)
      d.block(x+j*.253,9.384,.499,.174,h-9.373,.216,brass,'metal')
      d.panel(x+j*.253,h-1.072,.619,.078,.992,hue,'shade')
    }
    d.block(x,top+.721,-.036,1.29,.23,1.077,bronze,'metal',.066)
    d.column(x,top+.938,0,.313,.421,iron,'metal',.212,8)
    d.column(x,top+1.359,0,.173,.88,hue,'diffuser',.128,8)
    d.column(x,top+2.242,0,.194,.37,brass,'metal',.036,8)
    ctx.glow(...d.world(x,top+1.784,.106),hue,2.874,.259,'plate')
    for(const i of [0,1]){
      const u=x-s*(.713+i*.231)
      d.column(u,8.893,.184,.062,top-8.878,i?brass:bronze,'metal',.062,7)
      for(let k=1;k<4;k++)d.column(u,9.081+(top-9.081)*k/4,.184,.094,.108,brass,'metal',.094,7)
    }
  }
  const w=half*2-4.119,n=travel?5:7
  for(const y of [top-.448,top+.162,top+.866]){
    d.block(0,y,.164,half*2-.614,.136,.747,bronze,'metal',.066)
    d.block(0,y+.019,.527,half*2-.701,.041,.057,brass,'metal')
  }
  d.block(0,top-.046,.114,half*2-.649,.949,.379,iron,'marble')
  for(let i=0;i<n;i++){
    const x=w*((i+.5)/n-.5)
    d.block(x,top+.293,.267,w/n-.093,.546,.142,side,'metal')
    for(let j=-1;j<=1;j++)d.panel(x+j*.192,top+.381,.358,.068,.323,j===0?hue:brass,'shade')
  }
  if(travel){
    d.block(0,13.382,.107,w+.161,6.111,.578,coal,'marble',.067)
    print(d,'beacon',0,14.416,.41,w-.316,3.176)
    print(d,'seam',0,17.84,.414,w-.449,.947)
    print(d,'stream',0,13.696,.413,w-.321,.516,0x867c64)
    for(let j=-3;j<=3;j++){
      const x=j*1.106
      strut(d,[x,19.119,.163],[x,19.634,1.421],.036)
      d.block(x,19.433,1.424,.481,.172,.393,iron,'metal',.049)
      d.block(x,19.367,1.412,.386,.086,.338,ivory,'shade')
    }
    relief(ctx,d,0,13.386,.209,w+.174,6.321,.719)
  }else{
    for(let i=0;i<6;i++){
      const x=(i-2.5)*1.789
      d.block(x,9.443,.187,1.662,4.384,.471,iron,'marble',.061)
      wash(d,x,9.646,.437,1.399,3.992,i===2?0x141b29:0x71332f,i===2?0x2e5c63:0xf0be82)
      d.block(x,9.716,.463,.074,3.991,.087,bronze,'metal')
      for(const y of [10.686,12.635,13.011])
        d.block(x,y,.477,1.494,.061,.114,coal,'metal')
    }
    d.block(0,13.751,.253,12.93,.753,.646,iron,'metal')
    print(d,'reedwork',0,13.928,.603,11.295,.392,0xd4a276)
  }
  // The step-back on the right tower clears its original rooftop plant.
  const y=top+.03,wide=half-.513
  d.block(0,y,-1.517,wide*2,2.398,2.844,iron,'marble',.292)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*(wide*2-1.653)/n
    wash(d,x,y+1.083,-.077,(wide*2-1.813)/n-.196,1.022,i%4===2?0x281723:0x936454,i%4===2?verdigris:ivory)
    d.block(x,y+1.946,-.049,(wide*2-1.818)/n-.144,.047,.068,bronze,'metal')
    d.block(x,y+1.092,-.05,.047,.991,.062,bronze,'metal')
  }
  d.block(0,y+2.387,-1.473,wide*2+.37,.183,3.009,brass,'metal',.336)
  d.block(0,y+2.58,-1.488,wide*2+.226,.319,2.927,iron,'marble',.274)
  for(let j=-4;j<=4;j++){
    const x=j*(wide-.587)*.25
    d.column(x,y+2.912,-.472,.033,.874,bronze,'metal',.033,5)
  }
  for(const h of [3.283,3.762])strut(d,[.561-wide,y+h,-.472],[wide-.561,y+h,-.472],.03)
  for(const s of pair){
    d.at(s*(half-.034),0,-step,s*HALF,()=>{
      for(let j=-1;j<=1;j++){
        const x=j*step*.513
        d.block(x,8.941,.136,.414,top-8.478,.486,iron,'marble',.081)
        d.block(x,9.573,.374,.093,top-9.403,.052,brass,'metal')
      }
      d.block(0,top-.624,.061,step*1.751,.733,.672,iron,'marble',.057)
      print(d,'braid',0,top-.483,.411,step*1.655,.437,0xb08f6c)
    })
  }
  relief(ctx,d,0,y,-1.517,wide*2,2.963,2.844)
}
