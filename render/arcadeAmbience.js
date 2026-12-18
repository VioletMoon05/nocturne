// The small tram rolls over the joints of its circular track. The
// escapement above Aster releases one note as each bird crosses the bar.
// Positions and rotations come from the two actual moving sculpture groups.
const tau=Math.PI*2
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=t=>clamp(t)**2*(3-2*clamp(t))
const portal=(x,lo,hi,d)=>ease((x-lo)/d)*ease((hi-x)/d)
export const arcadeLengths={wheelset:.412,tramlet:1.42,swift:2.03}

export function cutArcadeSound(key,{strike,cloth,bell,a,rate}){
  if(key==='wheelset'){
    for(const t of [0,.096,.227,.315]){
      const p=t===0||t===.227
      cloth(t,.033,p?.154:.066,.139,.86)
      strike(t+.006,p?377:483,.018,p?.127:.048,-.057)
      strike(t+.007,p?1557:1823,.012,.052)
      strike(t+.013,2173,.022,.041)
    }
  }else if(key==='tramlet'){
    cloth(0,.044,.087,.391)
    strike(.009,383,.036,.113)
    for(const t of [.034,.28]){
      bell(1237,t,t<.1?.866:.635,1.16)
      strike(t+.006,1594,.093,.067)
      strike(t+.013,846,.217,.061,.002)
      strike(t+.026,2443,.15,.032,-.005)
    }
  }else{
    cloth(.008,.117,.063,.482,.352)
    strike(.036,248,.036,.087,-.049)
    strike(.077,1023,.026,.054)
    strike(.082,698.46,.476,.168)
    strike(.082,701.1,.298,.082)
    strike(.084,1387.1,.213,.071,.004)
    strike(.085,2109.4,.144,.048,.001)
    strike(.09,3923.6,.059,.023)
    // A soft pair of returns, recorded into the bell instead of adding
    // another reverb node around the windscreen and the listening room.
    const l=Math.round(rate*.051),r=Math.round(rate*.086)
    for(let i=a.length-1;i>=r;i--)a[i]+=a[i-l]*.206+a[i-r]*.113
  }
}

export function arcadeAmbience(){
  let canopy,rails,previous=-1
  const at=(group,angle)=>group?.visible ? group.rotation.y : angle
  function attach(group){
    canopy=group.getObjectByName('Aster Court • swifts')
    rails=group.getObjectByName('Lantern Passage • clockwork city')
    previous=-1
  }
  function update(time,position,enabled,sound){
    if(!enabled||!Number.isFinite(time)){previous=-1;return 0}
    const dt=time-previous
    previous=time
    const {x,y,z}=position
    if(y>7.12||x< -15||x>15)return 0
    const cover=ease((7.12-y)/1.51)
    const court=canopy?cover*portal(x,-13.91,13.91,2.31)*portal(z,46.11,61.94,2.1):0
    // The west passage and Crown entrance open to the rain. The back of
    // the balcony and the wall up the right stair are solid. A camera
    // approaching their inside faces should still hear the sheltered room.
    const gallery=rails?cover*ease((x+14)/2.24)*ease((z+13.91)/2.16)*
      ease((7.72-x)/.51)*ease((1.8-z)/.5):0
    if(dt>0&&dt<.36){
      if(court>.036){
        const phase=-at(canopy,-time*.227),pitch=[1,1.259921,1.498307]
        const n=Math.floor(phase*3/tau)
        if(n>Math.floor((phase-dt*.227)*3/tau)){
          const j=(n%3+3)%3
          sound('swift',canopy.position.x+1.879,4.021+.287*j,canopy.position.z,12.16,.214,pitch[j])
        }
      }
      if(gallery>.036){
        const phase=at(rails,time*.371)+.372,prev=phase-dt*.371
        const tx=rails.position.x+Math.sin(phase)*1.629,tz=rails.position.z+Math.cos(phase)*1.629
        if(Math.floor(phase*2/tau)>Math.floor(prev*2/tau))sound('tramlet',tx,1.16,tz,10.37,.154)
        const joint=Math.floor(phase*24/tau)
        if(joint>Math.floor(prev*24/tau))sound('wheelset',tx,1.02,tz,7.3,.122,.913+.069*Math.sin(joint*2.64))
      }
    }
    const balcony=gallery*portal(z,-1.7,1.91,.94)*portal(x,-7.9,5.42,1.07)*ease((2.84-y)/.74)
    return Math.max(court*.766,gallery*.86+balcony*.076)
  }
  return {attach,update}
}
