import { TAU,cos,sin } from './draft.js'
import { portPlate } from '../render/portPlate.js'

const cream='#ffe8b5',gold='#ecaa54',ink='#10172a',vermillion='#df3c32',wine='#7a1934',blue='#125065',soda='#8fddc7'

// Eight local window cards pulled at the Herald. The stock is narrow enough
// to fit between a pair of vertical brass strips on the end of a display.
export function shopCards(g,{tile,disc,text,rect,line,path}){
  const pose=(x,y,a,s,draw)=>{
    g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);draw();g.restore()
  }
  const rays=(x,y,n,col)=>{
    for(let k=0;k<n;k++){
      const a=k*TAU/n,u=277*sin(a),v=277*cos(a)
      path('M'+x+' '+y+' l'+u+' '+v+' l'+(-.061*v)+' '+.061*u+'Z',col)
    }
  }
  function card(i,label,caption,col,draw){
    tile(i*256,0,256,320,ink,()=>{
      g.save()
      g.beginPath();g.rect(11,53,234,220);g.clip()
      rect(11,53,234,220,col)
      draw()
      g.restore()
      text(label,128,34,29,cream,222,true,1.87)
      text(caption,128,292,18,gold,221,false,1.33)
      for(const y of [51,275])line(9,y,247,y,2,gold)
      for(const j of [5,9]){g.strokeStyle=j===5?gold:cream;g.lineWidth=j===5?2:1;g.strokeRect(j,j,256-2*j,320-2*j)}
      for(const x of [7,249])for(const y of [7,313])disc(x,y,3,cream)
    })
  }
  card(0,'DAYBREAK','THE NEW WIRELESS',blue,()=>{
    rays(79,166,24,'#2d8782')
    disc(79,166,71,cream)
    path('M19 260L156 61H241L93 269Z',vermillion)
    for(let k=0;k<3;k++){
      const r=20+9*k
      g.beginPath();g.arc(196,93,r,1.29,2.974)
      g.lineWidth=4;g.strokeStyle=cream;g.stroke()
    }
    pose(139,203,-.217,1,()=>{
      path('M -77 -39 H70 L97 -20 V53 H-66 L-86 39 V-25Z',ink)
      path('M -75 -30 H66 L77 -22 V40 H-76 Z',gold)
      rect(-71,-25,142,59,ink)
      for(let k=0;k<11;k++)rect(-67+k*7,-19,4,48,k%4?gold:cream)
      disc(41,1,22,cream);disc(41,1,18,blue)
      for(let k=-3;k<=3;k++)line(41+12*sin(k*.37),1-12*cos(k*.37),41+17*sin(k*.37),1-17*cos(k*.37),2,cream)
      line(41,1,51,-13,3,vermillion)
      for(let k=0;k<3;k++)disc(25+15*k,25,4,gold)
    })
  })
  card(1,'THE PEN','WRITING IN GOLD','#e5b46c',()=>{
    for(let j=0;j<19;j++)line(0,j*10+77,255,j*10+54,1,'#845940')
    path('M-17 81 Q119 66 96 144 Q61 232 91 307 H-14Z',blue)
    path('M 64 246 C -1 258 212 286 204 234 C 193 201 116 216 116 247 Q116 270 245 260 V290 H16Z',ink)
    disc(68,236,9,ink)
    pose(73,219,.695,1,()=>{
      rect(-45,-286,90,179,ink);rect(-36,-286,7,179,blue)
      rect(-44,-109,88,15,wine)
      for(const y of [-115,-108,-95])rect(-44,y,88,3,cream)
      path('M-39 -90 H39 Q27 -78 34 -55 L0 0 L-34 -55 Q-25 -78 -39 -90Z',ink)
      path('M-33 -87 H33 Q23 -73 29 -55 L0 -7 L-28 -55 Q-21 -73 -33 -87Z',cream)
      path('M-19 -80H27Q18 -64 22 -53L0 -21Z',gold)
      disc(0,-51,7,ink);line(0,-51,0,-6,3,ink)
      for(const x of [-1,1])path('M'+(18*x)+' -79 L'+(22*x)+' -53 L'+(9*x)+' -39Z',wine)
    })
  })
  card(2,'THE REGENT','HATS AND SILKS',wine,()=>{
    disc(112,155,101,gold)
    for(let j=0;j<17;j++)line(12,75+10*j,216,75+10*j,1.8,'#82203375')
    path('M 83 171 L172 139 L185 172 L171 196 L177 226 L224 283 H26 L99 217Z',ink)
    path('M 160 134 Q185 143 177 167 L199 187 L183 191 L184 201 L177 204 L184 208 L181 220 Q174 226 131 206 L134 182 L117 177 L106 144Z',cream)
    path('M 145 186 Q155 202 181 207 L174 219 L151 213Z',gold)
    path('M 169 162 L179 163 L174 168Z',ink)
    path('M84 221 L126 257 L136 237 L170 236 L148 284 H117Z',cream)
    path('M43 276 L49 239 L96 207 L135 277 L72 233 L87 254Z',blue)
    pose(130,131,-.247,1,()=>{
      path('M-80 5 L-63 -63 Q-62 -78 -6 -64 Q43 -78 51 -53 L68 0Z',ink)
      path('M-66 -29 L53 -23 L58 -7 L-71 -12Z',vermillion)
      path('M-119 -6 Q-86 -2 -38 -2 Q56 6 112 -7 Q131 -6 98 10 Q-40 37 -117 2Z',ink)
      path('M-91 3 Q-35 8 92 2 Q-25 17 -91 3Z',blue)
      line(-46,-21,-84,-75,2,cream)
      path('M-53 -32 Q-90 -44 -91 -83 Q-59 -81 -65 -53Z',gold)
    })
  })
  card(3,'BLOOMS','ROSES CUT TO ORDER',blue,()=>{
    path('M14 274 Q110 238 154 159 Q153 242 27 282Z',soda)
    path('M73 260 Q50 219 21 221 Q29 255 73 260Z',gold)
    path('M118 255 Q156 204 207 225 Q187 258 118 255Z',soda)
    pose(119,150,-.241,1,()=>{
      for(let i=0;i<9;i++)pose(0,0,i*TAU/9,1,()=>{
        path('M0 0 L-53 -44 Q-88 -76 -9 -97 Q28 -104 45 -63Z',i%2?wine:vermillion)
        path('M-40 -66 Q-34 -85 -20 -87 L-4 -94 Q36 -109 45 -63 Q25 -97 -40 -66Z',cream)
      })
      for(let i=0;i<9;i++)pose(0,0,i*.658,1-i*.071,()=>{
        path('M-59 -27 Q-39 -86 39 -37 L38 28 L-8 -3Z',i%2?'#b32f44':wine)
        path('M-58 -27 Q-37 -83 41 -36 L49 -23 Q-5 -52 -58 -27Z',i%2?cream:gold)
      })
      disc(0,0,11,gold)
    })
  })
  card(4,'LONG PLAY','JAZZ AFTER DARK',ink,()=>{
    disc(160,192,122,wine)
    for(let j=0;j<13;j++){
      g.beginPath();g.arc(160,192,49+j*5.8,0,TAU)
      g.lineWidth=1.7;g.strokeStyle=j%3?'#a83747':'#c5474d';g.stroke()
    }
    disc(160,192,43,vermillion)
    pose(121,177,-.41,1,()=>{
      path('M-49 -22 H39 Q68 -46 80 -87 H90 V43 H80 Q72 7 35 -11 H-50Z',gold)
      path('M-18 -21 H45 L78 -67 L65 -24 H-18Z',cream)
      rect(-113,-22,67,9,gold);rect(-115,-28,11,21,cream)
      path('M-63 -16 C-94 -12 -94 22 -66 22 H23 C55 21 54 -15 28 -18',gold)
      path('M-66 -8 C-81 -8 -81 13 -66 13 H25 C38 12 38 -9 25 -9Z',ink)
      for(let k=0;k<3;k++){
        rect(-33+k*17,-31,11,69,gold)
        rect(-30+k*17,-41,5,71,cream)
        rect(-36+k*17,-42,16,5,gold)
      }
    })
    for(let k=0;k<2;k++)pose(41+k*141,118+k*119,.041,1,()=>{
      disc(0,0,10,cream);rect(5,-37,5,37,cream)
      path('M5 -37 Q16 -28 33 -26 V-15 Q14 -21 5 -28Z',cream)
    })
  })
  const posters=[
    ['UNION LINE','NORTH STAR','quay'],
    ['SOUTH POINT','BRIDGE BY NIGHT','southpoint'],
    ['IRON WORKS','MONROE FOUNDRY','foundry']
  ]
  for(const [i,[title,place,id]] of posters.entries()){
    card(5+i,title,place,ink,()=>{
      g.translate(10,47);g.scale(236/490,232/515)
      portPlate(g,id)
    })
  }
}
