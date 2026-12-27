'use strict'
const cv=document.querySelector('canvas'),g=cv.getContext('2d',{alpha:false}),gold='#ffda94',ice='#78faff',white='#fffae9',red='#ff6347',art={}
g.imageSmoothingEnabled=false
let mute=false,ready=false,mobile=matchMedia('(pointer:coarse)').matches,pad=false,joystick=null,ids={},pressed={},buttons=[],lastPad=[],noShake=false
function sound(k){
 if(ac&&!mute&&k.startsWith('rift')){novaSweep(Number(k[4]));return}
 if(!ac||mute)return
 if(voiceFiles.includes(k)||Object.hasOwn(cues,k)||k==='pain'||k.startsWith('stab')){cry(k);return}
 if(k==='evade'){
   // A filtered air sweep with a short, high glass overtone.
   const now=ac.currentTime,d=.36,n=ac.createBuffer(1,round(ac.sampleRate*d),ac.sampleRate)
   const data=n.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=2*random()-1
   const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),v=ac.createGain()
   src.buffer=n;filter.type='bandpass';filter.Q.value=2.2
   filter.frequency.setValueAtTime(5200,now);filter.frequency.exponentialRampToValueAtTime(320,now+d)
   v.gain.setValueAtTime(.001,now);v.gain.linearRampToValueAtTime(.54,now+.024);v.gain.exponentialRampToValueAtTime(.001,now+d)
   src.connect(filter).connect(v).connect(buses.effects);src.start()
   const o=ac.createOscillator(),chime=ac.createGain()
   o.frequency.setValueAtTime(1820,now);o.frequency.exponentialRampToValueAtTime(1280,now+.09)
   chime.gain.setValueAtTime(.075,now);chime.gain.exponentialRampToValueAtTime(.0001,now+.32)
   o.connect(chime).connect(buses.effects);o.start();o.stop(now+.32)
   return
 }
 let metallic=['perfect','guard','ting'].includes(k)
 let f=({perfect:995,guard:550,ting:760,slash:148,cut:246,hurt:95,boom:69,dash:270})[k]
 const now=ac.currentTime,d=k==='perfect'?.64:k==='boom'?.71:.18
 for(let i=0;i<3;i++){
 let o=ac.createOscillator(),v=ac.createGain(),a=f*[1,1.48,2.53][i]
 o.type=metallic?'sine':i?'triangle':'sine';o.frequency.setValueAtTime(a,now);o.frequency.exponentialRampToValueAtTime(a*(metallic?1.01:.17),now+d*.81)
 v.gain.setValueAtTime((metallic?.067:.14)/(1+i),now);v.gain.exponentialRampToValueAtTime(.0001,now+d);o.connect(v).connect(buses.effects);o.start();o.stop(now+d)
 }
 {
 let n=ac.createBuffer(1,round(ac.sampleRate*d),ac.sampleRate),a=n.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=(2*random()-1)*(1-i/a.length)**5
 let s=ac.createBufferSource(),l=ac.createBiquadFilter(),v=ac.createGain();s.buffer=n;l.type='bandpass';l.frequency.setValueAtTime(f*6,now);l.frequency.exponentialRampToValueAtTime(f,now+d*.45);v.gain.value=k==='boom'?1:.42;s.connect(l).connect(v).connect(buses.effects);s.start()
 }}
// Touch activation is granted on pointerup. Gamepad polling may lack
// browser activation, so the fullscreen control stays available in play.
const root=document.getElementById('stage'),portrait=document.getElementById('portrait')
// Keep the original center and pixel density. The arena
// surface grows equally on both sides and both canvases share its CSS size.
let edge=0
function fitStage(){
 const width=root.clientWidth,height=min(root.clientHeight,width*9/16)
 if(!width||!height)return
 root.style.setProperty('--height',height+'px')
 fitCombat(max(0,round((width*360/height-640)/2)))
 edge=max(0,wing-18)
 // Resolve the portrait at screen resolution, independently of arena pixels.
 const sx=width/(640+2*wing),sy=height/360
 Object.assign(portrait.style,{left:(wing-edge+30)*sx+'px',top:(root.clientHeight-height)/2+26*sy+'px',width:37*sx+'px',height:37*sy+'px'})
 if(cv.width!==640+2*wing){
   cv.width=640+2*wing
   g.imageSmoothingEnabled=false
   g.setTransform(1,0,0,1,wing,0)
 }
}
fitStage()
new ResizeObserver(fitStage).observe(root)
document.addEventListener('fullscreenchange',fitStage)
window.visualViewport?.addEventListener('resize',fitStage)

