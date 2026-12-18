import { TAU, sin, cos, random } from './draft.js'
import { plate } from './quarterEngraving.js'
import { pair, bronze, gold, brass, port, iron, coal, verdigris } from './opalLine.js'
import { wheel, hoop } from './movement.js'

// Acid-etched back panels for the three trade houses. The glazed upper
// light of the market remains visible above its brass door header.
export function etchedDoors(ctx){
  const cells={freight:[1152,0,384,96],receiving:[1152,96,384,96],
    cargo:[1152,192,192,104],post:[1344,192,192,104],tide:[1152,296,384,296]}
  for(let i=0;i<3;i++){
    cells['vellum'+i]=[384*i,0,384,512]
    cells['head'+i]=[384*i,512,384,80]
  }
  const {work,uv}=plate(ctx,'Opal • etched glass and enamel',cells,1536,592,p=>{
    const {g,cell,line,curve,ellipse,halo,fill,text}=p
    const dark='#111b34',amber='#fec275',cream='#fff0ca',blue='#3b707f',mint='#b6ead5',pink='#ef8881'
    for(const id of ['freight','receiving']){
      const cold=id==='receiving'
      cell(id,cold?'#173c46':'#54192a',()=>{
        line(amber,3,9,9,375,9,375,87,9,87,9,9)
        line(amber,2,80,12,80,84)
        text(44,50,cold?'8':'7',cream,52,35)
        text(226,40,cold?'NIGHT MAIL':'PIER OFFICE',cold?mint:cream,38,235,'bold @ Arial',4)
        text(226,71,cold?'PARCELS  •  EXPRESS':'INWARD  •  OUTWARD',amber,15,209,'bold @ Georgia',3)
      })
    }
    for(const id of ['cargo','post'])cell(id,id==='cargo'?'#f1cf92':dark,()=>{
      const c=id==='cargo'?dark:amber
      line(c,4,8,8,184,8,184,96,8,96,8,8)
      text(95,42,id==='cargo'?'1174':'BY  AIR',c,42,121,'bold @ Arial',5)
      text(96,77,id==='cargo'?'EAST  QUAY':'NORTH  CAPE',c,21,149,'bold @ Georgia',3)
    })
    cell('tide','#142f33',()=>{
      line(amber,3,12,12,372,12,372,284,12,284,12,12)
      text(192,47,'NIGHT SAILINGS',cream,34,309,'bold @ Georgia',6)
      line(mint,2,22,76,362,76)
      for(const [j,[name,time]] of [['CARLTON','8.30'],['NIGHTJAR','9.15'],['WINTER STAR','10.40'],['THE ORCHID','11.55']].entries()){
        const y=108+j*43
        text(134,y,name,mint,26,174,'bold @ Arial',4)
        text(301,y,time,amber,26,74)
        line('#71ada177',1,40,y+19,345,y+19)
      }
    })
    for(let i=0;i<3;i++){
      const sea=i===1,wind=i===2
      const pigment=[pink,mint,amber][i],deep=['#682537','#114349','#193b5c'][i]
      const pen=['#421e34','#145556','#212746'][i],rand=random(532+i*631)
      cell('head'+i,deep,()=>{
        line(amber,2,10,10,374,10,374,70,10,70,10,10)
        for(const x of [33,351]){
          ellipse(x,40,9,9,cream,1.6)
          ellipse(x,40,4,4,amber)
        }
        text(192,42,['THE PALACE','NACRE','COASTAL'][i],cream,36,230,'bold @ Georgia',6)
      })
      cell('vellum'+i,deep,()=>{
        const bg=g.createLinearGradient(0,0,0,512)
        bg.addColorStop(0,deep);bg.addColorStop(.41,sea?'#639e9d':'#cc7c53')
        bg.addColorStop(.74,pen);bg.addColorStop(1,dark)
        fill(bg,0,0,384,512)
        halo(191,166,200,312,sea?'#d5ffcc':'#ffde7e')
        // Flutes, small lashed bubbles and the ghost of the tool run.
        for(let j=0;j<32;j++){
          fill(j%3===0?'#3c130e44':'#fffbd932',12*j,0,4,512)
          fill('#ffecb743',12*j+6,0,1,512)
        }
        for(let j=0;j<1550;j++){
          const x=rand()*384,y=rand()*512
          fill(j%2?'#dff3dc52':'#33111e2f',x,y,.61+rand()*.93,rand()*5)
        }
        for(const x of [12,22,35,349,362,372])line(dark,x%2===0?4:1.6,x,0,x,512)
        for(const s of pair){
          g.save();g.translate(192,0);g.scale(s,1)
          curve(pen,0,'M0 379Q76 319 156 252L157 513H0Z')
          for(let t=0;t<6;t++){
            const a=62+t*13,b=95+t*12
            line(pen,t===0?6:2,a,0,a,33+t*10,155,b)
            line(amber,2,0,358+t*9,157,249+t*18)
          }
          g.restore()
        }
        if(sea){
          // An open scallop pressed into the sea glass. Draw the ribs
          // separately so gold follows the shell into each scallop.
          const pt=(a,r)=>[192+sin(a)*r,322-cos(a)*r]
          for(let j=-5;j<=5;j++){
            const a=.179*j,r=171+57*cos(a*1.79)
            const l=pt(a-.093,r),m=pt(a,r+18),z=pt(a+.093,r)
            const q=new Path2D();q.moveTo(192,326);q.lineTo(...l)
            q.quadraticCurveTo(...m,...z);q.closePath()
            g.fillStyle=j%2?blue:pen;g.fill(q)
            g.strokeStyle=amber;g.lineWidth=2;g.stroke(q)
            line(mint,4,192,313,...pt(a,r-13))
          }
          for(let j=0;j<4;j++){
            g.save();g.translate(0,345+j*19)
            curve(j%2?amber:mint,3,'M34 0Q83 -37 150 0T260 0T351 0')
            g.restore()
          }
          ellipse(192,319,26,26,cream)
          ellipse(192,319,28,28,amber,3)
          ellipse(183,311,11,10,'#ffffff')
        }else if(wind){
          // Lacquered wings and radial cleats of the seaplane terminal.
          ellipse(192,190,104,104,pen)
          for(let j=0;j<32;j++){
            const a=TAU*j/32
            line(j%2?amber:cream,3,192+40*cos(a),190+40*sin(a),192+95*cos(a),190+95*sin(a))
          }
          for(const s of pair){
            g.save();g.translate(192,185);g.scale(s,1)
            for(let j=0;j<5;j++){
              const y=21*j-13
              curve(j%2?dark:blue,0,'M0 '+y+'L155 '+(y-62+j*3)+'l-15 20L0 '+(y+18)+'Z')
              line(amber,2,0,y,155,y-62+j*3)
            }
            g.restore()
          }
          ellipse(192,203,52,52,dark)
          curve(cream,0,'M192 161L202 192L232 203L202 212L192 245L182 212L151 203L182 192Z')
          for(let j=0;j<3;j++)line(cream,3,139+j*11,297+j*17,192,337+j*9,245-j*11,297+j*17)
        }else{
          // Ocean liner passing through a rose-gold porthole.
          ellipse(192,218,119,119,pen)
          ellipse(192,218,108,108,pink)
          ellipse(192,218,117,117,amber,3)
          ellipse(192,218,85,85,cream)
          for(let j=0;j<16;j++){
            const a=TAU*j/16
            ellipse(192+111*cos(a),218+111*sin(a),2,2,amber)
          }
          for(let j=0;j<3;j++){
            const x=139+j*33,y=164+j*6
            curve(pen,0,'M'+x+' '+y+'h20l11 52h-20Z')
            line(amber,3,x+3,y+11,x+21,y+11)
          }
          fill(dark,145,202,106,22)
          curve(dark,0,'M102 246L221 211L281 235L227 298L139 281Z')
          curve(deep,0,'M221 211L281 235L227 298Z')
          line(cream,3,112,254,221,222,271,242)
          for(let j=0;j<7;j++)ellipse(136+12*j,259-j*3,2,2,cream)
          for(let t=0;t<5;t++){
            g.save();g.translate(0,t*17+279)
            curve(t%2?pen:blue,0,'M35 0Q76 -23 118 0T201 0T280 0T349 0L349 51H35Z')
            curve(cream,2,'M35 0Q76 -23 118 0T201 0T280 0T349 0')
            g.restore()
          }
        }
        text(192,438,['OCEAN REVUE','TIDAL ROOMS','AIR SERVICE'][i],pigment,23,225,'bold @ Georgia',4)
        for(const y of [414,458])line(amber,2,79,y,305,y)
        for(const s of pair){
          g.save();g.translate(192,0);g.scale(s,1)
          line(amber,3,0,38,154,138,154,324,70,390)
          line(cream,1,0,31,160,134,160,326,75,394)
          g.restore()
        }
      })
    }
  })
  return {etched:work,etchedUV:uv}
}

