'use strict'
const cv=document.querySelector('canvas'),g=cv.getContext('2d',{alpha:false}),gold='#ffda94',ice='#78faff',white='#fffae9',red='#ff6347',art={}
g.imageSmoothingEnabled=false
const music=new Audio('art/liturgy.mp3');music.loop=true;music.volume=.37
let ac,mute=false,ready=false,mobile=matchMedia('(pointer:coarse)').matches,pad=false,joystick=null,ids={},pressed={},buttons=[],lastPad=[],noShake=false
function unlock(){
 if(!window.AudioContext)return
 if(!ac)ac=new AudioContext()
 if(ac.state==='suspended')ac.resume()
 if(!mute&&music.paused)music.play().catch(()=>{})
}
function sound(k){
 if(!ac||mute)return
 let metallic=['perfect','guard','ting'].includes(k)
 let f=({perfect:995,guard:550,ting:760,slash:148,cut:246,hurt:95,boom:69,dash:270})[k]
 const now=ac.currentTime,d=k==='perfect'?.64:k==='boom'?.71:.18
 for(let i=0;i<3;i++){
 let o=ac.createOscillator(),v=ac.createGain(),a=f*[1,1.48,2.53][i]
 o.type=metallic?'sine':i?'triangle':'sine';o.frequency.setValueAtTime(a,now);o.frequency.exponentialRampToValueAtTime(a*(metallic?1.01:.17),now+d*.81)
 v.gain.setValueAtTime((metallic?.067:.14)/(1+i),now);v.gain.exponentialRampToValueAtTime(.0001,now+d);o.connect(v).connect(ac.destination);o.start();o.stop(now+d)
 }
 {
 let n=ac.createBuffer(1,round(ac.sampleRate*d),ac.sampleRate),a=n.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=(2*random()-1)*(1-i/a.length)**5
 let s=ac.createBufferSource(),l=ac.createBiquadFilter(),v=ac.createGain();s.buffer=n;l.type='bandpass';l.frequency.setValueAtTime(f*6,now);l.frequency.exponentialRampToValueAtTime(f,now+d*.45);v.gain.value=k==='boom'?1:.42;s.connect(l).connect(v).connect(ac.destination);s.start()
 }}
// Touch activation is granted on pointerup. Gamepad polling may lack
// browser activation, so the fullscreen control stays available in play.
const root=document.getElementById('stage')
// Keep combat in the original 640 x 360 coordinates. The presentation
// surface grows equally on both sides and both canvases share its CSS size.
let wing=0,edge=0
function fitStage(){
 const width=root.clientWidth,height=min(root.clientHeight,width*9/16)
 if(!width||!height)return
 root.style.setProperty('--height',height+'px')
 wing=max(0,round((width*360/height-640)/2))
 edge=max(0,wing-18)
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
function fullscreenUI(){
 const menu=mode==='menu'||paused
 if(!menu&&(full()||mode!=='play'))return
 const x=edge+(menu?566:training?471:525),y=21,w=menu?122:48
 box(x-w/2,y-12,w,24,'#060a19e8')
 box(x-w/2,y+11,w,1,'#9e855a')
 for(const dx of [-1,1])for(const dy of [-1,1]){
   const u=x-(menu?46:0)+dx*7,v=y+dy*6
   line(u,v,u-4*dx,v,gold,1.6);line(u,v,u,v-4*dy,gold,1.6)
 }
 if(menu)text(full()?'SAIR DA TELA':'TELA CHEIA',x+12,y+3,10,white)
 buttons.push({x,y,w,h:29,k:'screen'})
 if(!full()&&performance.now()<fullFailure){
   box(158,47,324,20,'#060a19f0')
   text(pad?'Toque em tela cheia para ativar':'Tela cheia indisponível neste navegador',320,61,10,gold)
 }
}
function command(k){
 if(!ready)return
 if(mode==='menu'&&['attack','train','eclipse','dash','pause','execute','parry','special','heavy'].includes(k)&&fullTouch===null)fullscreen()
 unlock()
 if(k==='mute'){mute=!mute;music.muted=mute;return}
 if(k==='fx'){quiet=!quiet;return}
 if(k==='eclipse'&&mode==='menu'){training=true;chosen=12;start(true);return}
 if(k==='train'){training=!training;start(true);return}
 if(k==='back'){paused=false;mode='menu';training=false;return}
 if(k==='next'&&training&&mode==='play'&&!paused){chosen=(chosen+1)%moves.length;start(true);return}
 if(k!=='next'||mode==='help')act(k)
}
const keys={KeyJ:'attack',KeyK:'parry',KeyL:'heavy',KeyE:'execute',KeyI:'special',Space:'dash',Enter:'attack',Escape:'pause',KeyM:'mute',KeyF:'fx',KeyV:'eclipse',KeyT:'train',KeyN:'next',KeyH:'help'}
onkeydown=e=>{if(e.repeat)return;if(e.code==='KeyG'){e.preventDefault();fullscreen(true);return}pressed[e.code]=true;const k=keys[e.code];if(k){e.preventDefault();held[k]=true;command(k)}}
onkeyup=e=>{pressed[e.code]=false;held[keys[e.code]]=false}
onblur=()=>{held={};pressed={};ids={};joystick=null;if(mode==='play')paused=true}
const xy=e=>{let r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*cv.width/r.width-wing,y:(e.clientY-r.top)*360/r.height}}
cv.onpointerdown=e=>{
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
 if(btn){ids[e.pointerId]=btn.k;held[btn.k]=true;command(btn.k);return}
 if(mode==='menu'){command(pos.x<260&&pos.y>=305&&pos.y<330?'eclipse':pos.x<260&&pos.y>280&&pos.y<305?'train':pos.y>251&&pos.y<290?'help':'attack');return}
 if(paused)return
 if(mode!=='play'){command('pause');return}
 if(pos.x<320)joystick={...pos,id:e.pointerId,dx:0,dy:0}
 else command('attack')
}
cv.onpointermove=e=>{if(joystick?.id===e.pointerId){let v=xy(e);joystick.dx=v.x-joystick.x;joystick.dy=v.y-joystick.y}}
cv.onpointerup=cv.onpointercancel=e=>{
 if(fullTouch?.id===e.pointerId){
   const {toggle}=fullTouch;fullTouch=null
   if(e.type==='pointerup'&&(toggle||mode!=='help'))fullscreen(toggle)
 }
 if(joystick?.id===e.pointerId)joystick=null;held[ids[e.pointerId]]=false;delete ids[e.pointerId]}
