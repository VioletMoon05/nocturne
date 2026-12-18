import { ShapeUtils, Vector2 } from 'three'
import { TAU, sin, cos, tint } from './draft.js'
import { contour } from './royaleMuse.js'
import { paint } from './lapidary.js'

const black=0x0a0c1b, navy=0x112740, silk=0x365672, plum=0x3d172f
const ruby=0xdc1d34, wine=0x8e1530, rose=0xff6147
const copper=0xba7048, bronzed=0x673c33, gold=0xffb354, ivory=0xffe2aa
const pearl=0xfff1d1, amber=0xef8539, ochre=0xc86033
const opal=0x9af4df, emerald=0x0c856d, ash=0x8c8199
const sides=[-1,1], metal='metal',glaze='shade'

function oval(x,y,a,b,n=16){
  return Array.from({length:n},(_,i)=>[x+a*cos(TAU*i/n),y+b*sin(TAU*i/n)])
}

// Marlowe's summer edition, a companion to the winter dinner suit over
// on Orchard. The hat, face and glove are separate reliefs with their
// own returns, cut on a hundred-and-twenty by ninety-six division grid.
function cloche(d){
  const point=([x,y],z)=>[(x-60)*.055,6.853+(96-y)*.055,1.126+z]
  function cell(depth,color,points,back=0,edge=bronzed){
    if(points.length>2&&points[0][0]===points.at(-1)[0]&&points[0][1]===points.at(-1)[1])points.pop()
    const path=points.map(([x,y])=>new Vector2(x,-y))
    const front=points.map(p=>point(p,depth))
    const colors=points.map(([x,y])=>typeof color==='function'?color(x,y):color)
    for(const tri of ShapeUtils.triangulateShape(path,[]))
      paint(d,tri.map(k=>front[k]),tri.map(k=>colors[k]),glaze)
    if(!back)return
    const reverse=ShapeUtils.isClockWise(path)
    const rear=points.map(p=>point(p,back))
    for(let i=0;i<path.length;i++){
      const j=(i+1)%path.length
      const ps=[rear[i],rear[j],front[j],front[i]],cs=[black,black,edge,edge]
      paint(d,reverse?ps.reverse():ps,reverse?cs.reverse():cs,glaze)
    }
  }
  const lacquer=(x,y)=>y<18?rose:y>41?wine:ruby
  const honey=(x,y)=>x>71?tint(ivory,1.07):x<49?ochre:y>56?amber:gold
  const glove=(x,y)=>y>60?ash:x<108?pearl:ivory
  const sky=(x,y)=>y<30?navy:y>73?plum:silk
  const shine=(x,y)=>x>66?pearl:gold
  cell(.028,sky,[[0,0],[120,0],[120,96],[0,96]])
  // A sunset in smoke glass. The lower bands break into the streaks
  // behind her raised glove, visible at a very shallow angle down Star.
  cell(.049,(x,y)=>y>60?ruby:y<19?ivory:amber,oval(67,46,45,45,54),.021,ochre)
  for(let i=0;i<8;i++){
    const h=11+9.24*i
    cell(.065,i===0?bronzed:plum,[[119,h],[119,h+1+i*.713],[60,h+.313]])
    cell(.072,i<2?gold:rose,[[2,h+4],[2,h+6.218],[45,h+4.821]])
  }
  // Waves of hair and the turn of the neck.
  cell(.123,black,contour([25,37],[44,23],[68,35],[69,61,48,74,28,73],
    [18,70,22,65,13,63],[27,60,22,56,19,51],[21,48]),.059)
  cell(.151,honey,contour([43,43],[69,50],[68,68,77,78,90,88],[52,94],[20,76],[45,72,51,57,43,43]),.098,ochre)
  cell(.179,ochre,contour([48,50],[66,55],[60,70,48,72,38,75],[47,68,49,59,48,50]))
  cell(.208,honey,contour([45,40],[66,22],[72,29,76,31,76.1,35.1],
    [76.2,37.6,81.1,38.6,85.1,40.2],[86.1,41,82,42.2,81,43],
    [82.2,45.1],[85.3,45.5],[85.4,46,83,47.2,83,47.9],[85.8,49.9,83.7,50.9],
    [83.2,51.8,85.6,54.1,84.6,55.2],[83.7,57.8,74.8,59.4,68.2,59.1],
    [61,59.1,54,55,49,52]),.115,amber)
  cell(.223,amber,contour([50,42],[75,29],[76,35.6],[70.2,35.8,68.4,41,60,42.8],
    [54,46,54,52,56.7,56.2],[47.5,48]))
  cell(.242,rose,contour([54.8,46.9],[56.4,41.8,62.9,40.5,69.1,41.2],[64.4,43.6,59.7,50.3,54.8,46.9]))
  cell(.237,black,contour([60.5,39],[64.9,33.4,69,31.8,73.5,33.8],[67.4,33.2,66,36.3,60.5,39]))
  cell(.25,plum,contour([64,41],[68,37,70,35,75.7,36.4],[73.1,38.5,70.9,41.9,65.7,40.2]))
  cell(.261,pearl,contour([66.5,39.9],[68.3,38.8,70.7,38,73,37.9],[72.4,39.4,71.4,40.4,66.5,39.9]))
  cell(.271,black,oval(70.5,38.9,1,1.4))
  cell(.284,pearl,oval(70.8,38.36,.264,.251,8))
  cell(.245,ochre,[[76.3,42],[82,42.1],[79,43.1]])
  cell(.287,ruby,contour([76,48.6],[78.9,47.6,79.6,45.3,81.7,45.4],[83,46.1],[85.4,45.3],
    [85.8,45.9,83,47.3,83,47.9],[86.1,50.6,83.3,50.6],[81.1,51.3,79,48.1,76,48.6]))
  cell(.298,rose,contour([78.6,48.6],[82.2,48.1],[84.5,48.6,83.4,49.7,81.2,49.2]))
  cell(.301,plum,contour([76,48.5],[80.7,47,81.9,47.6,84.2,47.1],[82.5,48.6,81,48,76,48.5]))
  cell(.232,ochre,contour([61.8,45.4],[64.3,43.6,68.7,42.9,71.2,43.1],[69.8,44.2,64.4,46.3,61.8,45.4]))
  // A raised wing of the wrap lifts from the back of the coat.
  cell(.292,navy,contour([0,96],[0,73],[10,65,26,84,35,64],[32,79,73,73,73,65],[76,80,99,76,110,96]),.125,silk)
  cell(.313,silk,contour([6,96],[11,82,33,85,35,69],[39,75],[39,92,62,90,72,96]))
  cell(.33,opal,contour([10,94],[20,85,31,88,35.8,75.1],[38,74.1,39,87,10,94]))
  cell(.357,emerald,contour([36,70],[45,79,65,69,74,64],[68,71,41,93,36,70]),.315)
  cell(.383,opal,contour([37,70.8],[40,77,64,71,74,64],[62,74,41,80,37,70.8]))
  cell(.372,silk,contour([69,71],[75,68],[79,78,96,77,103,94],[86,80,83,89,69,71]))
  // Raised crimson crown, grosgrain and the sweeping underside.
  cell(.318,plum,contour([8,71],[19,42,68,4,99,14],[102,16,92,22,78,27],[60,34,40,77,8,71]),.113,wine)
  cell(.338,black,contour([11,68],[27,41,70,18,98,15],[80,25,68,23,54,42],[45,52,34,72,11,68]))
  cell(.346,plum,contour([14,68],[46,58,46,37,91,17],[65,23,53,60,14,68]))
  cell(.363,lacquer,contour([16,58],[5,30,19,14,32,9],[50,2,63,12,74,25],[38,63]),.19,ruby)
  cell(.382,rose,contour([14,44],[12,26,27,8,42,10],[34,14,21,16,14,44]))
  cell(.407,wine,contour([37,9],[53,5,64,14,74,25],[47,47],[52,29,50,12,37,9]))
  cell(.431,navy,contour([13.3,45],[28,26,59,16,66,16.9],[73,23],[46,36,34,52,16.7,58]))
  cell(.446,ivory,contour([13,46],[22,34,47,17,67,17],[51,19,27,32,14,47]))
  cell(.47,ruby,contour([4,70],[12,43,63,13,101,12],[104,14,99,16,92,16],
    [55,22,46,45,17,67],[10,72,5,73,4,70]),.26,wine)
  cell(.483,rose,contour([5,70],[14,44,54,18,86,14],[51,23,30,42,5,70]))
  cell(.497,shine,contour([6,69],[21,35,60,13,101,12],[65,17,27,32,6,69]))
  // Ribbon knot, with the only emerald joining hat to coat.
  for(const [r,c,z] of [[9,black,.505],[7.94,gold,.527],[6.68,black,.54],[5.725,emerald,.553],[3.821,opal,.57]])
    cell(z,c,oval(31,36,r,.82*r),z-.028,bronzed)
  cell(.582,pearl,[[26,36],[30.8,35],[31,32],[31.6,35],[35,36],[31.5,36.4],[31,39],[30,36.4]])
  // Long drop earring hangs free of the curls.
  for(const [u,v,r] of [[48,47,3.1],[48.4,51.8,1.11],[48.8,54.8,.82],[49.1,57.35,.7]]){
    cell(.505,gold,oval(u,v,r,r),.41)
    cell(.523,pearl,oval(u,v,r*.697,r*.683))
  }
  cell(.543,gold,contour([49.2,58.7],[51.1,62.5,54,68,49.9,68.1],[45.3,68.5,48.4,62.3,49.2,58.7]),.475)
  cell(.564,opal,contour([49.2,60.3],[51.4,64.1,51.7,66.7,49.8,66.9],[47.3,67,47.7,64.3,49.2,60.3]))
  // Ivory silk glove pinches the rolled edge of the brim.
  cell(.608,glove,contour([115,96],[103,96],[112,73,113,65,107,47],[99,39,95,31,94,27],
    [91,25,87,23,87,22.1],[87.5,20.7,92.9,21.7,97.7,24.9],[99,21.6,99.1,17.3,98.5,16.2],
    [95.3,15.3,92,15.6,91.9,14.3],[91.4,12,96.8,12,100.6,13.5],[102.4,15.7,103,19,104,21],
    [103.2,16.1,101.4,12.5,100,11.9],[95,10.9,93,8.6,95.9,8.3],[100.4,8.3,103.2,9.5,104.1,11.3],
    [106,15],[104,9,105,6.1,106.3,8.1],[111,23,109.1,28.8,110.4,37.3],
    [117.7,47,121,59,119,71]),.247,amber)
  cell(.629,ash,contour([103,96],[111.5,72,112,63,107,47],[102,41,97,33,96.5,31.1],
    [117,50,118.6,69,108,96]))
  cell(.64,ash,contour([98.1,27],[98.3,25,101,21.7,99.2,17.1],[102,20,99.8,24.8,98.1,27]))
  cell(.645,ash,contour([107.3,40],[104.8,36,101.5,32.6,101.1,26.4],[103,33.8,110.2,38,107.3,40]))
  cell(.65,navy,contour([104.2,43.9],[110,43,112,39,112.1,36],[116,42.2],[114,46,109,48.1,107.2,48.1]),.58)
  for(let i=0;i<5;i++)cell(.673,i===2?opal:gold,oval(107.6+1.47*i,45.5-.69*i-.112*i*i,.88,1.051,10))
}

