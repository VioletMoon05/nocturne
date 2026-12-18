import { sin } from './draft.js'
import { patch } from './pigment.js'
import { copper, ivory, gilt, jet, stud, oval, stamp } from './westBlockMetal.js'

const gold=[0x7d3421,0xffb75e,0xffedbb,0xeb9343,0x8a312c]
const sun=[0x894136,0xffdc8c,0xfff1ca,0xffbc65,0xa04c38]
const umber=[0x281423,0xab4430,0xc2874e,0xa0533b,0x492035]
const bronze=[0x261b30,0x904d38,0xe88943,0x624034,0x341c24]
const mane=[0x083741,0x1d857e,0x74ecdb,0x258b99,0x1b4758]
const silver=[0x1c3245,0x64a5b4,0xdbfff0,0x83b7be,0x2f5a68]
const blue=[0x13243b,0x2a6580,0x89cccd,0x408c9f,0x203b5d]

// Paired contours make a hollow repoussé shape. The convex high point
// travels just under the upper edge. A small dark rim returns to the
// fixing plate so the silhouette stays solid looking down Mercer.
function relief(d,profiles,z,height,kit,edge=.024){
  let prev,index=0
  for(const [x,y,u,v,f=1] of profiles){
    const depth=z+.037*index++/profiles.length
    const p=(r,h)=>[x+(u-x)*r,y+(v-y)*r,depth+f*h*height]
    const row=[p(0,0),p(.158,.705),p(.392,1),p(.724,.76),p(1,.014)]
    if(prev){
      for(let k=0;k<4;k++){
        const a=prev[k],b=prev[k+1],c=row[k+1],q=row[k]
        patch(d,[a,b,c,q],[kit[k],kit[k+1],kit[k+1],kit[k]],'silkGlass')
      }
      const rear=([x,y,t])=>[x,y,t-.134]
      for(const k of [0,4]){
        const a=prev[k],b=row[k]
        d.face([a,b,rear(b),rear(a)],k?0x523c36:copper,'inlay')
        if(edge)d.rod(a,b,edge,k?kit[4]:kit[1],'inlay',5)
      }
      d.face([rear(prev[0]),rear(prev[4]),rear(row[4]),rear(row[0])],0x63352f,'brass')
    }
    prev=row
  }
}
function point([a,b,c,e],t){
  const r=1-t,k=r*r*r,l=3*r*r*t,m=3*r*t*t,n=t*t*t
  return [a[0]*k+b[0]*l+c[0]*m+e[0]*n,a[1]*k+b[1]*l+c[1]*m+e[1]*n]
}
function blade(d,root,elbow,heel,tip,size,z,kit,depth=.219){
  const spine=[root,elbow,heel,tip]
  const path=[]
  for(let i=0;i<=11;i++){
    const t=i/11
    const [x,y]=point(spine,t)
    const [u,v]=point(spine,t+.001)
    const w=size*(.024+.976*sin(Math.PI*t)**.704)/Math.hypot(u-x,v-y)
    path.push([x+(y-v)*w,y+(u-x)*w,x-(y-v)*w,y-(u-x)*w,.119+.881*sin(Math.PI*t)])
  }
  relief(d,path,z,depth,kit,.017)
}

