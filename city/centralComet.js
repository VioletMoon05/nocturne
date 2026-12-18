import { sin, cos } from './draft.js'
import { wheel } from './movement.js'
import { print } from './terminalPrint.js'
import { arc, iron, gold, copper, cream, ink, brass, sides } from './terminalCraft.js'

// Pressed silver models of the new train and a lacquered setting sun.
// Each section of the projecting nose has its own return to the wall.
const ox=0x861f2e,scarlet=0xe74639,enamel=0x1a394d,bone=0xffe1a6,steel=0x9ea4aa
const pi=Math.PI
function nose(ctx,d) {
  const n=24
  const point=([h,w,z,r],i)=>{
    const a=(i/n-.5)*pi
    return [w*sin(a),h,z+r*cos(a)]
  }
  const rows=[
    [.333,1.81,1.326,2.283,ink],[.508,1.928,1.369,2.332,brass],
    [.606,1.903,1.369,2.294,iron],[1.636,1.747,1.466,2.091,ink],
    [1.851,1.74,1.403,2.201,scarlet],[2.103,1.726,1.417,2.218,ox],
    [2.173,1.718,1.446,2.226,bone],[2.421,1.713,1.432,2.221,scarlet],
    [2.553,1.746,1.475,2.248,bone],[2.736,1.681,1.504,2.118,brass],
    [3.863,1.543,1.432,1.927,steel],[4.092,1.456,1.336,1.866,steel],
    [4.381,1.296,1.263,1.824,bone],[4.564,1.161,1.146,1.641,enamel],
    [4.803,.887,1.057,1.385,iron],[5.195,.479,.882,1.117,enamel],
    [5.273,.345,.718,.922,brass]
  ]
  for(let k=1;k<rows.length;k++)for(let i=0;i<n;i++){
    const p=rows[k-1],q=rows[k]
    const a=point(p,i),b=point(p,i+1),c=point(q,i+1),e=point(q,i)
    d.face([a,b,c,e],q[4],k===6||k===8?'diffuser':'metal')
    if(k===3&&i%2===1)d.rod(a,e,.048,brass)
    if(i===0||i===n-1){
      const [l,h]=i===0?[a,e]:[c,b]
      d.face([l,h,[h[0],h[1],-.282],[l[0],l[1],-.282]],q[4],'metal')
    }
  }
  // Split cab windows and a short roof projecting forward of the fin.
  d.block(0,4.232,.689,3.083,1.172,1.481,enamel,'metal',.286)
  d.block(0,5.323,.791,3.361,.166,1.61,brass,'metal',.235)
  for(const j of sides){
    d.panel(j*.934,4.663,1.447,.744,.546,0xf2a147,'diffuser')
    d.panel(j*.934,4.691,1.465,.062,.57,ink,'metal')
    d.block(j*1.484,3.526,1.46,.204,1.217,.246,ox,'metal',.065)
    d.block(j*1.479,4.526,1.435,.295,.112,.326,brass,'metal',.071)
    for(const [i,c] of [ink,brass,scarlet].entries())
      wheel(d,1.486*j,4.194,1.764+.059*i,.233-.049*i,i===0?.521:.067,c,i===2?'lamp':'metal',16)
    stripFlank(d,j)
  }
  d.block(0,1.528,3.571,.109,2.933,.174,brass,'metal')
  d.rod([0,4.257,3.619],[0,5.416,1.608],.103,brass,'metal',9,.036)
  for(const [i,r] of [.763,.709,.635,.573,.492,.395].entries()){
    const z=3.834+.056*i
    wheel(d,0,3.347,z,r,i===0?.948:.061,[ink,gold,ox,bone,ink,cream][i],i===5?'lamp':'metal',32)
  }
  d.ball(0,3.347,4.101,.372,.372,.19,0xfff8d5,'lamp',22)
  ctx.glow(...d.world(0,3.347,4.363),0xffb164,5.413,.546,'railway')
  ctx.glow(...d.world(0,3.347,4.442),0xfff2ce,1.713,.643,'railway')
  d.block(0,1.151,3.633,1.331,.616,.153,brass,'metal',.062)
  d.block(0,1.197,3.702,1.242,.523,.076,ox,'metal')
  print(d,'27',0,1.224,3.752,1.173,.456)
  for(const j of sides){
    wheel(d,1.079*j,.862,3.696,.185,.586,ink,'metal',18)
    wheel(d,1.079*j,.862,3.768,.143,.084,copper,'metal',18)
    for(let i=0;i<4;i++){
      const y=2.924+.184*i
      d.rod([j*.732,y,3.291],[j*1.427,y-.073,2.364],.038,enamel)
    }
  }
}
function stripFlank(d,j) {
  for(let i=0;i<4;i++){
    // Slats over the running board turn into the rays along the edge.
    const a=[1.623*j,2.794+.191*i,1.613],b=[2.447*j,2.923+.294*i,1.138]
    d.rod(a,b,.074,brass,'metal',6,.019)
  }
}
function sunrise(d) {
  const point=(a,r,z)=>[4.28*cos(a)*r,1.534+5.763*sin(a)*r,z]
  d.block(0,.04,.217,8.821,2.348,.552,ink,'metal')
  for(let i=0;i<32;i++){
    const a=i*pi/32,b=(i+1)*pi/32
    const c=[0xe8a551,0xbc3336,0x861b32,0xab3440][i%4]
    d.face([point(a,.207,.529),point(a,1,.529),point(b,1,.529),point(b,.207,.529)],c,'diffuser')
    d.rod(point(a,.33,.573),point(a,1,.573),.032,i%3===0?brass:ox,'metal',5,.077)
  }
  for(const [i,r] of [1,1.036,1.082,1.118].entries())
    arc(d,0,1.534,.589,4.28*r,5.763*r,i%2?.048:.092,[ink,gold,copper,scarlet][i],i%2?'lamp':'metal',36)
  for(const j of sides)for(let i=0;i<5;i++){
    const z=1.337+.021*i,y=.731+.399*i,x=1.181*j
    const u=j*(4.318+.167*i),h=1.163+.646*i
    const a=[x,y,z],b=[u,h,z],c=[u+j*.348,h+.404,z],e=[x,y+.264,z],p=[x,y+.172,z+.09]
    d.face(j>0?[a,b,c,e]:[e,c,b,a],i%2?ox:scarlet,'diffuser')
    d.face(j>0?[e,c,p]:[p,c,e],i%2?brass:cream,'metal')
    d.rod(b,c,.048,brass)
    d.rod(a,b,.049,cream,i%2?'metal':'lamp',6,.026)
  }
}
export function speedway(ctx,d) {
  d.at(16.479,7.846,.134,0,()=>{
    sunrise(d)
    d.at(0,0,.232,-.274,()=>nose(ctx,d))
    const w=8.671
    d.block(0,-1.149,.919,w+.253,1.636,2.943,ink,'metal',.313)
    d.block(0,-1.012,2.413,w,.978,.139,ox,'metal',.056)
    print(d,'THE COMET',0,-.991,2.507,5.597,.947)
    d.block(-.492,.312,1.949,4.911,.196,4.392,ink,'metal',.693)
    for(const y of [-1.274,.189]) {
      d.block(0,y,1.135,w+.366,.178,2.8,brass,'metal',.122)
      d.panel(0,y+.07,2.552,w+.116,.079,cream,'diffuser')
    }
    for(let i=0;i<38;i++)d.ball((i-18.5)*.223,.068,2.409,.052,.053,.045,cream,'lamp',5)
    for(const j of sides){
      d.block(4.297*j,-1.115,2.327,.197,1.449,.359,brass,'metal',.046)
      for(let i=0;i<3;i++)
        d.panel(j*(3.364-.094*i),-.711+.164*i,2.527,.987-.349*i,.073,cream,'diffuser')
      d.chain([[j*3.561,.367,2.105],[j*2.176-.497,.339,3.756],[j*.304-.489,.333,4.194]],.087,copper)
    }
  })
  ctx.nav.air(...d.world(16.479,6.561,1.36),10.6,9.462,3.197)
  ctx.nav.air(...d.world(15.595,7.67,3.417),4.053,5.847,2.645)
}
