import * as THREE from 'three'
import { random, TAU } from './draft.js'

// Each tile runs from a junction towards the middle of a block. Its right
// half is the approaching lane. The three inks are ivory aggregate, golden
// enamel and pitch. They take light from the same lamps as the wet street.
// Positions in metres relative to the incoming lane. The same survey
// cuts the repair in the asphalt and beds the cast cover in that cut.
const repairs=[
  [-1.727,8.418,1.294,2.713,-.121],
  [-1.835,9.75,1.318,4.359,.08],
  [-2.678,7.132,5.522,1.114,.025],
  [4.159,11.779,3.862,.786,.11]
]
export function chambers(visit){
  for(let i=-4;i<4;i++)for(let j=-4;j<4;j++)for(let side=0;side<4;side++){
    const dx=[1,0,-1,0][side],dz=[0,1,0,-1][side]
    const x=24+48*i,z=24+48*j
    if(Math.max(Math.abs(x-dx*9.41),Math.abs(z-dz*9.41))>174)continue
    const district=j===0&&(dx||i!==-1)?0:i===-1||i===-2&&j>0?2:j===-1||i===0?1:3
    const [xc,yc,w,,a]=repairs[district]
    const u=xc+.17*w*Math.cos(a),v=yc+7+.17*w*Math.sin(a)
    visit(x-v*dx-u*dz,z-v*dz+u*dx,(side+1)*TAU*.25+a,district)
  }
}

