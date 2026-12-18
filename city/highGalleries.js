import { HALF, rectangle, oval, tint } from './draft.js'
import { Wall } from './masonry.js'

const shadow=0x050917, ink=0x0a1020, indigo=0x131e37, slate=0x26375b
const nickel=0x495776, bronze=0x895445, amber=tint(0xffb366,.69)
const hands=[-1,1]
const rose=7.375, opal=7.4375

function envelope(w,x,y,width,h,depth) {
  const [a,,b]=w.point(x,y,depth*.5)
  const s=Math.abs(w.sin),c=Math.abs(w.cos)
  w.b.nav.air(a,y,b,c*width+s*depth,h,s*width+c*depth)
}

// A dining room or a winter garden set into the lift shaft. The bronze
// shoulders lean out over the pavement and carry two splayed end windows.
// Keep the glazing and the lower shadow in a single, closed profile.
function gallery(w,x,y,span,h,depth,count,glass=rose,fluted=false) {
  const half=span*.5,cut=depth*.73,edge=half-cut
  const section=(height,r,inset=0)=>{
    const a=half-inset,b=edge-inset,v=depth*r
    return [[-a,-.116],[-a,.314*v],[-b,v],[b,v],[a,.314*v],[a,-.116]]
      .map(([u,z])=>w.point(x+u,y+height,z))
  }
  let foot=section(0,.086,.33)
  const course=(height,r,inset,c,role,n)=>{
    const up=section(height,r,inset)
    for(let i=0;i<5;i++){
      const end=i===0||i===4
      const back=end&&role===glass
      w.plane(foot[i+1],up[i+1],up[i],foot[i],back?ink:i===1?tint(c,1.42):i===3?tint(c,.58):c,
        i===2?n:1,1,back?22:role,x+i*1.707+y)
    }
    foot=up
  }
  w.plane(foot[0],foot[5],foot[4],foot[1],shadow,1,1,24)
  w.plane(foot[1],foot[4],foot[3],foot[2],shadow,1,1,24)
  course(.751,1.029,.03,ink,20,count*3)
  course(.962,1.08,-.069,slate,21,count*4)
  course(1.18,1.08,-.069,fluted?bronze:nickel,22,count)
  course(1.294,.931,.071,ink,24,count)
  course(h-.896,.939,.066,indigo,glass,count)
  course(h-.722,1.043,.016,ink,24,count)
  course(h-.239,1.043,.016,slate,21,count*4)
  course(h,1.056,-.03,bronze,22,count)
  w.plane(foot[1],foot[4],foot[5],foot[0],slate,1,1,12)
  w.plane(foot[2],foot[3],foot[4],foot[1],nickel,1,1,12)
  for(let j=0;j<=count;j++){
    const u=x+(2*j/count-1)*(edge-.071)
    const corner=j===0||j===count
    if(!corner&&!fluted&&j%3!==0)continue
    const width=corner?.41:.212
    w.pier(u,y+.43,depth+.174,width,h-.271,ink,20,2,depth*.615,true)
    w.pier(u,y+h-.787,depth+.248,width+.143,.791,fluted?bronze:slate,21,3,depth-.31,true)
    if(corner)w.pier(u,y+h-.504,depth+.268,.18,.866,nickel,22,1,depth-.176,true)
  }
  envelope(w,x,y,span+.53,h+.4,depth+.61)
}

// A double-height hall. Light falls through the continuous transom over
// the arches, and the rising end piers cast a deep shadow on the glass.
function clerestory(w,x,y,width,h,bays) {
  const over=(rise,depth,W,H,c,role,n=1,start=-.117)=>
    w.pier(x,y+rise,depth,W,H,c,role,n,start,true)
  over(0,1.581,width+.217,.487,indigo,21,bays*6)
  over(.487,1.669,width+.393,.233,nickel,22)
  over(.72,.548,width,h-3.732,slate,3,bays*2)
  over(h-3.012,.951,width,.418,ink,21,bays*4)
  over(h-2.594,.521,width,1.711,ink,49,bays*3)
  over(h-.883,1.394,width+.162,.676,slate,20,bays*7)
  over(h-.207,1.63,width+.317,.207,bronze,22)
  for(let j=0;j<=bays;j++){
    const end=j===0||j===bays
    const u=x+width*(j/bays-.5),d=end?1.634:1.172,k=end?.858:.467
    w.pier(u,y+.109,d,k,h+.198,ink,20,3,-.148,true)
    w.pier(u,y+.413,d+.13,k*.43,h-.419,slate,22,1,d-.271,true)
    w.pier(u,y+h-.746,d+.261,k+.346,.817,slate,21,4,d-.471,true)
    if(end)w.pier(u,y+h+.071,d+.189,k*.813,.646,bronze,22,1,.331,true)
  }
  envelope(w,x,y,width+1.276,h+.757,1.947)
}

