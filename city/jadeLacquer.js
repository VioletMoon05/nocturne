import { random, TAU, sin, cos } from './draft.js'
import { plate } from './quarterEngraving.js'

const cells={landscape:[0,0,2048,416],parasol:[0,416,608,608],porcelain:[608,416,608,384],
  handbill:[1216,416,284,608],fire:[1500,416,548,256],sachet:[1500,672,274,352],willow:[1774,672,274,352],
  stamps:[608,800,420,224],silk:[1028,800,188,224]}
const serif='bold @ Georgia',han='bold @ "SimSun","MingLiU","Songti TC","Noto Serif CJK TC","Microsoft YaHei",serif'
const gold='#de9d49',leaf='#f6dc91',shade='#1e172a',rose='#cd3540',cream='#fff0c9'

function mountainScreen(draw){
  const {g,cell,fill,line,curve,ellipse,halo}=draw
  const rand=random(8912)
  function pine(x,y,size,lean){
    g.save();g.translate(x,y);g.scale(size*lean,size)
    const profile='M-14 0Q38 -45 19 -144Q66 -211 51 -289M13 -84Q127 -91 149 -154M27 -167Q-59 -166 -64 -222'
    curve(shade,17,profile);curve('#bf8945',4,profile)
    for(const [u,v,r] of [[40,-291,93],[114,-262,61],[-54,-229,68],[-74,-192,76],[7,-237,51],[137,-174,71],[123,-144,29],[101,-122,48]]){
      ellipse(u,v,r,r*.36,'#271e28')
      for(let j=0;j<49;j++){
        const a=TAU*rand(),f=.4+.67*rand()
        const p=u+r*f*cos(a),q=v+r*.36*f*sin(a)
        line(rand()>.87?leaf:gold,1.7,p,q,p+6*rand()-3,q-rand()*10)
      }
    }
    g.restore()
  }
  function crane(x,y,k){
    g.save();g.translate(x,y);g.scale(k,k)
    curve(shade,7,'M-11 6L-160 9M-26 -4L-166 0')
    for(const [path,c] of [
      ['M29 0C51 -87 -63 -150 -137 -130Q-113 -93 -132 -65Q-26 -57 -13 13Z',gold],
      ['M-64 3Q-32 -31 64 -7Q121 -48 156 -10Q125 -25 71 11Q0 38 -64 3',cream],
      ['M-13 4C-43 42 -146 73 -208 56Q-129 130 -53 113Q18 76 46 9',leaf],
      ['M-202 57Q-184 93 -157 93L-150 82L-121 113L-120 78L-91 109L-99 72Q-165 63 -202 57',shade]
    ])curve(c,0,path)
    for(let i=0;i<10;i++){
      curve('#b37135',1.9,'M29 19Q'+(-3-i*10)+' 95 '+(-84-i*9)+' '+(109-i*4))
      curve(leaf,2.3,'M3 -6Q-16 -109 '+(-71-i*7)+' '+(-124+i*6))
    }
    ellipse(150,-20,24,10,shade)
    ellipse(150,-26,18,7,rose)
    ellipse(154,-21,3.5,3.5,cream)
    curve(gold,0,'M164 -22L214 -9L166 -13Z')
    g.restore()
  }
  cell('landscape','#3e2631',()=>{
    const sky=g.createLinearGradient(0,0,0,416)
    for(const [t,c] of [[0,'#29182a'],[.24,'#89323a'],[.55,'#ea8546'],[.79,'#713138'],[1,'#2a1932']])sky.addColorStop(t,c)
    fill(sky,0,0,2048,416)
    halo(1466,172,497,270,'#ffcd78')
    ellipse(1466,172,145,145,'#ffefab')
    for(let k=0;k<350;k++){
      const x=rand()*2048,y=rand()*282
      line(rand()>.5?'#7c171e2e':'#ffdb942f',rand()*3,x,y,x+28+rand()*48,y)
    }
    for(let k=0;k<3;k++){
      const col=['#97443e','#603042','#351e32'][k]
      for(let x=-16;x<=2064;x+=3){
        const y=186+k*53+sin(.0198*x+1.2*k)*27+sin(.057*x)*6+cos(x*.0091-3*k)*60+rand()*6
        const top=y-21*Math.abs(sin((x-k*137)*.00271))
        line(col,3.31,x,top,x,343+k*7)
        if(rand()>.4)line(gold+'7a',2,x,top,x-4,top+rand()*17)
      }
    }
    for(let x=0;x<2048;x+=31)ellipse(x,352+7*sin(x*.02),23,7,'#6c2c33')
    for(let k=0;k<470;k++){
      const x=rand()*2048,y=347+rand()*67
      line(k%3?gold:'#6d4358',k%5?1.3:2.3,x,y,x+13+rand()*45,y)
    }
    // An arched footbridge and an octagonal pavilion sit behind the pearl.
    curve(shade,15,'M643 349C735 214 946 254 996 349')
    curve(gold,3,'M642 354C735 225 946 265 996 354M653 316C721 205 941 212 992 317')
    for(let i=0;i<17;i++){
      const p=i/16,x=650+344*p,y=343-78*(4*p*(1-p))
      line(shade,7,x,y,x,y-36)
      line(gold,2,x+2,y,x+2,y-38)
    }
    for(let i=0;i<4;i++){
      const w=174-29*i,y=254-44*i
      fill(shade,1113-w*.32,y-36,w*.64,58)
      for(let x=1113-w*.24;x<1113+w*.25;x+=14)fill(gold,x,y-27,7,22)
      curve(shade,0,'M'+(1113-w*.61)+' '+(y-54)+'q'+w*.24+' 18 '+w*.61+' -29q'+w*.37+' 47 '+w*.61+' 29l-20 31h-'+w+'Z')
      line(gold,2,1113-w*.48,y-27,1113+w*.48,y-27)
    }
    line(gold,5,1113,42,1113,16)
    pine(57,443,1.36,1);pine(1974,421,1.27,-1);pine(265,432,.535,1);pine(1721,429,.439,-1)
    crane(555,167,1.05)
    crane(847,103,.364)
    crane(978,65,.242)
    crane(1318,137,.459)
    crane(1560,107,.351)
    for(let k=0;k<1685;k++){
      const x=rand()*2048,y=rand()*400
      ellipse(x,y,rand()*2,rand()*3,k%2?'#ffd9964f':'#44162921')
    }
    for(const y of [8,16,396,405])line(gold,3,0,y,2048,y)
  })
}

