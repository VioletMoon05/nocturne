import { random, TAU } from './draft.js'

const cream='#ffe1a0', gold='#dda565', ink='#120f24', copper='#af674a'
const sea='#579fa3', indigo='#142849', blue='#30528d', claret='#5f182f'
const sides=[-1,1]

// Cut the two inscriptions around the spread of the owl. The oversized
// crossbar and high waists read even on the corners of the bowed signs.
const capitals={
  T:'M0 1H28M14 1V52',H:'M2 0V52M26 0V52M2 19H26',
  E:'M28 1H2V51H28M2 19H21',N:'M2 52V1L26 51V0',
  I:'M14 1V51M4 1H24M4 51H24',G:'M27 11Q26 1 14 1Q2 1 2 15V37Q2 51 14 51Q26 51 26 37V26H15',
  L:'M2 0V51H28',B:'M2 1V51H13Q27 51 27 35Q27 21 14 21H2H14Q26 21 26 11Q26 1 14 1Z',
  R:'M2 52V1H13Q27 1 27 15Q27 27 13 27H2M12 27L28 52',
  A:'M0 52L14 1L28 52M5 37H23',Y:'M0 0L14 26L28 0M14 26V52'
}

export function headboards({g,at,rect,grad,path,star}){
  for(const [i,words]of ['THE NIGHT','LIBRARY'].entries())at(768+384*i,768,0,()=>{
    rect(grad(0,0,0,128,ink,'#285258','#1f373f',ink),0,0,384,128)
    for(const s of sides)at(192,64,0,()=>{
      g.scale(s,s)
      path(gold,'M-162 -50H171L183 -38V22M-136 -45H153M-74 -43H93',1.7)
      path(copper,'M175 -27L187 0 175 27 162 0Z',1.8)
      star(175,0,17,cream)
    })
    const spacing=i?44:34.9
    for(const [j,c]of [...words].entries())if(c!==' '){
      at(192+(j-(words.length-1)*.5)*spacing-14,38,0,()=>{
        path('#3d1d28',capitals[c],9)
        path(grad(0,0,0,52,'#fff9d5','#ffda8b','#fff5ca'),capitals[c],5.3)
      })
    }
  })
}

