import {rectangle, oval, tint, cos, sin, TAU} from './draft.js'

// Four silhouettes in the gaps between towers. The two street corners
// spring from their cornices, well above the signs. The other two stand on
// existing parapets. All their faces live in the host parcel's stone batch.
const ink=0x070c1a, slate=0x17223d, cold=0x344567, navy=0x101930
const nickel=0x415475, bronze=0x9a6343, verdigris=0x347177
const honey=tint(0xffba60,.87), ember=tint(0xff8544,.62)

function panel(b,a,c,d,e,base,top,form=10,columns=1,rows=1) {
  const m=b.positions.length/3
  const lo=tint(base,1),hi=tint(top,1)
  b.vertex(...a,0,0,lo,columns,rows,form,37)
  b.vertex(...c,0,1,hi,columns,rows,form,37)
  b.vertex(...d,1,1,hi,columns,rows,form,37)
  b.vertex(...e,1,0,lo,columns,rows,form,37)
  b.index.push(m,m+1,m+2,m,m+2,m+3)
}

// Close the underside of every projecting floor. Negative cuts give the
// number of sides on an elliptical plan. The first column is the top level.
function tiers(b,x,z,y,storeys) {
  let w0=0,d0=0
  for(let j=0;j<storeys.length;j++) {
    const [top,w,d,cut,role,tone,taper=1,bay=1.74,rise=3.43]=storeys[j]
    const plan=cut<0?oval(w*.5,d*.5,-cut,Math.PI/-cut):rectangle(w,d,cut)
    if(w>w0+.004||d>d0+.004) {
      const m=b.positions.length/3,shadow=tint(ink,1)
      for(let i=0;i<plan.length;i++) {
        const [a,c]=plan[i]
        b.vertex(x+a,y,z+c,.5+a/w,.5+c/d,shadow,1,1,10,42)
        if(i>1)b.index.push(m,m+i-1,m+i)
      }
    }
    const next=storeys[j+1]
    const cap=!next||next[1]<w*taper||next[2]<d*taper||next[3]!==cut
    b.band(x,y,z,plan,top-y,tone,role,17.2+y*.43,bay,rise,taper,cap)
    w0=w*taper
    d0=d*taper
    y=top
  }
}

// The flared supports are seen from underneath. A thin fold of hammered
// brass runs up each flute, catching the coloured sign light at its foot.
function corbel(b,x,z,foot,top,lower,upper) {
  const count=lower.length
  for(let i=0;i<count;i++){
    const k=(i+1)%count
    const dx=upper[k][0]-upper[i][0],dz=upper[k][1]-upper[i][1]
    const size=Math.hypot(dx,dz)
    const point=(hi,t,out=0)=>{
      const a=hi?upper:lower
      const u=a[i][0]*(1-t)+a[k][0]*t+dz*out/size
      const v=a[i][1]*(1-t)+a[k][1]*t-dx*out/size
      return [x+u,hi?top:foot,z+v]
    }
    const show=count===8
    const glare=show&&i===7
    const n=show?5:2
    const light=glare?0xae6481:show?0x454471:0x473653
    const rim=glare?0xff9c65:show?0x618daa:0x985141
    panel(b,point(false,0),point(true,0),point(true,1),point(false,1),light,navy,38,n)
    if(show?i>2&&i<6:i>7&&i<12)continue
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,l=t-.142/n,r=t+.142/n
      panel(b,point(false,l),point(true,l),point(true,t,.124),point(false,t,.065),ink,slate,22)
      panel(b,point(false,t,.065),point(true,t,.124),point(true,r),point(false,r),rim,cold)
    }
  }
  const width=(Math.max(...upper.map(p=>p[0]))+.14)*2
  b.nav.air(x,foot,z,width,top-foot,width)
}

// A rising metal seam at every gore. The gilded lower edge, green shoulder
// and dark top receive different colours, even across a single facet.
function oxidisedDome(b,x,z) {
  const spring=39.37
  const profile=[
    [0,3.82,0xad5932],[.34,3.9,0x825941],[1.11,3.742,0x3b7c70],
    [2.02,3.367,0x438a80],[2.807,2.756,0x4a8191],
    [3.433,2.017,0x326863],[3.836,1.232,0x2b5967],[3.96,.65,0x54767a]
  ]
  const n=16,arc=TAU/n
  for(let j=0;j<n;j++) {
    const theta=(j+.5)*arc
    const sun=.69+.246*sin(theta*2+.31)+.164*cos(5.14*theta)
    const seam=(point,u,raise)=>{
      const [h,r]=point,a=theta+u*arc
      return [x+(r+raise)*cos(a),spring+h+raise*h*.196,z+(r+raise)*sin(a)]
    }
    for(let i=1;i<profile.length;i++){
      const p=profile[i-1],q=profile[i]
      panel(b,seam(p,.044,0),seam(q,.044,0),seam(q,.956,0),seam(p,.956,0),tint(p[2],sun),tint(q[2],sun))
      panel(b,seam(p,-.044,0),seam(q,-.044,0),seam(q,0,.116),seam(p,0,.116),ink,navy)
      panel(b,seam(p,0,.116),seam(q,0,.116),seam(q,.044,0),seam(p,.044,0),tint(0xee925b,sun),tint(0xaa8172,sun))
    }
  }
  b.nav.air(x,spring,z,8.07,4.1,8.07)
}