function ride(d){
  for(let k=0;k<4;k++)blade(d,[2.73,.621],[4.254,1.273-.124*k],[4.624,.594-.583*k],
    [7.126-.371*k,1.071-.711*k],.301-.018*k,1.816+.149*k,k%2?blue:mane)
  // Far legs bend under the body and have their own darker castings.
  relief(d,[[-2.289,.371,-1.718,-.131],[-2.834,-.061,-2.437,-.754],[-3.662,-.145,-3.279,-.682],
    [-3.861,-.341,-3.399,-.632],[-3.832,-.516,-3.479,-.586],[-3.529,-1.341,-3.241,-1.207],
    [-3.621,-1.555,-3.288,-1.643]],1.791,.266,umber)
  relief(d,[[-3.692,-1.42,-3.228,-1.534],[-3.742,-1.898,-3.261,-1.754]],1.808,.318,bronze)
  relief(d,[[2.743,.712,2.091,-.671],[3.703,.035,3.234,-.591],[4.108,-.173,4.084,-.539],
    [4.629,-.563,4.503,-.805],[5.909,-.981,5.783,-1.211]],1.781,.293,umber)
  relief(d,[[5.799,-.907,5.722,-1.247],[6.226,-1.067,6.291,-1.459]],1.796,.224,bronze)
  // Ribcage, haunch and the rising crest of the neck.
  relief(d,[[-2.833,.746,-2.841,.527,.471],[-2.513,.842,-2.763,-.11,.71],
    [-2.133,.918,-2.168,-.794,.806],[-1.412,.939,-1.329,-1.088],[-.603,.898,-.653,-1.037],
    [.31,.793,.474,-.73],[1.272,.898,1.241,-.611],[1.802,1.067,1.887,-.832],
    [2.337,1.089,2.426,-.787],[2.858,.758,2.979,-.286,.81],[3.08,.282,3.084,.149,.32]],2.113,.823,gold)
  relief(d,[[-4.053,2.985,-3.907,2.016,.616],[-3.44,3.103,-3.464,1.747,.674],
    [-2.933,3.042,-3.211,1.419,.781],[-2.269,2.676,-2.976,.798,.932],
    [-1.625,1.946,-2.758,.141],[-1.078,1.27,-2.153,-.276],[-.425,.844,-1.131,-.621,.49]],2.237,.648,sun)
  // Near foreleg reaches forward while the rear hock extends past the hip.
  relief(d,[[-1.579,.552,-1.648,-.233,.43],[-2.194,.419,-2.263,-.573],[-2.976,.191,-3.118,-.476],
    [-3.731,.164,-3.836,-.153],[-4.07,.065,-4.026,-.291],[-4.926,-.308,-4.904,-.573],
    [-5.432,-.467,-5.416,-.811]],2.532,.417,gold)
  relief(d,[[-5.26,-.404,-5.312,-.784],[-5.574,-.475,-5.977,-.901]],2.579,.297,bronze)
  relief(d,[[2.093,.888,1.129,.362],[2.787,.572,1.421,-.452],[2.877,-.148,1.643,-.772],
    [2.833,-.701,2.298,-1.125],[3.666,-.939,3.509,-1.344],[3.959,-1.089,3.649,-1.362],
    [4.51,-1.733,4.319,-1.977],[5.161,-1.968,5.026,-2.236]],2.411,.619,gold)
  relief(d,[[5.025,-1.866,4.964,-2.241],[5.448,-2.119,5.511,-2.594]],2.434,.392,bronze)
  blade(d,[1.526,.741],[1.289,.446],[1.749,-.196],[2.267,-.597],.153,2.764,sun,.176)
  blade(d,[-.759,-.972],[-.529,-.956],[-.247,-.768],[.727,-.601],.059,2.511,umber,.071)
  blade(d,[-2.039,.198],[-2.27,-.017],[-2.753,-.093],[-3.633,-.018],.092,2.916,sun,.044)
}

