import {HALF,cos,sin} from './draft.js'
import {wheel,hoop} from './movement.js'
import {badge, ink, iron, glaze, brass, copper, bright, gold, oak, cream, sides, arc, bend, light, lozenge} from './terminalCraft.js'
import {print} from './terminalPrint.js'
import {LUGGAGE} from './terminalPlan.js'

function trunk(d,x,y,z,w,h,l,c,angle) {
  d.at(x,y,z,angle,()=>{
    d.block(0,0,0,w,h,l,c,'hide',.049)
    d.block(0,h*.681,0,w+.012,.018,l+.012,ink,'metal',.049)
    d.block(0,h*.681+.006,0,w+.022,.006,l+.022,copper,'metal',.049)
    for(const j of sides) {
      d.block(j*w*.302,.012,0,.044,h-.006,l+.034,oak,'hide')
      d.block(j*w*.302,h-.012,0,.058,.027,l+.049,oak,'hide')
      d.block(j*w*.302,h*.52,l*.5+.019,.062,.078,.018,brass,'metal')
      d.block(j*w*.302,h*.52+.016,l*.5+.031,.037,.049,.01,ink,'metal')
      d.block(j*w*.302,h*.52+.044,l*.5+.039,.011,.027,.01,brass,'metal')
      d.block(j*.094,h*.499-.029,l*.5+.02,.053,.057,.022,brass,'metal',.007)
      for(const k of sides) {
        d.block(j*(w*.5-.043),h-.048,k*(l*.5-.043),.097,.071,.097,brass,'metal',.024)
        d.block(j*(w*.5-.043),-.006,k*(l*.5-.043),.097,.062,.097,copper,'metal',.024)
      }
      // Hand-applied route stickers sit on the leather between the seams.
      d.at(j*w*.5,0,0,j*HALF,()=>{
        const large=w>.73,v=h*.18
        const a=j*(large?.111:.072)
        d.panel(a,v-.006,.005,.079,.112,0xf3d5a7,'slab')
        print(d,j*(angle>0?1:-1)>0?'pearl':'mail',a,v,.012,.068,.1,0xe8c197)
        if(large){
          d.panel(-a,v+.012,.004,.124,.051,0x273042,'metal')
          print(d,angle<0?'SOUTH FERRY':'ROYAL  PALM',-a,v+.018,.011,.115,.038,0xe0bc81)
        }
      })
    }
    d.chain([[-.094,h*.499,l*.5],[-.094,h*.499,l*.5+.052],[.094,h*.499,l*.5+.052],[.094,h*.499,l*.5]],.013,brass)
    d.rod([-.073,h*.499,l*.5+.052],[.073,h*.499,l*.5+.052],.018,oak,'hide',7)
    if(w>.61){
      d.panel(.108,h*.211,l*.5+.006,.1,.053,0xe6c696,'slab')
      d.panel(.108,h*.211+.009,l*.5+.013,.085,.032,0x672228,'metal')
      print(d,angle>0?'LEXINGTON':'27',.108,h*.211+.012,l*.5+.019,.076,.025,0xfbcc87)
    }
  })
}

function trolley(d) {
  for(const j of sides) {
    d.at(j*.436,.197,0,j*HALF,()=>{
      for(const x of [-.734,.734]){
        wheel(d,x,0,.046,.188,.076,ink,'metal',12)
        hoop(d,x,0,.051,.159,.022,brass,'metal',12)
        wheel(d,x,0,.059,.068,.066,iron,'metal',9)
      }
    })
    d.at(j*.389,0,0,HALF,()=>bend(d,[[.801,.333,0],[.843,1.282,0],[.906,1.391,0],[1.03,1.409,0]],.035,brass,'metal',false))
    d.rod([j*.414,.418,-.838],[j*.414,.418,.861],.029,brass)
  }
  d.rod([-.396,1.409,-1.029],[.396,1.409,-1.029],.042,copper)
  for(let i=0;i<4;i++)d.rod([-.396,.525+i*.216,-.838],[.396,.525+i*.216,-.838],.024,copper)
  d.block(0,.304,0,.996,.105,1.854,iron,'metal',.073)
  d.block(0,.399,0,.917,.036,1.831,oak,'walnut',.062)
  trunk(d,0,.435,.43,.841,.436,.576,0x934331,.045)
  trunk(d,.013,.435,-.356,.748,.342,.69,0x244856,-.054)
  trunk(d,-.039,.777,-.393,.79,.391,.571,0x633231,.084)
  trunk(d,.014,.871,.33,.681,.344,.456,0x324d69,-.146)
  trunk(d,-.055,1.171,-.471,.511,.222,.351,0x793b2d,.13)
}

