import * as THREE from 'three'
import { streetExposure } from './tramSpill.js'
import { Form, abs, max, sin, smooth, TAU } from './form.js'

// Material changes never split the mesh. The names mark consecutive
// sections of the tailor's form and become one byte per vertex.
const surfaces={plain:0,wood:1,hide:2,glove:9,brass:3,wool:4,satin:5,skin:6,paper:7,hair:8}
export class CabinForm extends Form {
  constructor(skinned=false) {
    super(skinned)
    this.swatches=[]
    this.garments=[]
    this.pieces=[]
  }
  grid(...args) {
    this.pieces.push(this.positions.length/3)
    return super.grid(...args)
  }
  patch(...args) {
    this.pieces.push(this.positions.length/3)
    return super.patch(...args)
  }
  finish(name,eye=0) {
    this.swatches.push({first:this.positions.length/3,name,eye})
    return this
  }
  // Preserve the local grain line of each rider before the whole coat
  // is turned into coach coordinates. Millimetre-scale patterns need
  // finer than 8-bit precision even on such small patches.
  tailor(first,waist) {
    const pos=this.positions
    const points=new Int16Array(pos.length-first)
    for(let i=first;i<pos.length;i+=3){
      points[i-first]=Math.round(pos[i]*24000)
      points[i-first+1]=Math.round((pos[i+1]-waist)*24000)
      points[i-first+2]=Math.round(pos[i+2]*24000)
    }
    this.garments.push({first,points})
  }
  surface() {
    const g=super.surface()
    const p=g.attributes.position.array,c=g.attributes.color.array
    const codes=new Uint8Array(p.length/3)
    for(let k=0;k<this.swatches.length;k++){
      const {first,name,eye}=this.swatches[k]
      const end=this.swatches[k+1]?.first??codes.length
      for(let j=first;j<end;j++){
        const i=j*3,r=c[i],green=c[i+1],b=c[i+2]
        if(r>1)continue
        let code=surfaces[name],shade=1
        const bright=r>.313&&green>.123&&r>green*1.54
        if(name==='portrait'){
          const height=p[i+1]-eye
          if(r>.065&&green>.014&&r>green*1.53&&height<.136){
            code=surfaces.skin
            // Shadow under the brim eases just below the cheek bone.
            shade=.493+.47*smooth((.031-height)/.071)
          }else if(bright&&height>.021)code=surfaces.brass
          else if(height>.021||r<.031)code=surfaces.hair
          else code=surfaces.plain
        }else if(name==='wood'&&bright)code=surfaces.brass
        else if(name==='hide'&&r>green&&bright)code=surfaces.brass
        else if(name==='wool'&&bright)code=surfaces.brass
        if((name==='wood'||name==='hide')&&p[i+1]<1.134) {
          const a=abs(p[i]),z=p[i+2]
          if(p[i+1]<.697)shade*=.95-.43*smooth((a-.17)/.36)
          if(name==='hide'&&a>.57&&abs(z)<3.45)shade*=1-.48*smooth((a-.694)/.188)
        }
        codes[j]=code
        c[i]=r*shade;c[i+1]=green*shade;c[i+2]=b*(.07+.93*shade)
      }
    }
    // Keep a single response across an entire connected piece, even if
    // the gold braid and a cheek happen to share one highlight colour.
    const counts=new Uint16Array(10)
    for(let j=0;j<this.pieces.length;j++) {
      const first=this.pieces[j],end=this.pieces[j+1]??codes.length
      let dominant=codes[first]
      counts.fill(0)
      for(let i=first;i<end;i++)if(++counts[codes[i]]>counts[dominant])dominant=codes[i]
      codes.fill(dominant,first,end)
    }
    g.setAttribute('swatch',new THREE.BufferAttribute(codes,1))
    if(this.garments.length){
      const cloth=new Int16Array(p.length)
      for(const {first,points} of this.garments)cloth.set(points,first)
      g.setAttribute('garment',new THREE.BufferAttribute(cloth,3))
      this.garments.length=0
    }
    return g
  }
}

