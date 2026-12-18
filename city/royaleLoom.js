import { TAU, random } from './draft.js'

// A lower strip of the sign painter's plate supplies the inside of the
// house. All the embroidery, chair numbers and glass share one texture.
export const cloth={
  cranes:[0,1024,832,512], rosework:[832,1024,512,512],
  brocade:[1344,1024,256,256], backrest:[1344,1280,256,256],
  dawn:[1600,1024,448,256], braid:[1600,1280,448,128], numbers:[1600,1408,448,128]
}

export function interiors({tile,at,fill,disc,path,rule,star,rays,band,type}){
  const rand=random(348742)
  const ink='#110f20',night='#21182c',plum='#4d1a2c',ruby='#9c2a34',lake='#185260'
  const bark='#65362e',bronze='#9b5840',gold='#e9a257',cream='#ffdc99',pearl='#fff4c9'
  const edging=(w,h,c,k)=>rule(c,3,k,k,w-k,k,w-k,h-k,k,h-k,k,k)
  const tileIn=(id,fn)=>tile(id,fn,false)
  tileIn('cranes',(w,h)=>{
    fill(band(0,h,'#0f1d35','#185167','#532438','#bd5b37',night),0,0,w,h)
    // An arched sky, a river, and one pair of cranes. The far wing is
    // in shade. On the near wing each flight feather is a brush stroke.
    at(471,164,0,()=>{
      for(let i=0;i<42;i++)at(0,0,TAU*i/42,()=>{
        path(i%2?'#e5ad5b21':'#2331404d','M0 0L-49 -611H40Z')
        rule('#e5ba691f',2,0,0,41,-611)
      })
      for(const [r,c,k]of [[149,bronze,2],[124,gold,2],[102,ruby,8],[97,gold,0],[91,cream,0],
        [85,pearl,0],[67,'#fff7e6',0]])disc(c,0,0,r,k)
      for(let i=0;i<46;i++){
        const x=rand()*748-374,y=rand()*213-139
        if(x*x+y*y>16400)star(x,y,rand()**3*8+2,gold)
      }
    })
    for(let i=0;i<24;i++){
      const x=i*36-9,n=244+rand()*79
      fill(i%3?night:'#372235',x,n,37,356-n)
      if(i%2)fill(ink,x+8,n-22,23,29)
      for(let u=0;u<3;u++)for(let v=n+8;v<339;v+=13)
        if(rand()<.46)fill(i%2?gold:bronze,x+6+u*8,v,3.6,5)
    }
    for(const s of [-1,1])at(416,0,0,()=>{
      for(const [x,y,b]of [[125,292,28],[177,247,49],[228,223,39],[293,129,57],[368,211,81]]){
        fill(ink,x-b*.5,y,b,357-y)
        for(let i=1;i<4;i++)fill(ink,x-b*(.5-i*.122),y-i*9,b*(1-i*.244),11)
        fill(ink,x-1.6,y-62,3.2,67)
        for(let k=-1;k<=1;k++){
          fill(k?bronze:gold,x+8*k-1,y-5,3,24)
          for(let v=y+27;v<339;v+=8)if(rand()<.57)fill(k?gold:cream,x+8*k-2,v,4,3)
        }
      }
    },s,1)
    fill(band(347,164,plum,lake,night,ink),0,347,w,164)
    for(let j=0;j<19;j++){
      const y=352+j*7
      fill(ink,0,y,w,2)
      for(let i=0;i<9;i++){
        const x=i*98+rand()*66-28
        fill(i===5?cream:i%2?'#31808a':bronze,x,y+2,16+rand()*47,2+rand()*2)
      }
    }
    const bird=()=>{
      path(ink,'M-4 -9 Q-67 -82 -166 -74 Q-103 -62 -42 -10 L-8 4Z')
      path(cream,'M-38 -3 Q-13 -17 14 -8 Q49 3 72 -13 Q88 -26 102 -19 L143 -13 L101 -10 Q94 -11 85 -6 Q49 23 12 13 Q-21 11 -38 -3')
      path(ink,'M101 -19 L143 -13 L99 -12 M-34 -4 L-149 35 L-22 1')
      path(gold,'M18 -6 Q-21 -98 -131 -131 Q-91 -108 -82 -85 L-16 1Z')
      for(let j=0;j<8;j++){
        const x=-131-j*6,y=-131+j*15
        path(j%2?cream:pearl,'M8 -2 Q-49 '+(y-6)+' '+x+' '+y+' Q-91 '+(y+8)+' -25 0Z')
        rule(bronze,1.5,-19,-3,x,y)
      }
      disc(ink,93,-17,2.4)
      rule(gold,2.5,-31,-3,-141,21)
    }
    at(399,209,-.146,bird,1.086)
    at(598,277,-.197,bird,.519)
    for(const s of [-1,1])at(w*.5,h*.5,0,()=>{
      path(ink,'M-397 232 V-182 Q-365 45 -154 232Z')
      for(let j=0;j<6;j++)path(j%2?gold:bronze,'M-392 '+(-217+j*36)+' Q-349 98 '+(-157-j*34)+' 228',4)
      star(-368,171,18,cream)
    },s,1)
    edging(w,h,ink,10);edging(w,h,gold,17);edging(w,h,bronze,23)
  })
  tileIn('rosework',(w,h)=>at(w/2,h/2,0,()=>{
    for(const [r,c]of [[369,plum],[254,ink],[247,gold],[241,plum],[229,bronze],[225,night],[185,lake],[171,bark],[167,ink]])disc(c,0,0,r)
    rays(96,233,238,cream,3)
    for(let j=0;j<24;j++)at(0,0,j*TAU/24,()=>{
      path(j%2?bronze:gold,'M-21 -188L0 -221L21 -188L0 -155Z')
      path(j%2?lake:plum,'M-16 -188L0 -213L16 -188L0 -162Z')
      star(0,-190,j%2?9:17)
      path(j%2?plum:bark,'M-25 -128L0 -167L25 -128L0 -52Z')
      rule(gold,3,-24,-126,0,-163,24,-126)
      rule(cream,2,0,-141,0,-89)
    })
    for(let i=0;i<8;i++)at(0,0,i*TAU/8,()=>{
      path(gold,'M0 -157 L19 -57 L0 -30 L-19 -57Z')
      path(i%2?lake:ruby,'M0 -132 L13 -59 L0 -39 L-13 -59Z')
      path(bronze,'M0 -147 L19 -57 L0 -30Z')
      star(0,-73,11)
    })
    disc(gold,0,0,53);disc(bark,0,0,49);disc(ink,0,0,41)
    star(0,0,39,cream)
  }))
  tileIn('brocade',(w,h)=>{
    fill('#751833',0,0,w,h)
    for(let j=-1;j<4;j++)for(let i=-1;i<3;i++)at(i*128+(j%2)*64,j*64,0,()=>{
      path('#52132c','M-64 23Q0 -71 64 23Q0 -24 -64 23')
      path('#9c3740','M-64 29Q0 -51 64 29',3)
      for(let k=-2;k<=2;k++)at(0,52,k*.221,()=>{
        path('#8f283e','M0 0L-4 -38L0 -56L4 -38Z')
      })
      star(0,16,9,'#b84a41')
    })
    for(let j=0;j<512;j++)fill(j%2?'#ffca7c0a':'#1b07100d',rand()*256,0,.78,256)
  })
  tileIn('backrest',(w,h)=>{
    fill(band(0,h,'#3a101f','#65162a','#541123','#310d21'),0,0,w,h)
    for(const [c,v]of [[ink,8],[bronze,11],['#aa433f',17]]){
      path(c,'M'+v+' 258 V59 Q'+v+' '+v+' 117 '+v+' H139 Q'+(256-v)+' '+v+' '+(256-v)+' 59 V258',3)
    }
    for(let i=-4;i<=4;i++){
      const u=128+i*23
      rule('#290e1e8f',3,u,252,u,67+Math.abs(i)*8)
      rule('#bd625333',3,u+4,254,u+4,79+Math.abs(i)*8)
      if(Math.abs(i)===4)continue
      path('#290e1e8f','M'+u+' 132 l12 -22 l12 22 l-12 22 Z',2)
    }
    for(let i=-6;i<=6;i++)rule(bronze,2,128,78,128+i*13,28+i*i*.81)
    disc(plum,128,68,18);disc(gold,128,68,18,2);star(128,68,15)
  })
  tileIn('numbers',()=>{
    for(let j=0;j<4;j++)for(let i=0;i<16;i++){
      const x=i*28,y=j*32
      fill(band(y,32,bark,cream,gold,bronze),x,y,28,32)
      const n=String.fromCharCode(65+j)+(i+1)
      type(n,x+14,y+16,i<9?17:23,14,ink,'bold Arial')
    }
  })
  tileIn('dawn',(w,h)=>{
    fill(band(0,h,night,ruby,'#dd6738',cream),0,0,w,h)
    at(w/2,240,0,()=>{
      for(let j=-6;j<=6;j++)at(0,0,j*TAU/26,()=>{
        const long=j%2===0
        path(ink,'M0 -19 L-24 -173 L0 -220 L24 -173Z')
        path(long?lake:plum,'M0 -32 L-19 -172 L0 -211 L19 -172Z')
        path(long?'#e28947':'#c14d35','M0 -44 L-12 -167 L0 -132 L12 -167Z')
        star(0,-176,long?19:11,cream)
      })
      for(const [q,k,c]of [[227,8,ink],[222,3,gold],[114,4,ink],[107,6,gold],[56,0,ink],[49,0,cream],[34,0,'#f38c41']])disc(c,0,0,q,k)
    })
    fill(ink,0,237,w,h-237);fill(gold,0,241,w,3)
  })
  tileIn('braid',(w,h)=>{
    fill(plum,0,0,w,h)
    for(const y of [7,20,105,118])fill(gold,0,y,w,3)
    fill(ink,0,29,w,69)
    for(let j=0;j<5;j++)at(112*j,64,0,()=>{
      path(lake,'M-56 0L0 -32L56 0L0 32Z')
      path(gold,'M-56 0L0 -32L56 0L0 32Z',3)
      path(ink,'M-39 0L0 -26L39 0L0 26Z')
      star(0,0,27,cream)
    })
  })
}
