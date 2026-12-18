import * as THREE from 'three'

// The two lithographs, destination blind and fare cards share one sheet.
// Leave a margin round the printing so the borders survive the mip levels.
function posters() {
  if(typeof document==='undefined')return null
  const page=document.createElement('canvas')
  page.width=1024
  page.height=512
  const g=page.getContext('2d'),pi=Math.PI
  const paper='#fff0bf',ink='#11162c',gold='#f4bb62',ruby='#9f2231'
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function frame(x,y,w,h,c,t=2){g.strokeStyle=c;g.lineWidth=t;g.strokeRect(x,y,w,h)}
  function ellipse(x,y,r,h,c){
    g.beginPath();g.ellipse(x,y,r,h,0,0,pi*2);g.fillStyle=c;g.fill()
  }
  function path(pts,c,t=0) {
    g.beginPath()
    for(const [x,y] of pts)g.lineTo(x,y)
    if(t){g.strokeStyle=c;g.lineWidth=t;g.stroke()}
    else {g.fillStyle=c;g.fill()}
  }
  function print(text,x,y,h,w,c,serif=false,spacing=0) {
    g.save()
    g.font='bold 90px '+(serif?'Georgia, serif':'"Trebuchet MS", sans-serif')
    g.textAlign='center'
    g.textBaseline='alphabetic'
    g.letterSpacing=spacing+'px'
    g.fillStyle=c
    const m=g.measureText(text),height=m.actualBoundingBoxAscent||65
    g.translate(x,y+h*.5)
    g.scale(w/m.width,h/height)
    g.fillText(text,spacing*.5,0)
    g.restore()
  }
  // The warm cup. Five copper rays, steam cut from the same stock
  // as the lettering, then the saucer, handle and painted bowl.
  rect(0,0,1024,211,ruby)
  for(let i=0;i<11;i++){
    const point=a=>[158+246*Math.cos(a),147+246*Math.sin(a)]
    path([[158,147],point(3.14+i*.291),point(3.28+i*.291)],'#be3d2b')
  }
  ellipse(157,113,101,94,'#f29836')
  ellipse(157,113,91,84,'#fcbd47')
  for(let j=0;j<2;j++){
    g.beginPath()
    g.moveTo(143+j*25,83);g.bezierCurveTo(123+j*25,62,167+j*25,50,147+j*25,31)
    g.bezierCurveTo(182+j*25,56,143+j*25,64,143+j*25,83)
    g.fillStyle=paper;g.fill()
  }
  ellipse(149,169,103,14,ink)
  ellipse(153,161,106,11,paper)
  ellipse(220,117,39,28,paper)
  ellipse(220,118,28,18,'#9c3326')
  path([[75,96],[89,135],[116,160],[183,160],[210,135],[223,96]],paper)
  path([[78,106],[93,137],[119,159],[147,159],[126,143],[115,108]],'#d56434')
  ellipse(149,96,74,15,paper)
  ellipse(149,97,65,10,'#491626')
  path([[148,118],[162,132],[148,146],[134,132]],ruby)
  rect(292,20,723,171,ruby)
  print('VALE',475,79,86,317,paper,true,4)
  print('COCOA',826,79,85,313,paper)
  rect(320,137,655,3,gold)
  print('THE LAST CUP OF THE NIGHT',650,163,23,624,gold,false,8)
  rect(0,0,1024,13,ruby);rect(0,201,1024,10,ruby)
  frame(10,10,1004,189,paper,4)
  // A moonlit roof garden over an indigo city. The venue on the
  // reverse of the bus is the same dance floor the player can visit.
  g.save();g.translate(0,210)
  rect(0,0,1024,205,ink)
  for(let i=0;i<11;i++){
    const w=i*7
    path([[16,174-w],[157,15+w*.4],[307,174-w]],'#396e83',2)
  }
  ellipse(164,101,81,78,gold)
  ellipse(195,89,66,63,'#225170')
  for(let i=0;i<9;i++) {
    const h=[68,39,76,101,61,91,52,69,95][i]
    const x=24+29*i
    rect(x,192-h,27,h,ink)
    rect(x+5,186-h,17,6,ink)
    for(let k=0;k<3;k++)rect(x+6+k*6,202-h,2,h*.42,'#f8894e')
  }
  path([[117,96],[124,52],[131,96],[130,115],[117,115]],ink)
  for(const [x,y] of [[180,74],[232,63],[247,85],[45,38],[291,48],[939,158],[344,158]]) {
    path([[x-5,y],[x-1,y-2],[x,y-11],[x+2,y-2],[x+8,y],[x+2,y+2],[x,y+11],[x-1,y+2]],paper)
  }
  print('OPAL ROOM',644,81,84,660,paper,true,3)
  print('DANCING NIGHTLY',644,158,27,505,'#f39e60',false,12)
  frame(10,10,1004,186,gold,4)
  frame(18,17,988,172,'#4e8f99',2)
  g.restore()
  rect(0,416,1024,96,'#08101d')
  print('8',56,464,70,54,paper)
  rect(106,423,3,82,gold)
  print('NORTH QUAY',341,449,42,412,paper,false,3)
  print('CROWN   ·   PARK   ·   LEXINGTON',342,492,14,420,gold,false,5)
  print('8',617,463,69,53,paper)
  print('CROWN',762,452,47,182,paper,false,1)
  print('DISTRICT',762,491,14,170,gold,false,9)
  rect(877,418,144,92,'#234543')
  frame(882,423,134,81,gold,3)
  print('FARES',950,441,20,102,paper,false,9)
  print('5¢',951,479,32,54,paper,true)
  const map=new THREE.CanvasTexture(page)
  map.userData.streetPrint=true
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return map
}

export function noticeboards(ink) {
  const pos=[],uv=[],indices=[]
  function panel(cx,cy,cz,dx,dz,height,x,y,w,h) {
    const n=pos.length/3
    for(const [s,t] of [[0,0],[1,0],[1,1],[0,1]]) {
      pos.push(cx+(s-.5)*dx,cy+(t-.5)*height,cz+(s-.5)*dz)
      uv.push((x+s*w)/1024,1-(y+(1-t)*h)/512)
    }
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  panel(-1.119,.935,.278,0,2.541,.594,5,5,1014,199)
  panel(1.119,.935,.278,0,-2.541,.594,5,214,1014,198)
  panel(0,2.614,2.458,1.785,0,.289,5,418,554,92)
  panel(0,2.611,-3.495,-1.564,0,.286,570,418,298,92)
  panel(-.771,1.702,-2.346,-.389,0,.246,879,419,141,90)
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  const map=posters()
  return new THREE.Mesh(geo,ink(0xffffff,{map,emissive:1.08}))
}