function face(d){
  // Brow, lips and jaw have different planes from the neck.
  relief(d,[[-5.785,1.858,-5.861,1.68,.245],[-5.579,2.119,-5.819,1.473,.591],
    [-5.059,2.423,-5.477,1.412,.684],[-4.667,2.849,-4.784,1.792],
    [-4.271,3.105,-4.259,1.708],[-3.81,3.116,-3.845,1.86,.958],[-3.447,2.728,-3.589,2.138,.707]],
    2.394,.589,sun)
  relief(d,[[-5.892,1.733,-5.852,1.482,.441],[-5.593,1.694,-5.656,1.341],
    [-5.295,1.665,-5.441,1.371],[-5.128,1.833,-5.154,1.529,.663]],2.483,.268,gold,.012)
  blade(d,[-5.903,1.468],[-5.579,1.396],[-5.371,1.554],[-5.162,1.619],.028,2.806,umber,.017)
  stamp(d,oval(-5.523,1.766,.111,.081,11),2.835,.142,0x4e261e,'inlay')
  blade(d,[-5.671,1.719],[-5.617,1.897],[-5.468,1.914],[-5.384,1.749],.037,2.832,bronze,.048)
  blade(d,[-4.372,1.836],[-3.811,1.567],[-3.579,2.071],[-3.638,2.536],.089,2.71,gold,.047)
  blade(d,[-4.036,2.792],[-4.299,3.342],[-4.453,3.467],[-4.573,4.016],.153,2.433,bronze,.197)
  blade(d,[-3.962,2.861],[-4.063,3.239],[-3.966,3.641],[-3.832,3.959],.181,2.833,gold,.159)
  blade(d,[-3.91,3.141],[-3.999,3.247],[-3.919,3.489],[-3.849,3.777],.063,2.982,umber,.047)
  const eye=[[-4.833,2.19],[-4.721,2.346],[-4.443,2.43],[-4.264,2.411],[-4.386,2.283],[-4.628,2.174]]
  stamp(d,eye,3.051,.143,0x392125,'inlay')
  stamp(d,oval(-4.596,2.271,.131,.097,11),3.077,.082,jet)
  stud(d,-4.621,2.302,3.094,.038,ivory)
  d.chain([[-4.864,2.291,3.012],[-4.618,2.438,3.066],[-4.184,2.493,3.048]],.024,ivory,'shade',6)
  // Swept forelock and five lengths of hammered blue enamel.
  blade(d,[-3.686,2.951],[-4.281,3.321],[-4.567,2.931],[-5.081,2.436],.163,2.764,mane)
  for(let i=0;i<5;i++)blade(d,[-3.874+.257*i,3.073-.122*i],[-2.99+.226*i,4.113-.42*i],
    [-2.054+.273*i,2.85-.597*i],[-.986+.221*i,3.34-.564*i],.287-.016*i,2.284+.091*i,i%2?silver:mane)
}

function flights(d){
  // Folded leading edges shield the shafts of the primary feathers.
  for(let j=0;j<5;j++)blade(d,[-1.773+.154*j,1.172],[-1.233+j*.149,3.051],
    [-1.621+.447*j,4.616-.177*j],[-.492+.543*j,6.364-.487*j],.474,1.326+.104*j,j%2?blue:mane,.262)
  for(let j=0;j<8;j++){
    const end=[5.666+.416*sin(.7*j),5.116-j*.493]
    const root=[-1.226-.028*j,.709-.117*j]
    const h=[.389+j*.252,3.611-.309*j],k=[2.826+.097*j,4.657-.507*j]
    const z=2.449+.081*j
    blade(d,root,h,k,end,.511-.015*j,z,j%2?mane:silver,.264)
    const shaft=[]
    for(let i=0;i<13;i++)shaft.push([...point([root,h,k,end],i/12),z+.275-.064*i/12])
    d.chain(shaft,.024,j%3?gilt:ivory,'inlay',4)
  }
  for(let j=0;j<4;j++)blade(d,[-1.643,.583-.197*j],[-1.063,1.367-.123*j],
    [.871+.419*j,3.987-.593*j],[2.591+.167*j,3.682-.764*j],.276,3.026+.086*j,j%2?blue:mane)
  blade(d,[-1.637,.426],[-.511,2.131],[.871,3.816],[3.724,4.528],.174,3.086,sun)
}
export function pegasus(d){
  d.at(-2.489,11.243,0,0,()=>{
    ride(d)
    flights(d)
    face(d)
    // A narrow breast collar follows the shoulder and closes the wing root.
    const clasp=[[-2.732,.584,2.651],[-2.597,.357,2.848],[-2.286,.143,2.993],[-1.798,.136,3.148],[-1.411,.327,3.264],[-1.161,.594,3.291]]
    d.chain(clasp,.082,0x73362e,'inlay',6)
    d.chain(clasp.map(([x,y,z])=>[x,y+.056,z+.053]),.029,ivory,'shade',5)
    stamp(d,oval(-1.563,.261,.281,.33,12),3.345,.504,gilt,'inlay')
    d.ball(-1.563,.261,3.394,.208,.256,.126,0x5dc7bc,'silkGlass',9)
    stud(d,-1.587,.318,3.521,.057,ivory)
  })
}
