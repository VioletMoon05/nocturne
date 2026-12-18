// From Brindle Lane the whole band is heard through the opening. Once
// inside, each player stays in place on the little stage as we turn around.
// The room borrows the actual live parts, so the silhouettes stay in time.
export function createRubyMusic(camera,{gain,stereo}) {
  let send,feed,connections=[]
  const players=[
    {x:-11.19,z:-52.96,parts:['piano','vibes'],strength:1.216},
    {x:-9.08,z:-53.23,parts:['tenor'],strength:1.166},
    {x:-10.41,z:-53.69,parts:['bass','brush','ride','kick'],strength:1.134}
  ]
  function open(ctx,bus,level) {
    const air=ctx.createBiquadFilter()
    air.type='lowpass'
    air.frequency.value=7740
    air.Q.value=-1.18
    air.connect(level)
    // Two early reflections off plaster and velvet, with no feedback path.
    send=gain(ctx,air,0)
    const velvet=ctx.createBiquadFilter()
    velvet.type='lowpass'
    velvet.frequency.value=3160
    velvet.Q.value=-1.7
    velvet.connect(level)
    for(const [seconds,side,strength] of [[.0168,-.61,.182],[.0274,.728,.112]]) {
      const tap=ctx.createDelay(.04)
      tap.delayTime.value=seconds
      tap.connect(stereo(ctx,velvet,side))
      send.connect(gain(ctx,tap,strength))
    }
    for(const player of players) {
      const pan=player.pan=stereo(ctx,send,0)
      const pre=player.pre=gain(ctx,pan,0)
      pre.channelCount=1
      pre.channelCountMode='explicit'
      for(const id of player.parts){
        const voice=bus.balance[id]
        if(voice){
          voice.connect(pre)
          connections.push([voice,pre])
        }
      }
    }
  }
  function update(ctx,bus,level,room) {
    if(room.mix<.001&&!feed)return
    const now=ctx.currentTime
    if(!send)open(ctx,bus,level)
    feed=room.mix>.001
    send.gain.setTargetAtTime(feed?room.mix:0,now,.113)
    if(!feed)return
    const {x,z}=camera.position
    const axis=camera.matrixWorld.elements
    for(const player of players){
      const dx=player.x-x,dz=player.z-z,d=Math.hypot(dx,dz)
      const pan=(dx*axis[0]+dz*axis[2])/Math.max(2.12,d)
      player.pan.pan.setTargetAtTime(.926*pan,now,.067)
      player.pre.gain.setTargetAtTime(player.strength/(1+.064*Math.max(0,d-2.4)),now,.132)
    }
  }
  function dispose(){
    for(const [voice,pre] of connections)voice.disconnect(pre)
    connections.length=0
    send?.disconnect()
  }
  return {update,dispose}
}
