import {TAU,sin,cos} from './draft.js'
import {paint} from './lapidary.js'

const night=0x102338, dark=0x361725, rust=0x813b27, copper=0xb06640
const bronze=0xcd844a, gold=0xf9ae56, glint=0xffdb94, pearl=0xffedba
const pine=0x0b464c, sea=0x188687, tint=0x9ccbb4, jade=0x4aaf97

// Hand-cut repousse work in high relief, on both sides of the tube.
// A bright bevel on one side, a lower return on the other. Wide feathers
// bend along the central shaft and finish in single sheets of blue glass.
function feather(d,o,m,t,w,ink){
  const norm=Math.hypot(t[0]-o[0],t[1]-o[1])
  const [x,y,z]=m,g=(o[1]-t[1])*w/norm,h=(t[0]-o[0])*w/norm
  const a=[x+g,y+h,z],b=[x-g,y-h,z],p=[x,y,z+.187]
  const [edge,lit,lo]=ink
  // Triangulate from the vane edge to the ridge. A fan from the base
  // would give both sides the same triangle from the base to the tip.
  paint(d,[a,t,p,o],[edge,lit,edge,lo],'inlay')
  paint(d,[b,o,p,t],[lo,lo,lit,edge],'shade')
  d.chain([o,a,t,b,o],.04,bronze,'brass',5)
  d.chain([o,p,t],.025,glint,'inlay',4)
}
function disc(d,x,y,z,r,n,fill,rim){
  const p=i=>[x+cos(i*TAU/n)*r,y+sin(i*TAU/n)*r,z]
  const q=[x,y,z+.048]
  for(let i=0;i<n;i++)paint(d,[q,p(i),p(i+1)],[fill,rim,rim],'shade')
}

function coin(d) {
  const x=7.718,y=.984
  for(let i=0;i<32;i++) {
    const t=i*TAU/32
    const p=(r,a,z)=>[x+r*cos(t+a),y+r*sin(t+a),z]
    paint(d,[p(1.29,-.09,.104),p(1.29,.09,.104),p(i%4===0?2.41:i%2?1.627:1.956,0,.217)],
      [gold,copper,i%2?bronze:pearl],'shade')
  }
  disc(d,x,y,.167,1.398,32,gold,dark)
  for(const [r,w,c,k] of [[1.461,.066,gold,'inlay'],[1.357,.04,pearl,'shade'],[1.16,.123,glint,'brass'],[.845,.035,gold,'shade']])
    d.bezel(x,y,.298,r,w,c,k,32)
  for(let j=0;j<16;j++){
    const a=j*TAU/16
    const p=(a,r,z)=>[x+r*cos(a),y+r*sin(a),z]
    paint(d,[p(a-.19,.349,.396),p(a,j%2?.64:1.05,.409),p(a+.19,.349,.396),p(a,0,.502)],
      [bronze,glint,pearl,rust],'shade')
  }
  d.ball(x,y,.543,.318,.318,.192,pearl,'shade',12)
}

