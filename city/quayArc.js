import { TAU, cos, sin } from './draft.js'
import { enamel, aureole, glassDrop } from './opalGlass.js'
import { anthemion, brass, bronze, gold, night, pearl, sides, lantern, curve, jade, blue, overhead } from './quayCraft.js'
import { nameplate, pierFlame, casework, spill, gildedLamella, curbLight } from './quayShops.js'
import { flowerBox, garland } from './quayBouquets.js'

const azure=0x48bdbd,viridian=0x1a5e52,sapphire=0x214384,honey=0xffb36d

function star(d,x,y,z,r,c) {
  const p=(j,v,w)=>[x+r*v*sin(TAU*j/10),y+r*v*cos(TAU*j/10),z+w*r]
  for(let j=0;j<10;j++){
    const m=p(0,0,.358),a=p(j,.36,0),b=p(j+.5,j%2===0?.781:1,.018),e=p(j+1,.36,0)
    enamel(d,[a,b,m],[night,c,brass])
    enamel(d,[m,b,e],[pearl,c,sapphire])
  }
}

function mount(ctx,d,flower,s) {
  const c=flower?0x85d4ba:honey
  const x=3.05*s
  const t1=flower?viridian:sapphire
  for(const [h,r,w,k,t,c] of [[4.316,.497,.631,.626,.817,night],[4.737,.538,.149,.721,.992,bronze],
    [4.883,.721,.119,.949,1.278,brass],[5.012,.977,.331,1.171,1.896,blue],
    [5.349,1.13,.091,1.236,2.167,brass],[5.442,1.093,.237,1.076,2.156,night]]) {
    d.block(x,h,r,k,w,t,c,'metal',.065)
  }
  const p=(t,v,k=0)=>[s*(2.115+t*5.397),5.458+v+2.636*Math.pow(1-t,2.357),.647+k]
  for(let i=0;i<18;i++){
    const a=i/18,b=(i+1)/18
    enamel(d,[p(a,0),p(b,0),p(b,.497),p(a,.497)],[night,t1,night,0x1c2637])
    d.rod(p(a,0,.044),p(b,0,.044),.066,bronze,'metal',6)
    d.rod(p(a,.494,.018),p(b,.494,.018),.045,brass,'metal',5)
    const m=p((a+b)*.5,.456,.066)
    enamel(d,[p(a,.136,.066),p(b,.136,.066),m],[jade,i%2?gold:brass,c])
  }
  // A curved iron shoe leads the actual bridge rib down into the wall.
  const curvePoint=t=>[x-s*.818*t,5.484+1.171*t*t,.874+t*1.181]
  d.chain(curve(12,curvePoint),.108,bronze,'metal',7)
  d.rod([x,5.431,.916],p(.164,.067),.084,bronze,'metal',5)
  d.rod([x,4.781,.422],[x,5.147,1.714],.047,brass,'metal',5)
  d.rod([x,4.33,.344],[x,5.114,1.998],.044,brass,'metal',5)
  d.rod([x,4.914,1.337],[x,4.132,1.337],.036,bronze,'metal',6)
  lantern(ctx,d,x,4.156,1.337,.253,c)
  d.block(s*7.42,5.323,.448,.67,.857,.817,night,'marble',.107)
  if(flower)anthemion(d,s*7.42,5.38,.911,.571,0xffa264)
  else star(d,s*7.421,5.777,.866,.488,honey)
  overhead(ctx,d,x,3.639,.972,1.302,1.996,2.164)
  overhead(ctx,d,4.811*s,5.326,.433,5.73,.769,.911)
}

function shoulder(ctx,d,flower,s) {
  const c=flower?0xff9a6a:0xa8dfec
  const trim=flower?viridian:sapphire
  const x=s*3.016
  for(let k=0;k<3;k++){
    const w=(k+1.5)*3.016*s
    casework(d,w,7,trim)
    if(flower&&k!==1)flowerBox(d,w,7,k===2,18+k+11*s)
    else if(!flower){
      const h=4.324
      const r=k===1?.619:.432
      for(let j=-1;j<=1;j++)star(d,w+j*.682,h+.32-.227*Math.abs(j),.349,r*(j===0?1:.411),j===0?pearl:c)
    }
    curbLight(d,w,.443,3.117,c,.91)
    d.rod([w,3.213,.443],[w,3.757,.443],.017,brass,'metal',5)
  }
  d.block(x,.124,.243,.473,.353,.339,night,'marble',.057)
  d.block(x,.471,.236,.515,.058,.372,brass,'metal',.049)
  d.block(x,3.486,.247,.502,.461,.364,night,'metal',.076)
  pierFlame(ctx,d,x,2.047,.182,c,1.152)
  for(const j of [-1,1])d.rod([x+.166*j,.556,.378],[x+.166*j,3.832,.378],.019,bronze,'metal',4)
  if(flower){
    garland(d,s*7.381,5.232,.568,7.53,770+23*s)
    nameplate(d,s<0?0:21,s*7.4,4.213,.851,2.426)
  }else{
    const arc=j=>[s*7.445+3.999*cos(j*Math.PI/30),5.191-.723*sin(j*Math.PI/30),.391]
    d.chain(curve(30,t=>arc(t*30)),.028,brass,'metal',5)
    for(let j=1;j<30;j++){
      const [u,h,z]=arc(j)
      glassDrop(d,u,h+.098,z+.021,.078,.189,j%3?c:honey,night)
      if(j%4===1){
        d.rod([u,h,z],[u,h-.296,z],.011,brass,'metal',4)
        star(d,u,h-.399,z,.126,honey)
      }
    }
    nameplate(d,s<0?1:9,s*7.534,5.047,.699,2.809)
  }
  const u=10.778*s
  d.block(u,6.268,.648,.559,.163,1.368,bronze,'metal',.051)
  d.rod([u,5.558,.313],[u,6.337,1.307],.047,brass,'metal',6)
  d.rod([u,5.67,1.149],[u,6.346,1.149],.031,brass,'metal',5)
  lantern(ctx,d,u,5.533,1.149,.177,c)
  spill(d,u,1.154,4.652,3.474,c,.097)
  aureole(d,u,5.681,.711,1.83,3.263,c,.161)
}

function ends(ctx,d,detail,flower){
  for(const s of sides){
    if(detail)shoulder(ctx,d,flower,s)
    else mount(ctx,d,flower,s)
  }
  if(!detail)return
  d.block(0,3.772,.432,5.541,.083,.78,night,'marble',.057)
  d.block(0,3.861,.329,5.436,.047,.658,brass,'metal',.028)
  d.block(0,4.972,.391,5.584,.109,.739,bronze,'metal',.041)
  gildedLamella(d,0,5.087,.459,5.035,.297,23,flower?0xff8267:azure)
  for(let i=-9;i<=9;i++){
    const x=i*.281
    d.column(x,3.716,.703,.036,.061,i%3?pearl:0xffb25c,'shade',.041,6)
  }
  for(const s of sides) {
    for(const v of [4.043,4.895])d.panel(1.623*s,v,.426,1.651,.021,brass,'shade')
    if(flower)anthemion(d,2.428*s,4.334,.975,.274,0xff9f72)
    else star(d,2.455*s,4.472,.957,.244,honey)
  }
  spill(d,0,1.113,5.729,4.449,honey,.112)
  aureole(d,0,3.615,.752,5.762,1.883,honey,.057)
}
export function fleurs(ctx,d,detail){ends(ctx,d,detail,true)}
export function etoile(ctx,d,detail){ends(ctx,d,detail,false)}
