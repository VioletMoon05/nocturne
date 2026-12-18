import * as THREE from 'three'
import { sin, cos, TAU } from './draft.js'

// Original raised brass letters with milk-glass faces. The profiles are
// drawn on a 100-unit cap height, with counters on the A, R and O.
const ellipse=(w,h)=>Array.from({length:24},(_,i)=>[45+w*cos(i*TAU/24),50+h*sin(i*TAU/24)])
const caps={
 T:[[[0,100],[88,100],[88,78],[78,87],[53,87],[53,6],[60,0],[28,0],[35,6],[35,87],[10,87],[0,78]]],
 H:[[[0,100],[30,100],[24,94],[24,63],[63,63],[63,94],[57,100],[87,100],[81,94],[81,6],[87,0],[57,0],[63,6],[63,50],[24,50],[24,6],[30,0],[0,0],[6,6],[6,94]]],
 E:[[[0,100],[79,100],[79,79],[70,87],[24,87],[24,64],[52,64],[59,70],[59,46],[52,52],[24,52],[24,13],[70,13],[82,25],[82,0],[0,0],[6,6],[6,94]]],
 R:[[[0,100],[48,100],[61,99],[73,94],[81,86],[84,75],[83,65],[78,57],[71,51],[60,47],
    [85,6],[92,0],[64,0],[67,5],[42,45],[24,45],[24,6],[30,0],[0,0],[6,6],[6,94]],
    [[24,57],[47,57],[56,59],[62,63],[65,71],[63,79],[57,85],[47,87],[24,87]]],
 O:[ellipse(45,51),ellipse(27,39)],
 Y:[[[-2,100],[28,100],[24,95],[47,60],[71,95],[67,100],[94,100],[87,94],[55,47],[55,6],[62,0],[30,0],[37,6],[37,47],[5,94]]],
 A:[[[-3,0],[3,6],[42,102],[49,102],[87,6],[94,0],[63,0],[67,5],[61,21],[25,21],[18,5],[22,0]],
    [[29,33],[56,33],[43,68]]],
 L:[[[0,100],[31,100],[24,94],[24,13],[64,13],[77,26],[77,0],[0,0],[6,6],[6,94]]],
}
const type=new Map()
function die(letter) {
  if(type.has(letter))return type.get(letter)
  const paths=caps[letter].map((path,n)=>{
    const pts=path.map(([x,y])=>new THREE.Vector2(x-45,y-50))
    if(THREE.ShapeUtils.isClockWise(pts)!==(n>0))pts.reverse()
    return pts
  })
  const triangles=THREE.ShapeUtils.triangulateShape(paths[0],paths.slice(1))
  const result={paths,triangles}
  type.set(letter,result)
  return result
}
function word(d,text,x,y,z,w,h){
  const pitch=w/text.length,depth=.114*h
  const face=d.batch('shade')
  for(const [i,ch]of [...text].entries()){
    const u=x+(i+.5-text.length/2)*pitch
    const {paths,triangles}=die(ch)
    const start=face.p.length/3
    for(const path of paths){
      const p=(a,dz=0)=>[u+a.x*.0088*pitch,y+a.y*.01*h,z+dz]
      for(let k=0;k<path.length;k++){
        const a=path[k],b=path[(k+1)%path.length]
        const v=p(a,depth)
        const f=(a.y+51)/102
        const light=[1.27+.22*f,.531+.531*f,.161+.439*f]
        d.vertex(face,...v,0,0,1,light,0,0)
        d.face([p(a),p(b),p(b,depth),v],a.x<b.x?0xac5a39:0x743127,'metal')
      }
    }
    for(const [a,b,c]of triangles)face.i.push(start+a,start+b,start+c)
  }
}

export function castName(d,w,front){
  if(!front)return word(d,'ROYALE',0,5.212,.029,w*.921,.523)
  word(d,'THE',-2.919,5.204,.029,1.37,.342)
  word(d,'ROYALE',.874,5.207,.029,5.296,.59)
  for(const s of [-1,1])for(let i=0;i<2;i++){
    const y=5.204+s*(.223+i*.052)
    d.panel(-2.919,y-.011,.044,1.293-i*.287,.022,i?0xf7c06c:0xb9643e,'shade')
  }
}
