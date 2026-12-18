import * as THREE from 'three'

// The Marlowe's dark wood, walnut coupé and navy roadster share the
// materials of their respective instrument cabinets. The postal van gets
// oxblood vinyl, dark utilitarian bindings and a hard rubber kick plate.
const velour={hide:0x672234,edge:0x401325,welt:0xd39e72,wood:0x622f20,alloy:0xbe8f52}
const taxi={hide:0x73402e,edge:0x462125,welt:0xc68b55,wood:0x331e1f,alloy:0xc49055}
const opal={hide:0x9e512d,edge:0x602820,welt:0xe9bd86,wood:0x1c304b,alloy:0x97a9bc}
const post={hide:0x622c26,edge:0x3b1b1e,welt:0x98604b,wood:0x40231d,alloy:0x9b8475}
export const trimFor=c=>c.taxi?taxi:c.open?opal:c.post?post:velour

// A byte each for the two coordinates of a pattern and one for the
// finish. Zero is the original enamel. Only the close sheets use them.
// All the parts of a cut are still one draw, including on a bent door.
export const hide=1, veneer=2, bright=3, paper=4, cloth=15, opaline=16
export function panel(f,kind,make,cols=0,rows=0) {
  const start=f.points.length/3
  make()
  f.cuts??=[]
  f.cuts.push({start,end:f.points.length/3,kind,cols,rows})
}

export function binding(g,f,lining=0,fixed=0) {
  if(!f.cuts)return g
  const data=new Uint8Array(g.attributes.position.count*3)
  for(const {start,end,kind,cols,rows} of f.cuts) {
    for(let i=start,j=0;i<end;i++,j++){
      if(cols){
        data[3*i]=Math.round(255*(j%(cols+1))/cols)
        data[3*i+1]=Math.round(255*Math.floor(j/(cols+1))/rows)
      }
      data[3*i+2]=kind
    }
  }
  // A shut door's lining belongs to the deforming body. Bit five keeps
  // rain off those surfaces without fixing them to the rigid furniture.
  for(let i=lining;i<fixed;i++)data[3*i+2]|=32
  g.setAttribute('nCut',new THREE.BufferAttribute(data,3))
  return g
}

