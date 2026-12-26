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
 let metallic=['perfect','guard','cue','ting'].includes(k)
 let f=({perfect:995,guard:550,cue:735,ting:760,slash:148,cut:246,danger:145,hurt:95,boom:69,dash:270})[k]
 const now=ac.currentTime,d=k==='perfect'?.64:k==='boom'?.71:k==='cue'?.088:.18
 for(let i=0;i<3;i++){
 let o=ac.createOscillator(),v=ac.createGain(),a=f*[1,1.48,2.53][i]
 o.type=metallic?'sine':i?'triangle':'sine';o.frequency.setValueAtTime(a,now);o.frequency.exponentialRampToValueAtTime(a*(metallic?1.01:.17),now+d*.81)
 v.gain.setValueAtTime((metallic?.067:.14)/(1+i),now);v.gain.exponentialRampToValueAtTime(.0001,now+d);o.connect(v).connect(ac.destination);o.start();o.stop(now+d)
 }
 if(k!=='cue'){
 let n=ac.createBuffer(1,round(ac.sampleRate*d),ac.sampleRate),a=n.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=(2*random()-1)*(1-i/a.length)**5
 let s=ac.createBufferSource(),l=ac.createBiquadFilter(),v=ac.createGain();s.buffer=n;l.type='bandpass';l.frequency.setValueAtTime(f*6,now);l.frequency.exponentialRampToValueAtTime(f,now+d*.45);v.gain.value=k==='boom'?1:.42;s.connect(l).connect(v).connect(ac.destination);s.start()
 }}