// The upper glass is carried on two angles, clear of both the lower
// transoms and the returns of the arched windows. The strips on each
// side are folded reflectors, not a second set of light sources.
function surround(ctx,d){
  const rail=(x,y,z,w,h,l,c)=>d.block(x,y,z,w,h,l,c,metal,.038)
  const leaf=(p,c)=>paint(d,p,c,glaze)
  for(const s of sides){
    for(const y of [6.707,9.315,11.92]){
      rail(s*2.727,y,.363,.159,.127,1.321,black)
      d.rod([s*2.727,y+.847,-.091],[s*2.727,y+.052,.857],.053,bronzed,metal,6)
    }
    const x=s*3.496
    rail(x,6.689,1.043,.388,5.601,.333,navy)
    rail(x,6.767,1.191,.254,5.464,.217,copper)
    rail(x,6.859,1.306,.164,5.281,.137,black)
    d.panel(x,6.967,1.387,.049,5.095,opal,glaze)
    for(let i=0;i<3;i++){
      const u=s*(3.748+.126*i)
      const y=6.673+.218*i
      rail(u,y,1.055,.087,12.37-y-.317*i,.288,[copper,black,bronzed][i])
      rail(u,y+.088,1.202,.039,12.082-y-.296*i,.061,copper)
    }
    for(let i=0;i<6;i++){
      const p=(x,y,z)=>[x*s,y,z]
      const h=7.713+i*.691,k=4.69+.643*i
      const a=p(3.895,h,.992),b=p(k,h+.489,.774)
      const e=p(k-.263,h+.192,.862),q=p(3.942,h-.314,.964)
      const mid=p(4.129+.247*i,h+.057,1.264)
      leaf([a,b,mid],[black,ivory,copper])
      leaf([mid,b,e],[bronzed,gold,bronzed])
      leaf([a,mid,q],[silk,opal,navy])
      leaf([q,mid,e],[black,emerald,navy])
      d.rod(a,b,.034,copper,metal,6)
      d.rod(b,e,.028,bronzed,metal,5)
      const t=p(5.237+.442*i,h+.102,.972)
      if(i>1)d.rod([t[0],t[1],-.11],t,.05,black,metal,5)
    }
    // Crowning steps, mitred ends tipped with engraved studs.
    for(const y of [6.693,12.26]){
      for(let j=0;j<3;j++){
        const u=s*(3.504+.035*j),t=y+.098*(j-1)
        rail(u,t,1.173,.781-.146*Math.abs(j-1),.086,.477,bronzed)
        d.rod([u,t+.047,1.397],[u,t+.047,1.483],.049,gold,metal,7,.028,true)
      }
    }
  }
  rail(0,6.773,.963,6.726,5.493,.347,black)
  for(const [h,w,z,l,c] of [
    [6.504,7.928,1.142,.134,bronzed],[6.641,8.103,1.217,.109,navy],
    [6.748,7.992,1.246,.076,copper],[12.187,7.714,1.18,.117,copper],
    [12.312,7.889,1.147,.187,navy],[12.51,7.674,1.164,.083,bronzed]
  ])rail(0,h,z,w,l,.461,c)
  d.panel(0,6.645,1.464,6.277,.027,ivory,glaze)
  d.panel(0,12.375,1.396,6.589,.032,gold,glaze)
  for(let i=-6;i<=6;i++){
    const x=i*.521
    d.rod([x,6.58,.996],[x,6.58,1.418],.047,bronzed,metal,7,.058)
    d.rod([x,6.58,1.418],[x,6.58,1.448],.042,i%3===0?pearl:gold,glaze,7,.037,true)
  }
  ctx.nav.air(61.883,6.455,48,1.926,6.479,8.249)
  for(const s of sides)ctx.nav.air(61.608,7.202,48+s*5.979,1.369,4.601,3.944)
}