const full=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)
let fullTouch=null,fullPending=false,fullFailure=0
async function fullscreen(toggle=false){
 if(fullPending)return
 if(full()&&!toggle)return
 fullPending=true
 try{
   if(full()){
     await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
     return
   }
   const enter=root.requestFullscreen||root.webkitRequestFullscreen
   if(!enter)throw Error('unsupported')
   await enter.call(root,{navigationUI:'hide'})
   fullFailure=0
   if(innerHeight>innerWidth)try{await screen.orientation?.lock?.('landscape')}catch{}
   fitStage()
 }catch{fullFailure=performance.now()+3200}
 finally{fullPending=false}
}
function command(k){
 if(!ready||!settings.hidden)return
 if(mode==='menu'&&['attack','train','eclipse','dash','pause','execute','parry','special','heavy'].includes(k)&&fullTouch===null)fullscreen()
 unlock()
 if(k==='settings'){openMix();return}
 if(k==='enableAudio'){mute=false;return}
 if(k==='mute'){mute=!mute;if(mute)stopCry();syncAudio();return}
 if(mode==='help'&&['hearRoar','hearDie','parry','special'].includes(k)){
   if(!ac)return
   mute=false
   const id=k==='hearDie'||k==='special'?'die':'roar'
   voiceLoad.then(()=>{if(mode==='help')cry(id,true)})
   return
 }
 if(k==='fx'){quiet=!quiet;return}
 if((execution||nova)&&mode==='play'&&['train','next'].includes(k))return
 if(k==='eclipse'&&mode==='menu'){training=true;chosen=12;start(true);return}
 if(k==='train'){training=!training;start(true);return}
 if(k==='back'){if(speaker)stopCry();focusItem=0;execution=nova=null;paused=false;mode='menu';training=false;return}
 if(k==='next'&&training&&mode==='play'&&!paused){chosen=(chosen+1)%moves.length;start(true);return}
 if(mode==='menu'&&flag('blade')&&(k==='attack'||k==='dash')){
   training=true;chosen=5;start(true);p.x=161;p.y=233;b.x=479;b.y=210
   p.a=dir(p,b);wind(5);return
 }
 if(mode==='menu'&&flag('nova')&&(k==='attack'||k==='dash')){
   training=true;chosen=0;start(true);p.x=238;p.y=248;b.x=380;b.y=224
   p.e=100;wind(0);act('special');return
 }
 if(mode==='menu'&&flag('execute')&&(k==='attack'||k==='dash')){
   training=true;chosen=0;start(true);b.x=370;b.y=239;p.x=270;p.y=250
   bossState('break',3);beginExecution();return
 }
 if(k!=='next'||mode==='help')act(k)
}
const keys={KeyO:'settings',KeyJ:'attack',KeyK:'parry',KeyL:'heavy',KeyE:'execute',KeyI:'special',Space:'dash',Enter:'attack',Escape:'pause',KeyM:'mute',KeyF:'fx',KeyV:'eclipse',KeyT:'train',KeyN:'next',KeyH:'help'}
onkeydown=e=>{if(e.repeat||!settings.hidden||settings.contains(e.target))return
 if(mode==='menu'&&['ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();navigate(e.code==='ArrowUp'?-1:1);return}
 if(mode==='menu'&&e.code==='Enter'){command(options[focusItem]);return}
 if(e.code==='KeyG'){e.preventDefault();fullscreen(true);return}pressed[e.code]=true;const k=keys[e.code];if(k){e.preventDefault();held[k]=true;command(k)}}
onkeyup=e=>{pressed[e.code]=false;held[keys[e.code]]=false}
onblur=()=>{if(speaker)stopCry();if(p)p.charge=0;held={};pressed={};ids={};joystick=null;if(mode==='play')paused=true}
const xy=e=>{let r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*cv.width/r.width-wing,y:(e.clientY-r.top)*360/r.height}}
// Prevent a compatibility mouse click on a panel opened by the same touch.
cv.addEventListener("touchstart",e=>{if(!settings.hidden&&e.cancelable)e.preventDefault()},{passive:false})
cv.onpointerdown=e=>{
 e.preventDefault()
 cv.setPointerCapture(e.pointerId);const pos=xy(e)
 let btn=buttons.find(q=>q.w?abs(q.x-pos.x)<=q.w/2&&abs(q.y-pos.y)<=q.h/2:dist(q,pos)<=q.r)
 if(btn?.k==='screen'){
   if(e.pointerType==='mouse')fullscreen(true)
   else fullTouch={id:e.pointerId,toggle:true}
   return
 }
 if(e.pointerType!=='mouse'){
   mobile=true;pad=false
   if(mode==='menu'&&!full())fullTouch={id:e.pointerId,toggle:false}
 }
 if(mode==='menu'&&btn)focusItem=max(0,options.indexOf(btn.k))
 if(btn){ids[e.pointerId]=btn.k;held[btn.k]=true;command(btn.k);return}
 if(mode==='menu'||mode==='win'||mode==='dead')return
 if(paused)return
 if(mode!=='play'){command('pause');return}
 if(pos.x<320)joystick={...pos,id:e.pointerId,dx:0,dy:0}
 else command('attack')
}
cv.onpointermove=e=>{
 if(mode==='menu'&&e.pointerType==='mouse'){
  const pos=xy(e),item=buttons.find(q=>abs(q.x-pos.x)<=q.w/2&&abs(q.y-pos.y)<=q.h/2)
  if(options.includes(item?.k))focusItem=options.indexOf(item.k)
 }
 if(joystick?.id===e.pointerId){let v=xy(e);joystick.dx=v.x-joystick.x;joystick.dy=v.y-joystick.y}}
cv.onpointerup=cv.onpointercancel=e=>{
 if(fullTouch?.id===e.pointerId){
   const {toggle}=fullTouch;fullTouch=null
   if(e.type==='pointerup'&&(toggle||mode!=='help'&&mode!=='menu'))fullscreen(toggle)
 }
 if(joystick?.id===e.pointerId)joystick=null;
 if(e.type==='pointercancel'&&ids[e.pointerId]==='heavy'&&p)p.charge=0
 held[ids[e.pointerId]]=false;delete ids[e.pointerId]}
let stickHeld=false
function inputs(){
 ax=(+!!pressed.KeyD)-!!pressed.KeyA;ay=(+!!pressed.KeyS)-!!pressed.KeyW
 let gp=Array.from(navigator.getGamepads?.()||[]).find(Boolean)
 if(gp){
 let x=gp.axes[0],y=gp.axes[1]
 if(hypot(x,y)>.19){ax=x*1.18;ay=y*1.18;pad=true}
 let nav=gp.buttons[12]?.pressed?-1:gp.buttons[13]?.pressed?1:abs(y)>.65?Math.sign(y):0
 if(!settings.hidden){mixPad(gp,nav);stickHeld=!!nav;return}
 if(mode==='menu'&&nav&&!stickHeld){pad=true;navigate(nav)}
 stickHeld=!!nav
 ;['dash','execute','attack','heavy','parry','special',null,null,'next','pause'].forEach((k,i)=>{
 if(!k)return
 let down=gp.buttons[i]?.pressed
 if(down&&!lastPad[i]){pad=true;held[k]=true;command(paused&&i===3?'settings':mode==='menu'&&i===0?options[focusItem]:mode==='menu'&&i===3?'help':(paused||mode==='dead'||mode==='win')&&i===1?'back':paused&&i===0?'pause':k)}
 if(!down&&lastPad[i])held[k]=false
 lastPad[i]=down})
 }else {if(lastPad[3]){held.heavy=false;if(p)p.charge=0}lastPad=[];pad=false}
 if(joystick){ax=joystick.dx/28;ay=joystick.dy/28}
}
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
function text(s,x,y,size=10,c=white,font='monospace',align='center'){
 g.save();g.font='bold '+size+'px '+font;g.textAlign=align;g.fillStyle='#040612';g.fillText(s,round(x+1),round(y+1));g.fillStyle=c;g.fillText(s,round(x),round(y));g.restore()
}
function line(x,y,u,v,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
function ring(x,y,r,c,w=1,start=0,end=TAU,h=r){
 g.beginPath();g.ellipse(x,y,r,h,0,start,end);g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function glow(x,y,r,c){
 if(quiet)return
 let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)
}
function sprite(id,x,y,reverse=false,pivot=.5,lit=false){
 let im=art[id];g.save();g.translate(round(x),round(y));if(reverse)g.scale(-1,1)
 if(lit&&!quiet)g.filter='brightness(210%)'
 g.drawImage(im,-round(im.width*pivot),-im.height);g.restore()
}
function shadow(o,r){g.beginPath();g.ellipse(o.x,o.y,r,r*.25,0,0,TAU);g.fillStyle='#010614b0';g.fill()}
// Pixel anchors measured at Eira's hairline, independent of scarf and blade.
// Match the ground line in each direction and leave one pixel of weight shift.
const runAnchors=[22,16,20,16,15,14,15,13,14,11,14,12]
function drawStride(i,x,y,flip){
 const im=art['run'+i],height=(i<4?49:52)+(i%2)
 g.save();g.translate(round(x),round(y));if(flip)g.scale(-1,1)
 g.drawImage(im,-runAnchors[i],-height,im.width,height)
 g.restore()
}
function heroDraw(){
 let {x,y,a,hit:h}=p,flip=cos(a)>0,up=sin(a)<-.61,down=sin(a)>.61,straight=abs(cos(a))<.32
 let frame=-1,i=up?straight?4:3:down?straight?0:1:2,run=false
 if(mode==='dead')i=15
 else if(p.hurt)i=14
 else if(p.dash)i=13
 else if(p.guard<.30||p.reply||bursts.some(o=>o.type==='parry'&&o.age<.14))
   frame=p.guard<.30?12+min(3,floor(p.guard*16)):14
 else if(p.charge){
   chargeAura(x,y,flip,false)
   cel('power',p.charge<.14?0:p.charge<.36?1:2,x,y,flip)
   chargeAura(x,y,flip,true)
   return
 }else if(h){
   swordDraw(h,x,y,a,flip)
   return
 }else if(p.walk){
 run=true;i=p.runRow+floor(p.stride/14)
 flip=p.faceRight
 }else y+=sin(time*4)
 glow(x,y-22,38,p.guard<.18?'#6cfaffbc':'#16eaff37')
 let off=run?.43:[.43,.45,.4,.37,.41,.39,.42,.37,.42,.62,.64,.51,.39,.4,.54,.51][i]
 if(frame>=0)cel('fence',frame,x,y,flip)
 else if(run&&i<12)drawStride(i,x,y,flip)
 else sprite((run?'run':'hero')+i,x,y,flip,off,p.hurt>.16)

 if(p.dash&&!quiet){
   for(let j=0;j<7;j++){
     let length=15+j*7,dy=sin(j*2)*14
     line(x-cos(a)*length,y-22+dy-sin(a)*length,x-cos(a)*6,y-22+dy-sin(a)*6,j%2?'#76ffff97':'#359ce798',1)
   }
 }
 if(frame>=12&&!quiet)bladeLight(x,y,frame,flip)


}
function hud(){
 if(paused){controls(true);fullscreenUI();return}
 statusBars()
 if(boxes){ring(p.x,p.y,8,ice);ring(b.x,b.y,40,red);if(p.hit)ring(p.x,p.y,p.hit.reach,ice)}
 if(debug)text('120 Hz SIM   '+b.state+' '+b.rem.toFixed(2)+'   '+round(p.guard*1000)+'ms',320,57,9,white)
 icon(edge+614,'pause');icon(edge+578,'mute')
 if(training)action(340,21,230,26,'next',moves[chosen][0].toUpperCase()+'  ›',false,pad?'SEL':'N')
 if(mobile&&!pad&&!paused){
 let j=joystick||{x:76-edge,y:270,dx:0,dy:0},v=max(1,hypot(j.dx,j.dy)/28)
 ring(j.x,j.y,36,'#c8efff70',2);ring(j.x+j.dx/v,j.y+j.dy/v,13,'#d4faffae',5)
 button(edge+594,276,30,'attack',p.reply||p.riposte?'REVIDE':'GOLPE',!!(p.reply||p.riposte))
 button(edge+523,288,28,'parry','PARRY',p.guard>=.38)
 button(edge+563,331,20,'dash','DASH',!p.cd)
 button(edge+602,216,21,'heavy',p.charge>=cfg.charge?'SOLTE':'FORTE')
 button(edge+544,226,21,'special','NOVA',p.e===100&&novaInRange())
 if(b.state==='break')button(edge+465,247,24,'execute','EXEC.')
 }

 fullscreenUI()
}
function motes(){
 if(quiet)return
 for(let i=1;i<=84;i++){
 let x=(i*167+15*sin(time+i))%cv.width-wing,y=360-(i*97+time*(7+i%28))%360
 box(x,y,i%3?1:2,1,i%2?'#ff9b55bd':'#ffe5a57e')
 }}
// Keep the original medallion and move the outer walls all the way out.
let floorArt
function drawHall(){
 if(!wing){g.drawImage(art.arena,0,0);return}
 if(!floorArt||floorArt.width!==cv.width){
   floorArt=document.createElement('canvas')
   floorArt.width=cv.width;floorArt.height=360
   const c=floorArt.getContext('2d'),a=art.arena
   c.imageSmoothingEnabled=false
   c.drawImage(a,wing,0)
   for(const right of [false,true]){
     c.save()
     if(right){c.translate(cv.width,0);c.scale(-1,1)}
     // Repeat the torch bays and the unmarked floor between the wall and seal.
     const span=wing+99,count=Math.round(span/99)
     for(let j=0;j<count;j++){
       const x=44+round(j*span/count),w=44+round((j+1)*span/count)-x
       c.drawImage(a,44,0,99,315,x,0,w,315)
       c.drawImage(a,44,214,99,45,x,315,w,45)
     }
     c.drawImage(a,0,0,44,360,0,0,44,360)
     c.drawImage(a,44,276,63,84,44,276,63,84)
     c.restore()
   }
 }
 g.drawImage(floorArt,-wing,0)
}
let dashMask
function drawEchoes(){
 if(!echo.length)return
 if(!dashMask){
   const im=art.hero13
   dashMask=document.createElement('canvas')
   dashMask.width=im.width;dashMask.height=im.height
   const c=dashMask.getContext('2d')
   c.drawImage(im,0,0);c.globalCompositeOperation='source-atop'
   c.fillStyle='#10eedbd6';c.fillRect(0,0,im.width,im.height)
   art.evade=dashMask
 }
 g.save()
 for(const e of echo){
   g.globalAlpha=min(.78,e.life*2.8)
   if(e.perfect){
     glow(e.x,e.y-24,36,'#08ffe577')
     sprite('evade',e.x,e.y,cos(e.a)>0,.4)
   }else sprite('hero13',e.x,e.y,cos(e.a)>0,.4)
 }
 g.restore()
}
function draw(){
 buttons=[]
 if((execution||nova)&&mode==='play'){
   if(nova)novaDraw()
   else executionDraw()
   if(paused){controls(true);fullscreenUI()}
   else icon(edge+614,'pause')
   return
 }
 if(mode==='menu'||mode==='help'){
 mainMenu();return}
 g.save()
 let zoom=mode==='intro'?1+.13*max(0,1-age/2.6):p.inv>.69?1.06:1
 let sh=quiet?0:shake
 g.translate(320+(random()-.5)*sh,180+(random()-.5)*sh);g.scale(zoom,zoom);g.translate(-320,-180)
 if(mode==="intro")g.translate(0,13)
 drawHall()
 if(phase===2&&(mode!=='change'||age>.86)){box(-wing,0,cv.width,360,'#47001238');ring(320,188,183,'#ff542650',2,0,TAU,126);glow(320,185,212,'#ff321229')}
 for(let x of [165,241,400,475])glow(x,44,42+5*sin(time*12+x),'#ff86234e')
 const bays=round((wing+99)/99),pitch=(wing+99)/bays
 for(let j=0;j<bays;j++){
   const x=44-wing+(j+23/99)*pitch
   for(let pos of [x,640-x])glow(pos,44,42+5*sin(time*12+pos),'#ff86234e')
 }
 wakeFX();details(true);travelFX()
 if(!quiet)for(let o of ghosts){g.globalAlpha=o.life*2;cel('stride',3,o.x,o.y,cos(o.a)>0)}g.globalAlpha=1
 
 shadow(b,b.state==='travel'&&b.kind==='fall'?42:54);shadow(p,19)
 if(!quiet)drawEchoes()
 bossDraw()
 const parried=bursts.find(o=>o.type==='parry'&&o.age<.25)
 g.save()
 if(parried)g.globalAlpha=.44+.56*parried.age/.25
 strikesFX()
 g.restore()
 heroDraw()
 if(dist(p,b)<126&&p.y<b.y){ring(p.x,p.y,15,ice,1,0,TAU,6)}
 for(let s of shots){
 missileFX(s)
 if(s.wave){ring(s.x,s.y,s.r,red,5);ring(s.x,s.y,s.r+4,gold)}

 }
 details(false)
 if(labelTime>0)text(lastHit,clamp(p.x,61-wing,579+wing),max(56,p.y-72),11,lastHit==='ESQUIVA PERFEITA'?ice:gold)
 motes()
 if(!quiet){for(let f of fx)line(f.x,f.y,f.x-f.vx*.029,f.y-f.vy*.029,f.color,1.7)
 g.globalAlpha=flash*.4;box(-wing,0,cv.width,360,white);g.globalAlpha=1}
 g.restore()
 if(mode==='play')hud()
 if(mode==='win'&&age<.53)glow(b.x,b.y-56,240*age,'#ffdfa6de')
 if(mode==='intro'||mode==='change')interlude()
 if((mode==='win'||mode==='dead')&&age>.53)resultScreen()
}
let present;try{present=display(cv)}catch(err){console.warn(err)}
prepareAudio()
for(const event of ['keydown','pointerdown','pointerup','touchend']){
 window.addEventListener(event,unlock,{capture:true,passive:true})
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){stopCry();ac?.suspend().catch(()=>{})}
 else unlock()
})
let last=performance.now(),acc=0
function loop(now){
 inputs()
 acc+=min(.1,(now-last)/1000)*rate;last=now
 while(acc>=1/120){tick(1/120);acc-=1/120}
 syncAudio();draw()
 const showFace=mode==='play'&&!paused&&!execution&&!nova
 if(portrait.hidden===showFace)portrait.hidden=!showFace
 present?.(quiet?0:1);requestAnimationFrame(loop)
}
box(-wing,0,cv.width,360,'#070913');text('A S H E N    C I R C U I T',320,177,16,gold)
Promise.all(['judgment','nova','recoil','rift','eira','corona','dawn','arena','vault','throw','duel','power','aura','slash','eclipse','parryFX','reflectFX','arcFX','flareFX','crashFX','cut','smite','stride','fence',...['hero','boss','fire','run'].flatMap(k=>Array.from({length:['boss','fire'].includes(k)?9:16},(_,i)=>k+i))].map(async id=>{
 let im=art[id]=new Image();im.src='art/'+id+(id==='dawn'?'.webp':'.png');await im.decode()
})).then(()=>{palettes();ready=true;requestAnimationFrame(loop)})
