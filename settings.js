'use strict'
const prefKey='ashen-circuit.volume.v1'
const volumeKeys=['master','music','effects','voice']
const volumes={master:100,music:100,effects:100,voice:100}
try{
 const saved=JSON.parse(localStorage.getItem(prefKey))
 for(const key of volumeKeys)if(Number.isFinite(saved?.[key]))volumes[key]=clamp(round(saved[key]),0,100)
}catch{}
const settings=document.getElementById('settings')
const sliders=Array.from(settings.querySelectorAll('input'))
const mixButtons=Array.from(settings.querySelectorAll('button'))
const choices=[...sliders,...mixButtons]
let selectedMix=0,repeatMix=0,heldMix=''
function selectMix(i,focus=true){
 selectedMix=(i+choices.length)%choices.length
 if(focus)choices[selectedMix].focus({preventScroll:true})
}
function renderMix(){
 sliders.forEach((s,i)=>{
  const value=volumes[volumeKeys[i]]+'%'
  s.value=volumes[volumeKeys[i]]
  s.nextElementSibling.textContent=value
  s.style.setProperty('--level',value)
  s.setAttribute('aria-valuetext',value)
 })
 settings.querySelector('.silence').textContent=mute?'Ativar som':'Silenciar'
}
function saveMix(){
 renderMix()
 syncAudio()
 try{localStorage.setItem(prefKey,JSON.stringify(volumes))}catch{}
}
function setMix(i,n){
 volumes[volumeKeys[i]]=clamp(round(n),0,100)
 if(n>0)mute=false
 saveMix()
}
function openMix(){
 if(mode!=='menu'&&!paused)return
 if(speaker)stopCry()
 held={};joystick=null
 settings.hidden=false
 renderMix();selectMix(0)
}
function closeMix(){
 if(preview)stopCry()
 settings.hidden=true
 heldMix=''
 choices[selectedMix].blur()
}
function sampleMix(){
 if(!ac||mute)return
 if(speaker)stopCry()
 if(selectedMix===2)sound('perfect')
 else voiceLoad.then(()=>{if(!settings.hidden)cry('die',true)})
}
sliders.forEach((s,i)=>{
 s.oninput=()=>setMix(i,Number(s.value))
 s.onchange=()=>{if(i>=2){selectMix(i);sampleMix()}}
})
choices.forEach((item,i)=>item.onfocus=()=>selectMix(i,false))
mixButtons[0].onclick=()=>{mute=!mute;if(mute)stopCry();saveMix()}
mixButtons[1].onclick=()=>{for(const key of volumeKeys)volumes[key]=100;mute=false;saveMix()}
mixButtons[2].onclick=()=>selectMixAndTest()
mixButtons[3].onclick=closeMix
function selectMixAndTest(){selectMix(3);sampleMix()}
settings.onkeydown=e=>{
 const i=selectedMix,k=e.key
 if(k==='Escape'){closeMix()}
 else if(k==='ArrowUp'||k==='ArrowDown')selectMix(i+(k==='ArrowUp'?-1:1))
 else if(k==='Tab')selectMix(i+(e.shiftKey?-1:1))
 else if(k==='ArrowLeft'||k==='ArrowRight'){
  const d=k==='ArrowLeft'?-1:1
  if(i<4)setMix(i,volumes[volumeKeys[i]]+5*d)
  else selectMix(4+(i-4+d+4)%4)
 }else if(k==='Enter'&&i<4)sampleMix()
 else return
 e.preventDefault();e.stopPropagation()
}
function mixPad(gp,nav){
 const dx=gp.buttons[14]?.pressed?-1:gp.buttons[15]?.pressed?1:abs(gp.axes[0])>.6?Math.sign(gp.axes[0]):0
 const token=nav?'v'+nav:dx?'h'+dx:''
 const now=performance.now()
 if(token&&(token!==heldMix||now>=repeatMix)){
  const i=selectedMix
  if(nav)selectMix(i+nav)
  else if(i<4)setMix(i,volumes[volumeKeys[i]]+5*dx)
  else selectMix(4+(i-4+dx+4)%4)
  repeatMix=now+(heldMix===token?115:330)
 }
 heldMix=token
 const down=i=>gp.buttons[i]?.pressed&&!lastPad[i]
 if(down(1)||down(9))closeMix()
 else if(down(0))selectedMix<4?sampleMix():choices[selectedMix].click()
 else if(down(2))selectMixAndTest()
 lastPad=Array.from(gp.buttons,b=>b.pressed)
}
