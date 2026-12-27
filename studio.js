'use strict'
// Twin Tails' original five-second ident, sampled at its 15 distinct cels/sec.
// The two entrance jumps use narrower crops. Repeated holds share a cel.
const studioFrames=[0,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,18,19,17,17,17,17,17,17,20,21,22,23,23,23,24,25,26,27,28,29,30,31,32,32,32,32,33,34,35,32,32,36,37,32,32,32,32,38,39,40,17]
const studio={
 active:!['skip','blade','nova','execute','training'].some(flag),
 age:0,fade:0,clip:{},source:null
}
function finishStudio(){
 if(!studio.active)return
 studio.active=false
 studio.fade=.35
 if(studio.source){
  studio.source.stop()
  studio.source=null
 }
 studio.clip={}
 delete art.twintails
 last=performance.now()
 acc=0
}
function studioInput(){
 const gp=activeController()
 if(!gp){lastPad=[];return}
 const down=Array.from(gp.buttons,b=>b.pressed)
 if([0,1,9].some(i=>down[i]&&!lastPad[i])){
  pad=true;unlock();finishStudio()
 }
 lastPad=down
}
function studioAudio(){
 if(!ac||ac.state!=='running'||studio.source||!studio.clip.twintails)return
 applyLevels()
 const src=ac.createBufferSource()
 src.buffer=studio.clip.twintails
 if(studio.age>=src.buffer.duration)return
 src.connect(buses.effects)
 src.start(0,studio.age)
 studio.source=src
}
function studioDraw(t){
 const reduced=reducedTitle.matches
 const n=reduced?17:min(60,floor(t*15)),i=studioFrames[n]
 const x=({2:52,7:218,8:160})[n]??136
 box(-wing,0,cv.width,360,'#030406')
 g.save()
 g.globalAlpha=clamp((5-t)/.58,0,1)*clamp(t/.25,0,1)
 const fade=g.globalAlpha
 const pulse=reduced?0:.5+.5*sin(t*2.8)
 glow(320,136,226,'#6d7a8c38')
 // A dim eclipse behind the original silhouettes.
 g.save()
 g.globalAlpha*=clamp(t-.3,0,1)
 glow(320,163,161,'#aab5c55a')
 g.beginPath();g.arc(320,163,126,0,TAU);g.fillStyle='#080a0f';g.fill()
 ring(320,163,126,'#a4afbf23',1)
 if(!reduced){
  const a=3.53+t*.41
  ring(320,163,126,'#d7dfed50',1,a-.44,a+.44)
  const sx=320+cos(a)*126,sy=163+sin(a)*126
  glow(sx,sy,21,'#d4e5fa36')
  glow(sx,sy,6,'#e6f3ff9e')
  gem(sx,sy,1.6,'#edf8ff')
  for(let j=0;j<100;j++){
   const u=(j*.618+t*(.048+.014*(j%5)))%1
   const px=(j*193)%cv.width-wing+14*sin(j+u*7)
   if(abs(px-320)<147)continue
   g.globalAlpha=fade*sin(u*PI)*(.13+.34*sin(j*43)**2)
   box(px,360-u*360,j%13?1:2,1,'#c9d1da')
  }
 }
 g.restore()
 g.globalCompositeOperation='screen'
 g.globalAlpha=fade*.9
 g.drawImage(art.twintails,i%7*368,floor(i/7)*208,368,208,x,80,368,208)
 if(!reduced){
  const light=max(0,1-abs(t-1.17)*3.2)
  if(t>.64)glow(320,171,32+5*pulse,'#b3c0d32e')
  if(light){
   g.globalAlpha=fade*light
   glow(320,171,25,'#ecf4ff6a')
   gem(320,171,3,'#ffffff')
  }
 }
 g.restore()
 studio.soundPrompt=ac&&ac.state!=='running'
 if(studio.soundPrompt)text('Ativar som',48-edge,340,11,'#acb1ba',uiFont)
 text('Pular  ›',601+edge,340,11,'#acb1ba',uiFont)
}