function inputs(){
 ax=(+!!pressed.KeyD)-!!pressed.KeyA;ay=(+!!pressed.KeyS)-!!pressed.KeyW
 let gp=Array.from(navigator.getGamepads?.()||[]).find(Boolean)
 if(gp){
 let x=gp.axes[0],y=gp.axes[1]
 if(hypot(x,y)>.19){ax=x*1.18;ay=y*1.18;pad=true}
 ;['dash','execute','attack','heavy','parry','special',null,null,'next','pause'].forEach((k,i)=>{
 if(!k)return
 let down=gp.buttons[i]?.pressed
 if(down&&!lastPad[i]){pad=true;held[k]=true;command(mode==='menu'&&i===3?'help':k)}
 if(!down&&lastPad[i])held[k]=false
 lastPad[i]=down})
 }else {if(lastPad[3])held.heavy=false;lastPad=[];pad=false}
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
 else if(p.charge)i=8
 else if(h){
 let f=h.age/h.total
 if(up){run=true;i=12+min(3,floor(f*4))}
 else {let n=h.heavy?2:h.index%3;frame=4*n+(f<.18?0:f<.31?1:f<.48?2:3);if(n===2&&f<.48)y-=round(12*sin(f*PI/.48))}
 }else if(p.walk){
 run=true;i=p.runRow+floor(p.stride/14)
 flip=p.faceRight
 }else y+=sin(time*4)
 glow(x,y-22,38,p.guard<.18?'#6cfaffbc':'#16eaff37')
 let off=run?.43:[.43,.45,.4,.37,.41,.39,.42,.37,.42,.62,.64,.51,.39,.4,.54,.51][i]
 if(frame>=0)cel('fence',frame,x,y,flip)
 else if(run&&i<12)drawStride(i,x,y,flip)
 else sprite((run?'run':'hero')+i,x,y,flip,off,p.hurt>.16)
 if(h)blade(x,y-22,a,h.heavy?96:76,(h.age/h.total-.11)/.81,frost,!!(h.index%2))
 if(p.dash&&!quiet){
   for(let j=0;j<7;j++){
     let length=15+j*7,dy=sin(j*2)*14
     line(x-cos(a)*length,y-22+dy-sin(a)*length,x-cos(a)*6,y-22+dy-sin(a)*6,j%2?'#76ffff97':'#359ce798',1)
   }
 }
 if(frame>=12&&!quiet)bladeLight(x,y,frame,flip)
 if(p.charge)ring(x,y-24,32,gold,2,-PI/2,-PI/2+TAU*p.charge/.65)

}
function bar(x,y,w,h,per,c){
 box(x-2,y-2,w+4,h+4,'#080a12');box(x-1,y-1,w+2,h+2,'#896748');box(x,y,w,h,'#241622');box(x,y,w*clamp(per,0,1),h,c);box(x,y,w*clamp(per,0,1),1,'#ffffff85')
}
function button(x,y,r,k,label,active=false){
 buttons.push({x,y,r,k})
 g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=held[k]||active?'#267881bf':'#05102099';g.fill()
 ring(x,y,r,active?ice:'#fceac198',1);text(label,x,y+3,r>=23?10:8,active?ice:white)
}
function controls(pausing){
 box(45,28,550,304,'#070916f5')
 box(45,28,550,1,'#b89861');box(45,331,550,1,'#b89861')
 text(pausing?'PAUSA':'A ARTE DO DUELO',320,60,19,gold,'serif')
 text('GAMESIR   /   MODO XBOX',320,80,10,ice)
 const rows=[
 ['LS','WASD','Mover Eira'],['X','J','Golpe / revide'],['Y','L','Segure para carregar'],['A','ESPAÇO','Esquiva'],['LB','K','Aparar no contato'],
 ['RB','I','Nova com energia cheia'],['B','E','Executar após quebra'],['START','ESC','Pausar / voltar'],['SELECT','N','Próximo golpe no treino'],['LT RT','—','Sem ação no duelo']]
 rows.forEach(([key,kb,name],i)=>{
   const x=i<5?62:328,y=105+i%5*24
   box(x,y-13,250,21,i%2?'#141829':'#1b2033')
   text(key,x+25,y,10,ice);text(kb,x+73,y,10,gold)
   text(name,x+99,y,10,white,'monospace','left')
 })
 text('LS = analógico esquerdo    •    G = tela cheia',320,232,10,gold)
 if(pausing){
   button(193,281,27,'fx',quiet?'FX OFF':'FX ON');button(320,281,33,'pause','VOLTAR',true);button(447,281,27,'back','MENU')
 }else{
   text('Após um parry perfeito, pressione X para revidar.',320,257,10,white)
   text('Quebre a postura dourada e aperte B perto de Vesper.',320,273,10,white)
   text('◆   VOLTAR   /   B   ◆',320,309,12,gold)
 }
}
function hud(){
 g.save();g.translate(-edge,0)
 box(0,0,196,42,'#050915af')
 g.save();g.beginPath();g.arc(25,21,17,0,TAU);g.clip();g.drawImage(art.hero0,10,0,17,17,6,3,38,40);g.restore();ring(25,21,17,gold)
 text('E I R A',51,12,9,white,'monospace','left');text(p.hp+' / 100',182,12,9,white,'monospace','right')
 bar(51,17,131,7,p.hp/100,'#d94341');bar(51,29,131,4,p.e/100,ice)
 if(p.e>=100)text('◆  ESPECIAL',112,48,9,ice)
 g.restore()
 let bw=mobile&&!pad?228:334
 text('V E S P E R    ◆    '+(phase===1?'I':'II'),320,328,12,gold,'serif')
 bar(320-bw/2,334,bw,7,b.hp/cfg.life,'#cc302a');bar(320-bw/2,346,bw,3,b.post/100,'#ffb755')
 if(boxes){ring(p.x,p.y,8,ice);ring(b.x,b.y,40,red);if(p.hit)ring(p.x,p.y,p.hit.reach,ice)}
 if(debug)text('120 Hz SIM   '+b.state+' '+b.rem.toFixed(2)+'   '+round(p.guard*1000)+'ms',320,57,9,white)
 button(edge+614,21,13,'pause','II');button(edge+581,21,13,'mute',mute?'OFF':'♪')
 if(training)button(edge+534,23,20,'next','N ›')
 if(mobile&&!pad&&!paused){
 let j=joystick||{x:76-edge,y:270,dx:0,dy:0},v=max(1,hypot(j.dx,j.dy)/28)
 ring(j.x,j.y,36,'#c8efff70',2);ring(j.x+j.dx/v,j.y+j.dy/v,13,'#d4faffae',5)
 button(edge+594,276,30,'attack',p.reply?'REVIDE':'GOLPE',!!p.reply)
 button(edge+523,288,28,'parry','PARRY',p.guard>=.38)
 button(edge+563,331,20,'dash','DASH',!p.cd)
 button(edge+602,216,21,'heavy','FORTE')
 button(edge+544,226,21,'special','NOVA',p.e===100)
 if(b.state==='break')button(edge+465,247,24,'execute','EXEC.')
 }
 if(paused){buttons=[];controls(true)}
 fullscreenUI()
}
function motes(){
 if(quiet)return
 for(let i=1;i<=84;i++){
 let x=(i*167+15*sin(time+i))%cv.width-wing,y=360-(i*97+time*(7+i%28))%360
 box(x,y,i%3?1:2,1,i%2?'#ff9b55bd':'#ffe5a57e')
 }}
