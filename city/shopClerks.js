import * as THREE from 'three'

// Profiles at the wrapping counter. Keep them in the same ray-projected
// space as the furniture so a passing camera can see behind them.
export function clerks(){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=512;c.height=512
  const g=c.getContext('2d')
  function shape(color,d,edge){
    const p=new Path2D(d)
    if(edge){g.lineWidth=3;g.strokeStyle=edge;g.stroke(p)}
    g.fillStyle=color;g.fill(p)
  }
  for(const lady of [false,true]){
    const ink='#171122',coat=lady?'#421728':'#161629',rim='#c47642',skin='#683431'
    shape(skin,'M102 88 L145 80 L145 113 Q138 139 157 150 L122 180 L80 140 Q111 136 102 88',rim)
    shape(skin,'M97 101 C35 22 173 4 161 72 L171 89 L164 92 L164 98 L160 99 L163 102 L157 113 Q137 119 119 99',rim)
    shape(ink,'M93 112 Q50 56 90 34 Q143 5 168 51 Q158 41 134 60 L132 80 Q107 67 118 95Z')
    if(lady){
      shape(ink,'M118 35 C64 36 79 68 64 85 C38 109 75 143 112 111 Q89 82 118 35',rim)
      shape('#ffe7b5','M118 91 Q105 108 119 107 Q127 104 118 91')
    }else{
      shape(ink,'M66 51 L82 8 Q114 15 156 7 L165 45 Q232 43 152 58 Q29 68 38 54Z',rim)
      shape('#593238','M68 39 L161 31 L165 45 L66 51')
    }
    shape(coat,'M36 512 Q59 372 49 305 Q27 160 57 151 L96 128 L145 138 Q158 143 168 176 L187 225 L170 281 L202 512Z',rim)
    if(lady){
      shape('#984932','M82 133 Q117 190 172 207 L150 140 L107 161Z')
      for(let i=0;i<18;i++){
        g.fillStyle='#e7ac77';g.beginPath();g.arc(94+i*4,136+i*4.4+15*Math.sin(i*.185),2,0,7);g.fill()
      }
    }else{
      shape('#957064','M95 120 L149 136 L168 214 L103 144Z')
      shape(ink,'M140 141 L149 140 L171 217 L159 200Z')
      shape('#382336','M92 121 L162 225 L88 171 L104 159 L72 154Z')
    }
    shape(skin,'M168 255 L225 214 L245 216 L226 225 L231 231 L194 267Z',rim)
    shape('#734333','M180 226 L235 177 L253 187 L205 260Z','#e5a763')
    shape('#fee3a5','M235 177 L252 187 L243 189 L183 239 L180 226Z')
    shape(skin,'M163 266 L189 235 Q192 211 202 217 L200 227 L224 216 L221 230 L197 249 L185 282Z',rim)
    shape('#dca77d','M161 250 L180 240 L198 261 L183 279Z')
    shape(coat,'M63 158 Q102 129 110 224 L120 265 L167 243 L191 279 Q105 337 78 307 Q43 219 63 158',lady?'#833430':'#4e3642')
    shape('#5a3230','M121 264 L125 278 L88 288Z')
    g.translate(256,0)
  }
  const texture=new THREE.CanvasTexture(c)
  texture.colorSpace=THREE.SRGBColorSpace
  return texture
}

export const clerkGLSL=/* glsl */`
  uniform sampler2D clerkSheet;
  uniform float shopTime;
  vec3 clerk(vec3 room,vec3 light,vec3 pattern,vec2 ray,float trace,float dist,vec2 footprint){
    float t=shopTime*(.71+.42*pattern.x)+56.*pattern.z;
    float lean=.5+.5*sin(t*.87+1.9*cos(.45*t));
    float side=pattern.y<.5?-1.:1.;
    ray.x=(ray.x-.74*(pattern.x-.5)-.28*sin(.51*t))*side;
    ray.y*=.96+.093*pattern.z;
    ray.x-=lean*.123*smoothstep(.86,1.69,ray.y);
    ray.y+=.034*lean+.007*sin(t*2.4);
    vec2 q=(ray-vec2(0.,.25))/vec2(.793,1.586)+vec2(.5,0.);
    if(abs(q.x-.5)>.496||q.y<.005||q.y>.995)return room;
    float person=step(.5,fract(pattern.z*7.));
    vec2 uv=vec2((q.x+person)*.5,q.y);
    vec4 coat=textureGrad(clerkSheet,uv,vec2(footprint.x*2.,0.),vec2(0.,footprint.y*4.));
    float shade=smoothstep(1.046,1.095,trace)*(1.-smoothstep(17.,29.,dist));
    return mix(room,coat.rgb*(.22+light*.76)+vec3(.003,.004,.009),coat.a*shade*.919);
  }
`
