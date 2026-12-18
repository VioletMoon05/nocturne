import * as THREE from 'three'
import { TAU, cos, sin, random } from './draft.js'
import { cloth, interiors } from './royaleLoom.js'

// One plate for the porcelain letters, the coffered ceiling, the handbills
// and the tickets. The old varnish is laid down once with the sign paint.
const plates={
  fascia:[0,0,1536,176], board:[0,176,1536,96], sky:[0,272,1536,480], chase:[0,752,1536,96],
  return:[0,848,640,176], late:[640,848,480,112], pass:[1120,848,408,176],
  dial:[640,960,272,64], stalls:[912,960,208,64],
  arch:[1536,0,512,242], handbill:[1536,242,344,514], pilaster:[1880,242,168,514],
  grille:[1536,756,272,268], rose:[1808,756,240,268], ...cloth
}
export function uv(key) {
  const [x,y,w,h]=plates[key],a=(x+2)/2048,b=(x+w-2)/2048,t=1-(y+2)/1536,l=1-(y+h-2)/1536
  return [[a,l],[b,l],[b,t],[a,t]]
}
export function seatNumber(row,i){
  const [x,y]=plates.numbers,a=(x+28*i+2)/2048,b=a+24/2048,t=1-(y+32*row+2)/1536,l=t-28/1536
  return [[a,l],[b,l],[b,t],[a,t]]
}
export function enamel(d,key,x,y,z,w,h,col=0xffffff) {
  d.panel(x,y,z,w,h,col,'royaleInlay',uv(key))
}

export function cameo(d,key,x,y,z,w,h,cut=1) {
  const a=uv(key),corners=[],tex=[]
  for(let j=0;j<24;j++){
    const u=cos(j*TAU/24),v=sin(j*TAU/24)
    corners.push([x+u*w*.5,y+v*h*.5,z])
    tex.push([a[0][0]+(u*cut+1)*.5*(a[1][0]-a[0][0]),a[0][1]+(v*cut+1)*.5*(a[2][1]-a[0][1])])
  }
  d.face(corners,0xffffff,'royaleInlay',tex)
}

