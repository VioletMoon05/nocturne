// Six folded brass leaves fan out from the illuminated spine. The sharp
// changes of plane catch light from the road as the camera passes.
export function flambeau(d,x,y,z,w,glass,trim){
  const dark=0x281b29
  const point=(s,h,t)=>[x+s*w,y+h,z+t]
  const triangle=(a,b,c,color)=>d.face((b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0])?[a,b,c]:[a,c,b],color,'metal')
  d.block(x,y-.68,z-.014,w*.59,1.229,.109,dark,'metal',.018)
  for(const side of [-1,1]){
    for(let k=0;k<3;k++){
      const u=side*(.26+.28*k),v=u+.135*side,h=.79-.173*k
      const tail=point(u*.22,-.637+.091*k,.032)
      const end=point(u,h,.018)
      const crest=point(v,h-.092,.062-.011*k)
      // The raised ridge is shared by both halves. Triangulating each
      // quad as a fan from the tail used to draw the central face twice.
      const joint=[tail[0]*.56+end[0]*.44,tail[1]*.56+end[1]*.44,z+.084-.017*k]
      const fold=(corner,color)=>{
        triangle(tail,corner,joint,color)
        triangle(joint,corner,end,color)
      }
      fold(point(u-side*.1,h-.136,.023),side>0?trim:dark)
      fold(crest,side<0?trim:0x744032)
    }
    const lens=[point(0,-.397,.115),point(side*.282,.239,.058),
      point(side*.127,.471,.046),point(0,.548,.094)]
    d.face(side<0?lens.reverse():lens,side<0?glass:0xd28a4d,'lamp')
  }
  const plate=(h,t,span,height,c)=>d.panel(x,y+h,z+t,w*span,height,c,'metal')
  plate(-.214,.123,1.11,.048,dark)
  plate(-.209,.127,.91,.011,trim)
  plate(-.419,.119,.541,.056,trim)
  plate(-.727,.044,.102,.284,trim)
}
