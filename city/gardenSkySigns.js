import { sin, cos, tint, TAU } from './draft.js'
import { enamel, glassDrop, cabochon } from './opalGlass.js'
import { lamp } from './ornament.js'
import { meridianScript } from './gardenCrown.js'

const gilt=0xe7b16d,brass=0xa46f42,umber=0x6b3c2b,pearl=0xffdeb1
const blue=0x121d38, green=0x258c95

// Mother-of-pearl stars in flush metal surrounds. Each point has one cold
// half and one warm half, so the motif holds up at both ends of the walk.
function star(d,x,y,z,r) {
  for(let i=0;i<8;i++){
    const pt=(j,l,u)=>[x+r*l*sin(j*TAU/8),y+r*l*cos(j*TAU/8),z+r*u]
    const m=pt(0,0,.29),tip=pt(i,i%2?.638:1,0)
    enamel(d,[pt(i-.5,.277,0),tip,m],[umber,gilt,tint(pearl,1.81)])
    enamel(d,[tip,pt(i+.5,.277,0),m],[tint(pearl,1.29),gilt,tint(pearl,2.26)])
  }
}

// A pierced half-dial at the west end of the Meridian.  The ellipse is
// visible from the balloon, too. Both faces have their own brass seat and
// the whole crown is supported by the existing stone lintel.
function moon(d,y,z,h) {
  const n=22,r=h*.449,b=y+.468*h
  const pt=(i,scale,offset)=>[r*scale*cos(i*Math.PI/n),b+r*scale*sin(i*Math.PI/n),z+offset]
  for(let s=-1;s<=1;s+=2)for(let i=0;i<n;i++){
    const p=(k,a,t)=>pt(s*k,a,t)
    const base=i%2?0x2a445e:0x223553
    enamel(d,[p(i,1.39,.005),p(i+1,1.39,.005),p(i+1,1.072,.008),p(i,1.072,.008)],
      [0x193045,base,i%2?0x347890:0x162333,i%2?0x774034:0x153842])
    enamel(d,[p(i,1.052,.015),p(i+1,1.052,.015),p(i+1,.962,.038),p(i,.962,.038)],
      [umber,gilt,pearl,gilt])
    const a=p(i,.952,.049),q=p(i+1,.952,.049)
    const wax=t=>[r*(.212+.72*cos(t*Math.PI/n)),b+r*.832*sin(s*t*Math.PI/n),z+.053]
    enamel(d,[a,q,wax(i+1),wax(i)],[tint(gilt,1.119),s<0?0x976447:pearl,tint(pearl,1.488),0xf9bc85])
    if(i%3===0&&i>0)d.rod(p(i,1.109,.023),p(i,1.298,.022),.009,gilt,'metal',4)
  }
  star(d,.297*r,b+.044*r,z+.05,r*.729)
  for(const s of [-1,1]) {
    const p=(t,r)=>[s*r*sin(t),b+r*cos(t),z]
    d.chain(Array.from({length:12},(_,i)=>p(2.36*i/11,h*.627)),.021,brass,'metal',5)
  }
}

function shoulders(d,x,y,depth) {
  for(const s of [-1,1]) {
    const p=(a,r)=>[s*(x-r*sin(a)),y-r*cos(a),depth]
    for(const r of [.416,.517,.826])d.chain(Array.from({length:10},(_,i)=>p(i*Math.PI/18,r)),r===.517?.026:.012,r===.517?gilt:brass,'metal',4)
    for(let j=0;j<=6;j++){
      const a=j*Math.PI/12
      d.rod(p(a,.446),p(a,j%2?.66:.823),j%2?.009:.017,j%2?brass:gilt,'metal',4)
    }
  }
}

