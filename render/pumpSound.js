// Blackwater Pump House. Only the aperture and the lower landing carry
// the pump beyond the tunnel walls. Hoist, boat and rail voices stay apart.
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export const pumpDurations={ram:2.691,vent:.801,drip:.624}
export function pumpReach(x,z){
  const w=Math.abs(z+98.35)
  const vault=ease((x-207.44)/5.4)*ease((225.41-x)/4.81)*ease((3.298-w)/2.135)
  const quay=.637*ease((x-219.44)/3.79)*ease((238.22-x)/12.26)*ease((6.671-w)/4.17)
  return Math.max(vault,quay)
}

export function makePumpTake(key,{strike,cloth,a,rate,random}) {
  if(key==='vent'){
    // Pressurized air leaves the valve with a narrow metallic whistle.
    cloth(.002,.028,.198,.38,.65)
    strike(0,731,.021,.163)
    strike(.017,513,.029,.136)
    cloth(.004,.213,.154,.26,.83)
    cloth(.026,.531,.207,.27,.719)
    let hiss=0,puff=0,slow=0,phase=0
    for(let j=0;j<a.length;j++){
      const t=j/rate
      hiss+=.13*(random()-hiss)
      puff+=.33*(hiss-puff)
      slow+=.041*(puff-slow)
      phase+=2*Math.PI*(1697-478*t+37*puff)/rate
      const shape=ease(t/.064)*ease((.581-t)/.38)
      a[j]+=(.019*Math.sin(phase)+.287*(puff-slow))*shape
    }
    strike(.518,328,.027,.071)
    cloth(.514,.061,.123,.67,.46)
  }else if(key==='ram'){
    for(const t of [0,1.32]){
      strike(t,74,.183,.18,-.127)
      strike(t+.012,143,.106,.12,-.082)
      strike(t+.039,414,.037,.112,-.026)
      strike(t+.046,196,.118,.145,-.057)
      cloth(t,.152,.162,.188,.318)
      cloth(t+.041,.315,.122,.527,.233)
      strike(t+.15,251,.077,.066,-.042)
      strike(t+.24,91,.057,.088,-.136)
      cloth(t+.207,.49,.063,.721,.192)
      cloth(t+.687,.47,.084,.147,.221)
      strike(t+1.167,517,.047,.054,.071)
      strike(t+1.226,307,.033,.082)
      cloth(t+1.156,.136,.108,.134,.619)
    }
    for(let j=0;j<15;j++)strike(1.426+.0567*j,117+11*random(),.11,.028,-.241)
    for(let j=0;j<a.length;j++){
      const t=j/rate
      const phi=2*Math.PI*t/2.64
      const env=ease(t/.068)*ease((2.667-t)/.216)
      a[j]+=env*(.036*Math.sin(181*phi+.816*Math.sin(phi))+.023*Math.sin(368*phi))
    }
  }else if(key==='drip'){
    cloth(0,.022,.167,.31,.614)
    for(const [t,f,g] of [[.003,726,.098],[.018,936,.051],[.068,727,.031],[.152,1189,.017]]){
      strike(t,f,.013,g,.864)
      strike(t+.003,f*1.612,.009,g*.58,.406)
      cloth(t,.031,.197*g*6,.7)
    }
    strike(.199,1115,.034,.015,.042)
  }
}

export function createPump(){
  let count=-1,lastDrop=-1
  function update(time,play){
    if(!play)return
    const cycle=Math.floor((time+.115)/2.64)
    if(cycle!==count){
      const offset=cycle*2.64-time
      play('ram',217.35,1.43,-96.12,21,.277,1,offset)
      play('vent',218.79,2.7,-96.15,18,.247,1,offset+.14)
      count=cycle
    }
    const phase=Math.floor((time+.107)/.587)
    if(phase!==lastDrop){
      const branch=phase%11
      if(branch===0||branch===2||branch===3||branch===7){
        const r=branch===2||branch===7
        play('drip',r?218.61:213.71,.176,r?-99.34:-97.27,9.824,.17,
          .964+.217*Math.sin(phase*.829),phase*.587+.122*Math.abs(Math.sin(phase*2.37))-time)
      }
      lastDrop=phase
    }
  }
  return {update}
}
