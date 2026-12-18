import { TAU, sin, cos } from './draft.js'

const brass=0xbc7742, rim=0xe0a566, back=0x121c2d, bronze=0x754334
const iron=0x334962, pine=0x38605d, copper=0x995445, opal=0xffcc86
const signs=[-1,1]

// The office has a cusped lower chord and cast brass lanterns. Its
// neighbour carries the heavier floor of the works on an open steel web.
export function galleryUnderframe(d,{r,office,work,bays,bottom,beam,panel}){
  const colour=office?pine:copper
  const axis=(f,x,h,v=0)=>[f.x+x*f.nx+v*f.nz,f.y+h,f.z+x*f.nz-v*f.nx]
  function chord(f) {
    const t=f.u*bays
    const fade=Math.min(1,t,bays-t)
    const crest=.5+.5*cos(TAU*(t-1.5)/4)
    return bottom(f)-.051-fade*(office?.221+.472*crest*crest:.403)
  }
  function metal(pts,c,side=1){
    d.face(side===1?pts:pts.reverse(),c,'metal')
  }
  function flange(a,b,s) {
    const w=(r-.068)*s,v=(r-.297)*s
    const low=chord(a),end=chord(b)
    const top=bottom(a),t=bottom(b)
    const edge=(y,h,u=w)=>[a.p(u,low+y),b.p(u,end+y),b.p(u,end+h),a.p(u,low+h)]
    // The returned lower plate, its side bead and the lip reflect the
    // street in three different directions as a car approaches the bend.
    metal([a.p(v,low),b.p(v,end),b.p(w,end),a.p(w,low)],iron,s)
    metal(edge(0,.142),colour,s)
    panel(-1,edge(.019,.061,w+.012*s),office?rim:brass,office?.846:.612)
    if(office){
      metal([a.p(w-s*.115,low+.112),b.p(w-s*.115,end+.112),
        b.p(w-s*.115,t+.028),a.p(w-s*.115,top+.028)],back,s)
      beam(a.p(w-s*.089,low+.152),b.p(w-s*.089,end+.152),.046,brass)
    }
  }
  function seat(f,s,h){
    const x=(r-.164)*s
    // The outer gusset has an inset triangular cheek. Its lower corner
    // turns back to a real shoe which also carries the transverse brace.
    const q=(u,v,y)=>axis(f,(r-.05+u)*s,y,v)
    const head=bottom(f),foot=chord(f)
    if(foot<head-.234){
      metal([q(.035,-.345,head+.133),q(.035,.345,head+.133),
        q(.035,.101,foot+.061),q(.035,-.101,foot+.061)],colour,-s)
      beam(q(.042,-.098,foot+.028),q(.042,.098,foot+.028),.058,rim)
      beam(q(.068,0,foot+.108),q(.068,0,head+.118),.039,brass)
    }
    const toe=f.p(x,foot+.075),web=f.p(x*.65,h-.216)
    beam(f.p(x,head+.164),toe,.093,iron)
    beam(toe,web,.086,colour)
    beam(web,f.p(0,h),.064,brass)
    beam(web,f.p(x*.61,-.348),.049,iron)
  }
  function chandelier(f,i){
    const grand=office&&i===9
    const [x,y,z]=f.p(0,grand?-1.418:-1.367)
    const size=grand?1.154:work?.893:.998
    const tone=work&&i===5?0x9cded7:opal
    const bell=(base,h,low,top,c)=>d.column(x,y+base*size,z,low*size,h*size,c,'metal',top*size,12,0,false)
    const at=(n,r,h)=>[x+size*r*cos(n*TAU/12),y+size*h,z+size*r*sin(n*TAU/12)]
    bell(.324,.182,.418,.16,iron)
    bell(.142,.211,.713,.376,colour)
    bell(.112,.082,.754,.716,brass)
    bell(.083,.055,.728,.781,back)
    bell(-.159,.041,.526,.557,bronze)
    d.column(x,y-.387*size,z,.049*size,.123*size,rim,'metal',.187*size,8)
    for(let j=0;j<12;j++){
      const section=(r,h,u,v)=>[at(j,r,h),at(j+1,r,h),at(j+1,u,v),at(j,u,v)]
      panel(-1,section(.699,.081,.537,-.125),tone,j%3?1.694:1.118)
      panel(-1,section(.522,-.147,.155,-.279),tone,j%3?2.45:1.681)
      if(!(j%2)){
        beam(at(j,.706,.104),at(j,.539,-.151),.026,bronze)
        beam(at(j,.539,-.151),at(j,.121,-.301),.021,iron)
      }
    }
    beam([x,y+.264,z],f.p(0,-.226),.098,iron)
    for(const s of signs){
      beam(f.p(r*s*.524,-.411),f.p(s*.216,-1.082),.047,brass)
      beam(f.p(r*s*.529,-.411),f.p(s*.242,-.548),.064,iron)
    }
    // Use the existing pendant's two halo slots on a wider, lower bell.
    d.fire(x,y-.117,z,tone,4.436*size,.363,'gallery')
    d.fire(x,y-.267,z,tone,6.193*size,.128,'pendant')
  }
  function bay(a,b,f,k){
    if(!office&&!work){
      // The upper bridge is seen almost entirely in silhouette. Keep its
      // centre open and give the grating a pair of edge runners.
      for(const s of signs){
        const x=s*r*.655
        beam(a.p(x,-.362),b.p(x,-.362),.071,iron)
        if(k%3===1)beam(a.p(x,-.391),a.p(x*1.398,bottom(a)),.084,brass)
      }
      return
    }
    for(const s of signs){
      flange(a,f,s)
      flange(f,b,s)
      const v=(r-.183)*s
      if(work) {
        beam(a.p(v,bottom(a)),f.p(v,chord(f)+.061),.082,brass)
        beam(f.p(v,chord(f)+.061),b.p(v,bottom(b)),.082,iron)
      }
      if(k>0&&k<bays-1&&k%2===1)seat(f,s,-.611)
    }
  }
  return {chandelier,bay}
}