// A service stair runs past an occupied setback. Both ends of its upper
// arcade are recessed and the narrow lamp sits just behind the fluting.
function riser(w,x,y,h,width,depth,warm) {
  const foot=y+h-5.71
  w.pier(x,y,depth,width,h-1.186,indigo,20,5,-.214,true)
  w.pier(x,foot,depth+.084,.563*width,4.194,ink,warm?27:23,3,depth-.201,true)
  w.pier(x,foot-.579,depth+.227,width+.147,.579,bronze,21,4,depth-.194,true)
  for(const s of hands){
    const u=x+s*width*.353
    w.pier(u,y+.31,depth+.216,width*.184,h-1.044,ink,20,2,depth-.377,true)
    w.pier(u,y+.714,depth+.244,width*.081,h-1.331,slate,22,1,depth+.113,true)
  }
  w.pier(x,y+h-1.426,depth+.31,width+.163,.534,slate,21,4,depth-.314,true)
  w.pier(x,y+h-.892,depth+.079,width*.778,.892,ink,20,3,-.19,true)
  envelope(w,x,y,width+.3,h,depth+.71)
}

function face(b,x,z,side,off) {
  return new Wall(b,x,z,0,off,side*HALF,[.847,1.184,.963,.723][side],.34*x-.711*z+side)
}

// A round watch room, a clerestory and a copper hood soften a square
// corner. A narrow band of uplight follows the watch room's perimeter.
function lookout(b,x,z,y,r,turn) {
  const level=(h,a,color,form,neck=1,bay=1.172,cap=true)=>{
    b.band(x,y,z,oval(a*r,a*r,8,Math.PI/8+turn),h,color,form,29.31+x,bay,h,neck,cap)
    y+=h
  }
  level(2.124,.991,ink,20,.991,.419,false)
  level(.394,1.057,slate,21,1,.437)
  level(3.874,1,indigo,7,1,1.172,false)
  level(.158,1.013,amber,11,1,1.172,false)
  level(.399,1.064,bronze,21,1,.419)
  level(2.637,.938,ink,8,.621,.667,false)
  level(.289,.624,nickel,21)
  level(.883,.516,indigo,22,.677,1.172,false)
  level(.272,.359,bronze,10)
}

// A half-height wing with a night office and a ribbed lantern facing the
// river. Its highest room is on one side, leaving the opposite sky open.
function annex(b,x,z,y,width,depth,h,hand,roof) {
  const run=(u,v,w,d,a,t,r,c,cell,storey,neck=1,roof=true)=>{
    const cut=Math.min(w,d)*.105
    b.band(x+u*width,y+a,z+v*depth,rectangle(w*width,d*depth,cut*width),
      t-a,c,r,19.179+z+u*53.113+a,cell,storey,neck,roof)
  }
  run(0,0,1,1,0,h-4.61,48,ink,1.487,4.717,1,false)
  run(0,0,1.023,1.019,h-4.61,h-4.11,21,slate,.461,1)
  run(0,0,.943,.946,h-4.11,h-.533,49,indigo,1.191,4,1,false)
  run(0,0,1.037,1.039,h-.533,h,21,nickel,.41,1)
  const v=.241*hand
  run(.034,v,.788,.481,h,h+5.31,25,ink,1.236,2.277)
  run(.034,v,.824,.503,h+5.31,h+5.846,21,slate,.464,1)
  if(roof===0){
    run(.034,v,.789,.49,h+5.846,h+10.71,8,ink,.818,5,.52)
    run(.034,v,.461,.283,h+10.71,h+11.037,22,bronze,1,1)
    run(.034,v,.31,.191,h+11.037,h+12.669,10,slate,1,1,.621)
    run(.034,v,.069,.038,h+12.669,h+17.867,22,ink,1,6,.31)
  }else if(roof===1){
    run(.034,v,.702,.43,h+5.846,h+8.891,7,indigo,1.173,3)
    run(.034,v,.801,.487,h+8.891,h+9.224,22,bronze,1,1)
    run(.034,v,.573,.347,h+9.224,h+10.943,10,ink,1,2,.712)
    run(.034,v,.076,.054,h+10.943,h+14.991,22,slate,1,5,.276)
  }else{
    run(.034,v,.759,.451,h+5.846,h+7.823,9,slate,.531,2,.718)
    run(.034,v,.541,.33,h+7.823,h+8.151,22,bronze,.643,1)
    run(.034,v,.294,.188,h+8.151,h+9.341,26,ink,.611,2,.741)
  }
  for(const s of hands)
    run(-.431,s*.428,.188,.186,-.028,h+.764,20,slate,.459,h+1)
}