// A tile in four channels. Twill yarn crosses in alternating eight-thread
// bands, leather pits break up the highlight, the long grain bends around
// the knots, and the last channel supplies paper tooth and felt fibres.
function textile() {
  const n=128,data=new Uint8Array(n*n*4)
  let seed=3271
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
  for(let j=0;j<n;j++)for(let i=0;i<n;i++) {
    const k=(n*j+i)*4,u=TAU*i/n,v=TAU*j/n
    const thread=sin((u+(i&32?v:-v))*16)
    const tooth=random()-.5
    const pores=sin(13*u+1.9*sin(v*9))+sin(17*v+1.3*sin(11*u))
    const grain=16*v+1.717*sin(u+3*v)+.584*sin(3*u-2*v)
    data[k]=127+56*thread+27*sin(u*32)+21*sin(v*32)+41*tooth
    data[k+1]=127+32*pores+41*sin(17*u-21*v)+32*tooth
    data[k+2]=127+46*sin(grain)+27*sin(2*grain)+24*sin(6*v+.771*sin(2*u))+36*tooth
    data[k+3]=251*random()
  }
  const texture=new THREE.DataTexture(data,n,n,THREE.RGBAFormat)
  texture.name='24 • twill, hide, grain and paper'
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping
  texture.generateMipmaps=true
  texture.minFilter=THREE.LinearMipmapLinearFilter
  texture.magFilter=THREE.LinearFilter
  texture.needsUpdate=true
  return texture
}

const finish=/* glsl */ `
  varying vec4 vSwatch;
  uniform sampler2D clothPrint;
  #ifdef SALOON_TEXTILE
    uniform sampler2D fabricScan;
    // R herringbone, G cut velvet, B fine leather. Sample projected
    // millimetres on all three planes so bent sleeves keep their grain.
    vec3 fabricAt(vec3 p) {
      vec3 dx=dFdx(p),dy=dFdy(p);
      vec3 weight=abs(cross(dx,dy));
      weight/=max(1.e-14,max(weight.x,max(weight.y,weight.z)));
      weight*=weight; weight*=weight;
      weight/=max(.0001,weight.x+weight.y+weight.z);
      return texture2D(fabricScan,p.xy).rgb*weight.z+
             texture2D(fabricScan,p.zy).rgb*weight.x+
             texture2D(fabricScan,p.xz).rgb*weight.y-.502;
    }
  #endif
  vec3 carFinish(vec3 base,vec3 world,vec3 normal) {
    vec3 p=vSwatch.xyz;
    float kind=vSwatch.w;
    // The print is attached to the bind pose. Cloth never slides over a
    // shoulder when the rider looks away or the coach changes direction.
    vec2 uv=vec2(.85*p.x+.78*p.z,p.y-.211*p.x+.117*p.z)*6.4;
    if(kind<1.5) {
      uv=vec2(p.z+.663*p.x,p.y+.023*p.z-.106*p.x)*vec2(1.03,2.09);
      if(p.y<.7)uv=vec2(p.z*.687,p.x*2.23);
    } else if(kind<2.5)uv=vec2(p.z,p.y+.781*p.x)*4.71;
    vec4 layer=texture2D(clothPrint,uv)-.5;
    #ifdef SALOON_TEXTILE
      if(kind>8.5){
        layer.g=fabricAt(p*4.55).b;
        kind=2.;
      }else if(kind>3.5&&kind<5.5){
        vec3 nap=fabricAt(p*3.72);
        layer.r=mix(nap.r*1.52,nap.g*1.68,step(4.5,kind));
      }
    #endif
    if(kind<.5)return base;
    vec3 n=normalize(normal);
    if(!gl_FrontFacing)n=-n;
    vec3 v=normalize(cameraPosition-world);
    vec3 ray=reflect(-v,n);
    float up=smoothstep(-.367,.819,n.y);
    float rim=1.-smoothstep(.02,.57,max(0.,dot(n,v)));
    float side=smoothstep(.321,.901,abs(n.z));
    float sky=smoothstep(.29,.884,abs(ray.z));
    float glint=1.-smoothstep(.06,.35,abs(ray.y-.204));
    vec3 moon=vec3(.026,.056,.111);
    vec3 honey=vec3(.164,.074,.027);
    if(kind<1.5) {
      // A shellac polish leaves a low ribbon reflected from the side lights.
      base*=vec3(.893,.87,.91)+.379*layer.b+.073*layer.a;
      base+=moon*sky*glint*(.063+.268*rim);
      base+=honey*up*(.041+.036*layer.b);
    } else if(kind<2.5) {
      float grain=.297*layer.g+.086*layer.a;
      base*=vec3(.908,.927,.967)+grain;
      base+=moon*(.039+.35*rim)*side;
      base+=vec3(.086,.069,.045)*up*glint*(.079+.24*rim+.134*grain);
    } else if(kind<3.5) {
      float strip=1.-smoothstep(.017,.102,abs(ray.y-.173+.011*layer.g));
      float bow=smoothstep(.17,.5,ray.y)*(1.-smoothstep(.57,.844,ray.y));
      float line=pow(max(0.,dot(ray,normalize(vec3(.291,.879,.513)))),42.);
      base*=.591+.219*up+.097*layer.a;
      base+=honey*(1.23*strip+.58*bow+2.51*line);
      base+=moon*sky*(.342+.413*rim);
    } else if(kind<5.5) {
      float silk=step(4.5,kind);
      float thread=mix(.578,.311,silk)*layer.r+.163*layer.a;
      // Wool stays matte in the middle of the sleeve. A narrow bloom on
      // the nap turns cool by the window, then gold towards the dome.
      base*=vec3(.878,.866,.964)+thread;
      base+=moon*(.034+.376*rim)*side*(.45+.622*up);
      base+=honey*(.029+.262*rim+.067*silk)*up;
      base+=vec3(.091,.038,.016)*silk*glint*up;
    } else if(kind<6.5) {
      vec3 fill=mix(vec3(.84,.697,.749),vec3(1.061,1.02,.995),up);
      base*=fill+.085*layer.a;
      base+=vec3(.047,.009,.006)*rim*(.42+.58*up);
      base+=moon*(.064+.259*rim)*side;
    } else if(kind<7.5) {
      base*=.954+.233*layer.a+.092*layer.b;
    } else {
      base*=.834+.201*layer.a;
      base+=moon*side*(.08+.37*rim);
      base+=honey*up*up*(.037+.12*rim+.071*glint);
    }
    return max(base,vec3(0.));
  }
`