// South-east corner of the northern hotel. A tapered corbel carries three
// floors of curved bays. Above them is a ballroom and a smaller gas lantern.
function hotel(ctx,b) {
  const x=12.147,z=-36.092
  tiers(b,x,z,17.624,[
    [18.664,4.126,4.126,-16,30,ink,1.091,.61],
    [18.883,4.597,4.597,-16,40,bronze]
  ])
  corbel(b,x,z,18.883,20.813,oval(2.297,2.297,16,Math.PI/16),oval(3.788,3.788,16,Math.PI/16))
  tiers(b,x,z,20.813,[
    [21.251,7.623,7.623,-16,30,navy,1,.8],
    [21.501,7.935,7.935,-16,39,nickel],
    [31.742,7.213,7.213,-16,3,navy,1,1.44],
    [32.185,7.521,7.521,-16,21,cold,1,.492],
    [33.331,7.369,7.369,-16,35,navy,1,.811],
    [33.796,7.812,7.812,-16,39,slate],
    [38.042,7.67,7.67,-16,7.25,slate,1,1.44,4.5],
    [38.31,7.859,7.859,-16,40,bronze],
    [38.924,8.08,8.08,-16,20,navy,1,.28],
    [39.119,8.219,8.219,-16,11,ember],
    [39.37,8.285,8.285,-16,21,cold,1,.412]
  ])
  for(let j=-4;j<=7;j++){
    const a=(j+.5)*TAU/16
    const pier=(r,w,y,h,c,form)=>b.band(x+r*cos(a),y,z+r*sin(a),rectangle(w,w),h,c,form,18,.167)
    pier(3.565,.238,21.494,10.766,ink,28)
    pier(3.847,.263,33.663,4.783,navy,36)
    pier(3.935,.359,37.866,.711,cold,40)
  }
  oxidisedDome(b,x,z)
  tiers(b,x,z,43.293,[
    [43.643,2.128,2.128,-8,40,bronze,1,.35],
    [45.269,1.832,1.832,-8,45,honey],
    [45.474,2.182,2.182,-8,21,nickel],
    [46.469,2.082,2.082,-8,10,verdigris,.174],
    [47.842,.284,.284,0,22,ink,.263],
    [48.121,.21,.21,-6,11,honey]
  ])
  b.nav.tower(x,17.624,z,8.374,21.76,8.374,2.16)
  ctx.glow(x,44.56,z,0xffad54,4.76,.368)
}