export function baggage(d) {
  for(const [i,[x,s]] of LUGGAGE.entries())d.at(x,.129,-s,[.151,HALF-.074,Math.PI-.179,-HALF+.042][i],()=>{
    trolley(d)
  })
}

// An enamel map of the railway sphere faces the clock at the other end.
// The ribs use the actual ellipses of meridians seen in orthographic view.
export function globe(d,x,y,z,r) {
  wheel(d,x,y,z,r+.168,.266,ink,'metal',40)
  wheel(d,x,y,z+.027,r,.131,glaze,'marble',40)
  hoop(d,x,y,z+.041,r+.149,.091,brass,'metal',56)
  for(const k of [.341,.693,.929,1])arc(d,x,y,z+.053,r*k,r,.026,k===1?bright:brass,k===1?'lamp':'metal',40,0,Math.PI*2)
  for(let i=-4;i<=4;i++){
    const a=i*Math.PI/10
    d.rod([x-r*cos(a),y+r*sin(a),z+.054],[x+r*cos(a),y+r*sin(a),z+.054],.024,brass,'metal',5)
  }
  for(const j of sides)for(let k=0;k<5;k++) {
    const v=y-1.13+k*.427,width=r+.089+1.084+k*.412
    d.rod([x+j*(r+.022),v,z],[x+j*width,v+.314*k,z],.083,gold,'metal',6,.149)
    d.rod([x+j*(r+.063),v,z+.098],[x+j*width,v+.314*k,z+.104],.023,bright,'lamp',5,.035)
  }
  for(const [a,b] of [[-.393,.29],[.47,-.33],[.081,.654],[.628,.169],[-.73,-.231]]) {
    lozenge(d,x+a*r,y+b*r,z+.087,.14,.223,cream,'lamp')
  }
  badge(d,'CENTRAL  •  5¢',x,y-.361,z+.159,r*2.26,.746,ink)
}

export function entranceWall(ctx,d) {
  d.at(0,0,-1.421,Math.PI,()=>{
    d.block(0,6.173,.009,19.983,3.248,.108,glaze,'marble')
    for(let k=-13;k<=13;k++){
      const h=7.808-3.883*(k/13)**2
      d.block(k*.716,6.215,.101,.517,h,.176,iron,'metal')
      d.block(k*.716,6.491,.197,.376,h-.35,.12,k%2===0?0x335e78:0x598195,'diffuser')
      d.block(k*.716,6.528,.271,.051,h-.41,.078,brass,'metal')
    }
    for(const y of [6.181,6.551,8.31,10.112])d.block(0,y,.299,19.971,.097,.08,brass,'metal')
    globe(d,0,10.786,.61,3.49)
    print(d,'EXIT',0,4.455,.392,3.179,1.214)
    for(const j of sides) {
      for(let i=0;i<4;i++) {
        const x=j*(2.31+.836*i),v=5.079
        d.chain([[x+j*.277,v-.476,.391],[x,v,.391],[x+j*.277,v+.476,.391]],.049,gold,'lamp')
      }
      const u=j*6.518
      badge(d,j===1?'LEXINGTON':'UPTOWN  →',u,4.677,.421,3.497,.852)
      light(ctx,d,j*8.41,7.758,.546,.188,2.103,cream,.717)
    }
  })
}