const tile=512
const ivory='#ef0000', ochre='#00e300', tar='#0000d8'
export function streetWorks() {
  if(typeof document==='undefined'||!document.createElementNS||typeof Path2D==='undefined')return null
  const plate=document.createElement('canvas')
  // Four approach surveys above a pair of continuous junction surveys.
  // The latter span the whole square so a turning tyre can cross a block
  // boundary without a join. All six share one set of mip levels.
  plate.width=2*tile
  plate.height=3*tile
  const g=plate.getContext('2d'),rand=random(348725)
  const box=(x,y,w,h,ink)=>{
    g.fillStyle=ink
    g.fillRect(x-w/2,y-h/2,w,h)
  }
  const bead=(x,y,r,ink)=>{
    g.beginPath()
    g.arc(x,y,r,0,TAU)
    g.fillStyle=ink
    g.fill()
  }
  const draw=(path,ink,w)=>{
    if(w){g.lineWidth=w;g.strokeStyle=ink;g.stroke(path)}
    else{g.fillStyle=ink;g.fill(path)}
  }
  function line(points,ink,w){
    const path=new Path2D()
    for(const [x,y]of points)path.lineTo(x,y)
    draw(path,ink,w)
  }
  function gasket(x,y,r,w,ink){
    const p=new Path2D()
    p.arc(x,y,r,0,TAU)
    draw(p,ink,w)
  }
  // A street cut filled in two lifts. The black mastic extends past the
  // saw cut in places. The rubbed metal cap sits flush with the repair.
  function patch(x,y,w,h,rotation,cap=false){
    g.save()
    g.translate(x,y)
    g.rotate(rotation)
    const outline=new Path2D()
    const pts=[[-w,-h],[w,-h],[w,h],[-w,h],[-w,-h]]
    for(let i=1;i<5;i++){
      const [a,b]=pts[i-1],[c,d]=pts[i],n=Math.ceil(13*Math.max(w,h))
      for(let j=0;j<n;j++){
        outline.lineTo((a+(c-a)*j/n)*.5+.041*(rand()-.5),(b+(d-b)*j/n)*.5+.049*(rand()-.5))
      }
    }
    outline.closePath()
    draw(outline,'#070272')
    draw(outline,tar,.119)
    draw(outline,'#140b17',.032)
    // Loose stone and runs of pitch give a fresh cut a little crown.
    for(let n=0;n<w*h*18;n++){
      const x=(rand()-.5)*w,y=(rand()-.5)*h
      bead(x,y,.013+rand()*.031,n%3?'#110725':'#0000ae')
    }
    for(let j=0;j<17;j++) {
      const t=(rand()-.5)*h
      box(-w*.5,t,.032+rand()*.098,.037+rand()*.29,'#0000b8')
    }
    // A dark asphalt collar runs under the separate cast lid.
    if(cap)bead(.17*w,0,.37,tar)
    g.restore()
  }
  function pin(x,y,metal){
    bead(x,y,.072,tar)
    bead(x,y,.054,metal)
    bead(x-.011,y-.017,.023,'#ed6300')
  }
  // Narrow bridges left in a reusable zinc stencil keep the counters
  // attached. The lettering is stretched along the driver's sightline.
  function caution(x,y){
    const glyphs=[
      'M.68 .37V.16L.54 0H.12L0 .16V.97L.13 1.12H.49V1.64H0V1.86H.54L.68 1.7V1L.55 .87H.19V.23H.49V.37Z',
      'M0 0V1.86H.62V1.61H.20V0Z',
      'M.29 0H.13L0 .16V1.7L.13 1.86H.29V1.61H.19V.24H.29Z M.37 0H.53L.66 .16V1.7L.53 1.86H.37V1.61H.47V.24H.37Z',
      'M0 0H.19L.27 1.17L.36 .52H.51L.59 1.17L.67 0H.86L.69 1.86H.5L.43 1.23L.36 1.86H.17Z'
    ]
    g.save();g.translate(x-1.58,y)
    for(let i=0;i<4;i++){
      draw(new Path2D(glyphs[i]),'#db0900')
      g.translate([.789,.711,.762,0][i],0)
    }
    g.restore()
  }
  function avenue(){
    // Two rows of setts. The polished brass tongue is recessed at each
    // end, so the tips of the adjacent stones form a row of small fans.
    for(let i=-7;i<=7;i++){
      const x=i*.925
      if(i===0)continue
      g.save()
      g.translate(x,2.41)
      draw(new Path2D('M-.219 -.869H-.123V-1.004H.123V-.869H.219V.869H.123V1.004H-.123V.869H-.219Z'),i%3?'#d61814':'#9e4c11')
      for(const s of [-1,1]){
        box(0,s*.689,.077,.462,'#00de08')
        pin(0,s*.451,'#009202')
        box(0,s*1.154,.886,.129,'#c8340b')
      }
      g.restore()
    }
    // A compass rose cast into the central pair of stones.
    bead(0,2.41,.61,'#000094')
    gasket(0,2.41,.572,.061,ochre)
    gasket(0,2.41,.481,.023,ivory)
    const point=[]
    for(let n=0;n<16;n++){
      const a=n*TAU/16,r=n%2?.163:n%4?.338:.451
      point.push([r*Math.cos(a),2.41+r*Math.sin(a)])
    }
    line(point,'#ad8500')
    bead(0,2.41,.111,tar);bead(0,2.41,.064,ochre)
    for(const s of [-1,1]){
      box(0,2.41+s*1.154,.886,.129,'#c8340b')
      box(0,2.41+s*1.288,13.511,.04,ochre)
    }
  }
  function crown(){
    for(const s of [-1,1]){
      box(0,2.41+s*1.159,13.37,.197,ivory)
      for(let i=-6;i<=6;i++) {
        const x=i*1.022
        box(x,2.41+s*.657,.343,.794,'#ca050a')
        pin(x,2.41+s*.978,ochre)
        box(x+.514,2.41+s*.963,.182,.307,'#927409')
      }
    }
  }
  function works(){
    for(const s of [-1,1])box(0,2.41+s*1.113,13.22,.116,'#00e80d')
    for(let i=-6;i<=6;i++) {
      const x=i*1.036
      box(x,2.41,.516,1.864,i%2?'#1dda04':'#0fae1d')
      for(const s of [-1,1])box(x,2.41+s*.893,.517,.065,tar)
    }
    caution(2.79,5.031)
  }
  function residential(){
    for(let i=-10;i<=10;i++){
      const x=i*.633
      for(const s of [-1,1]){
        box(x,2.41+s*1.022,.593,.215,'#c60705')
        if(i%2===0)pin(x,2.41+s*.771,ochre)
      }
    }
  }
  function worn(){
    // Parallel abrasions where tyres and iron wheels have run down the
    // lettering. Broken paint and larger chips are separate from wet grit.
    for(const s of [-1,1])for(const side of [-1,1]){
      const x=s*3.3+side*.786
      for(let i=0;i<27;i++){
        box(x+(rand()-.5)*.327,1.+rand()*7.,.012+.081*rand(),.44+.923*rand(),'#00000045')
      }
    }
    for(let i=0;i<590;i++){
      const x=13.5*rand()-6.75,y=1+6*rand()**2
      box(x,y,.023+.154*rand(),.018+.128*rand(),i%5?'#00000072':'#000000d8')
      if(i%6===0)box(x-.086,y+.063,.069,.108,'#000000bf')
    }
  }
  function fissure(x,z,turn,length,width,forks=1){
    const path=new Path2D()
    path.moveTo(x,z)
    for(let d=0;d<length;){
      const step=.071+.182*rand()
      turn+=.448*(rand()-.5)
      const a=turn+1.198*(rand()-.5)
      x+=step*Math.cos(a);z+=step*Math.sin(a)
      path.lineTo(x,z)
      d+=step
      if(forks&&rand()<.097)fissure(x,z,turn+(rand()<.5?-1:1),length*.296,width*.54,0)
    }
    draw(path,'#12082cad',width+.088)
    draw(path,'#301213c6',width+.033)
    draw(path,'#0000ed',width)
  }
  function breakUp(){
    // Old saw cuts abraded down one side and patched in short runs.
    for(let i=0;i<5;i++){
      const x=(i%2?-1:1)*(.594+rand()*5.28),y=4.731+rand()*9.61
      fissure(x,y,(i%2?-1:1)*1.563,1.84+rand()*1.62,.018+rand()*.021)
    }
    for(const s of [-1,1]){
      const x=s*(1.374+rand()*.82),y=6.08+rand()*7.51
      g.save()
      g.translate(x,y);g.rotate(.036*(rand()-.5))
      for(let k=0;k<4;k++){
        const z=.438*k+.017*rand()
        box(0,z,.346,.436,'#0000a9')
        box(0,z,.273,.369,k%2?'#370e19':'#311016')
        box(-.097,z,.036,.349,'#52431c')
      }
      g.restore()
    }
  }
  function junction(index){
    g.save()
    g.translate(tile*index,tile*2)
    g.beginPath();g.rect(0,0,tile,tile);g.clip()
    g.scale(tile/16,tile/16);g.translate(8,8)
    box(0,0,16,16,'#000')
    // Paired turning arcs. Several wheel widths polish the crown, leaving
    // a narrow ochre edge of swept aggregate inside the darker track.
    const sweep=(x,z,r,a,b,w,ink)=>{
      const p=new Path2D()
      p.arc(x,z,r,a,b)
      draw(p,ink,w)
    }
    for(let j=0;j<4;j++){
      const x=-8.1,z=-8.1
      for(const rad of [4.867,11.39]){
        if(rand()<.25)continue
        const offset=rad+rand()*.209-.093
        for(const s of [-1,1]){
          const r=offset+s*.811
          sweep(x,z,r,.0,1.571,.936,'#17154a7a')
          sweep(x,z,r,.0,1.571,.458,'#03017577')
          for(let k=0;k<19;k++) {
            const a=rand()*1.35,b=Math.min(1.57,a+.17+rand()*.446)
            const u=rand()-.5
            sweep(x,z,r+u*.469,a,b,.027+rand()*.078,Math.abs(u)>.398?'#1a241846':'#0000a846')
          }
        }
      }
      const start=index?4.881:1.863
      fissure(-6.77+rand()*2,start+rand(),-.513,2.164+rand()*2.81,.027+rand()*.023)
      g.rotate(TAU/4)
    }
    if(index){
      patch(-2.662,1.465,1.282,4.247,.129)
      patch(3.713,-4.17,4.735,.845,-.036)
    }else{
      patch(3.834,5.241,2.172,.718,.045)
      patch(-3.591,-.782,5.07,.491,.029)
    }
    g.restore()
  }
  const patterns=[avenue,crown,works,residential]
  for(let i=0;i<4;i++){
    g.save()
    g.translate((i%2)*tile,(i>>1)*tile)
    g.beginPath();g.rect(0,0,tile,tile);g.clip()
    g.scale(tile/16,tile/17)
    g.translate(8,0)
    box(0,8.5,16,17,'#000')
    // Deep pitch around utility joints and on the worn verge.
    for(const s of [-1,1])for(const k of [-1,1])box(s*3.3+.784*k,9.481,.295,13.769,'#000029')
    breakUp()
    patch(...repairs[i],true)
    if(i===0)patch(5.68,10.79,2.103,.74,.098)
    if(i===2)patch(3.788,11.965,1.437,3.586,-.085)
    patterns[i]()
    // Leave the Line 24 reservation clear. The other streets carry the
    // short white guide marks of the carriageway.
    if(i!==0)for(const y of [5.807,10.213,14.62])box(0,y,.119,2.617,i===3?'#860000':'#d50800')
    box(2.484,4.297,4.441,i===3?.161:.263,i===2?'#26c20e':ivory)
    worn()
    g.restore()
  }
  junction(0)
  junction(1)
  const map=new THREE.CanvasTexture(plate)
  map.name='Street survey • setts, pitch and paint'
  map.colorSpace=THREE.NoColorSpace
  map.flipY=false
  map.anisotropy=2
  return map
}