// Separate addresses share a common masonry draw, including from the wet
// roadway and mirrored roof. None of these floors is a walking surface.
export function highGalleries(b,i,j) {
  const x=48*i,z=48*j
  const side=(k,off)=>face(b,x,z,k,off)
  if(i===0&&j===1) {
    // Aster Court. The west salon overlooks the elevated line. Keep the
    // glazed corners clear of the fluted posts and fire stair below.
    const west=side(3,12.5355)
    gallery(west,0,26.177,10.028,6.791,1.389,4,rose,true)
    for(const s of hands)riser(west,5.731*s,23.097,12.632,1.17,1.418,s<0)
    clerestory(side(0,12.563),.134,23.714,11.941,8.753,3)
  }else if(i===0&&j===2) {
    gallery(side(2,13),-2.73,26.921,13.876,5.694,1.667,5,opal,true)
    riser(side(2,13),-10.34,22.741,9.957,1.113,1.481,false)
  }else if(i===0&&j===-2) {
    gallery(side(0,11.831),1.463,33.716,15.734,6.647,1.913,6,rose)
    riser(side(0,11.831),-7.429,27.413,14.517,1.844,1.613,true)
  }else if(i===1&&j===0) {
    const front=side(0,12.8)
    gallery(front,1.829,26.497,15.297,6.91,1.828,6,rose,true)
    for(const s of hands)riser(front,1.829+8.257*s,23.691,s<0?15.77:12.619,1.121,1.331,s<0)
  }else if(i===2&&j===1) {
    const west=side(3,13),north=side(2,13)
    gallery(west,-1.414,22.032,16.062,6.914,1.871,6,rose,true)
    gallery(north,2.179,22.032,14.719,6.914,1.871,5,rose)
    riser(west,-10.271,21.753,10.747,1.496,1.127,false)
    riser(north,10.271,21.753,10.747,1.496,1.127,false)
    const lift=side(3,11.826)
    gallery(lift,2.476,40.714,10.396,6.47,1.637,4,opal)
    riser(lift,-3.816,30.731,18.738,1.847,1.512,true)
    lookout(b,86.463,39.578,48.629,2.248,.087)
    annex(b,88.251,47.817,63.41,5.226,10.273,30.995,-1,2)
  }else if(i===1&&j===-1) {
    gallery(side(0,12.8),5.817,32.82,8.917,6.177,1.473,3,opal,true)
    riser(side(0,12.8),10.969,26.387,19.881,1.141,1.111,false)
  }else if(i===2&&j===-1) {
    // The low wing of the concert gallery, looking towards the observatory.
    gallery(side(0,8.36),.481,81.014,14.246,7.051,1.417,7,opal,true)
    gallery(side(3,7.827),-.246,81.014,14.246,7.051,1.417,7,opal,true)
    riser(side(3,5.026),3.401,95.21,25.843,1.097,.881,false)
    annex(b,89.193,-52.347,89.407,4.474,7.879,19.881,1,0)
    const faceToPlaza=face(b,96.462,-48,0,5.312)
    gallery(faceToPlaza,0,111.341,8.619,5.871,1.543,4,rose)
  }else if(i===2&&j===4) {
    // The hall over the print offices, spanning the central six bays
    // above the Market. The longer of the two stairs faces the river.
    const hall=face(b,95.087,184.703,2,4.494)
    clerestory(hall,0,22.311,14.683,10.749,4)
    for(const s of hands)
      riser(hall,8.934*s,16.493,s<0?32.017:20.884,1.434,1.589,s>0)
  }else if(i===3&&j===1) {
    clerestory(side(3,11.06),-1.712,24.092,13.181,8.783,3)
  }else if(i===-3&&j===1) {
    clerestory(side(1,13),2.391,18.663,13.119,7.631,3)
  }else if(i===3&&j===-2) {
    const wall=side(0,10.66)
    for(const s of hands)riser(wall,s*8.443,90.025,20.613,2.213,1.747,false)
    gallery(wall,-.586,96.874,13.98,7.486,1.528,6,opal)
    gallery(face(b,139.79,-97.74,0,7.304),-.34,134.243,8.848,7.71,1.343,4,rose)
  }else if(i===3&&j===-1) {
    const w=face(b,143.17,-47.584,3,9.309)
    for(const s of hands)riser(w,s*6.471,73.73,32.146,1.242,1.53,true)
    gallery(w,.038,95.821,11.924,7.746,2.12,5,rose,true)
    gallery(face(b,143.17,-47.584,0,9.21),-.213,77.744,13.927,8.378,1.631,6,rose)
    lookout(b,136.822,-41.698,105.877,2.173,0)
    annex(b,136.669,-52.317,107.331,4.316,6.729,17.031,1,1)
    const cornice=face(b,143.17,-47.584,3,6.927)
    gallery(cornice,1.774,117.846,6.517,6.161,1.131,3,opal)
  }else if(i===4&&j===0) {
    const west=face(b,191.074,.421,3,9.744)
    gallery(west,1.681,96.647,13.362,7.491,1.389,5,rose)
    riser(west,-6.451,87.452,25.391,2.16,1.893,true)
  }else if(i===3&&j===2) {
    const w=face(b,144.42,96,3,9.329)
    gallery(w,-.591,81.848,11.758,6.513,1.591,4,rose)
    riser(w,5.717,76.129,41.398,1.29,1.436,true)
    lookout(b,137.639,90.859,116.714,1.971,.33)
  }else if(i===4&&j===1) {
    for(const k of [2,3]){
      // The upper hall turns twenty degrees above the main parapet.
      const tilted=off=>new Wall(b,x,z,0,off,k*HALF+.342,.794,21.84+k)
      gallery(tilted(9.1165),0,115.752,14.871,8.813,1.686,7,rose,true)
      riser(side(k,k===2?11.555:11.845),k===2?7.74:-7.74,66.831,24.469,2.118,2.331,false)
      riser(tilted(5.735),k===2?3.42:-3.42,141.871,34.673,1.616,1.469,true)
    }
  }else if(i===1&&j===4) {
    // Set back the south-bank print rooms, leaving the axis of the Market
    // open. Its western return remains in silhouette from the south quay.
    const north=side(2,13)
    gallery(north,-1.956,26.241,16.349,7.88,1.731,6,rose,true)
    riser(north,-10.979,20.776,22.591,1.237,1.453,true)
    gallery(side(2,11.169),-1.29,69.314,14.677,7.229,1.834,5,opal)
    b.band(41.152,89.19,191.14,rectangle(6.792,10.376,.557),39.793,ink,48,117.43,1.49,5.691)
    b.band(41.152,128.983,191.14,rectangle(6.936,10.652,.56),.726,slate,21)
    lookout(b,41.927,190.475,129.709,2.724,0)
  }else if(i===-4&&j===1){
    const east=side(1,13)
    gallery(east,2.881,34.752,14.232,7.792,1.842,5,opal,true)
    riser(east,10.587,23.178,22.861,1.487,1.558,false)
    lookout(b,-184.086,40.826,74.836,2.72,.3)
  }else if(i===0&&j===-4) {
    gallery(side(0,10.142),2.417,38.774,15.161,8.47,1.81,6,rose)
    riser(side(0,10.142),10.284,29.978,22.721,1.478,1.719,true)
  }
}
