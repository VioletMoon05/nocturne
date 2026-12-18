import { HALF, TAU, cos, sin, BLUE, BRONZE } from './draft.js'

// A distant observer sees the dressing in silhouette through a second layer
// of glass. Keep the original openings, brass profiles and light positions,
// leaving the folded cloth, table settings and chandelier prisms indoors.
function window(d) {
  d.at(37.6,96,-48,HALF,()=>{
    const spring=2.099
    const arc=(i,x,y,z)=>[x*sin(i*Math.PI/32),spring+y*cos(i*Math.PI/32),z]
    const edge=[[-5.25,.056,0]],inner=[[-2.16,.084,0]]
    for(let j=-16;j<=16;j++) {
      const a=arc(j,5.25,4.983,0),b=arc(j+1,5.25,4.983,0)
      edge.push(a)
      inner.push(arc(j,2.16,2.19,.031))
      if(j<16)d.face([a,b,[b[0],8.675,0],[a[0],8.675,0]],0x121523,'shade')
      if(j%3===0)d.rod(a,inner.at(-1),.054,0x342124,'metal',4)
    }
    edge.push([5.25,.056,0])
    inner.push([2.16,.084,0])
    d.chain(edge,.193,0x312535,'metal',5)
    d.chain(inner,.087,0x583a2d,'metal',4)
    d.block(0,.006,0,10.713,.188,.432,BRONZE,'metal')
    for(const s of [-1,1]) {
      const end=s>0?10.82:11.63
      d.block(s*(5.25+end)*.5,0,-.008,end-5.25,8.674,.31,0x12121e,'metal')
      d.block(s*6.432,.01,.204,.98,7.656,.779,0x282136,'metal')
      d.block(s*2.161,.08,0,.117,6.412,.158,BRONZE,'metal')
      for(const u of [3.62,4.69])d.block(s*u,.147,.014,.063,1.949,.067,0x231828,'metal')
      for(const h of [1.154,2.086])d.block(s*3.705,h,.006,3.09,.069,.069,0x231828,'metal')
      for(let i=0;i<7;i++) {
        const x=8.934+(i-3)*.466
        d.rod([s*8.934,1.66,.171],[s*x,5.327-.446*Math.abs(i-3),.171],.041,0x6d4235,'metal',4)
      }
      d.column(7.873*s,0,1.377,.372,.773,0x171422,'metal',.49,7)
      for(let j=0;j<10;j++) {
        const a=j*2.369
        const x=7.873*s,v=1.377,h=2.694+.294*cos(j)
        d.face([[x,.72,v],[x+cos(a)*.518,h,v+sin(a)*.518],[x+cos(a),h-.48,v+sin(a)]],0x0b101b,'shade')
      }
    }
  })
}

function supper(d) {
  d.at(46,96,-48,0,()=>{
    for(const s of [-1,1]){
      const u=2.091*s
      d.column(2.411,.058,u,.465,.519,0x391425,'metal',.416,9)
      d.column(2.411,.573,u,.014,.268,0x945538,'metal',.022,5)
      d.column(2.411,.784,u,.102,.143,0xffcc79,'shade',.057,7)
      for(const [v,x] of [[2.352,1.737],[1.917,2.018],[2.873,2.025]]) {
        d.column(v,.011,x*s,.112,.358,0x21111c,'metal',.162,5)
      }
    }
    d.column(0,6.894,0,.119,1.825,BRONZE,'metal',.291,7)
    d.column(0,6.313,0,2.18,.545,0xce7836,'shade',2.18,16)
    d.column(0,6.22,0,2.21,.096,BRONZE,'metal',2.21,16)
    d.column(0,5.526,0,.451,.694,0xffbf68,'shade',1.873,16)
  })
  for(const [z,end,count,angle] of [[-58.596,58.911,5,0],[-36.658,53.798,4,Math.PI]]) {
    const w=(end-37.436)/count
    for(let j=0;j<count;j++)d.at(37.436+(j+.5)*w,96,z,angle,()=>{
      for(const s of [-1,1]){
        const fixed=[1.64*s,6.287,.341]
        d.face([fixed,[.61*s,6.287,.341],[1.332*s,2.697,.391],[1.64*s,2.697,.36]],0x370d21,'metal')
        d.face([[1.64*s,2.697,.361],[1.332*s,2.697,.391],[.691*s,.797,.347],[1.64*s,.797,.335]],0x401023,'metal')
      }
      if(j>0) {
        const u=angle===0?-w*.5:w*.5
        d.block(u,0,.362,.612,6.288,.51,0x19182a,'metal')
        d.column(u,2.068,.765,.134,.617,0xf3a651,'shade',.074,6)
      }
    })
  }
  d.at(58.372,96,-48,-HALF,()=>{
    d.panel(0,.05,0,17.947,7.789,0x2b1729,'metal')
    for(let j=0;j<16;j++) {
      const a=TAU*j/16,b=TAU*(j+1)/16
      d.face([[0,3.74,.078],[3.104*cos(a),3.74+3.104*sin(a),.081],
        [3.104*cos(b),3.74+3.104*sin(b),.081]],0x77412a,'shade')
    }
    for(let j=-3;j<=3;j++)d.block(j*.319,2.031,.109,.055,2.886,.036,0xc5864d,'shade')
    for(const s of [-1,1])for(const x of [5.254,9.712])d.column(s*x,2.071,.701,.114,.62,0xf4ab5e,'shade',.073,6)
  })
}

function promenade(d) {
  d.at(55.4,96,-24.442,0,()=>{
    d.block(0,-.694,0,3.841,.706,23.801,0x1a2546,'metal')
    for(const s of [-1,1]) {
      const u=s*1.789
      d.block(u,.939,0,.135,.063,23.912,0x382637,'metal')
      d.block(u,.131,0,.091,.041,23.912,BLUE,'metal')
      const truss=[]
      for(let i=-8;i<=8;i++) {
        const v=i*1.415,y=-1.17-3.23*(i/8)**2
        truss.push([u,y,v])
        d.rod([u,y,v],[u,.985,v],.063,BLUE,'metal',4)
        if(i<8)d.rod([u,y,v],[u,-.639,v+1.415],.053,0x304064,'metal',4)
      }
      d.chain(truss,.144,BLUE,'metal',4)
      for(let j=-2;j<=2;j++) {
        const v=j*4.317
        d.block(u,0,v,.245,1.15,.252,BLUE,'metal')
        d.column(u,1.159,v,.107,.388,0xffc16f,'shade',.082,5)
      }
    }
  })
}

export function distantBay(ctx,d) {
  window(d)
  supper(d)
  promenade(d)
}