export function mercury(d){
  // Dark cutout against the warm arcade. Catch lights extend below the
  // sill so the silhouette also reads in the view from the carriageway.
  disc(d,-.383,.01,.051,3.264,60,0x1b6970,night)
  d.bezel(-.383,.01,.138,3.13,.116,bronze,'brass',48)
  d.bezel(-.383,.01,.169,3.244,.046,glint,'shade',48)
  for(let i=0;i<32;i++){
    const a=i*TAU/32
    const p=(da,r,z)=>[-.383+r*cos(a+da),.01+r*sin(a+da),z]
    paint(d,[p(-.089,2.998,.178),p(.086,2.998,.178),p(0,3.038-(i%2?.304:.675),.252)],
      [sea,tint,pine],'inlay')
  }
  for(let k=0;k<9;k++){
    const u=k/8
    feather(d,[-.657-u*2.06,.167-2.161*u,.51-.126*u],[-4.64-u*.822,2.267-u*5.339,.475-.14*u],
      [-9.435+u*2.32,4.02-7.536*u,.152],.289+.073*(1-u),k%2?[sea,tint,pine]:[gold,pearl,copper])
  }
  coin(d)
  // The corners form the actual silhouette. A ridge offset in depth
  // lets the cheek, shoulder, and forearm catch the light separately.
  function ridge(mid,edge,colors,kind='inlay'){
    for(let i=0;i<edge.length;i++){
      const n=(i+1)%edge.length
      paint(d,[mid,edge[i],edge[n]],[colors[0],colors[i+1],colors[n+1]],kind)
    }
  }
  const nape=[.202,.583,1.073],larynx=[1.17,.348,1.123],collar=[.706,-.427,1.207]
  const waist=[-3.377,-1.514,.687],side=[-3.278,-2.273,.81]
  ridge([-.575,-.591,1.493],[waist,[-1.848,-.115,.964],nape,larynx,collar,[-.268,-1.433,1.146],side],
    [bronze,pine,tint,pearl,bronze,glint,sea,night])
  for(let i=0;i<3;i++){
    const v=i*.234
    d.chain([[-4.41+v,-2.331+v,.861],[-2.501,-1.947+v,1.126],[-1.31,-1.194+v,1.541]],.047,i===1?sea:gold,'shade',5)
  }
  const neck=[.651,1.091,.989],jaw=[1.428,.437,1.36]
  ridge([1.044,.377,1.36],[nape,neck,jaw,[1.337,.026,1.292],collar],[gold,rust,bronze,dark,bronze,glint])
  const temple=[.819,1.793,1.353],brow=[1.842,1.811,1.35],tip=[2.163,1.114,1.397]
  const lip=[1.93,.897,1.421],chin=[1.871,.431,1.382],ear=[.605,1.377,1.258]
  ridge([1.302,1.085,1.671],[ear,temple,brow,[1.912,1.525,1.383],tip,[1.893,1.061,1.413],lip,
    [1.899,.792,1.399],[1.966,.704,1.398],chin,jaw,[.98,.811,1.321]],
    [bronze,gold,glint,pearl,gold,glint,bronze,rust,dark,gold,pearl,bronze,rust])
  paint(d,[[1.124,1.521,1.611],[1.818,1.574,1.463],[1.754,1.337,1.526],[1.423,1.408,1.603]],
    [copper,dark,night,rust],'inlay')
  d.rod([1.437,1.422,1.62],[1.797,1.446,1.52],.032,pearl,'shade',5,.012)
  d.chain([[1.579,.779,1.601],[1.818,.816,1.475],lip],.026,dark,'shell',4)
  d.chain([[1.896,1.569,1.404],tip,[1.916,1.085,1.436]],.033,gold,'shade',4)
  // Wing tabs cast in two alloys with a coin at the pivot.
  const pivot=[.486,1.423,1.393],crest=[.986,2.773,1.143]
  ridge([.95,2.229,1.642],[[-.123,1.421,1.181],pivot,temple,[2.131,1.869,1.288],[1.77,2.514,1.256],crest,[.354,2.594,1.106]],
    [tint,pine,bronze,night,gold,pearl,gold,jade])
  d.chain([[-.312,1.156,1.472],pivot,[.898,1.806,1.454],[2.142,1.904,1.31]],.078,glint,'inlay',6)
  for(let k=0;k<4;k++)
    feather(d,pivot,[-.265,.259*k+1.527,1.549-k*.04],[-1.473-.074*k,1.625+k*.552,1.168],.128,k%2?[gold,pearl,bronze]:[sea,tint,pine])
  d.ball(...pivot,.367,.367,.316,gold,'brass',12)
  d.bezel(.486,1.423,1.656,.278,.045,glint,'shade',16)
  d.ball(.486,1.423,1.714,.22,.22,.101,jade,'shade',10)
  // Arm and wrist taper towards the coin.
  const elbow=[2.966,-.695,1.283],wrist=[5.023,.113,.949]
  ridge([.75,-.396,1.678],[[-.383,.033,1.283],[.751,-.077,1.357],[1.421,-.204,1.438],[1.836,-.765,1.361],
    [.713,-1.1,1.421],[-.281,-.862,1.299]],[glint,rust,gold,pearl,gold,rust,copper])
  const top=[1.148,-.205,1.512],base=[1.361,-.984,1.45],knuckle=[5.58,.458,1.015]
  ridge([2.091,-.521,1.558],[top,[2.277,-.311,1.387],[2.996,-.253,1.282],elbow,[2.441,-.886,1.343],base],
    [gold,bronze,pearl,glint,copper,rust,copper])
  ridge([3.541,-.196,1.469],[[2.827,-.274,1.314],[3.632,.063,1.277],[5.056,.436,1.051],wrist,elbow],
    [gold,bronze,glint,pearl,bronze,rust])
  ridge([5.469,.34,1.18],[[4.971,.457,1.01],[5.167,.683,1.046],knuckle,[5.818,.286,1.044],[5.376,.173,1.011],wrist],
    [gold,copper,bronze,pearl,glint,gold,bronze])
  d.rod([5.132,.612,1.015],[5.475,.913,.883],.086,gold,'inlay',6,.052,true)
  for(let j=0;j<4;j++){
    const x=5.756-j*.046,y=.436-j*.086
    d.rod([x-.265,y,1.045],[x+.301+j*.031,y+.054*j,.893],.068,glint,'inlay',5,.037,true)
  }
  for(let j=0;j<3;j++)d.rod([4.591+j*.094,.373+j*.021,1.189],[4.723+j*.094,-.006+j*.03,1.166],.045,j===1?tint:bronze,'shade',5)
}
