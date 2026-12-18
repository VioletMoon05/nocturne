import * as THREE from 'three'

// The cast foot and its removable opal top each remain a single instance.
// A separate mesh per rib would multiply the draw count across an avenue.
const black=0x111420, body=0x232541, sea=0x1d4149, edge=0x443642
const aged=0x6f493b, gilt=0xbf8444, gold=0xf5b760, nick=0xfed598
const lens=[1.261,.716,.286],milk=[1.646,1.096,.568]
const ring=2*Math.PI
const surface=(r,t,y)=>[r*Math.cos(t),y,r*Math.sin(t)]
const paint=new THREE.Color()

function turning(profile,lid){
  const pos=[],color=[],index=[],finish=[]
  function point(p,c,gain,shine){
    const id=pos.length/3
    pos.push(...p)
    if(typeof c==='number')paint.setHex(c)
    else paint.fromArray(c)
    color.push(paint.r*gain,paint.g*gain,paint.b*gain)
    finish.push(shine)
    return id
  }

  // Split the palette and the normals on each turned step. Use a slight
  // golden return below the glass, where its light reaches the casting.
  for(let n=1;n<profile.length;n++){
    const [h,r,c,b=1,shine=.35]=profile[n],[y,u]=profile[n-1]
    const count=24,base=pos.length/3
    for(let k=0;k<count;k++){
      const t=k*ring/count
      const fill=shine<0 ? .92+.06*Math.cos(6*t) : .66+.245*Math.cos(t-.36)+.102*Math.sin(t*4)+.06*Math.cos(9*t)
      point(surface(u,t,y),c,b*fill,Math.max(shine,0))
      point(surface(r,t,h),c,b*fill,Math.max(shine,0))
      const a=base+2*k,q=base+2*((k+1)%count)
      if(r)index.push(a,a+1,q+1)
      if(u)index.push(a,q+1,q)
    }
  }
  function folded(a,b,p,q,left,right,shine) {
    const i=point(a,left,.581,shine)
    point(b,left,.81,shine)
    point(p,left,.93,shine)
    const j=point(b,right,.695,shine)
    point(q,right,.57,shine)
    point(p,right,.94,shine)
    index.push(i,i+1,i+2,j,j+1,j+2)
  }
  for(let i=0;i<(lid?8:12);i++){
    const t=i*ring/(lid?8:12)
    const p=(r,y,q=0)=>surface(r,t+q,y)
    function strip(y,h,r,u,w,shine){
      const a=p(r,y,-w),b=p(r,y,w),c=p(u,h,-w),e=p(u,h,w)
      const f=p(r+.005,y),g=p(u+.005,h)
      folded(a,c,f,g,aged,gilt,shine)
      folded(f,g,b,e,edge,black,shine*.6)
    }
    if(!lid){
      strip(.248,.741,.086,.068,.052,.228)
      folded(p(.141,.112,-.231),p(.157,.064),p(.152,.131),p(.141,.112,.231),sea,body,.103)
      folded(p(.126,.847,-.146),p(.088,.795),p(.139,.883),p(.126,.847,.146),aged,gilt,.17)
      continue
    }

    strip(.918,1.135,.121,.148,.046,.34)
    const a=p(.139,1.051,-.393),b=p(.122,.973),c=p(.151,1.123,-.393),e=p(.147,1.118)
    folded(a,b,c,e,lens,milk,.045)
    folded(p(.12,1.165,-.171),p(.154,1.141),p(.049,1.202),p(.12,1.165,.171),sea,aged,.193)
  }
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new THREE.Float32BufferAttribute(color,3))
  g.setAttribute('polish',new THREE.Float32BufferAttribute(finish,1))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

export function castStandard() {
  return turning([
    [0,.177],[.028,.177,black],[.041,.172,aged],[.055,.15,gilt],[.064,.15,black],
    [.165,.126,body],[.174,.13,aged],[.189,.132,gilt],[.195,.129,nick],[.211,.115,black],
    [.241,.086,edge],[.256,.081,aged],[.722,.066,sea],[.742,.069,body],
    [.753,.076,edge],[.759,.077,gold],[.769,.076,black],[.785,.087,gilt],
    [.804,.086,aged],[.87,.128,body],[.891,.145,aged],[.907,.145,gold,1.226],
    [.913,.137,nick,1.311],[.916,.11,gilt],[.875,.058,edge],[.876,0,black]
  ],false)
}

export function opalShade() {
  return turning([
    [.911,.111],[.94,.124,lens,.66,-1],[1.017,.135,milk,1,-1],
    [1.104,.142,lens,.87,-1],[1.122,.147,lens,.47,-1],
    [1.134,.155,gilt],[1.146,.154,gold],[1.154,.142,aged],[1.195,.049,body],
    [1.203,.05,aged],[1.211,.037,gilt],[1.224,.036,sea],[1.237,.019,gold],[1.25,0,nick]
  ],true)
}

// Two elongated highlights travel across the curved brass as the camera
// passes. Use world directions so the reflections turn with a fallen post.
export function enamel(material) {
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float polish;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec3 nPost=normalize(mat3(instanceMatrix)*normal);
      vec3 eyePost=normalize((instanceMatrix*vec4(position,1.)).xyz-cameraPosition);
      vec3 rayPost=reflect(eyePost,nPost);
      float glintPost=pow(max(0.,dot(rayPost,vec3(.845,.36,.396))),12.);
      float rimPost=pow(max(0.,dot(rayPost,vec3(-.805,.055,.59))),18.);
      vColor.xyz+=polish*(vec3(.153,.213,.353)*glintPost+vec3(.79,.398,.152)*rimPost);
    `)
  }
  material.customProgramCacheKey=()=> 'street-enamel-v1'
  return material
}