export function housePlate(ctx) {
  if(typeof document==='undefined') {
    ctx.materials.royaleInlay=ctx.materials.lamp
    return
  }
  const canvas=document.createElement('canvas')
  canvas.width=1536;canvas.height=1152
  const g=canvas.getContext('2d'),rand=random(8374)
  g.scale(.75,.75)
  const coal='#100f1d',ox='#401520',wine='#781c26',brick='#bd4631',teal='#385251'
  const bronze='#74412f',copper='#a4623c',gold='#e39954',wax='#ffdd96',ivory='#ffefc0'
  const fill=(ink,x,y,w,h)=>{g.fillStyle=ink;g.fillRect(x,y,w,h)}
  const band=(y,h,...inks)=>{
    const a=g.createLinearGradient(0,y,0,y+h)
    inks.forEach((c,j)=>a.addColorStop(j/(inks.length-1),c))
    return a
  }
  const path=(ink,s,n=0)=>{
    const p=new Path2D(s)
    if(n){g.lineWidth=n;g.strokeStyle=ink;g.stroke(p)}
    else{g.fillStyle=ink;g.fill(p,'evenodd')}
  }
  const rule=(ink,n,...pts)=>{
    g.lineWidth=n;g.strokeStyle=ink;g.beginPath()
    for(let j=0;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1])
    g.stroke()
  }
  const disc=(ink,x,y,r,n=0)=>{
    g.beginPath();g.arc(x,y,r,0,TAU)
    if(n){g.lineWidth=n;g.strokeStyle=ink;g.stroke()}
    else{g.fillStyle=ink;g.fill()}
  }
  const at=(x,y,a,draw,s=1,t=s)=>{
    g.save();g.translate(x,y);g.rotate(a);g.scale(s,t);draw();g.restore()
  }
  const star=(x,y,r,c=wax)=>at(x,y,0,()=>path(c,'M0 -10L1.8 -2L8 0L1.8 2L0 10L-1.8 2L-8 0L-1.8 -2Z'),r*.1)
  const type=(s,x,y,w,h,c,font='bold Georgia')=>{
    const [weight,family]=font.split(' ')
    g.font=weight+' 100px '+family
    g.textAlign='center';g.textBaseline='alphabetic'
    const m=g.measureText(s)
    at(x,y,0,()=>{g.fillStyle=c;g.fillText(s,0,m.actualBoundingBoxAscent/2)},w/m.width,h/(m.actualBoundingBoxAscent||72))
  }
  const tile=(key,paint,weather=true)=>{
    const [x,y,w,h]=plates[key]
    at(x,y,0,()=>{
      g.beginPath();g.rect(0,0,w,h);g.clip();fill(coal,0,0,w,h);paint(w,h)
      if(!weather)return
      // Moisture blooms around screw holes. Drips catch an edge of light,
      // with a separate line left by the blade of the sign scraper.
      for(let i=0;i<w*.097;i++) {
        const u=rand()*w,v=rand()*h,n=1+rand()**5*20
        g.globalAlpha=.03+rand()*.12
        fill(rand()<.7?coal:teal,u,0,n,v)
        fill(i%2?gold:wax,u-.88,1,.96,v*.81)
      }
      for(let i=0;i<w*.094;i++) {
        const u=rand()*w,v=rand()<.5?3:h-3,k=rand()**3*8
        g.globalAlpha=.2+rand()*.65
        for(let j=0;j<6;j++)fill(j%2?coal:teal,u+rand()*11,v+rand()*k*3*(v===3?1:-1),rand()*k*3,rand()*k)
      }
      for(let i=0;i<w*h*.005;i++) {
        g.globalAlpha=.08+rand()*.31
        const u=rand()*w,v=rand()*h
        fill(i%4?coal:ivory,u,v,1+rand()**5*12,1+rand()*1.2)
      }
      g.globalAlpha=1
    })
  }
  const rays=(n,r,m,c,w)=>{for(let j=0;j<n;j++)at(0,0,TAU*j/n,()=>rule(c,w,0,r,0,j%3?m:m+5))}
  const iris=()=>{
    path(coal,'M-90 0Q0 -72 90 0Q0 72 -90 0')
    path(wax,'M-72 0Q0 -53 72 0Q0 53 -72 0')
    disc(brick,0,0,27);rays(18,14,22,gold,2);disc(coal,0,0,16);star(-4,-4,10,ivory)
    path(gold,'M-94 1Q-10 -79 94 1Q0 80 -94 1Z',4)
    for(const s of [-1,1])for(let i=0;i<6;i++)rule(copper,2,s*12*i,-45+i*i,s*17*i,-65+i*i)
  }
  const velvet=(w,h)=>{
    fill(band(0,h,'#210f19','#5e1422','#921e27','#450f21','#190d1c'),0,0,w,h)
    for(const j of [9,16,h-17,h-10])fill(j===9||j===h-17?copper:gold,0,j,w,2)
    for(let i=10;i<w;i+=56)for(const y of [8,h-10]){
      disc(coal,i,y,5);disc(copper,i,y-1,3)
    }
  }
  tile('fascia',(w,h)=>{
    velvet(w,h)
    for(const s of [-1,1])at(768+s*643,90,0,()=>{
      for(let j=-3;j<=3;j++)rule(copper,3,-100+j*j*2,12*j,100-j*j*2,12*j)
      disc(coal,0,0,69);disc(gold,0,0,62,3);rays(42,46,56,copper,2)
      disc(wax,0,0,40);disc(coal,-13,-7,36)
      star(-17,-8,23);star(2,6,13);star(0,-29,7)
    },s,1)
    fill(copper,484,51,2,73);star(485,87,15,ivory)
  })
  tile('return',velvet)
  const milk=(w,h)=>{
    fill(band(0,h,'#7b452f','#eabe84','#ffdb99','#efbb7a','#8f522d'),0,0,w,h)
    for(let i=0;i<w;i+=52){
      fill('#52231431',i,0,2,h);fill('#fff3cb60',i+2,0,2,h)
      fill(i%4?'#8a431116':'#fffef018',i,0,52,h)
    }
    for(const y of [6,h-8])fill(bronze,0,y,w,3)
  }
  tile('board',(w,h)=>{
    milk(w,h)
    type('THE ORCHID',768,48,712,55,coal,'bold Arial')
    for(const x of [337,1199]){
      star(x,48,30,wine)
      for(const j of [-1,1])fill(bronze,x-11,48+19*j,22,2)
    }
    type('DOORS  8·45',171,48,251,35,ox,'bold Arial')
    type('ALL  SEATS  10¢',1377,48,257,35,ox,'bold Arial')
  })
  tile('late',(w,h)=>{milk(w,h);type('LATE SHOW',240,55,402,56,coal,'bold Arial')})
  tile('chase',(w,h)=>{
    fill(band(0,h,coal,bronze,'#331a24',wine,coal),0,0,w,h)
    for(let j=-1;j<=48;j++)at(16+32*j,44,0,()=>{
      path('#271827','M-16 38V14L0 -26L16 14V38Z')
      rule(copper,3,-16,31,0,-16,16,31)
      rule(bronze,4,-8,40,0,6,8,40)
      disc(gold,0,26,3)
    })
    for(const y of [8,14,82,87])fill(y%2?wax:copper,0,y,w,2)
  })
  tile('sky',(w,h)=>{
    fill(band(0,h,'#472028','#1c1c2c','#0c1425','#1b1722','#45202a'),0,0,w,h)
    for(let i=0;i<556;i++)star(rand()*w,rand()*h,2+rand()**8*9,i%4?copper:wax)
    for(const y of [19,30,54,64,h-64,h-54,h-30,h-19])fill(y%3?bronze:gold,0,y,w,2)
    for(const s of [-1,1])at(w/2,h/2,0,()=>{
      for(let i=0;i<8;i++){
        const u=93+i*76
        disc(i%2?teal:bronze,u,0,139+i*6,1.8)
        star(u,-139-i*6,7);star(u,139+i*6,7)
      }
      for(const t of [-1,1])at(0,0,0,()=>{
        rule(copper,3,118,0,327,144,448,105,618,138,736,17)
        for(const [x,y]of [[327,144],[448,105],[618,138],[736,17]]){
          disc(coal,x,y,14);disc(gold,x,y,13,2);star(x,y,11)
        }
        path(gold,'M80 18Q290 123 400 49Q500 -21 720 50',3)
        path(bronze,'M90 47Q244 177 400 72Q500 0 763 89',3)
      },1,t)
      at(416,0,0,()=>{
        disc(coal,0,0,117);disc(gold,0,0,114,3);disc(teal,0,0,99,6)
        rays(60,83,94,copper,3)
        for(let j=0;j<8;j++)at(0,0,j*TAU/8,()=>{
          path(wine,'M0 -82Q-29 -44 0 -12Q29 -44 0 -82')
          path(gold,'M0 -82Q-29 -44 0 -12Q29 -44 0 -82',2)
        })
        disc(coal,0,0,35);disc(wax,0,0,30,2);star(0,0,25)
      })
    },s,1)
    at(w/2,h/2,0,()=>{
      disc(coal,0,0,217);disc(gold,0,0,213,4);disc(teal,0,0,198,11)
      rays(96,182,204,copper,3)
      for(let j=0;j<16;j++)at(0,0,TAU*j/16,()=>{
        path(j%2?teal:ox,'M0 -181L35 -90L0 -65L-35 -90Z')
        rule(gold,3,-34,-91,0,-178,34,-91)
        star(0,-145,j%2?12:29,j%2?gold:wax)
      })
      disc(coal,0,0,96);disc(copper,0,0,94,5);disc(wine,0,0,87);iris()
    })
  })
  tile('arch',(w,h)=>{
    fill(band(0,h,ox,brick,wine,coal),0,0,w,h)
    at(w/2,h*.5,0,()=>{
      rays(48,91,156,gold,3)
      disc(coal,0,0,103);disc(copper,0,0,97,5);disc(ox,0,0,89)
      at(0,0,0,iris,2.26)
    })
  })
  tile('rose',(w,h)=>{
    fill(band(0,h,coal,ox,wine,coal),0,0,w,h)
    at(w*.5,h*.5,0,()=>{
      rays(52,78,125,copper,2);disc(coal,0,0,97);disc(gold,0,0,90,3)
      for(let j=0;j<8;j++)at(0,0,j*TAU/8,()=>{
        path(j%2?wine:teal,'M0 -88L25 -42L0 -13L-25 -42Z')
        path(gold,'M0 -88L25 -42L0 -13L-25 -42Z',3)
      })
      disc(ox,0,0,34);disc(gold,0,0,36,3);star(0,0,30)
    })
  })
  tile('pilaster',(w,h)=>{
    fill(band(0,h,coal,wine,'#3a241e','#21121c'),0,0,w,h)
    for(const j of [-2,-1,0,1,2]){
      const y=36+Math.abs(j)*36,x=84+j*27
      rule(bronze,16,x,y,x,h-y)
      rule(gold,4,x-4,y,x-4,h-y)
      path(coal,'M'+(x-10)+' '+y+'l10 -22l10 22l-10 22Z')
      star(x,y,11)
    }
  })
  tile('grille',(w,h)=>at(w/2,h/2,0,()=>{
    disc(copper,0,0,131);disc(coal,0,0,126);disc(gold,0,0,118)
    disc(bronze,0,0,113);disc(coal,0,0,98)
    for(let j=-11;j<=11;j++)for(let i=-11;i<=11;i++){
      const x=i*9+(j%2)*4.5,y=j*9
      if(x*x+y*y<8820)disc(copper,x,y,2.6)
    }
    rays(26,103,110,wax,2);star(0,0,38)
  }))
  tile('handbill',(w,h)=>{
    fill('#e6bf85',0,0,w,h)
    for(const t of [10,15,23]){g.lineWidth=2;g.strokeStyle=ox;g.strokeRect(t,t,w-2*t,h-2*t)}
    type('THE  ROYALE',172,52,253,31,ox)
    type('S T A R   A V E N U E',172,85,215,12,bronze,'bold Arial')
    fill(coal,32,106,280,180)
    disc('#df743d',172,186,72);disc('#e6bf85',172,188,58);disc('#782735',172,178,48)
    star(152,158,13)
    // The projected forest slips out of the square of light.
    for(const s of [-1,1])at(172,106,0,()=>{
      for(let j=0;j<5;j++)at(37+j*17,180,-.036*j,()=>{
        const n=61+j*29
        for(let k=0;k<4;k++){
          const y=-n+k*.15*n,r=11+k*7
          path(j%2?coal:'#233638','M0 '+y+'l'+r+' '+(.44*n)+'l-'+r+' -9l-'+r+' 9Z')
        }
      })
      rule(coal,12,131,180,124,72,56,4,20,-3)
      rule(coal,4,116,80,81,38,33,35)
      rule(coal,4,116,110,50,73,42,49)
      rule(coal,9,125,121,110,59,102,-4)
      rule('#e6bf85',3,65,179,98,148,152,139)
    },s,1)
    path(coal,'M32 246Q126 212 172 266Q221 215 312 236V287H32Z')
    path('#edb66e','M124 286Q147 264 183 253L172 248L201 256L166 286Z')
    type('THE ORCHID',172,317,260,36,ox)
    type('T O N I G H T',172,359,156,20,wine,'bold Arial')
    rule(ox,2,35,378,309,378)
    type('9  &  11',172,410,192,42,ox)
    type('DOORS  8·45    •    SEATS  10¢',172,462,262,15,ox,'bold Arial')
    for(const x of [53,291])star(x,411,21,wine)
  })
  tile('pass',(w,h)=>{
    fill('#edaf60',0,0,w,h)
    for(const y of [9,16,h-9,h-16])fill(ox,0,y,w,3)
    type('ROYALE',145,53,229,50,coal)
    type('A D M I T    O N E',145,101,202,19,coal,'bold Arial')
    type('Nº 037614',145,138,139,22,wine)
    type('10¢',351,88,85,55,ox)
    for(let i=0;i<17;i++)disc(coal,295,8+i*10,3)
  })
  tile('dial',()=>type('0  •  1  0',136,32,246,43,wax,'bold Arial'))
  tile('stalls',()=>type('STALLS',104,32,181,32,wax))
  interiors({tile,at,fill,disc,path,rule,star,rays,band,type})
  const map=new THREE.CanvasTexture(canvas)
  map.userData.streetPrint=true
  map.anisotropy=8;map.colorSpace=THREE.SRGBColorSpace
  ctx.materials.royaleInlay=ctx.ink(0xffffff,{map,emissive:.42,vertexColors:true})
}
