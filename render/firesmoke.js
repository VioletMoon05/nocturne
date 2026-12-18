// Light from each rosette passes through the embers from earlier blooms.
// Sample a moving, world-space cloud field on soft quads to retain depth
// against both the buildings and the reflections in the black marble.
export const smokeVertex = /* glsl */ `
  uniform float showTime;
  uniform float curtain;
  attribute vec4 origin;
  attribute vec4 props;
  varying vec2 vUV;
  varying vec4 vInfo;
  varying vec3 vWorld;
  void main(){
    float age=max(.0,showTime-origin.w);
    float key=props.z;
    vec3 p=origin.xyz;
    p+=vec3(.84+key,1.+key*.38,1.5+key)*age;
    float k = props.w>.5?.92:1.;
    float radius=props.x*(.263+.523*(1.-exp(-.89*age)))+age*1.622;
    vec2 q=position.xy;
    vec3 right=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x);
    vec3 up=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y);
    vWorld=p+(right*q.x*1.19+up*q.y*.862)*radius;
    gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
    vUV=q;
    float alpha=curtain*props.y*smoothstep(.0,.421,age)*(1.-smoothstep(1.2,6.9*k,age));
    vInfo=vec4(key,age,alpha,radius);
  }
`
export const smokePixel = /* glsl */ `
  uniform sampler2D clouds;
  uniform vec4 showPos[3];
  uniform vec3 showTint[3];
  varying vec2 vUV;
  varying vec4 vInfo;
  varying vec3 vWorld;
  void main(){
    vec2 uv = vUV;
    float r2=dot(uv,uv);
    if(r2>1.)discard;
    vec2 p = uv*.398+vec2(vInfo.x,vInfo.x*2.73)+vInfo.y*.00781;
    float n=texture2D(clouds,p).x;
    p += vec2(n,-n)*.109;
    float b=texture2D(clouds,p*2.371-vec2(.0,vInfo.y*.0182)).x;
    float c=texture2D(clouds,p*5.37+b*.31).x;
    float d=texture2D(clouds,p*11.61-c*.23).x;
    float vapor=n*.52+b*.24+c*.16+d*.08;
    float density=smoothstep(.24,.636,vapor-.31*r2)*(1.-smoothstep(.19,1.,r2));
    vec3 light=vec3(.016,.018,.049)*(.63+vapor*.7);
    for(int i=0;i<3;i++){
      vec3 fromLight=vWorld-showPos[i].xyz;
      float lit = showPos[i].w/(1.+.00103*dot(fromLight,fromLight));
      light+=showTint[i]*lit*(.184+.177*(1.-n)+.071*d);
    }
    gl_FragColor=vec4(light,vInfo.z*density*.58);
  }
`
