'use strict'
// One clock for loop points, track transitions and Vesper's voice bank.
const scores={},cries={},voiceFiles=['roar','die','vesper']
let ac,voiceLoad,scoreBus,currentScore,speaker,preview=null
let pendingPain=0
let lastDie=-20,lastEffort=-20,lastPain=-20,painIndex=0
const cues={
 hah:[0,.63],hyah:[1,.60],kneel:[2,1.44],burn:[3,1.61],fall:[4,1.24],
 judgment:[5,1.23],hrah:[6,.86],perish:[7,1.42],ugh:[8,.80],gah:[9,1.02],
 ah:[10,.88],groan:[11,1.96],enough:[12,1.24],rage:[13,1.68],begone:[14,1.44]
}
// Trim each mono take by its measured loudness. Battle music stays at
// about -21 LUFS even during barks. The player should still hear the beat.
const voiceGain={
 hah:.26,hyah:.22,kneel:.19,burn:.22,fall:.23,judgment:.32,hrah:.20,
 perish:.26,ugh:.28,gah:.22,ah:.22,groan:.21,enough:.29,rage:.21,
 begone:.20,die:.35,roar:.54
}
function scoreName(){
 if(mode==='menu'||mode==='help')return 'sanctum'
 return phase===2&&(mode!=='change'||age>=.88)?'heresy':'verdict'
}
async function loadClip(id,bank){
 try{
  const response=await fetch('art/'+id+'.mp3?v=051')
  if(!response.ok)throw Error(response.status)
  bank[id]=await ac.decodeAudioData(await response.arrayBuffer())
 }catch(err){console.warn('Áudio indisponível:',id,err)}
}
const buses={}
function setupMixer(){
 for(const key of volumeKeys){
  const node=ac.createGain()
  node.gain.value=volumes[key]/100
  node.connect(key==='master'?ac.destination:buses.master)
  buses[key]=node
 }
 scoreBus.connect(buses.music)
}
function applyLevels(){
 for(const key of volumeKeys){
  const node=buses[key]
  if(!node)continue
  const value=key==='master'&&mute?0:volumes[key]/100
  if(node.target!==value){
   node.target=value
   node.gain.setTargetAtTime(value,ac.currentTime,.012)
  }
 }
}
function prepareAudio(){
 if(ac||!window.AudioContext)return
 ac=new AudioContext()
 scoreBus=ac.createGain()
 scoreBus.gain.value=0
 setupMixer()
 loadClip('sanctum',scores)
 voiceLoad=Promise.all(voiceFiles.map(id=>loadClip(id,cries)))
 loadClip('verdict',scores)
 loadClip('heresy',scores)
}
function unlock(){
 prepareAudio()
 if(ac&&ac.state!=='running')ac.resume().catch(()=>{})
}
function syncAudio(){
 if(!ac)return
 applyLevels()
 if(speaker&&((paused&&settings.hidden)||mute||(preview?settings.hidden&&mode!=='help':!['play','change','win','dead'].includes(mode))))stopCry()
 const name=scoreName(),now=ac.currentTime
 if(ac.state!=='running')return
 if(pendingPain){
  if(now>pendingPain||paused||mute||mode!=='play'||execution)pendingPain=0
  else if(!speaker){pendingPain=0;cry('pain')}
 }
 if(scores[name]&&currentScore?.name!==name){
  const old=currentScore,fade=name==='heresy'?.28:.78
  const src=ac.createBufferSource(),level=ac.createGain()
  src.loop=true;src.buffer=scores[name]
  src.connect(level).connect(scoreBus)
  level.gain.setValueAtTime(0,now)
  level.gain.linearRampToValueAtTime(1,now+(old?fade:.17))
  src.start()
  currentScore={src,level,name}
  if(old){
   const volume=old.level.gain
   const start=volume.value
   volume.cancelScheduledValues(now)
   volume.setValueAtTime(start,now)
   volume.linearRampToValueAtTime(0,now+fade)
   old.src.stop(now+fade+.01)
  }
 }
 const target=mute||document.hidden?0:paused&&settings.hidden?.13:(mode==='win'||mode==='dead')?.25:name==='sanctum'?.39:.52
 if(scoreBus.target!==target){
  scoreBus.target=target
  scoreBus.gain.setTargetAtTime(target,now,target===0?.008:.15)
 }
}
function stopCry(){
 preview=null
 if(!speaker)return
 const {level,src}=speaker
 speaker=null
 level.gain.setTargetAtTime(0,ac.currentTime,.009)
 src.stop(ac.currentTime+.04)
}
function cry(id,demo=false){
 if(id==="groan"&&speaker?.id==="groan")return
 if(!ac||ac.state!=='running'||mute||(paused&&!demo))return
 const now=ac.currentTime
 let priority=2
 if(id==='pain'){
  if(now-lastPain<.64)return
  if(speaker?.priority>1){
   // Keep a recent hit audible just after an attack, never interrupt a word.
   if(speaker.priority===2)pendingPain=now+.26
   return
  }
  id=['ugh','ah','gah'][painIndex++%3]
  lastPain=now;priority=1
 }else if(id.startsWith('stab')){
  const n=Number(id.slice(-1))
  id=['ah','ugh','gah'][n]
  priority=5
 }else if(['roar','enough','groan','rage'].includes(id)){
  priority=id==='enough'?5:4
 }else if(!demo){
  if(now-lastEffort<.86)return
  if(id==='die'&&now-lastDie<10)id='hrah'
 }
 if(!demo&&speaker&&speaker.priority>priority)return
 const cue=cues[id],buffer=cue?cries.vesper:cries[id]
 if(!buffer)return
 if(priority===2&&!demo)lastEffort=now
 if(id==='die'&&!demo)lastDie=now
 stopCry()
 pendingPain=0
 const src=ac.createBufferSource(),level=ac.createGain()
 speaker={src,level,id,priority}
 if(demo)preview=id
 level.gain.value=voiceGain[id]
 src.buffer=buffer
 src.connect(level).connect(buses.voice)
 src.onended=()=>{if(src===speaker?.src){speaker=null;preview=null}}
 if(cue)src.start(now,cue[0]*2,cue[1])
 else src.start(now,0,id==='die'?1.72:2.38)
}
// Pan each cut in the same direction as Eira. One short noise buffer
// is reused so the sequence never draws from the combat randomizer.
let novaAir
function novaSweep(i){
 if(!novaAir){
  novaAir=ac.createBuffer(1,round(ac.sampleRate*.21),ac.sampleRate)
  const data=novaAir.getChannelData(0)
  let seed=381
  for(let k=0;k<data.length;k++){
   seed=seed*16807%2147483647
   data[k]=seed/1073741824-1
  }
 }
 const now=ac.currentTime,src=ac.createBufferSource(),eq=ac.createBiquadFilter(),amp=ac.createGain()
 const sign=novaPaths[i][1]*nova.side
 const pan=ac.createStereoPanner?.()
 src.buffer=novaAir
 eq.type='bandpass';eq.Q.value=1.6
 eq.frequency.setValueAtTime(6800+300*i,now)
 eq.frequency.exponentialRampToValueAtTime(450+i*90,now+.14)
 amp.gain.setValueAtTime(0,now)
 amp.gain.linearRampToValueAtTime(.62,now+.009)
 amp.gain.exponentialRampToValueAtTime(.001,now+.18)
 src.connect(eq).connect(amp)
 if(pan){
  pan.pan.setValueAtTime(-sign*.45,now)
  pan.pan.linearRampToValueAtTime(sign*.82,now+.10)
  amp.connect(pan).connect(buses.effects)
 }else amp.connect(buses.effects)
 src.start()
}