// X is the driver's right, Y points back down the carriageway. Both sides
// of a street sample the same junction even across a 48 m block boundary.
export const roadbed=/* glsl */ `
      shade*=1.-details*gorge*(.413+.466*grate);
      // Dry silt sits just beyond the damp channel. Its margin wanders
      // around the pools instead of tracing a straight line along the kerb.
      if(nearWet>.0&&kerb>-.97){
        float beach=.207+.456*wetness.b+.106*(gravel.g-.5)+.071*(etch.g-.5);
        float band=1.-smoothstep(.019,.137,abs(kerb+beach));
        float flecks=smoothstep(.36,.72,grit.r+.74*(etch.g-.5));
        float caught=nearWet*band*(.183+.817*flecks)*(1.-.72*water);
        float stain=nearWet*(1.-smoothstep(.0,.286,abs(kerb+beach*.81)));
        shade*=1.-stain*(.43+.22*gravel.g);
        paint+=caught*vec3(.103,.049,.016)*gritFactor;
      }
      if(strip>16.78&&kerb<-.17&&h<62.&&max(abs(p.x),abs(p.y))<174.) {
        vec2 district=floor(p/48.);
        vec2 mm=(gravel.xy-.5)*.046+(wetness.xy-.5)*.029;
        float mask=nearRoad*(1.-rails)*smoothstep(.23,.51,-kerb);
        mask*=1.-smoothstep(38.,62.,h);
        vec2 survey;
        if(frame>16.8){
          vec2 square=p-district*48.-24.;
          vec2 turn=step(vec2(.5),fract(district*vec2(.814,.629)+district.yx*.351));
          vec2 q=square*(1.-2.*turn);
          bool star=district.y==0.;
          survey=vec2(star?0.:1.,2.)+.5+(q+mm)/16.;
          mask*=smoothstep(16.8,17.427,frame);
          if(star)mask*=1.-.863*laneWeight;
          if(dot(q,q)<1.73){
            // The setts are small enough that a survey texel would blur
            // through an entire bevel. Cut each bed here, in metres.
            vec2 offset=square+.213*mm;
            float r=length(offset);
            float rows=star?5.:max(abs(district.x),abs(district.y))<1.5?4.:3.;
            float edge=.243+.181*rows;
            float bed=1.-smoothstep(edge+.016,edge+.073,r);
            float amount=mask*bed;
            mask*=1.-bed;
            float index=clamp(floor((r-.243)/.181),0.,rows-1.);
            float n=8.+index*4.;
            float angle=atan(offset.y,offset.x+.00001)*.15915494;
            float arc=n*angle-index*.537;
            vec2 st=vec2(r-.3335-.181*index,fract(arc)-.5);
            vec2 margin=vec2(.0905,.5)-abs(st);
            margin.y*=6.28318*r/n;
            float joint=min(margin.x,margin.y);
            float d=joint-length(max(vec2(.0),.016-margin))+.007*(gravel.w-.5);
            float width=clamp(.49*max(pixel.x,pixel.y),.001,.074);
            float cover=smoothstep(-.011-width,-.004+width,d);
            float ridge=stroke(abs(d-.001),.009,width);
            vec2 radial=offset/max(.183,r);
            vec2 normal=margin.x<margin.y?radial*sign(st.x):vec2(-radial.y,radial.x)*sign(st.y);
            float key=dot(normal,tangent*.48+vec2(.341,-.277));
            float variation=hash(vec2(index+district.x*7.,mod(floor(arc),n)+district.y*36.));
            float brass=stroke(abs(r-.229),.014,width);
            float curbRing=stroke(abs(r-edge-.021),.011,width);
            float tone=.587+variation*.713;
            float corner=smoothstep(.227,.255,r)*(1.-smoothstep(edge,edge+.019,r));
            float face=cover*corner;
            float dark=clamp(.752-.486*face-.183*key*ridge,.0,.916);
            shade*=1.-amount*dark;
            paint+=amount*gritFactor*(face*vec3(.067,.052,.049)*(tone+.632*key*ridge)
              +vec3(.214,.102,.029)*brass+vec3(.085,.067,.053)*curbRing);
            clearReturn*=1.-amount*(.741-.376*face);
          }
        }else{
          bool star=district.y==0.&&(northSouth||district.x!=-1.);
          bool foundry=district.x==-1.||district.x==-2.&&district.y>0.;
          bool crown=district.y==-1.||district.x==0.;
          vec2 tile=star?vec2(.0):(foundry?vec2(.0,1.):(crown?vec2(1.,.0):vec2(1.)));
          float right=(strip-24.)*sign(along);
          survey=tile+(vec2(8.+right,17.-frame)+mm)/vec2(16.,17.);
        }
        vec3 press=texture2D(setts,survey/vec2(2.,3.)).rgb;
        float wear=smoothstep(.194,.561,.5+.629*(gravel.y-.5)+.768*(grit.b-.5)+.427*(etch.g-.5));
        float pitch=mask*press.b;
        shade*=1.-pitch*(.972-.236*water);
        clearReturn*=1.-.54*pitch;
        paint+=pitch*vec3(.009,.011,.021)*gritFactor;
        vec3 enamel=press.r*vec3(.451,.409,.337)+press.g*vec3(.602,.304,.072);
        vec3 localLight=clamp(paint*1.314+vec3(.816),.81,1.52);
        // Individual enamel chips and the raised lip around a worn line.
        // Smooth to the survey ink where chips shrink below a pixel.
        float tooth=(1.-smoothstep(.005,.031,max(pixel.x,pixel.y)))*nearWet;
        float chipWear=clamp(.49+1.72*(grit.w-.5)+.74*(gravel.y-.5)-.26*wheelFilm,.0,1.);
        float coat=mix(.237+.763*wear,(.074+.926*wear)*(.29+1.14*chipWear),tooth);
        float chipEdge=clamp(4.*chipWear*(1.-chipWear),.0,1.);
        float catchLight=clamp(.5+dot(slope,tangent)*1.9,.0,1.);
        float glint=chipEdge*catchLight*tooth*(1.-water);
        paint+=mask*(coat*(.989-.141*water)+.268*glint)*enamel*localLight;
        clearReturn*=1.-.29*tooth*mask*(1.-water)*max(press.r,press.g);
      }
`