// The Royale steps out over the corner in three receding flights. Narrow
// light wells either side of the central stair catch the returning façades.
function royale(b) {
  const x=36.313,z=36.313
  tiers(b,x,z,17.872,[
    [18.537,5.142,5.142,1.446,35,navy,1,.765],
    [18.759,5.383,5.383,1.542,40,bronze]
  ])
  corbel(b,x,z,18.759,21.191,rectangle(5.352,5.352,1.528),rectangle(9.464,9.464,3.059))
  tiers(b,x,z,21.191,[
    [21.75,9.872,9.872,3.164,29,navy,1,.948],
    [22.091,10.071,10.071,3.221,39,nickel],
    [28.836,9.346,9.346,3.089,31,navy,1,1.982],
    [29.614,9.521,9.521,3.149,30,slate,1,.914],
    [29.84,9.743,9.743,3.242,21,nickel,1,.428],
    [33.874,7.443,7.443,2.112,32,slate,1,1.559],
    [34.316,7.847,7.847,2.282,40,bronze],
    [34.641,7.94,7.94,2.31,21,cold],
    [38.219,5.341,5.341,1.512,7,navy,1,1.193],
    [38.892,5.591,5.591,1.624,29,slate,1,.546],
    [41.031,4.661,4.661,1.32,8,slate,.686,.473],
    [41.303,3.473,3.473,1.011,21,cold],
    [42.662,3.152,3.152,.955,22,slate,.47]
  ])
  for(const side of [0,1]) {
    const at=(u,v,y,levels)=>tiers(b,x+(side?u:v),z+(side?v:u),y,levels)
    for(let i=0;i<3;i++){
      const u=-1.471+i*1.486,v=-4.65
      const h=29.891+(i===0?1.351:i===1?.68:.14)
      at(u,v,21.922,[
        [h,.274,.324,0,28,navy,1,.126],
        [h+.441,.456,.438,0,36,cold],
        [h+1.26,.316,.312,0,22,cold,.18]
      ])
    }
    at(-2.107,-4.396,21.647,[
      [29.882,.483,.512,.09,38,ink],
      [30.953,.543,.531,.1,45,honey],
      [31.271,.657,.667,.1,21,navy],
      [32.813,.634,.637,.1,22,slate,.18]
    ])
    const w=side?9.211:3.199,d=side?3.199:9.211
    for(const offset of [5.117,9.512]){
      at(offset,-1.284,19.741,[[21.622,side?.164:.463,side?.463:.164,0,38,slate,6.48,.51]])
    }
    at(6.206,-1.614,21.481,[
      [22.382,w,d,.676,29,navy,1,.841],
      [25.786,w-.352,d-.352,.573,3,navy,1,2.16],
      [26.434,w,d,.681,35,cold,1,.88],
      [26.681,w+.224,d+.224,.731,21,nickel,1,.432]
    ])
  }
  b.nav.tower(x,17.872,z,10.098,11.98,10.098,3.19)
}

// The winter garden occupies the smaller western service wing. The two
// glazed ends carry the same arch in relief as the steel roof bows.
function garden(b) {
  const x=-53.863,z=1.196
  tiers(b,x,z,38.51,[
    [39.076,8.433,15.179,.536,29,slate,1,.74],
    [39.917,8.109,14.783,.388,20,navy,1,.566],
    [40.183,8.538,15.254,.47,21,nickel,1,.333],
    [43.57,8.04,14.32,0,7,navy,1,1.691],
    [43.863,8.536,14.699,0,39,cold]
  ])
  const half=7.173,spring=43.863,n=12
  const arch=(i,d,u=0)=>[x+(4.027+u)*cos(Math.PI*i/n),spring+(3.24+u)*sin(Math.PI*i/n),z+d]
  const stained=[0x334e72,0x986046,0x304d68,0x345c7b,0x344669,0x4c4252]
  for(let i=0;i<n;i++){
    const c=stained[Math.min(i,n-i-1)]
    panel(b,arch(i,-half),arch(i+1,-half),arch(i+1,half),arch(i,half),c,tint(c,1.3),10,7)
    for(let j=0;j<=6;j++) {
      const u=half*(j/3-1),w=j===0||j===6?.126:.068
      panel(b,arch(i,u-w),arch(i+1,u-w),arch(i+1,u,.138),arch(i,u,.138),navy,cold,22)
      panel(b,arch(i,u,.138),arch(i+1,u,.138),arch(i+1,u+w),arch(i,u+w),navy,bronze)
    }
    for(const sign of [-1,1]){
      const d=sign*half,a=sign===1?i:i+1,k=sign===1?i+1:i
      const point=(j,t,lip=0)=>[x+4.027*t*cos(Math.PI*j/n),spring+3.24*t*sin(Math.PI*j/n),z+d+lip*sign]
      const pane=(u,v,c,f,role=10)=>panel(b,point(a,u),point(a,v),point(k,v),point(k,u),c,f,role)
      const m=b.positions.length/3,hub=tint(honey,1.4)
      for(const p of [point(a,0),point(a,.149),point(k,.149)])b.vertex(...p,0,.5,hub,1,1,11,1)
      b.index.push(m,m+1,m+2)
      pane(.149,.257,ink,bronze)
      pane(.257,.716,tint(0xffb85a,1.34),tint(0xef6c33,.47),11)
      pane(.716,.757,navy,bronze)
      pane(.757,.941,tint(0xffba76,i%3===0?.322:.782),tint(0xba6848,.5),11)
      pane(.941,1,bronze,slate)
      const r=a+.142*sign
      panel(b,point(a,.183,.048),point(a,1,.048),point(r,1,.048),point(r,.183,.048),ink,navy)
    }
  }
  for(const hand of [-1,1]){
    for(let j=0;j<=6;j++){
      b.band(x+4.051*hand,40.073,z+half*(j/3-1),rectangle(.245,.248),3.873,ink,36)
    }
  }
  tiers(b,x,z,46.954,[
    [47.664,2.841,12.643,.26,34,navy,1,1.37],
    [47.962,3.063,12.859,.27,21,cold],
    [48.552,2.794,12.638,.28,10,slate,.651]
  ])
  b.nav.air(x,spring,z,8.441,3.517,14.747)
}