export function lunarGate(ctx,d) {
  meridianScript(d,.461,4.395,.341)
  d.block(0,5.126,0,5.271,.063,.697,blue,'marble',.062)
  d.block(0,5.189,0,4.815,.043,.558,brass,'metal',.051)
  d.block(0,5.232,0,4.347,.082,.521,blue,'marble',.05)
  d.column(0,5.189,0,.301,1.134,blue,'marble',.294,12)
  d.rod([0,5.76,-.324],[0,5.76,.324],.695,blue,'metal',36,.695,true)
  shoulders(d,2.24,4.122,0)
  for(const side of [-1,1]){
    const x=side*2.274
    for(const [y,r,h,c] of [[3.861,.232,.076,brass],[4.041,.279,.034,gilt],[5.172,.191,.094,brass],[5.266,.166,.049,blue],[5.315,.134,.278,umber]]) {
      d.column(x,y,0,r,h,c,'metal',r*.92,8)
    }
    d.column(x,5.593,0,.09,.339,pearl,'lamp',.056,8)
    d.column(x,5.932,0,.083,.215,brass,'metal',.012,8)
    lamp(ctx,...d.world(x,5.775,0),0xffad6c,1.573,.284)
  }
  for(const yaw of [0,Math.PI])d.at(0,0,0,yaw,()=>{
    moon(d,5.236,.321,1.104)
    for(const y of [4.229,5.026])d.block(0,y,.353,4.986,.024,.032,gilt,'metal')
    for(const side of [-1,1]){
      const x=side*2.278
      d.block(x,1.338,.194,.117,2.728,.055,umber,'metal',.014)
      d.block(x,1.444,.23,.044,2.553,.032,0xce773c,'shade')
      for(let i=0;i<3;i++){
        const w=.23-.044*i
        d.block(side*(2.44+i*.069),4.44+i*.061,.369,.045,.387-i*.114,.054,gilt,'metal')
        d.block(x,3.784+i*.081,.239,w,.044,.049,gilt,'metal')
      }
      glassDrop(d,x,3.637,.235,.163,.362,0x8ddedc,green)
      for(let i=0;i<6;i++){
        const u=.59+i*.261,h=.689-.088*i
        if(yaw===0)d.block(side*u,5.295,0,.242,h,.338,blue,'metal',.03)
        d.block(side*u,5.311,.182,.09,h-.024,.053,brass,'metal',.014)
        d.block(side*u,5.318,.216,.041,h-.056,.029,i%2?0xef9c61:0x62c0c3,'shade')
      }
      for(let i=0;i<3;i++){
        const y=5.321+.102*i,r=1.421-.252*i
        d.block(side*(r*.5+.607),y,.233,r,.022,.022,gilt,'metal')
      }
    }
  })
  for(let j=-11;j<=11;j++){
    const x=j*.203
    d.column(x,4.078,0,.054,.049,brass,'metal',.067,7)
    d.ball(x,4.074,0,.039,.051,.039,pearl,'lamp',6)
  }
  ctx.nav.air(...d.world(0,4.11,0),.76,2.36,5.31)
}

// Interleaved parabolas leave an airy silhouette above the last crossing.
// The lead edge and both tails are folded into the sign at each end.
export function comet(ctx,d) {
  d.at(0,0,0,Math.PI,()=>meridianScript(d,.359,3.356,.153))
  d.block(0,3.981,0,2.98,.079,.184,brass,'metal',.039)
  for(const s of [-1,1]){
    d.block(1.847*s,3.86,0,.223,.475,.218,blue,'marble',.047)
    d.column(1.847*s,4.335,0,.109,.064,brass,'metal',.079,8)
    d.column(1.847*s,4.399,0,.058,.194,pearl,'lamp',.04,7)
    d.column(1.847*s,4.593,0,.055,.161,brass,'metal',.008,7)
    const p=t=>[s*(1.861-1.053*t),3.926+.615*t,0]
    d.rod(p(0),p(1),.021,brass,'metal',5)
  }
  for(let j=0;j<3;j++){
    const point=t=>[1.956*t,3.846+(.851-.112*j)*(1-t*t),0]
    const arc=Array.from({length:33},(_,i)=>point(i/16-1))
    d.chain(arc,j===0?.026:.013,j===1?brass:gilt,'metal',5)
    if(j===2)for(let i=-6;i<=6;i++){
      const [x,y,z]=point(i*.137)
      d.rod([x,4.022,z],[x,y+.173,z],.013,brass,'metal',5)
    }
  }
  d.rod([0,4.41,-.135],[0,4.41,.135],.402,blue,'metal',24,.402,true)
  for(const yaw of [0,Math.PI])d.at(0,0,0,yaw,()=>{
    star(d,0,4.404,.137,.531)
    const sweep=(t,r)=>[1.113*cos(TAU*t)+.077*sin(TAU*t),4.396+.185*sin(TAU*t)+r*.228*cos(TAU*t),.238+.137*sin(TAU*t)]
    for(const s of [-1,1]){
      d.chain(Array.from({length:35},(_,j)=>sweep(j/34,s)),.012,s>0?gilt:brass,'metal',5)
      const p=sweep(s===1?.092:.311,s)
      d.ball(...p,.068,.071,.069,s===1?0x73dbde:pearl,'shade',8)
      d.block(s*1.906,3.358,.153,.027,.363,.021,brass,'metal')
      for(let j=0;j<3;j++){
        const x=s*(1.869+(j-1)*.057)
        d.block(x,1.659+.173*j,.115,.019,1.497-.173*j,.022,j===1?0xc49168:gilt,j===1?'lamp':'metal')
      }
      glassDrop(d,s*1.868,2.802,.131,.158,.371,0x7dcccc,0x125453)
      cabochon(d,s*1.868,3.094,.164,.099,.104,gilt,pearl,umber,10)
    }
  })
  ctx.nav.air(...d.world(0,3.21,0),.76,1.756,4.173)
}