function command(k){
 if(!ready)return
 unlock()
 if(k==='mute'){mute=!mute;music.muted=mute;return}
 if(k==='fx'){quiet=!quiet;return}
 if(k==='train'){training=!training;start(true);return}
 if(k==='back'){paused=false;mode='menu';training=false;return}
 if(k==='next'&&training){chosen=(chosen+1)%moves.length;start(true);return}
 act(k)
}
const keys={KeyJ:'attack',KeyK:'parry',KeyL:'heavy',KeyE:'execute',KeyI:'special',Space:'dash',Enter:'attack',Escape:'pause',KeyM:'mute',KeyF:'fx',KeyT:'train',KeyN:'next',KeyH:'help'}
onkeydown=e=>{if(e.repeat)return;pressed[e.code]=true;const k=keys[e.code];if(k){e.preventDefault();held[k]=true;command(k)}}
onkeyup=e=>{pressed[e.code]=false;held[keys[e.code]]=false}
onblur=()=>{held={};pressed={};ids={};joystick=null;if(mode==='play')paused=true}
const xy=e=>{let r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*640/r.width,y:(e.clientY-r.top)*360/r.height}}
cv.onpointerdown=e=>{
 cv.setPointerCapture(e.pointerId);const pos=xy(e)
 if(e.pointerType==='touch'){mobile=true;pad=false
 if(mode==='menu'&&!document.fullscreenElement)document.documentElement.requestFullscreen?.().then(()=>screen.orientation.lock('landscape')).catch(()=>{})}
 let btn=buttons.find(q=>dist(q,pos)<=q.r)
 if(btn){ids[e.pointerId]=btn.k;held[btn.k]=true;command(btn.k);return}
 if(mode==='menu'){command(pos.x<260&&pos.y>280&&pos.y<315?'train':pos.y>251&&pos.y<290?'help':'attack');return}
 if(mode!=='play'||paused){command('pause');return}
 if(pos.x<320)joystick={...pos,id:e.pointerId,dx:0,dy:0}
 else command('attack')
}
cv.onpointermove=e=>{if(joystick?.id===e.pointerId){let v=xy(e);joystick.dx=v.x-joystick.x;joystick.dy=v.y-joystick.y}}
cv.onpointerup=cv.onpointercancel=e=>{if(joystick?.id===e.pointerId)joystick=null;held[ids[e.pointerId]]=false;delete ids[e.pointerId]}
function inputs(){
 ax=(+!!pressed.KeyD)-!!pressed.KeyA;ay=(+!!pressed.KeyS)-!!pressed.KeyW
 let gp=Array.from(navigator.getGamepads?.()||[]).find(Boolean)
 if(gp){
 let x=gp.axes[0],y=gp.axes[1]
 if(hypot(x,y)>.19){ax=x*1.18;ay=y*1.18;pad=true}
 ;['dash','execute','attack','heavy','parry','special',null,null,'next','pause'].forEach((k,i)=>{
 if(!k)return
 let down=gp.buttons[i]?.pressed
 if(down&&!lastPad[i]){pad=true;held[k]=true;command(k)}
 if(!down&&lastPad[i])held[k]=false
 lastPad[i]=down})
 }else pad=false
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
function warning(){
 let {x,y}=b.origin,c=b.red?'#ff4c28':'#ff9572',f=clamp(1-b.rem/b.len,0,1)
 g.save();g.translate(x,y);g.strokeStyle=c;g.lineWidth=b.warn?2:1;g.fillStyle=c+(b.warn?'58':'27')
 g.beginPath()
 switch(b.kind){
 case 'arc':g.moveTo(0,0);g.arc(0,0,b.r,b.a-1.813,b.a+1.813);g.closePath();break
 case 'seal':g.arc(0,0,b.r,0,TAU);break
 case 'fall':g.arc(b.target.x-x,b.target.y-y,b.r,0,TAU);break
 case 'eclipse':g.rect(b.target.x-x-75,-400,150,800);g.rect(b.target.x-x-185,-400,-680,800);g.rect(b.target.x-x+185,-400,680,800);break
 case 'cross':g.translate(b.target.x-x,b.target.y-y);g.rotate(b.step?PI/4:-PI/4);g.rect(-640,-26,1280,52);break
 case 'wave':g.arc(0,0,45+f*25,0,TAU);break
 default:let width=b.kind==='rush'?34:b.kind==='shot'?13:26;g.rotate(b.a);g.rect(0,-width,b.r,2*width)
 }
 g.fill();g.stroke();g.restore()
}
function blade(x,y,a,r,f,c){
 if(quiet)return
 g.save();g.translate(x,y);g.rotate(a);g.scale(1,.71)
 for(let i=0;i<18;i++){
 const angle=-1.6+3.45*f-i*.104,alpha=(18-i)/18
 g.globalAlpha=alpha;ring(0,0,r,c,1+alpha*9,angle-.12,angle+.01)
 ring(0,0,r+4,white,2*alpha,angle-.13,angle)}
 g.restore()
}
function bossDraw(){
 let x=b.x,y=b.y,s=b.state,w=s==='wind',a=s==='swing',face=cos(b.a)>0,k=b.kind,up=['line','fall','seal','wave','eclipse'].includes(k)
 let i=mode==='win'||s==='break'?5:mode==='change'||mode==='intro'&&age<1?8:w?(up?3:1):a?(k==='rush'?7:up?4:2):s==='recover'&&b.rem>.4?4:0
 let lift=w&&k==='fall'?max(0,sin((1-b.rem/b.len)*PI))*115:0
 y-=lift
 if(mode==='intro')y+=41
 let h=y-111+sin(time*3)*2
 if(mode!=='win'&&s!=='break'){
 glow(x,h,92,phase===2?'#ff271a88':'#fa4a172c')
 for(let j=0;j<12;j++){
 let angle=time*.3+j*TAU/12,r=phase===2?66+sin(j+time*3)*6:51
 ring(x,h,r,phase===2?'#ff6035':'#b58a46',2,angle,angle+.38)
 ring(x,h,r+5,gold,1,angle,angle+.17)
 if(phase===2)line(x+cos(angle)*r,h+sin(angle)*r,x+cos(angle)*(r+17),h+sin(angle)*(r+17),red,3)
 }}
 sprite((phase===2&&(mode!=='change'||age>.86)?'fire':'boss')+i,x,y+(i===0?sin(time*3)*1.6:0),face,[.54,.42,.69,.4,.46,.54,.47,.68,.5][i],b.blink>.056)
 if(w&&b.warn)glow(x,y-90,49,'#ffb262cf')
 if(a&&['arc','rush','shot'].includes(k))blade(b.origin.x,b.origin.y-26,b.a,min(b.r,141),1-b.rem/b.len,'#fd4425')
 if(a&&k==='line'){let q=at(b.origin,b.a,b.r);line(x,y,q.x,q.y,red,7);line(x,y,q.x,q.y,gold,2)}
 if(s==='break')text('E  ◆  EXECUTAR',x,y-107,11,gold)
}
function heroDraw(){
 let {x,y,a,hit:h}=p,flip=cos(a)>0,up=sin(a)<-.61,down=sin(a)>.61,straight=abs(cos(a))<.32
 let i=up?straight?4:3:down?straight?0:1:2,run=false
 if(mode==='dead')i=15
 else if(p.hurt)i=14
 else if(p.dash)i=13
 else if(p.guard<.28||p.reply)i=12
 else if(p.charge)i=8
 else if(h){
 let f=h.age/h.total
 if(up){run=true;i=12+min(3,floor(f*4))}
 else i=f<.22?8:f<.51?(h.index%2?10:9):f<.75?11:12
 }else if(p.walk){
 run=true;i=(up?8:down?4:0)+floor(p.walk*14)%4
 y-=abs(sin(p.walk*22))*3
 }else y+=sin(time*4)
 glow(x,y-22,38,p.guard<.18?'#6cfaffbc':'#16eaff37')
 let off=run?.43:[.43,.45,.4,.37,.41,.39,.42,.37,.42,.62,.64,.51,.39,.4,.54,.51][i]
 sprite((run?'run':'hero')+i,x,y,flip,off,p.hurt>.16)
 if(h&&h.age>.05&&h.age<h.total*.79)blade(x,y-23,a,h.heavy?88:68,(h.age-.05)/(h.total*.79-.05),ice)
 if(p.guard<.18||p.reply)ring(x,y-25,29,p.guard<.085?white:ice,2,a-1.38,a+1.38)
 if(p.charge)ring(x,y-24,32,gold,2,-PI/2,-PI/2+TAU*p.charge/.65)
 if(labelTime>0)text(lastHit,x,y-68,11,gold)
}
function bar(x,y,w,h,per,c){
 box(x-2,y-2,w+4,h+4,'#080a12');box(x-1,y-1,w+2,h+2,'#896748');box(x,y,w,h,'#241622');box(x,y,w*clamp(per,0,1),h,c);box(x,y,w*clamp(per,0,1),1,'#ffffff85')
}
function button(x,y,r,k,label,active=false){
 buttons.push({x,y,r,k})
 g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=held[k]||active?'#267881bf':'#05102099';g.fill()
 ring(x,y,r,active?ice:'#fceac198',1);text(label,x,y+3,r>=23?10:8,active?ice:white)
}
function hud(){
 box(0,0,196,42,'#050915af')
 g.save();g.beginPath();g.arc(25,21,17,0,TAU);g.clip();g.drawImage(art.hero0,10,0,17,17,6,3,38,40);g.restore();ring(25,21,17,gold)
 text('E I R A',51,12,9,white,'monospace','left');text(p.hp+' / 100',182,12,9,white,'monospace','right')
 bar(51,17,131,7,p.hp/100,'#d94341');bar(51,29,131,4,p.e/100,ice)
 if(p.e>=100)text('◆  ESPECIAL',112,48,9,ice)
 let bw=mobile&&!pad?228:334
 text('V E S P E R    ◆    '+(phase===1?'I':'II'),320,328,12,gold,'serif')
 bar(320-bw/2,334,bw,7,b.hp/cfg.life,'#cc302a');bar(320-bw/2,346,bw,3,b.post/100,'#ffb755')
 if(b.state==='wind'){
 const c=b.red?red:b.warn?white:gold
 box(217,0,206,36,'#060715ca')
 text(b.name.toUpperCase(),320,14,11,c)
 text(b.red?'×  ESQUIVE  ×':b.warn?'◆  APARE  ◆':'◇',320,26,9,c)
 box(235,31,170*(1-b.rem/b.len),2,c)
 }
 if(boxes){ring(p.x,p.y,8,ice);ring(b.x,b.y,40,red);if(p.hit)ring(p.x,p.y,p.hit.reach,ice)}
 if(debug)text('120 Hz SIM   '+b.state+' '+b.rem.toFixed(2)+'   '+round(p.guard*1000)+'ms',320,57,9,white)
 button(614,21,13,'pause','II');button(581,21,13,'mute',mute?'OFF':'♪')
 if(training)button(534,23,20,'next','N ›')
 if(mobile&&!pad){
 let j=joystick||{x:76,y:270,dx:0,dy:0},v=max(1,hypot(j.dx,j.dy)/28)
 ring(j.x,j.y,36,'#c8efff70',2);ring(j.x+j.dx/v,j.y+j.dy/v,13,'#d4faffae',5)
 button(594,276,30,'attack',p.reply?'REVIDE':'GOLPE',!!p.reply)
 button(523,288,28,'parry','PARRY',p.guard>=.38)
 button(563,331,20,'dash','DASH',!p.cd)
 button(602,216,21,'heavy','FORTE')
 button(544,226,21,'special','NOVA',p.e===100)
 if(b.state==='break')button(465,247,24,'execute','EXEC.')
 }
 if(paused){
 box(0,0,640,360,'#030516de');text('PAUSA',320,107,28,gold,'serif')
 text('WASD   MOVER      J   ATACAR      K   APARAR      ESPAÇO   DASH',320,145)
 text('L   CARREGAR      I   NOVA        E   EXECUTAR',320,165)
 button(215,227,31,'fx',quiet?'FX OFF':'FX ON');button(320,227,42,'pause','VOLTAR',true);button(425,227,31,'back','MENU')
 }}
function motes(){
 if(quiet)return
 for(let i=1;i<=84;i++){
 let x=(i*167+15*sin(time+i))%640,y=360-(i*97+time*(7+i%28))%360
 box(x,y,i%3?1:2,1,i%2?'#ff9b55bd':'#ffe5a57e')
 }}
function draw(){
 buttons=[]
 if(mode==='menu'||mode==='help'){
 g.drawImage(art.title,0,0);motes()
 if(mode==='help'){
 box(34,22,572,314,'#070916f2')
 text('A ARTE DO DUELO',320,63,19,gold,'serif')
 ;['Mover   WASD / analógico       Golpe   J / X','Parry   K / LB                 Dash    Espaço / A','Forte   segure L / Y           Nova    I / RB','Execute E / B perto de Vesper quando ele cair.','','Apare no fim da barra dourada. Contra-ataque com golpe.','A marca × exige esquiva. O parry perfeito reflete a lâmina.','Complete a barra azul para liberar a Super Nova.','Treino    N / Select muda o padrão. Esc / Start pausa.'].forEach((s,i)=>text(s,320,95+i*21,11,i>=5?ice:white))
 text('◆   VOLTAR   ◆',320,309,12,gold);return}
 text('T W I N   T A I L S    /    S T U D I O S',160,62,8,gold)
 text('ASHEN',159,133,69,white,'serif')
 text('C I R C U I T',160,164,27,gold,'serif')
 line(46,181,273,181,'#967354');text('◆',159,185,12,gold)
 box(73,215,174,30,'#090b18d5');box(73,215,174,1,gold);box(73,244,174,1,gold)
 text('◆   INICIAR DUELO   ◆',160,234,12,sin(time*4)>0?gold:white)
 text('COMANDOS    /    H',160,270,10,white);text('TREINAMENTO    /    T',160,295,10,ice)
 buttons.push({x:160,y:296,r:20,k:'train'})
 text('0.1.0     •     CATEDRAL DO ÚLTIMO SOL',160,341,8,'#b1b1c5')
 return}
 g.save()
 let zoom=mode==='intro'?1+.13*max(0,1-age/2.6):p.inv>.69?1.06:1
 let sh=quiet?0:shake
 g.translate(320+(random()-.5)*sh,180+(random()-.5)*sh);g.scale(zoom,zoom);g.translate(-320,-180)
 if(mode==="intro")g.translate(0,13)
 g.drawImage(art.arena,0,0)
 if(phase===2&&(mode!=='change'||age>.86)){box(0,0,640,360,'#47001238');ring(320,188,183,'#ff542650',2,0,TAU,126);glow(320,185,212,'#ff321229')}
 for(let x of [67,165,241,400,475,573])glow(x,44,42+5*sin(time*12+x),'#ff86234e')
 if(b.state==='wind')warning()
 if(mode==='intro'){p.y=265-16*min(1,age/1.4);p.walk=age<1.4?age:0}
 shadow(b,60);shadow(p,19)
 if(!quiet)for(let e of echo){g.globalAlpha=e.life*2.8;sprite('hero13',e.x,e.y,cos(e.a)>0,.4)}g.globalAlpha=1
 if(p.y<b.y){heroDraw();if(abs(p.x-b.x)<74&&b.y-p.y<149)g.globalAlpha=.58;bossDraw();g.globalAlpha=1}else{bossDraw();heroDraw()}
 if(dist(p,b)<126&&p.y<b.y){ring(p.x,p.y,15,ice,1,0,TAU,6)}
 for(let s of shots){
 if(s.wave){ring(s.x,s.y,s.r,red,5);ring(s.x,s.y,s.r+4,gold)}
 else{let c=s.back?ice:red;glow(s.x,s.y-20,32,c+'be');ring(s.x,s.y-20,13,c,6,s.a-1.55,s.a+1.55);ring(s.x,s.y-20,12,white,2,s.a-1.5,s.a+1.5)}
 }
 motes()
 if(!quiet){for(let f of fx)line(f.x,f.y,f.x-f.vx*.029,f.y-f.vy*.029,f.color,1.7)
 g.globalAlpha=flash*.4;box(0,0,640,360,white);g.globalAlpha=1}
 g.restore()
 if(mode==='play')hud()
 if(mode==='win'&&age<.53)glow(b.x,b.y-56,240*age,'#ffdfa6de')
 if(mode==='intro'||mode==='change'){
 box(0,0,640,20,'#050611');box(0,281,640,79,'#050611eb')
 text(mode==='intro'?'V E S P E R':'A   H E R E S I A',320,315,24,gold,'serif')
 text(mode==='intro'?'O CARRASCO DIVINO':'FASE  II',320,336,11,white)
 if(mode==='intro')text('PULAR  ›',591,14,9)
 }
 if((mode==='win'||mode==='dead')&&age>.53){
 box(0,0,640,360,'#040519c8')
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
box(0,0,640,360,'#070913');text('A S H E N    C I R C U I T',320,177,16,gold)
Promise.all(['title','arena',...['hero','boss','fire','run'].flatMap(k=>Array.from({length:['boss','fire'].includes(k)?9:16},(_,i)=>k+i))].map(async id=>{
 let im=art[id]=new Image();im.src='art/'+id+'.png';await im.decode()
})).then(()=>{ready=true;requestAnimationFrame(loop)})