// The low fitting follows the existing shopwalk.js canvas pitch, including
// its uneven number of blue panels. A copper seam and alternating little
// pierced silk rosettes stay above the sightline into the six displays.
function hem(ctx,d,s){
  const n=21,w=8.679,space=w/n,mid=s*7.548
  const stitch=(p,c)=>paint(d,p,c,glaze)
  const bar=(a,b,r,c)=>d.rod(a,b,r,c,metal,5)
  const first=mid-w*.5
  bar([first,3.36,1.462],[first+w,3.36,1.462],.031,bronzed)
  bar([first,3.329,1.495],[first+w,3.329,1.495],.012,copper)
  d.panel(mid,3.308,1.538,w-.119,.013,ivory,glaze)
  for(let i=0;i<n;i++){
    const x=first+space*(i+.5),seam=x-space*.5
    const top=[seam,4.172,.263],foot=[seam,3.287,1.568]
    if(i%3===0)bar(top,foot,.014,copper)
    else stitch([top,foot,[seam+.011,3.287,1.569]],[black,bronzed,navy])
    const p=(u,y,z=1.568)=>[x+u,y,z]
    // Alternating inlaid stars and folded silk tipped in copper.
    const point=p(0,3.002),tip=p(0,3.132),rise=p(0,3.072,1.602)
    for(const k of sides){
      const side=p(k*.107,3.065),corner=p(k*.198,3.17)
      const f=(pts,cs)=>stitch(k>0?pts:pts.reverse(),k>0?cs:cs.reverse())
      f([point,side,rise],[black,copper,i%3===1?gold:opal])
      f([rise,side,tip],[copper,black,i%3===1?ivory:silk])
      f([side,corner,p(k*.143,3.168)],[bronzed,gold,copper])
    }
    if(i%3!==1)continue
    bar(p(0,2.959,1.561),p(0,3.091,1.579),.012,copper)
    d.ball(x,2.968,1.562,.029,.049,.029,gold,metal,7)
  }
  for(const sign of sides){
    // Raised end plates enclose the original triangular returns.
    const x=mid+sign*(w*.5+.031)
    const a=[x,4.147,.227],b=[x,3.066,1.557],k=[x,3.217,.203]
    bar(a,b,.022,copper)
    bar(k,b,.025,bronzed)
    bar(k,a,.022,copper)
    for(let i=0;i<4;i++){
      const z=.349+i*.212
      const ls=[x,3.241-.114*(z-.225),z]
      const ts=[x,4.081-.778*(z-.225),z]
      bar(ls,ts,.017,i%2?copper:bronzed)
    }
  }
  // Underside revealing a lined valance, its raked edge picking up the
  // amber light from the displays. Brackets close back to each mullion.
  for(let j=1;j<=3;j++){
    const x=s*(j+.5)*3.017, r=1.143
    const a=[x-r,3.81,.403],b=[x+r,3.81,.403],c=[x+r,3.236,1.427],e=[x-r,3.236,1.427]
    stitch([a,b,c,e],[copper,copper,navy,navy])
    bar(e,c,.03,bronzed)
    for(const k of sides){
      const u=x+k*r
      bar([u,3.836,.376],[u,3.232,1.422],.022,copper)
      bar([u,2.986,.322],[u,3.212,1.432],.029,bronzed)
    }
  }
  ctx.nav.air(61.779,2.913,48-mid,1.706,1.363,w+.143)
}

export function tailor(ctx,d){
  for(const s of sides)hem(ctx,d,s)
  surround(ctx,d)
  cloche(d)
}