// A single printer's sheet folds over the vault, the two lights of a
// transom, the nap of the runner and the bookcase tickets.
export function charts({g,at,rect,disk,grad,path,line,star,type,frame}){
  const rand=random(63953)
  function ellipse(x,y,rx,ry,c,w){
    g.beginPath()
    g.ellipse(x,y,rx,ry,0,0,TAU)
    g.strokeStyle=c;g.lineWidth=w;g.stroke()
  }
  function medal(x,y,r,angle) {
    at(x,y,angle,()=>{
      disk('#132448',0,0,r)
      for(const k of [1,.961,.831])ellipse(0,0,k*r,k*r,k===1?gold:'#aa815d',k===1?2.45:1.2)
      for(let j=0;j<36;j++)at(0,0,TAU*j/36,()=>{
        const t=j%3===0
        line(t?gold:sea,t?2:1,0,r*.839,0,r*(t?.959:.911))
        if(t)star(0,r*.748,4.8,j%2?sea:cream)
      })
      for(let j=0;j<8;j++)at(0,0,TAU*j/8,()=>{
        const tip=j%2?r*.531:r*.688
        path(j%2?copper:gold,'M0 0L-9 -12L0 -'+tip+'Z')
        path(j%2?sea:blue,'M0 0L9 -12L0 -'+tip+'Z')
      })
      disk(ink,0,0,12);disk(cream,0,0,8)
    })
  }
  function sky(){
    rect(grad(0,0,0,256,'#080f25',indigo,'#244786','#182e58','#0c1830'),0,0,1024,256)
    rect(grad(0,0,1024,0,'#29152db6','#3928501f','#68dce01c','#4d568709','#29152db6'),0,0,1024,256)
    for(let j=0;j<480;j++){
      const r=rand()
      star(rand()*1024,rand()*256,.57+5.72*r**8,j%4?'#a4bddf':'#c9825e')
    }
    for(const s of sides)at(512,128,0,()=>{
      g.scale(s,s)
      path('#378ea7aa','M-512 -42 C-246 -276 220 220 510 -62',4)
      path('#e9b76c9d','M-512 -57 C-246 -296 220 201 510 -77',1.3)
      path('#9bb1df66','M-512 -74 C-246 -314 220 183 510 -94',1.3)
      for(let k=0;k<5;k++){
        const a=k*43
        path('#d3a45b58','M'+(-453+a)+' -128 Q'+(-562+a)+' -19 '+(-465+a)+' 128',1)
      }
      const net=[[-385,-51],[-358,-78],[-301,-61],[-331,-14],[-304,18],[-291,71],[-239,54],[-186,66],[-164,28],[-102,13]]
      for(const [i,[x,y]]of net.entries()){
        if(i>0)line('#cd945e',1.25,...net[i-1],x,y)
        disk('#163357',x,y,6);star(x,y,i%3?5:10,cream)
        if(i%3===0)ellipse(x,y,11,11,'#5db1ab',1.2)
      }
      for(const j of [0,1,2])line(j?sea:gold,j===0?2.2:1.1,-512,-116+5*j,512,-116+5*j)
      for(let i=-12;i<=12;i++)star(i*39+1,-111,5,i%3?gold:cream)
    })
    for(const s of sides){
      at(512+s*432,128,0,()=>{
        g.scale(s,1)
        for(let j=-4;j<=4;j++)at(0,0,.153*j,()=>{
          path(j%2?'#2e5d78':'#2e405d','M0 0L94 -13V12Z')
          line(j%2?gold:copper,1.8,0,0,92,0)
        })
        medal(-9,0,56,.386)
      })
      at(512+s*219,105,-.31*s,()=>{
        ellipse(0,0,66,66,'#92675b',1.6)
        ellipse(0,0,54,54,'#74b2b7',1.4)
        disk('#1a3057',0,0,51)
        for(let j=0;j<16;j++)at(0,0,TAU*j/16,()=>star(0,60,4,j%2?sea:cream))
        disk(grad(0,-39,0,39,cream,copper),0,0,39)
        disk('#1c3357',s*11,-8,34)
        star(s*9,-4,23,cream)
        ellipse(0,0,93,21,'#53a7ab90',1.4)
      })
    }
    medal(512,128,88,0)
    for(let i=0;i<3050;i++){
      rect(i%2?'#d6b97c24':'#070a172b',rand()*1024,rand()*256,.5+rand()*3,.3+rand()*1.6)
    }
  }
  at(0,1280,0,()=>{
    g.beginPath();g.rect(0,0,1024,256);g.clip();sky()
  })
  at(1024,1280,0,()=>{
    rect(grad(0,0,0,256,'#181934',blue,'#348187','#ee9558','#fdc777'),0,0,144,256)
    const pane=(p,c)=>{path(c,p);path(ink,p,3.1)}
    for(const s of sides)at(72,0,0,()=>{
      g.scale(s,1)
      pane('M0 4L59 51L72 126L53 113Z','#a03a3f')
      pane('M21 7L61 32L72 83L59 51Z',gold)
      pane('M0 14L59 111L0 46Z','#478b9c')
      pane('M0 192L63 129L52 194L0 234Z','#e39a47')
      pane('M72 156L67 229L25 249L54 202Z','#4ca7a1')
      pane('M0 202L44 170L39 193L0 219Z','#ab4835')
      path(ink,'M0 45L57 132L0 198M12 5L57 39M0 235L65 196',3)
    })
    disk('#222040',72,141,32);ellipse(72,141,31,31,gold,3)
    star(72,141,32,cream)
    for(let i=0;i<280;i++)rect(i%2?'#fffaa727':'#2c124d44',rand()*142,rand()*250,2+rand()*3,2+rand()*3)
  })
  at(1168,1280,0,()=>{
    rect(grad(0,0,256,0,'#3e1326',claret,'#77233c',claret,'#3e1326'),0,0,256,256)
    g.beginPath();g.rect(0,0,256,256);g.clip()
    for(const s of sides)at(128,128,0,()=>{
      g.scale(s,s)
      path('#8e3e3e','M0 -128L116 0L0 128L-116 0Z',1.5)
      path('#943c36','M0 -108L95 0L0 108L-95 0Z',1.2)
      for(let j=0;j<3;j++){
        const x=102-9*j
        path(j===0?'#b26641':'#843339','M'+x+' -128V-38L58 0L'+x+' 38V128',2.4)
      }
      for(let j=-4;j<=4;j++)star(113,j*32,9,'#a65241')
      for(let j=-3;j<=3;j++)at(0,0,TAU*j/16,()=>{
        path('#863339','M0 -81L9 -19L0 -40L-9 -19Z')
        star(0,-71,j%2?7:10,'#b46344')
      })
    })
    for(let i=0;i<1800;i++)rect(i%3?'#35142944':'#ed8c4144',rand()*256,rand()*256,rand()*4+1,rand()*1.6)
  })
  for(const [i,name]of ['HISTORY','POETRY','VOYAGES','FICTION','DRAMA','MUSIC','ESSAYS','ART'].entries())at(1424,1280+i*32,0,()=>{
    rect('#b17242',0,0,112,32);rect('#37182c',3,3,106,26);frame(gold,1,5,5,102,22)
    type(name,56,17,81,15,cream)
    for(const s of sides)star(56+44*s,16,4)
  })
}