// Blade air and contact are separate events. Keep the noise generator
// independent of combat RNG and reuse one buffer across the entire duel.
let bladeNoise,bladeTake=0
const bladeSounds=new Set(['cut','heavyCut','slash','strike','crush','hurt','guard','dash','boom'])
function bladeSound(kind,combo=0){
 if(!bladeNoise){
  bladeNoise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
  const samples=bladeNoise.getChannelData(0)
  let seed=131
  for(let i=0;i<samples.length;i++){
   seed=seed*16807%2147483647
   samples[i]=seed/1073741824-1
  }
 }
 const now=ac.currentTime,take=bladeTake++%7
 const rate=[1,.94,1.04,.97,1.06,.93,1.02][take]
 function layer(from,to,attack,length,level,delay=0,body=false){
  const t=now+delay,end=t+length,gain=ac.createGain()
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(level,t+attack)
  gain.gain.exponentialRampToValueAtTime(level*.001,end)
  gain.connect(buses.effects)
  const src=ac.createBufferSource(),eq=ac.createBiquadFilter()
  src.buffer=bladeNoise
  eq.type=body?'lowpass':'bandpass'
  eq.Q.value=body?-3:.68
  eq.frequency.setValueAtTime(from*rate,t)
  eq.frequency.exponentialRampToValueAtTime(to*rate,t+attack+length*.36)
  src.connect(eq).connect(gain)
  src.start(t,(take*.047+delay*3)% .34,length)
 }
 // A single short downward pulse, damped before a sustained note develops.
 function thud(start,end,length,level){
  const src=ac.createOscillator(),gain=ac.createGain()
  src.frequency.setValueAtTime(start*rate,now)
  src.frequency.exponentialRampToValueAtTime(end,now+length*.45)
  gain.gain.setValueAtTime(0,now)
  gain.gain.linearRampToValueAtTime(level,now+.004)
  gain.gain.exponentialRampToValueAtTime(.0001,now+length)
  src.connect(gain).connect(buses.effects)
  src.start();src.stop(now+length)
 }
 if(kind==='hurt'){
  layer(1650,260,.002,.098,.48)
  layer(940,190,.008,.27,.95,.006,true)
  layer(3400,510,.004,.075,.15,.022)
  thud(175,51,.205,.23)
 }else if(kind==='strike'||kind==='crush'){
  const heavy=kind==='crush'
  layer(4900,850,.001,.051,.29)
  layer(1850,310,.004,.135,.42,.006)
  layer(790,160,.006,heavy?.24:.15,.82,.002,true)
  thud(heavy?155:225,heavy?49:78,heavy?.19:.11,heavy?.23:.15)
 }else if(kind==='boom'){
  layer(1280,90,.004,.32,.51)
  layer(560,85,.014,.65,1.3,.002,true)
  thud(135,39,.39,.24)
 }else if(kind==='dash'||kind==='guard'){
  if(kind==='dash')layer(1100,180,.022,.24,.53)
  else layer(2700,650,.013,.105,.19)
 }else{
  const boss=kind==='slash',heavy=boss||kind==='heavyCut'
  const pitch=boss?.56:heavy?.77:[1,1.18,.92,1][combo]
  const peak=boss?.019:.045
  layer(1450*pitch,190,peak,heavy?.31:.18,heavy?.62:.44)
  layer(6100*pitch,740,peak*.84,heavy?.21:.145,.19,.006)
  if(heavy)layer(680,125,.038,.34,.86,.001,true)
 }
}