// Keep the city paint, fog and moving street lights intact. The finish
// runs only on the two opaque draws inside this one car.
export function swatches(ink) {
  const pattern=textile()
  const cloth=new THREE.TextureLoader().load(new URL('./tramTextiles.webp',import.meta.url).href)
  cloth.name='24 • herringbone, velvet and kid glove'
  cloth.wrapS=cloth.wrapT=THREE.RepeatWrapping
  cloth.anisotropy=4
  function material(name,lit,rim) {
    const surface=ink(0xffffff,{name,vertexColors:true,lit,rim,metal:.008,side:THREE.DoubleSide})
    if(surface.userData.clothPrint) {
      surface.userData.clothPrint.value=pattern
      surface.userData.fabricScan.value=cloth
      return surface
    }
    const prepare=surface.onBeforeCompile
    const slot=surface.userData.clothPrint={value:pattern}
    const scan=surface.userData.fabricScan={value:cloth}
    surface.customProgramCacheKey=()=> 'nocturne:24:cloth-scanned'
    surface.onBeforeCompile=shader=>{
      prepare(shader)
      shader.uniforms.clothPrint=slot
      shader.uniforms.fabricScan=scan
      shader.vertexShader='attribute float swatch; varying vec4 vSwatch;\n#ifdef USE_SKINNING\nattribute vec3 garment;\n#endif\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\n vSwatch=vec4(position,swatch);\n#ifdef USE_SKINNING\n if(swatch>8.5||(swatch>3.5&&swatch<5.5))vSwatch.xyz=garment/24000.;\n#endif\n')
      // Three defines USE_SKINNING in vertex programs only.
      const textile=shader.skinning?'#define SALOON_TEXTILE\n':''
      shader.fragmentShader=textile+finish+'\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
        'outgoingLight=carFinish(outgoingLight,nWorld,nFace);\n#include <opaque_fragment>')
      streetExposure(shader)
    }
    return surface
  }
  return {
    coach:material('24 • polished fittings',.557,.148),
    passengers:material('24 • winter wool',.491,.079),
    dispose(){pattern.dispose();cloth.dispose()}
  }
}