export function vestibule(d,i){
  const tint=[port,verdigris,iron][i],soft=[0xf69773,0xc7f0d9,0xffdc9d][i]
  const uv=d.materials.etchedUV
  // Setting the doors outside the market leaf lets distant views keep
  // their warm silhouette when the foreground ironwork is culled.
  d.block(0,.012,.28,3.713,.143,.414,coal,'marble',.034)
  d.block(0,.142,.37,3.65,.051,.287,brass,'metal')
  d.block(0,2.817,.335,3.669,.377,.248,tint,'marble',.035)
  for(const y of [2.845,3.149])d.block(0,y,.477,3.621,.027,.059,brass,'metal')
  d.panel(0,2.86,.512,1.463,.298,0xffebcc,'etched',uv['head'+i])
  for(const s of pair){
    const x=s*.891
    d.block(x,.173,.316,1.762,2.649,.168,tint,i===0?'walnut':'marble',.018)
    d.block(x,.646,.394,1.453,2.103,.052,brass,'metal',.01)
    d.panel(x,.692,.428,1.384,1.994,0xffeed9,'etched',uv['vellum'+i])
    for(const j of pair){
      d.block(x+j*.742,.195,.444,.035,2.599,.041,brass,'metal')
      d.block(x+j*.632,.232,.446,.048,.311,.074,brass,'metal')
      d.block(x+j*.513,.249,.449,.025,.278,.044,bronze,'metal')
    }
    for(const y of [.201,.567,2.727])d.block(x,y,.447,1.499,.034,.043,brass,'metal')
    for(let j=-3;j<=3;j++){
      const h=.205-.047*Math.abs(j)
      d.block(x+j*.102,.384-h*.5,.421,.051,h,.054,j%2?bronze:brass,'metal')
    }
    // Back plate, escutcheon, collars, offset pull, lower barrel lock.
    const p=s*.119
    d.block(p,.875,.458,.176,.915,.082,bronze,'metal',.029)
    d.block(p,.919,.503,.127,.826,.037,coal,'marble',.011)
    for(const y of [1.076,1.577]){
      wheel(d,p,y,.525,.062,.048,brass,'metal',10)
      d.rod([p,y,.534],[p,y,.666],.024,gold,'metal',8)
      d.column(p,y-.028,.657,.036,.054,gold,'metal',.036,9)
    }
    d.column(p,.991,.657,.027,.671,brass,'metal',.027,15)
    d.column(p,1.146,.657,.031,.364,i===2?coal:tint,'walnut',.031,15)
    for(const y of [1.117,1.502])d.column(p,y,.657,.033,.021,gold,'metal',.034,10)
    wheel(d,p,.792,.442,.048,.081,brass,'metal',10)
    wheel(d,p,.792,.489,.017,.018,coal,'metal',8)
    for(let j=0;j<3;j++){
      const w=.977-.116*j
      d.block(s*(.824+w*.5),2.905+j*.084,.478,w,.022,.058,j%2?gold:soft,'shade')
    }
    for(const y of [.302,1.736,2.491]){
      d.column(s*1.758,y,.435,.037,.195,brass,'metal',.037,7)
      d.block(s*1.682,y+.039,.437,.114,.099,.043,bronze,'metal')
    }
  }
  for(let j=-4;j<=4;j++){
    const x=j*.359
    if(i===0){
      d.rod([x,3.18,.271],[x,3.402,.276],.014,bronze,'metal',5)
      hoop(d,x,3.399,.276,.121,.018,brass,'metal',12)
      d.ball(x,3.399,.274,.036,.036,.026,gold,'shade',6)
    }else{
      const rise=i===1?.352-.023*Math.abs(j):.22+.045*Math.abs(j)
      d.rod([x,3.191,.311],[x,3.196+rise,.313],.027,brass,'metal',6)
      d.ball(x,3.196+rise,.313,.047,.051,.046,soft,'shade',7)
    }
  }
}