// A freestanding radio lantern on the old west terrace. The short, deep
// buttresses start outside the main tower and frame a much thinner mast.
function transmitter(ctx,b) {
  const x=-95.749,z=48
  tiers(b,x,z,48.996,[
    [49.762,14.372,11.961,1.174,29,slate,1,.951],
    [51.331,13.961,11.47,1.028,32,slate,1,1.938],
    [51.759,14.361,11.893,1.13,21,nickel],
    [56.252,10.942,9.78,1.967,7,ink,1,1.573,5.08],
    [56.637,11.217,10.131,1.953,21,cold],
    [59.338,10.873,9.833,1.928,26,navy,.578,.942],
    [59.721,6.532,5.911,-8,39,cold],
    [62.432,4.28,4.28,-8,45,honey],
    [62.799,4.711,4.711,-8,40,navy],
    [64.174,4.34,4.34,-8,10,navy,.26],
    [69.041,.527,.527,0,22,ink,.17],
    [69.407,.371,.371,0,11,tint(0xff493e,1.76)]
  ])
  for(const i of [-1,1])for(const j of [-1,1]){
    const a=x+i*5.011,c=z+j*4.626
    tiers(b,a,c,51.686,[
      [56.442,2.884,2.31,.336,20,ink,.761,.395],
      [56.873,2.477,2.229,.263,21,nickel],
      [59.68,2.101,1.987,.291,23,slate,.952,.537],
      [60.116,2.268,2.128,.283,21,navy],
      [64.739,2.035,1.947,.274,22,navy,.074]
    ])
    for(let k=0;k<3;k++){
      const u=x+i*(6.716-.494*k),v=z+j*(3.124-.517*k)
      const y=54.714+1.514*k
      tiers(b,u,v,51.744-.028*k,[
        [y,.982,1.336,0,28,slate,1,.337],
        [y+.37,1.072,1.445,0,21,nickel],
        [y+2.381,.91,1.343,0,22,navy,.142]
      ])
    }
  }
  // A central aperture separates the four corner spires. Extra folds
  // rake away towards the apex so the antenna still reads in silhouette.
  for(let j=0;j<4;j++){
    const theta=TAU*j/4,depth=j%2?4.872:5.443
    const point=(u,y,w)=>[x+w*cos(theta)-u*sin(theta),y,z+w*sin(theta)+u*cos(theta)]
    const ridge=(u,y,w)=>point(u,y,w+.164)
    for(const s of [-1,1]){
      const u=s*2.743,v=s*.214
      const a=point(u,55.702,depth),c=point(v,60.68,depth-.591)
      const d=ridge(v,60.828,depth-.591),e=ridge(u,55.729,depth)
      const f=point(v,61.169,depth-.591),g=point(u,57.218,depth)
      if(s<0){
        panel(b,a,c,d,e,bronze,cold)
        panel(b,e,d,f,g,navy,ink,20)
      }else{
        panel(b,e,d,c,a,bronze,cold)
        panel(b,g,f,d,e,navy,ink,20)
      }
    }
    const rod=(t,u,recess=.019)=>point(u*(1.185-.998*t),63.093+5.841*t,1.185-.998*t-recess)
    panel(b,rod(0,-1,0),rod(1,-1,0),rod(1,-.823,0),rod(0,-.823,0),ink,slate)
    for(let k=0;k<3;k++){
      const t=k/3,h=(k+1)/3,s=k%2===0?-1:1
      const a=rod(t,.896*s-.104),c=rod(h,-.896*s-.104)
      const d=rod(h,-.896*s+.104),e=rod(t,.896*s+.104)
      panel(b,a,c,d,e,navy,cold)
    }
  }
  b.nav.air(x,55.7,z,11.42,5.592,10.321)
  b.nav.air(x,63.09,z,2.38,5.858,2.38)
  ctx.glow(x,69.23,z,0xff4136,3.619,.531)
  ctx.glow(x,61.216,z,0xffb458,7.621,.287)
}

export function streetCrowns(ctx,b,i,j) {
  if(i===0&&j===-1)hotel(ctx,b)
  if(i===1&&j===1)royale(b)
  if(i===-1&&j===0)garden(b)
  if(i===-2&&j===1)transmitter(ctx,b)
}