function blossoms(draw,x,y,size,colors){
  const {g,ellipse,line}=draw
  g.save();g.translate(x,y);g.scale(size,size)
  for(let k=0;k<3;k++){
    const n=12-k*3
    for(let i=0;i<n;i++){
      const a=TAU*i/n+k*.171,r=29-k*10
      ellipse(r*cos(a),r*sin(a),r*.884,r*.382,colors[k],0,a)
      ellipse(r*cos(a),r*sin(a),r*.884,r*.382,colors[3],1.4,a)
      line(colors[3],1.2,.4*r*cos(a),.4*r*sin(a),1.482*r*cos(a),1.482*r*sin(a))
    }
  }
  ellipse(0,0,7,7,colors[3])
  g.restore()
}

export function lacquer(ctx){
  const {work,uv}=plate(ctx,'Jade Dragon • the thousand peaks',cells,2048,1024,draw=>{
    const {cell,line,fill,text,ellipse,halo,curve}=draw
    mountainScreen(draw)
    cell('parasol','#911532',()=>{
      halo(299,291,359,354,'#ff6c4d')
      for(let i=0;i<24;i++){
        const a=i*TAU/24
        line('#4f163655',3,304,304,304+303*cos(a),304+303*sin(a))
      }
      for(const r of [74,266,273,290,298])ellipse(304,304,r,r,gold,4)
      curve(shade,7,'M19 390Q98 416 208 289Q310 269 398 129M141 350L188 217M298 252L445 245')
      for(const [x,y,r] of [[213,296,.89],[160,367,.46],[183,226,.47],[371,179,.86],[424,232,.58],[280,246,.493],[123,377,.649]]){
        blossoms(draw,x,y,r,['#f99b84','#e1556b','#9e194e',cream])
      }
      curve(shade,0,'M351 364L488 313L446 357Q437 403 416 437Q412 397 391 385L302 454L363 383L304 386Z')
      ellipse(350,363,9,8,shade)
    })
    cell('porcelain','#f1dcb3',()=>{
      const blue='#1b3a6d'
      for(const y of [13,32,52,327,361,371])line(blue,y%2===0?6:3,0,y,608,y)
      for(let x=0;x<632;x+=38){
        line(blue,3,x,56,x+19,87,x+38,56)
        ellipse(x,308,16,16,blue,4)
      }
      for(let i=-1;i<4;i++){
        const x=i*204+6
        curve(blue,6,'M'+x+' 260q158 -12 208 -109M'+x+' 264q140 -49 158 -131')
        blossoms(draw,x+69,187,1.192,[blue,'#6390b9',blue,cream])
        blossoms(draw,x+161,137,.625,[blue,'#6390b9',blue,cream])
      }
    })
    cell('handbill','#311a23',()=>{
      for(const r of [10,17])line(gold,3,r,r,284-r,r,284-r,608-r,r,608-r,r,r)
      text(142,67,'茗茶',gold,67,129,han)
      text(142,146,'TEA ROOM',cream,37,216,serif)
      for(const [i,[tea,c]] of [['Jasmine','10¢'],['Oolong','15¢'],['Rose','20¢'],['Peony','20¢']].entries()){
        text(107,216+i*62,tea,cream,28,125,serif)
        text(213,216+i*62,c,gold,28,47,serif)
      }
      blossoms(draw,141,511,.933,['#b5273e','#f6a36f','#6f273a',cream])
    })
    cell('fire','#e9a05d',()=>{
      for(let i=0;i<18;i++){
        const x=i*31
        fill(i%2?'#cf3341':'#872632',x,0,31,256)
        line('#eba15b93',3,x+9,0,x+9,256)
      }
      for(const y of [8,21,217,243])line(leaf,4,0,y,548,y)
      for(const x of [61,196,342,481])blossoms(draw,x,117,.91,['#9b3247','#f6a36f','#6f273a',cream])
    })
    for(const [i,key] of ['sachet','willow'].entries())cell(key,i?'#176659':'#9e1830',()=>{
      for(let x=0;x<300;x+=38)for(let y=0;y<375;y+=39)ellipse(x,y,19,19,'#eac58042',3)
      for(const y of [13,29,321,336])line(leaf,4,0,y,274,y)
      ellipse(137,176,87,123,shade)
      ellipse(137,176,83,117,leaf,4)
      text(137,159,i?'香':'茶',leaf,113,111,han)
      text(137,239,i?'SILK':'TEA',cream,24,71,serif,4)
    })
    cell('stamps','#311528',()=>{
      fill('#571c37',0,0,420,192)
      for(let i=0;i<7;i++)blossoms(draw,32+i*59,116,.676,[rose,'#ec7672',gold,cream])
      for(const y of [13,28,192,208])line(leaf,6,0,y,420,y)
    })
    cell('silk','#fffdfd',()=>{
      for(let j=0;j<224;j+=9){
        line('#8228355c',1.33,0,j+1,188,j+1)
        line('#81202f20',2.21,0,j+2,188,j+2)
      }
      for(let i=0;i<=188;i+=47)line('#98233322',1,i,0,i,224)
      for(const y of [19,28,196,205])line('#85274696',4,0,y,188,y)
      for(let i=0;i<10;i++){
        const x=9.4+i*18.8
        line('#87273e87',2.1,x-9.4,29,x,45,x+9.4,29)
        line('#87273e87',2.1,x-9.4,196,x,180,x+9.4,196)
      }
      for(const x of [46,141]){
        ellipse(x,112,37,42,'#7c253d55',2)
        text(x,112,x<90?'玉':'龍','#69243c9d',51,54,han)
      }
    })
  })
  return {lacquer:work,lacquerUV:uv}
}