// Build the dark side galleries once per size, outside the walkable floor.
let gallery
function drawHall(){
 if(!wing){g.drawImage(art.arena,0,0);return}
 if(!gallery||gallery.width!==cv.width){
   gallery=document.createElement('canvas')
   gallery.width=cv.width;gallery.height=360
   const c=gallery.getContext('2d'),a=art.arena
   c.imageSmoothingEnabled=false
   c.drawImage(a,wing,0)
   for(const side of [-1,1]){
     c.save()
     c.translate(wing+(side===1?640:0),0);c.scale(side,1)
     c.beginPath();c.rect(0,0,wing,360);c.clip()
     for(let x=0;x<wing;x+=136){
       c.drawImage(a,29,0,136,360,x,0,136,360)
       // Recessed stone bays with columns, hanging standards and braziers.
       c.fillStyle='#04081c82';c.fillRect(x,0,136,360)
       for(const u of [x,x+106]){
         c.drawImage(a,119,0,27,53,u,0,30,153)
         c.drawImage(a,117,43,30,25,u-2,150,34,30)
         c.drawImage(a,49,22,35,49,u-2,129,35,49)
       }
       c.drawImage(a,86,0,36,64,x+30,0,76,118)
       for(let j=0;j<50;j++){
         const h=176-Math.floor(Math.abs(25-j)*.88)
         c.fillStyle=['#e9954b','#5e1325','#9b1a27','#651125','#390e22'][j===1||j===48?0:1+Math.floor(1.99+1.88*Math.cos(j*.38))]
         c.fillRect(x+43+j,0,1,h)
         c.fillStyle='#da8d42';c.fillRect(x+43+j,h-3,1,2)
       }
       c.strokeStyle='#f2b25b'
       c.beginPath();c.arc(x+68,86,13,0,TAU);c.stroke()
       c.beginPath();c.moveTo(x+68,45);c.lineTo(x+74,86);c.lineTo(x+68,126);c.lineTo(x+62,86);c.closePath();c.fill()
       c.drawImage(a,0,267,97,93,x,267,97,93)
       c.drawImage(a,601,267,39,93,x+97,267,39,93)
     }
     const shade=c.createLinearGradient(0,0,wing,0)
     shade.addColorStop(0,'#02051a4a');shade.addColorStop(1,'#02051aac')
     c.fillStyle=shade;c.fillRect(0,0,wing,360)
     c.restore()
   }
 }
 g.drawImage(gallery,-wing,0)
}
function drawTitle(){
 // Keep the sword and face intact. Extend only the dark sky behind the type.
 const extra=min(wing,108),width=640+extra,height=round(width*9/16)
 g.fillStyle='#08061b';g.fillRect(-wing,0,cv.width,360)
 g.drawImage(art.title,wing-extra,-round((height-360)*.36),width,height)
 if(wing){
   const x=wing-extra
   const shade=g.createLinearGradient(x,0,x+130,0)
   shade.addColorStop(0,'#08061b');shade.addColorStop(1,'#08061b00')
   g.fillStyle=shade;g.fillRect(x,0,130,360)
 }
}
function draw(){
 buttons=[]
 if(mode==='menu'||mode==='help'){
 drawTitle();motes()
 if(mode==='help'){controls(false);return}
 fullscreenUI()
 text('T W I N   T A I L S    /    S T U D I O S',160,62,8,gold)
 text('ASHEN',159,133,69,white,'serif')
 text('C I R C U I T',160,164,27,gold,'serif')
 line(46,181,273,181,'#967354');text('◆',159,185,12,gold)
 box(73,215,174,30,'#090b18d5');box(73,215,174,1,gold);box(73,244,174,1,gold)
 text('◆   INICIAR DUELO   ◆',160,234,12,sin(time*4)>0?gold:white)
 text('GAMESIR E TECLADO   /   Y • H',160,270,10,white);text('TREINAMENTO    /    T',160,295,10,ice)
 text('TREINAR ECLIPSE    /    V',160,319,10,gold)
 text('0.2.6     •     CATEDRAL DO ÚLTIMO SOL',160,341,8,'#b1b1c5')
 return}
 g.save()
 let zoom=mode==='intro'?1+.13*max(0,1-age/2.6):p.inv>.69?1.06:1
 let sh=quiet?0:shake
 g.translate(320+(random()-.5)*sh,180+(random()-.5)*sh);g.scale(zoom,zoom);g.translate(-320,-180)
 if(mode==="intro")g.translate(0,13)
 drawHall()
 if(phase===2&&(mode!=='change'||age>.86)){box(-wing,0,cv.width,360,'#47001238');ring(320,188,183,'#ff542650',2,0,TAU,126);glow(320,185,212,'#ff321229')}
 for(let x of [67,165,241,400,475,573])glow(x,44,42+5*sin(time*12+x),'#ff86234e')
 wakeFX();details(true);travelFX()
 if(!quiet)for(let o of ghosts){g.globalAlpha=o.life*2;cel('stride',3,o.x,o.y,cos(o.a)>0)}g.globalAlpha=1
 
 shadow(b,b.state==='travel'&&b.kind==='fall'?42:54);shadow(p,19)
 if(!quiet)for(let e of echo){g.globalAlpha=e.life*2.8;sprite('hero13',e.x,e.y,cos(e.a)>0,.4)}g.globalAlpha=1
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
 else if(!s.back){glow(s.x,s.y-20,32,red+'be');ring(s.x,s.y-20,13,red,6,s.a-1.55,s.a+1.55);ring(s.x,s.y-20,12,white,2,s.a-1.5,s.a+1.5)}
 }
 details(false)
 if(labelTime>0)text(lastHit,p.x,max(56,p.y-72),11,gold)
 motes()
 if(!quiet){for(let f of fx)line(f.x,f.y,f.x-f.vx*.029,f.y-f.vy*.029,f.color,1.7)
 g.globalAlpha=flash*.4;box(-wing,0,cv.width,360,white);g.globalAlpha=1}
 g.restore()
 if(mode==='play')hud()
 if(mode==='win'&&age<.53)glow(b.x,b.y-56,240*age,'#ffdfa6de')
 if(mode==='intro'||mode==='change'){
 box(-wing,0,cv.width,20,'#050611');box(-wing,281,cv.width,79,'#050611eb')
 text(mode==='intro'?'V E S P E R':'A   H E R E S I A',320,315,24,gold,'serif')
 text(mode==='intro'?'O CARRASCO DIVINO':'FASE  II',320,336,11,white)
 if(mode==='intro')text('PULAR  ›',591,14,9)
 }
 if((mode==='win'||mode==='dead')&&age>.53){
 box(-wing,0,cv.width,360,'#040519c8')
 text(mode==='win'?'VEREDITO ANULADO':'EIRA CAIU',320,115,30,gold,'serif')
 text(t.toFixed(1)+' s   •   '+stats.damage+' de dano recebido   •   '+stats.combo+' combos',320,164,11)
 text(stats.parry+' defesas   •   '+stats.perfect+' perfeitas   •   '+stats.exec+' execuções',320,186,11,ice)
 text('◆  TENTAR NOVAMENTE  ◆',320,242,13,gold)
 button(320,300,25,'back','MENU')
 }}
let present;try{present=display(cv)}catch(err){console.warn(err)}
let last=performance.now(),acc=0
function loop(now){
 inputs();acc+=min(.1,(now-last)/1000)*rate;last=now
 while(acc>=1/120){tick(1/120);acc-=1/120}
 draw();present?.(quiet?0:1);requestAnimationFrame(loop)
}
box(-wing,0,cv.width,360,'#070913');text('A S H E N    C I R C U I T',320,177,16,gold)
Promise.all(['title','arena','eclipse','parryFX','reflectFX','arcFX','flareFX','crashFX','cut','smite','stride','fence',...['hero','boss','fire','run'].flatMap(k=>Array.from({length:['boss','fire'].includes(k)?9:16},(_,i)=>k+i))].map(async id=>{
 let im=art[id]=new Image();im.src='art/'+id+'.png';await im.decode()
})).then(()=>{palettes();ready=true;requestAnimationFrame(loop)})