// Use the same grain tile as the rest of the city. A seam runs along
// each actual channel in the leather, even after a side impact. Fade
// each scale of detail separately as its spacing approaches one pixel.
const grain=/* glsl */ `
  varying vec3 swatch;
  uniform sampler2D nScuff;
  vec3 coachTrim(vec3 base,vec3 dye,vec3 v,vec3 n) {
    float kind=swatch.z;
    float range=length(v);
    float show=1.-smoothstep(5.,12.,range);
    if(show<.001)return base;
    v/=max(range,.001);
    vec3 ray=reflect(-v,n);
    float edge=1.-clamp(abs(dot(n,v)),0.,1.);
    float bead=1.-smoothstep(.018,.126,abs(ray.y-.236));
    float pool=1.-smoothstep(.084,.423,abs(ray.y+.177));
    float upper=smoothstep(.12,.95,ray.y);
    vec3 stripe=vec3(.262,.417,.691)*upper+vec3(.898,.961,1.19)*bead+vec3(.525,.224,.072)*pool;
    vec2 uv=swatch.xy;
    vec3 pos=nPanel.xyz;
    vec2 q=vec2(pos.x+.697*pos.z,pos.y-.619*pos.z);
    vec3 result;
    if(kind>15.5) {
      // Ribbed amber glass behind the black letters of the roof lantern.
      float flutes=uv.x*32.;
      float groove=cos(flutes*6.283185)*(1.-smoothstep(.21,.65,fwidth(flutes)));
      float light=1.-.36*smoothstep(.22,.51,abs(uv.x-.5));
      result=base*.4+dye*vec3(1.16,.925,.42)*(.69+.054*groove)*light+stripe*.061;
    } else if(kind>14.5) {
      float grain=texture2D(nScuff,q*2.31).a-.5;
      result=base*(.76+.24*grain)+dye*.221+vec3(.014,.009,.011)*edge;
    } else if(kind>4.5||kind<1.5) {
      vec4 pores=texture2D(nScuff,q*2.17);
      float nap=.087*(pores.b-.5)+.125*(pores.a-.5);
      float glow=smoothstep(.016,.178,dye.r);
      float fall=smoothstep(.55,1.12,pos.y);
      float hot=1.-smoothstep(.042,.38,abs(ray.y-.67+.11*pores.r));
      // Amber bounce from the footwell, a longer blue highlight from
      // each window and a broken roll of soft light over the shoulders.
      result=.82*base+dye*vec3(.357,.305,.272)*(.68+.55*fall);
      result+=glow*vec3(.069,.037,.026)*(hot*.48+edge*edge);
      result+=stripe*(.008+.027*edge*edge+.009*hot)*(.53+.47*fall);
      result*=.974+nap;
      if(kind>4.5) {
        vec2 aa=fwidth(uv);
        float across=uv.x*kind;
        float seam=abs(fract(across+.5)-.5);
        float farSide=1.-smoothstep(.087,.42,aa.x*kind);
        float valley=(1.-smoothstep(.011,.081+aa.x*kind*.4,seam))*farSide;
        float tuck=min(uv.y,1.-uv.y);
        float end=1.-smoothstep(.0,.137,tuck);
        float roll=1.-smoothstep(.059,.289,abs(seam-.218));
        result*=1.-.613*valley-.33*end+.108*roll*farSide;
        // A recessed cord and a second line of saddle stitches. The
        // latter resolves only from the sill or in the driver's seat.
        vec2 hem=min(uv,1.-uv);
        vec2 pickets=abs(fract(uv.yx*vec2(45.,58.))-.5);
        vec2 loops=1.-smoothstep(vec2(.13),vec2(.43),pickets);
        vec2 track=1.-smoothstep(vec2(.0013),.0032+.56*aa,abs(hem-.024));
        track*=1.-smoothstep(vec2(.002),vec2(.009),aa);
        float thread=dot(track,.21+.79*loops);
        result+=vec3(.306,.167,.069)*thread;
      }
    } else if(kind<2.5) {
      float stain=texture2D(nScuff,pos.zy*vec2(.73,2.8)).b-.5;
      float y=pos.y+.005*sin(22.*pos.z+9.*pos.y)+.0027*sin(59.*pos.z)+.009*stain;
      float vein=sin(y*452.+sin(61.*y))+.46*sin(y*974.);
      float burl=sin(y*175.+1.33*cos(51.*pos.z)+.57*sin(295.*y));
      result=.68*base+dye*(.431+.088*vein+.205*burl+.27*stain);
      result+=stripe*(.051+.126*edge*edge);
    } else if(kind<3.5) {
      float gold=smoothstep(.036,.237,dye.r-dye.b);
      float silver=smoothstep(.023,.169,dye.g);
      vec3 tint=mix(vec3(1.),vec3(1.28,.75,.263),gold);
      result=.519*base+.222*dye+stripe*tint*(.052+.594*silver);
    } else {
      result=.743*base+.193*dye;
    }
    return mix(base,result,show);
  }
`

export function coachFinish(shader) {
  shader.vertexShader='attribute vec3 nCut; varying vec3 swatch;\n'+shader.vertexShader
    .replace('#include <begin_vertex>', /* glsl */ `
      #include <begin_vertex>
      float lining=step(31.5,nCut.z);
      swatch=vec3(nCut.xy/255.,nCut.z-32.*lining);
    `)
    .replace('nPanel.w-=nDry;', 'nPanel.w-=max(nDry,lining);')
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>', '#include <common>\n'+grain)
    .replace('outgoingLight = paint(outgoingLight);', /* glsl */ `
      outgoingLight = paint(outgoingLight);
      if(swatch.z>.5)outgoingLight=coachTrim(outgoingLight,diffuseColor.rgb,
        cameraPosition-nWorld,normalize(nFace)*(gl_FrontFacing?1.:-1.));
    `)
}
