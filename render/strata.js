// The road and the sky meet beyond the outermost roofs. Both passes must
// resolve the same colour even when the viewing direction turns north.
export const FLOOR_AIR=/* glsl */ `
  vec3 shoreAir(vec3 ray,float rising) {
    float north=.74*rising*smoothstep(.52,.91,-ray.z);
    return mix(vec3(.236,.199,.33),vec3(.16,.16,.277),north);
  }
`

// Directional sky paint. Colours match the square-root print space of the cyclorama.
export const SUSPENDED_SKY=/* glsl */ `
  float thin(float a,float q){return exp2(-abs(a)*q);}
  float bell(float x){return exp2(-x*x);}
  // Skewed paper grain and three rounded shoulders overlap on each contour.
  // A different upper tangent and depth for each roll avoids a wave pattern.
  float shell(float v,float stride,float seed) {
    float a=v*stride;
    vec3 q=floor(a)+vec3(-1.,0.,1.);
    vec3 j=fract((q+seed)*.1031);
    j=fract(j*(j+33.33)*(j+19.19));
    vec3 k=fract(j*(j+9.751));
    vec3 d=(a-q-.285-.384*j)*(.854+.381*k);
    vec3 p=.501*k-d*d;
    return (max(p.x,max(p.y,p.z))-.085)/stride;
  }
  // The high shadow is a long break over the lake. Its lower edge picks
  // up the light of the western window, in three overlapping waves.
  vec3 westernRolls(vec2 sky,vec2 wind,float distanceSky) {
    float h=sky.y;
    float x=sky.x;
    float mid=mix(.58,1.,distanceSky);
    vec2 upper=sky+vec2(wind.x*.412,wind.y*.09);
    vec2 lower=sky+vec2(wind.x*.847,-wind.y*.096);
    float d=weather(upper*vec2(1.113,1.856)+.227)-.5;
    float v=weather(upper*vec2(2.61,4.115)+vec2(.050,.044)*d+.615)-.5;
    float finger=weather(lower*vec2(4.435,8.018)+vec2(-.184*v,.123*d))-.5;
    float grain=weather(lower*vec2(9.914,18.87)+vec2(.188*finger,.168*v))-.5;
    float lash=weather(vec2(2.539*x,13.776*h)+wind+vec2(.288*d,.165*finger))-.5;
    float u=x+.036*d+.021*v+.009*finger;
    float flow=.019*finger+.007*grain+.027*v;
    // Between the clusters a deep, clear notch descends to the gondola.
    // Beyond the picture window the banks open out over the water.
    float side=sqrt((u-.009)*(u-.009)+.00068)-.026;
    float chest=1.-exp2(-side*12.348);
    float fold=mix(-.006,.007,smoothstep(-.062,.074,u));
    float rim=.251+.114*chest+fold+.024*d;
    rim+=.009*bell((u-.126)*16.)+.011*bell((u+.117)*17.);
    rim+=.147*smoothstep(.138,.583,side)*(.683+.79*d+v);
    float upperRoll=.527*shell(u+wind.x*.332,13.31,13.76)+
                    .598*shell(u+.023*v+wind.x*.674,31.75,4.59)+
                    .44*shell(u+.024*finger+wind.x*.882,69.58,21.13);
    float high=rim+upperRoll+flow-h;
    float crown=smoothstep(-.0055,.008,high);
    float head=thin(high-.011,40.);
    float cut=thin(high-.007-.008*v,157.);
    // Brighter at the turns, blue and nearly opaque in the folds.
    vec3 light=vec3(.207,.131,.248)+vec3(.135,.041,.089)*d;
    vec3 shade=vec3(.092,.121,.214)+vec3(.086,.047,.092)*finger;
    vec3 base=mix(vec3(.092,.136,.206),vec3(.075,.113,.181),smoothstep(.283,.398,h));
    base=mix(base,vec3(.038,.054,.087),smoothstep(.584,.807,h));
    base+=vec3(.048,.05,.084)*(.68*d+.31*v);
    float sheen=clamp(.762+.804*finger+.766*d+.181*grain,.157,1.18);
    vec3 body=mix(shade,light,clamp((head*1.075+.195*cut)*sheen,.0,1.27));
    body+=vec3(.09,.017,.052)*cut*(.73+v)*sheen;
    body+=vec3(.058,.065,.099)*bell((high-.028)*36.)*(.34+v);
    base=mix(base,body,crown*mid);
    float lip=.223+.76*(rim-.245)+.52*shell(u+.024+wind.x*.86,11.79,5.74)
             +.55*shell(u+.016*d+wind.x*.59,24.61,3.16)+.045*v+.018*finger+.004*grain-h;
    float mass=smoothstep(-.006,.007,lip);
    float trace=thin(lip-.005,42.);
    vec3 ink=vec3(.092,.124,.209)+vec3(.06,.064,.08)*finger;
    ink+=vec3(.142,.036,.117)*trace*(.735+.565*lash+v);
    ink+=vec3(.02,.031,.06)*bell((lip-.023)*46.)*(.39+.63*finger);
    base=mix(base,ink,mass*mid);
    float nearEdge=.205+.056*chest+.036*v+.019*lash+.009*finger-h
                  +.51*shell(x+wind.x*.883,21.4,27.31);
    base+=mid*vec3(.096,.034,.087)*thin(nearEdge-.009,58.)*(.74+finger+lash);
    // Flat-bottomed cloudlets seen increasingly edge-on toward the horizon.
    // A turned brush breaks their underlit edges into shorter flecks.
    float flatten=smoothstep(.05,.226,h);
    float laminar=smoothstep(-.182,.147,x-.052*d);
    float slant=h-.005*(1.-laminar)+.010*x*laminar;
    slant-=flatten*(.009*chest+.017*d+.0035*finger)+.008*d;
    vec2 brush=vec2(1.781*lower.x,slant*17.92);
    float lay=weather(brush+vec2(.298,.022)*v);
    float edge=weather(brush*vec2(2.306,1.983)+vec2(.142*lay,.066*finger)-wind*.163);
    float stroke=weather(brush*vec2(2.97,2.23)+vec2(.142*lay,.066*finger-.067));
    float layer=smoothstep(.345,.696,.691*lay+.271*edge+.095*grain);
    float wash=bell((h-.054)*10.15);
    float warm=bell((h-.071-.013*v)*17.);
    vec3 radial=vec3(.206,.13,.252)+vec3(.248,.067,.043)*wash;
    radial+=vec3(.128,.018,.016)*warm;
    radial+=vec3(.089,.028,.069)*lash;
    radial=mix(radial,vec3(.081,.087,.172)+vec3(.215,.055,.093)*wash,layer*.853);
    radial+=vec3(.067,.032,.027)*clamp(stroke-.5*edge+.412*grain,.0,1.);
    float lowerEdge=smoothstep(.121,.232,h-.011*v-.013*chest);
    base=mix(radial,base,lowerEdge);
    base*=1.-.24*smoothstep(.25,.78,side);
    return base;
  }
  // Beyond the crescent of bare sky in the saxophone portrait the
  // prevailing wind carries silver sheaves diagonally past the tower.
  vec3 northernSilk(vec3 ray,vec2 wind,float distanceSky){
    float h=max(-.103,ray.y);
    float a=atan(ray.x,-ray.z);
    float crown=smoothstep(-.177,.216,a);
    vec2 p=vec2(a,h)+vec2(cameraPosition.x,cameraPosition.y-98.)*.000185;
    vec2 track=vec2(wind.x*.41,-wind.y*.18);
    float base=weather(p*vec2(.86,1.91)+track+.053)-.5;
    float flake=weather(p*vec2(1.83,5.08)+base*vec2(.114,.088)+wind*.551)-.5;
    float grain=weather(p*vec2(4.12,9.72)+vec2(.161*base,.187*flake)+wind*.81)-.5;
    float stroke=.51*base+.29*flake+.2*grain;
    vec3 lake=vec3(.05,.059,.064)+vec3(.016,.092,.147)*thin(h-.013,13.1);
    lake+=vec3(.047,.052,.104)*thin(h-.004,67.)+vec3(.143,.042,.059)*thin(h-.006,163.);
    lake+=vec3(.012,.021,.049)*stroke;
    float lift=clamp(a-.208,-.32,.42);
    float arch=.254+.501*lift+.96*lift*lift;
    float clouds=p.y-arch+.071*base+.024*flake+.016*grain;
    clouds-=.376*shell(p.x+wind.x*.435,25.35,14.47);
    float brow=thin(clouds+.005,62.)*smoothstep(-.013,.0,clouds+.007);
    float curl=thin(clouds+.029+.038*stroke,39.)*.54+thin(clouds+.087+.044*base,22.)*.73;
    float glint=weather(vec2(p.x*6.01,clouds*14.74)+wind*.878);
    float high=smoothstep(.087,.183,h)*(1.-smoothstep(.31,.58,h));
    vec3 ink=vec3(.089,.128,.209)+vec3(.046,.053,.08)*stroke;
    ink+=vec3(.027,.016,.048)*thin(h-.158,11.);
    ink+=vec3(.027,.029,.077)*(.921*brow+.589*curl)*(.727+glint+.563*flake)*high;
    // The rose air between the office blocks lights the underside of
    // a broken higher layer. Let the cool rim follow its moving edge.
    float reach=smoothstep(.037,.225,h)*(1.-smoothstep(.47,.75,h))*crown;
    float crest=clouds+.103+.061*stroke+.013*(glint-.5);
    float fray=weather(vec2(p.x*3.3+base*.27,crest*10.6)+wind*.39);
    float wisps=thin(crest+.028*(fray-.5),24.)*smoothstep(.24,.68,fray);
    float teal=thin(crest+.017+.028*(fray-.5),84.)*(.57+glint);
    ink+=reach*(vec3(.075,.03,.048)*wisps+vec3(.014,.027,.052)*teal);
    ink+=reach*vec3(.052,.012,.032)*thin(h-.237+.04*stroke,8.);
    ink+=vec3(.151,.024,.077)*thin(h+.048,16.)*smoothstep(-.042,.171,a);
    return mix(lake,ink,crown);
  }
  // Across the southern bend and east bank the light comes through a
  // higher shelf of cloud. The distant, translucent tops skew more slowly
  // than the close, darker rolls. The azimuth seam is behind the west bank.
  vec3 harborReach(vec3 sky,vec3 direction,vec2 wind) {
    vec3 farRay=normalize(direction+vec3(cameraPosition.x,cameraPosition.y-98.,cameraPosition.z)*.000175);
    float h=max(-.109,farRay.y);
    float theta=atan(farRay.z,farRay.x);
    float mask=smoothstep(-1.214,-.661,theta)*(1.-smoothstep(2.072,2.67,theta));
    mask*=1.-smoothstep(.607,.827,h);
    if(mask<.001)return sky;
    float blue=bell((theta+.541)*1.628);
    float gold=bell((theta-2.111)*1.869);
    float gap=bell((theta-1.2)*2.81);
    float low=bell((theta-.016)*3.08);
    vec2 skyPoint=vec2(theta,h);
    vec2 field=skyPoint+vec2(wind.x*.67,-wind.y*.23);
    float dark=weather(field*vec2(.418,.817)+.23)-.5;
    float cover=weather(field*vec2(1.011,2.094)+vec2(.103,-.123)*dark)-.5;
    float gloss=weather(field*vec2(1.771,4.78)+vec2(.268*cover,.089*dark)+wind*.417)-.5;
    float tatter=weather(field*vec2(4.937,8.26)+vec2(.113*gloss,-.117*cover)+wind*.614)-.5;
    float nap=weather(field*vec2(7.28,17.12)+vec2(.127*gloss,.175*tatter)+wind*.831)-.5;
    float leading=theta+.078*dark+.054*cover+.013*gloss+wind.x*.38;
    float shelf=.269+.041*blue-.091*gap-.107*low+.096*gold;
    shelf+=.216*bell((theta-.472)*4.154)+.104*bell((theta-1.78)*6.834);
    shelf+=.041*bell((theta+.746)*7.44)+.085*bell((theta-.912)*5.54);
    float cap=shelf+.154*dark+.139*cover+.058*gloss+.027*tatter+.009*nap;
    cap+=.932*shell(leading,6.216,12.53)+.691*shell(leading+.016*gloss,14.24,34.854);
    cap+=.596*shell(leading+.012*tatter+wind.x*.621,38.56,6.123);
    float roll=cap-h;
    float cloudy=smoothstep(-.007,.022,roll);
    float ridge=thin(roll-.009,34.)*smoothstep(-.015,.006,roll);
    float curl=thin(roll-.002,145.);
    vec3 moonlight=vec3(.144,.198,.32)*(.645+.467*blue);
    vec3 citylight=vec3(.441,.169,.205)*(.3+.762*gold);
    vec3 tone=mix(moonlight,citylight,smoothstep(.598,2.133,theta));
    float fragment=.44*cover+.76*gloss+.52*tatter+.28*nap;
    // A pale ridge casts a slate-blue shadow onto the second layer.
    float facing=clamp(.672+1.213*fragment-.736*dark,.193,1.15);
    float silk=bell((roll+.037+.019*gloss)*10.);
    float diffuse=(.29+.73*blue)*bell((h-.296)*5.52);
    sky+=tone*(.078+.294*diffuse)*silk*mask;
    vec3 body=vec3(.062,.082,.151)+vec3(.069,.086,.14)*fragment;
    body+=vec3(.106,.054,.113)*gold*bell((h-.141)*6.771);
    body+=tone*facing*(.586*ridge+.114*curl+.099*diffuse);
    sky=mix(sky,body,cloudy*mask*.923);
    vec2 drift=vec2(theta+.036*cover,h+.037*gloss+.011*tatter)+vec2(wind.x*1.02,wind.y*.113);
    float puffs=weather(drift*vec2(1.873,3.254)+vec2(.083,-.063)*dark+.112)-.5;
    float flake=weather(drift*vec2(4.37,8.489)+vec2(.107,-.121)*puffs+.741)-.5;
    float deck=.579*shelf+.084*dark+.078*puffs+.053*flake+.014*tatter;
    deck+=.677*shell(drift.x+.61*wind.x,8.894,2.48)+.61*shell(drift.x+.028*puffs,21.143,2.339);
    float height=deck-h;
    float front=smoothstep(-.012,.011,height);
    vec3 deep=mix(vec3(.043,.077,.147),vec3(.121,.071,.137),gold);
    deep*=.941+.611*puffs+.438*flake;
    deep+=tone*(.49+.83*flake+.58*puffs)*thin(height-.009,31.);
    sky=mix(sky,deep,front*mask*.861);
    float trace=h+.073*cover+.029*gloss+.048*puffs+.007*nap;
    float striae=weather(vec2(1.728*drift.x,trace*10.848)+vec2(.162*tatter,-.135*cover))-.5;
    vec3 beam=mix(vec3(.177,.188,.303),vec3(.394,.137,.236),gold);
    float level=bell((h-.037)*10.61);
    float vapor=level*(.811+.619*striae+.425*flake+.227*nap);
    sky+=beam*vapor*mask*(.709+.414*low);
    sky+=tone*thin(trace-.135,53.)*(.36+.53*striae)*mask;
    return sky;
  }
  // A broader, darker layer turns across the zenith and into the south.
  vec3 paintedNight(vec3 ray,vec2 wind,vec3 moonRay,float shore){
    float h=max(ray.y,-.094);
    float high=smoothstep(8.,89.,cameraPosition.y);
    vec2 dome=ray.xz/(.461+h)+cameraPosition.xz*.000236;
    vec2 dip=dome*vec2(.312,.548)+wind*.314;
    float bank=weather(dip)-.5;
    float veil=weather(dip*2.817+.218*bank+wind*.584)-.5;
    float flutter=weather(dome*vec2(1.33,3.74)+vec2(.206*veil,.106*bank)+wind*.982)-.5;
    float tuft=.587*bank+.343*veil+.202*flutter;
    float nape=smoothstep(-.137,.173,tuft);
    float stroke=bell((tuft+.009)*20.)*.73+.31*bell((tuft+.067+flutter*.039)*37.);
    float lapis=bell((h-.211)*5.294);
    float rosy=bell((h-.027)*11.007);
    vec3 sky=vec3(.056,.074,.149)+vec3(.049,.073,.114)*lapis;
    sky+=vec3(.224,.117,.181)*rosy;
    sky+=vec3(.038,.04,.049)*(veil+.54*flutter);
    sky=mix(sky,sky*vec3(.51,.64,.69),nape*.882);
    sky+=vec3(.053,.062,.105)*stroke*(1.-smoothstep(.37,.88,h));
    // Avoid evaluating the high southern deck where it lies entirely
    // behind the northern inlet or the nearer western shelf.
    if(ray.x>-.954&&ray.z>-.94&&h<.873)sky=harborReach(sky,ray,wind);
    float north=smoothstep(.52,.826,-ray.z)*(1.-smoothstep(.384,.615,h));
    if(north>.001){
      vec3 above=northernSilk(ray,wind,high);
      // Black ink behind the moon from the Juliet balcony opens into
      // clearer blue antitwilight as the balloon climbs above the tower.
      float air=smoothstep(17.,62.,length(cameraPosition-vec3(-3.,97.,-9.)));
      float midnightAir=air*(1.-smoothstep(-.024,.193,ray.x));
      float cirrus=bell((h-.306-.121*ray.x+.074*veil)*19.252);
      vec3 clouds=vec3(.072,.101,.174)+vec3(.037,.048,.094)*lapis;
      clouds+=vec3(.028,.044,.083)*stroke+vec3(.022,.022,.058)*cirrus;
      clouds+=vec3(.086,.056,.106)*rosy;
      clouds+=vec3(.022,.044,.091)*bell((h-.146-.087*ray.x+tuft*.159)*20.);
      clouds+=vec3(.048,.016,.067)*bell((h-.052+veil*.103)*17.);
      clouds*=1.-.338*nape;
      float blueShift=(.821-.493*smoothstep(.039,.31,h))*midnightAir;
      above=mix(above,clouds,blueShift);
      sky=mix(sky,above,north);
    }
    float west=smoothstep(.546,.975,-ray.x);
    if(west>.001){
      vec2 p=vec2(ray.z-.023,h)+vec2(cameraPosition.z-4.,cameraPosition.y-98.)*.000219;
      sky=mix(sky,westernRolls(p,wind,high),west);
    }
    sky*=mix(vec3(.74,.799,.85),vec3(1.),high);
    if(shore>.001){
      vec2 p=vec2(ray.x-.052*ray.z,h);
      float wa=weather(p*vec2(.63,1.05)+wind);
      float wb=weather(p*vec2(1.16,2.89)-wind*1.7+vec2(.17,.141)*wa);
      float line=h-.296-.069*sin(ray.x*7.+.9)+.146*(.51*wa+.49*wb-.41);
      vec3 air=mix(vec3(.632,.341,.328),vec3(.109,.151,.243),smoothstep(.018,.396,h));
      air+=vec3(.161,.159,.212)*(thin(line,73.)+.56*thin(line-.056,84.))*smoothstep(.108,.631,wb);
      air+=vec3(.124,.109,.091)*exp2(-length(ray-moonRay)*13.);
      sky=mix(sky,air,shore*.717*(1.-smoothstep(.334,.726,h)));
    }
    return sky;
  }
`
