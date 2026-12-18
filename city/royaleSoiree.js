import * as THREE from 'three'
import { sin, cos, tint } from './draft.js'
import { bends } from './royaleTubes.js'

const black=0x180f24, wine=0x431127, velvet=0x92182e, deep=0x3b1b27
const copper=0xb5643f, rose=0xff6354, bronze=0x8f502a, gilt=0xffbc6e, pearl=0xffe4ba

// A little shadow theatre seen through the amber glazing over the marquee.
// The hinged figures and the architectural stages use the same glass draw.
// Outline coordinates in cm from each foot. Film-like exaggerated profiles
// keep the raised hand, bass scroll and piano legible from the far kerb.
function paper(face,x,z,phase){
  let leaf=0
  return (path,color=black,bank=5)=>{
    for(const line of bends(path)){
      const contour=line.map(([a,b])=>new THREE.Vector2(a*.0118,b*.0118))
      const triangles=THREE.ShapeUtils.triangulateShape(contour,[])
      const points=contour.map(p=>[x+p.x,6.33+p.y,z+.004*leaf])
      for(const indices of triangles)face(indices.map(j=>points[j]),color,phase,bank)
      leaf++
    }
  }
}
function figures(face){
  const singer=paper(face,.125,1.289,.41)
  singer('M-28 0 Q-8 30 -9 66 C-15 74 -19 92 -12 104 Q-7 115 -17 125 L-10 137 Q-1 139 -5 145 Q-13 143 -12 150 L-15 151 L-11 156 C-14 169 9 175 13 160 Q16 151 8 144 Q7 140 18 137 L16 123 L11 111 C36 83 -5 61 29 0 Z',wine)
  singer('M-10 163 C-7 175 13 172 17 162 Q22 152 16 144 L6 142 Q1 147 -1 151 L1 157 L-9 158 Z')
  singer('M-11 136 Q-20 128 -31 116 L-43 135 L-44 147 L-47 144 L-51 146 L-48 132 L-36 110 Q-33 104 -28 109 L-8 126 Z',deep)
  singer('M16 136 Q28 126 36 123 L56 130 L63 138 L63 133 L72 138 L69 133 L58 127 L36 114 Q30 113 12 125 Z',deep)
  singer('M-14 120 L-4 130 L9 123 L16 137 L11 109 L-8 107 Z',0x291124)
  singer('M-5 105 C8 80 -14 46 18 2 L28 1 Q5 48 18 85 L9 107 Z',0x67152c)
  singer('M8 158 Q6 168 15 184 Q17 178 11 166 Q19 183 26 183 Q19 177 9 158 Z',black)
  singer('M7 148 L9 151 L12 148 L9 141 Z M-7 112 L2 114 L13 111 L2 110 Z',gilt)
  const mic=paper(face,.127,1.388,0)
  mic('M-49 1 L-47 140 L-45 140 L-45 1 Z M-58 0 Q-47 7 -36 0 Z M-52 142 L-52 154 Q-46 163 -40 154 L-41 142 Q-46 136 -52 142 Z',black,2)
  mic('M-50 146 L-42 146 L-42 148 L-50 148 Z M-50 151 L-42 151 L-42 153 L-50 153 Z',gilt,2)
  const piano=paper(face,-1.769,1.108,1.21)
  piano('M-20 0 L-20 58 L20 58 L22 0 L18 0 L16 53 L-14 53 L-16 0 Z',deep,2)
  piano('M-19 55 Q-25 69 -15 89 L-8 115 L0 121 Q-4 127 -6 134 Q-8 151 9 150 Q20 147 21 133 L24 127 L20 127 Q21 116 11 120 L10 115 C23 99 15 78 17 70 L34 58 Q40 53 41 42 L42 1 L29 1 L25 43 L6 52 L-20 52 Z')
  piano('M-13 142 L-4 145 L-2 155 Q11 158 21 150 L20 141 Q30 137 29 134 L-16 141 Z',black)
  piano('M9 108 Q18 105 19 85 L46 80 L53 74 L18 77 Q8 78 4 98 Z',deep,6)
  piano('M11 116 L16 109 L14 93 L5 113 Z',pearl)
  const casework=paper(face,-1.769,1.219,0)
  casework('M33 62 L33 77 L52 77 L52 93 L100 93 L100 56 L94 56 L94 0 L86 0 L86 56 L49 56 L49 0 L42 0 L42 62 Z M51 92 L54 93 L92 123 L97 120 L54 89 Z',black,2)
  casework('M33 76 L52 76 L52 72 L33 72 Z',copper,2)
  const bass=paper(face,1.739,1.065,2.118)
  bass('M-16 1 L-21 71 L-17 109 Q-14 137 -5 137 L-1 145 L-11 147 L-13 153 L-16 154 L-13 158 Q-16 174 0 175 Q15 174 11 159 L7 149 L11 140 C28 132 13 106 19 78 L17 49 L23 1 L9 1 L-2 64 L-6 0 Z')
  bass('M-24 163 L-12 168 L-12 178 L9 180 L11 170 L21 170 L21 166 Z M-7 135 L-23 127 L-30 166 L-38 169 L-31 118 L-9 125 Z')
  bass('M14 127 Q23 108 17 92 L-16 72 L-22 83 L10 98 L4 112 Z',deep,6)
  bass('M-3 140 L5 132 L1 118 L-6 132 Z',pearl)
  const fiddle=paper(face,1.739,1.194,2.118)
  fiddle('M-63 0 L-62 12 C-84 17 -97 45 -73 66 Q-62 76 -71 85 Q-84 103 -52 115 L-34 183 Q-39 196 -29 192 L-28 175 L-46 113 Q-22 109 -36 86 Q-46 75 -33 61 C-8 39 -30 16 -59 12 L-60 0 Z',0x451728)
  fiddle('M-34 183 L-29 183 L-53 46 L-59 46 Z M-62 12 L-62 45 L-52 45 L-60 12 Z',black)
  fiddle('M-53 73 Q-45 75 -47 69 L-52 54 L-54 57 Z M-68 70 L-68 59 L-73 62 Z',copper)
}

