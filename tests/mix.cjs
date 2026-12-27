const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')
const ctx=vm.createContext({assert,volumes:{master:100,music:100,effects:100,voice:100},volumeKeys:['master','music','effects','voice'],settings:{hidden:true},document:{hidden:false},mode:'play',phase:1,age:0,mute:false,paused:false})
vm.runInContext(fs.readFileSync(require.resolve('../audio.js'),'utf8'),ctx)
vm.runInContext(`
 const gain=()=>({gain:{setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}},connect(){return this}})
 ac={currentTime:0,state:'running',createGain:gain,createBufferSource:()=>({
  playbackRate:{value:1},connect(x){return x},start(){},stop(){}
 })}
 scoreBus=gain();setupMixer()
 scores.verdict=scores.heresy=cries.vesper=cries.die=cries.roar={}
 syncAudio()
 const musicLevel=scoreBus.target
 for(const name of [...Object.keys(cues),'die','roar','pain','stab0','stab1','stab2']){
  ac.currentTime+=12
  stopCry()
  cry(name)
  syncAudio()
  assert.equal(scoreBus.target,musicLevel,name)
  assert.equal(speaker.src.playbackRate.value,1,name)
  assert(speaker.level.gain.value>0&&speaker.level.gain.value<.6,name)
 }
 phase=2
 syncAudio()
 assert.equal(currentScore.name,'heresy')
 assert.equal(scoreBus.target,musicLevel)
 volumes.music=30;volumes.effects=0;volumes.voice=72;volumes.master=55
 syncAudio()
 assert.deepEqual([...volumeKeys].map(k=>buses[k].target),[.55,.3,0,.72])
 mute=true
 syncAudio()
 assert.equal(scoreBus.target,0)
`,ctx)
console.log('OK · voz sem aceleração, trilha estável nas duas fases e silêncio')
