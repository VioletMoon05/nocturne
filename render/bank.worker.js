import { renderNote,renderRoom } from './instruments.js'

// Build PCM while the renderer creates its geometry. The main thread
// connects it to the output only after a gesture.
function make(voice,pitch=60) {
  const pcm=renderNote(voice,pitch)
  self.postMessage({id:voice+pitch,pcm},[pcm.buffer])
}
for(const [channel,pcm] of renderRoom().entries())
  self.postMessage({id:'room'+channel,pcm},[pcm.buffer])
for (const voice of ['wind','traffic','lift','engine','tram','carriage',
  'passing','brush','kick','ride','step','doors','bump','tick','projector',
  'breeze','burner','rope'])make(voice)
for (let pitch=60;pitch<=84;pitch+=3)make('vibes',pitch)
// Start with the computer-keyboard octave in case samples are still
// decoding, then cover notes beyond the samples' usable range (MIDI 43–89).
// These are four-semitone groups, matching sampleBank's piano selection.
for(const pitch of [60,64,68,72,40,44,92,36,96,32,100,28,104,24,108,20])
  make('piano',pitch)
make('whistle')
self.postMessage(null)
self.close()