export function bandstand(d,face){
  d.block(0,5.838,-.271,5.167,3.971,1.979,black,'metal',.081)
  for(let j=0;j<12;j++){
    const a=-2.488+j*.413,b=-2.488+(j+1)*.413
    const tintAt=x=>tint(gilt,1.327-.317*Math.abs(x))
    face([[a,5.882,.751],[b,5.882,.751],[b,8.028,.751],[a,8.028,.751]],
      [0x722938,0x722938,tintAt(b),tintAt(a)])
    face([[a,8.028,.751],[b,8.028,.751],[b,9.667,.751],[a,9.667,.751]],
      [tintAt(a),tintAt(b),0xa74431,0xa74431])
  }
  for(const s of [-1,1]){
    for(let j=0;j<8;j++){
      const x=s*(2.006+j*.089),p=s*.05,z=1.493-.121*cos(j*1.79)
      face([[x,5.891,z],[x+p,5.891,z+.051],[x+p-.117*s,7.18,z+.133],[x-.117*s,7.18,z+.056]],
        [wine,velvet,velvet,wine])
      face([[x-.117*s,7.18,z+.056],[x+p-.117*s,7.18,z+.133],[x+p-.114*s*j,9.649,z+.091],[x-.114*s*j,9.649,z]],
        [wine,0xa32230,velvet,deep])
    }
    d.block(2.551*s,5.771,-.231,.353,4.169,3.984,bronze,'metal',.029)
    d.block(2.551*s,5.824,1.774,.336,3.888,.21,wine,'metal',.026)
    for(let j=-1;j<=1;j++)d.block(2.551*s+j*.112,5.927,1.851,.056,3.546,.14,gilt,'metal',.011)
    d.rod([2.553*s,5.881,1.912],[2.553*s,9.498,1.912],.043,rose,'lamp',6)
    for(const y of [5.896,6.109,9.361,9.532])d.block(2.551*s,y,1.747,.466,.098,.436,gilt,'metal',.023)
    for(let j=0;j<7;j++){
      const a=-1.144+j*.414,x=s*(1.116+.921*sin(a)),h=9.229-.334*cos(a*1.243)
      d.rod([x,9.548,1.043],[x,h,1.043],.014,bronze,'metal')
      d.ball(x,h,1.043,.083,.144,.082,tint(pearl,1.496),'lamp',8)
      d.column(x,h+.065,1.043,.113,.072,copper,'metal',.044,8)
      d.column(x,h+.126,1.043,.041,.021,gilt,'metal',.037,8)
      d.column(x,h-.152,1.043,.018,.037,bronze,'metal',.047,7)
    }
  }
  // Small swags of cut velvet over the strings of lamps. A double
  // gold braid finishes the lower hem at three different depths.
  for(const i of [-1,0,1]){
    const p=(j,h,z)=>[i*1.615+(j-6)*.135,9.527-.266*sin(j*Math.PI/12)+h,z]
    for(let j=0;j<12;j++){
      const a=p(j,0,1.489),b=p(j+1,0,1.489)
      face([a,b,[b[0],9.56,1.444],[a[0],9.56,1.444]],[wine,velvet,wine,deep])
      d.rod(a,b,.024,gilt,'metal',5)
      d.rod(p(j,.058,1.491),p(j+1,.058,1.491),.009,copper,'metal',4)
    }
  }
  figures(face)
  for(const x of [-2.351,-.827,.826,2.35]){
    d.block(x,5.811,1.696,.067,3.925,.092,bronze,'metal')
    d.block(x,5.811,1.749,.022,3.925,.027,gilt,'metal')
  }
  for(const y of [5.901,6.592,6.686,9.293,9.624])d.block(0,y,1.798,4.881,.053,.077,gilt,'metal')
  for(let j=-10;j<=10;j++){
    const x=j*.229
    d.block(x,5.937,1.797,.033,.654,.061,bronze,'metal')
    d.chain([[x-.111,6.224,1.8],[x,6.477,1.818],[x+.111,6.224,1.8],[x,6.009,1.818],[x-.111,6.224,1.8]],.017,gilt,'metal',4)
  }
  d.block(0,9.491,-.132,5.822,.462,4.34,wine,'metal',.066)
  for(let i=0;i<3;i++)d.block(0,9.562+.134*i,1.981,5.899+.146*i,.059,.289,i===1?rose:gilt,i===1?'lamp':'metal')
}
