'use strict'
// A common brass frame, eclipse insignia and cut corners across all screens.
const brass='#d3a76b', pale='#ffe6b5', mist='#b6c7d6', night='#080e1cf2', aqua='#65f7ed'
const uiFont='Arial, sans-serif', roman='"Times New Roman", serif'
function shape(points,fill,stroke){
 g.beginPath()
 points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
 g.closePath()
 if(fill){g.fillStyle=fill;g.fill()}
 if(stroke){g.lineWidth=1;g.strokeStyle=stroke;g.stroke()}
}
function gem(x,y,r,c,stroke){
 shape([[x-r,y],[x,y-r],[x+r,y],[x,y+r]],c,stroke)
}
function shade(x,y,w,h,a,b,vertical=false){
 const grad=g.createLinearGradient(x,y,vertical?x:x+w,vertical?y+h:y)
 grad.addColorStop(0,a);grad.addColorStop(1,b);box(x,y,w,h,grad)
}
function plate(x,y,w,h,c=night,stroke='#846343',r=5){
 shape([[x+r,y],[x+w-r,y],[x+w,y+r],[x+w,y+h-r],[x+w-r,y+h],[x+r,y+h],[x,y+h-r],[x,y+r]],c,stroke)
}
function track(label,x,y,size,space,color=white,font=roman,align='center'){
 g.save();g.letterSpacing=space+'px';text(label,x,y,size,color,font,align);g.restore()
}
function rule(x,y,w,c=brass){
 for(let d of [-1,1]){
  shade(x+(d<0?-w:4),y,w-4,1,d<0?'#00000000':c,d<0?c:'#00000000')
  gem(x+d*10,y,1.7,c)
 }
 gem(x,y,3,c)
}
function sun(x,y,r,c=gold){
 glow(x,y,r*2.2,'#ff853b41')
 for(let i=0;i<16;i++){
  let a=i*PI/8,h=r+(i%4?i%2?2:4:8)
  line(x+cos(a)*(r+1),y+sin(a)*(r+1),x+cos(a)*h,y+sin(a)*h,c)
 }
 ring(x,y,r,c,1.3);ring(x,y,r-3,c,1,0,PI*.95)
 gem(x,y,2,c)
}
function action(x,y,w,h,k,s,on=false,key=''){
 if(panel&&panel!=='menu')on=k===selection
 const c=on?aqua:'#8a785f'
 plate(x-w/2,y-h/2,w,h,on?'#113642ed':'#091221dc',c)
 if(on){
  shade(x-w/2+4,y-h/2+1,w-8,h-2,'#61fffc24','#099da60a',true)
  for(const d of [-1,1])gem(x+d*(w/2-9),y,3,aqua)
 }
 track(s,x-(key?10:0),y+4,11,.6,on?white:mist,uiFont)
 if(key)text(key,x+w/2-24,y+3,9,on?aqua:brass)
 buttons.push({x,y,w,h,k})
}
const reducedTitle=matchMedia('(prefers-reduced-motion: reduce)')
function drawTitle(){
 const dx=Math.min(wing,84),w=640+dx,h=round(w*9/16),x=wing-dx
 box(-wing,0,cv.width,360,'#040918')
 if(!art.knight||quiet||reducedTitle.matches)g.drawImage(art.dawn,x,-round((h-360)*.18),w,h)
 else livingTitle(x,-round((h-360)*.18),w,h)
 shade(x,0,100,360,'#040918','#04091800')
 shade(-wing,0,wing+290,360,'#02071590','#02071500')
 shade(-wing,282,cv.width,78,'#01051100','#010511ca',true)
 if(!quiet&&!reducedTitle.matches){
  g.save();g.globalAlpha=.4;motes();g.restore()
 }
}
function mainMenu(){
 drawTitle()
 if(mode==='help'){controls(false);return}
 const x=151-min(wing*.32,32)
 const animated=!quiet&&!reducedTitle.matches
 g.save()
 g.translate(x,33)
 if(animated)g.rotate(.24*time)
 sun(0,0,11)
 g.restore()
 for(const d of [-1,1]){line(x+20*d,33,x+86*d,33,'#98734a');gem(x+88*d,33,2,brass)}
 let gilt=pale
 if(animated){
  const u=(time%6.4)/2.2,px=x-175+u*350
  if(u<1){
   gilt=g.createLinearGradient(px-40,55,px+30,95)
   for(const [v,c] of [[0,pale],[.28,'#ffc76e'],[.53,'#fffef2'],[.67,'#fffbe2'],[1,pale]])gilt.addColorStop(v,c)
  }
 }
 track('ASHEN',x,101,62,2,gilt)
 track('CIRCUIT',x+5,133,25,10,white)
 rule(x,149,108)
 const labels=[flag('blade')?'TREINAR LÂMINA':flag('nova')?'VER SUPER NOVA':flag('execute')?'VER EXECUÇÃO':'INICIAR DUELO','TREINAMENTO','TREINAR ECLIPSE','CONTROLES','CONFIGURAÇÕES']
 labels.forEach((s,i)=>{
  const y=174+i*31,sel=selection===options[i]
  if(sel){
   plate(x-101,y-15,202,30,'#102e3af5',brass,7)
   shade(x-95,y-14,190,28,'#5febff18','#2da7b000',true)
   for(const d of [-1,1]){gem(x+d*91,y,3.6,aqua);glow(x+d*91,y,animated?12+4*sin(time*4):10,'#00fffb50')}
  }else box(x-82,y+15,164,1,'#b5986337')
  track(s,x,y+4,12,1.1,sel?white:mist,uiFont)
  buttons.push({x,y,w:206,h:30,k:options[i]})
 })
 if(!mobile||pad)text(pad?'LS / Direcional    A  Confirmar    Y  Controles':'Setas ou WASD    Enter  Confirmar',x,317,9,mist,uiFont)
 track('TWIN TAILS STUDIOS',x,344,9,2,brass,uiFont)
 text('0.6.0',619+edge,350,9,mist,'monospace','right')
 if(ac){
  const blocked=ac.state!=='running'
  action(569+edge,286,114,25,blocked?'enableAudio':'mute',blocked||mute?'ATIVAR SOM':'SILENCIAR',selection==='audio')
 }
 fullscreenUI()
}
function controls(pausing){
 box(-wing,0,cv.width,360,'#020411ab')
 plate(43,32,554,300,'#080e1cfa',brass,11)
 for(const x of [55,585])for(const y of [44,320])gem(x,y,3,brass)
 track(pausing?'PAUSA':'CONTROLES',320,65,23,3,pale)
 rule(320,76,186)
 const rows=[
 ['LS','WASD','Mover Eira'],['X','J','Atacar ou revidar'],['Y','L','Carregar e soltar no brilho'],['A','ESPAÇO','Esquivar'],['LB','K','Aparar no contato'],
 ['RB','I','Nova cheia e em alcance'],['B','E','Executar após a quebra'],['START','ESC','Pausar ou voltar'],['SELECT','N','Próximo golpe no treino'],['LT  RT','—','Sem ação no duelo']]
 rows.forEach(([key,kb,name],i)=>{
  const x=i<5?60:329,y=118+i%5*24
  if(i%5===0){
   text('GameSir',x+24,97,10,aqua,uiFont);text('Teclado',x+76,97,10,gold,uiFont)
   track('AÇÃO',x+109,97,9,1,mist,uiFont,'left')
  }
  plate(x+4,y-12,40,17,'#11313f','#24606c',3)
  text(key,x+24,y,10,aqua);text(kb,x+76,y,10,gold)
  text(name,x+109,y,11,white,uiFont,'left')
  box(x,y+8,248,1,'#263041')
 })
 text(pad?'Escolher com o direcional     •     A  Confirmar     •     B  Voltar     •     LS = analógico esquerdo':'Setas para escolher     •     Enter  Confirmar     •     Esc  Voltar     •     G  Tela cheia',320,239,10,aqua,uiFont)
 text('Apare ou esquive no último instante e revide. Quebre a postura dourada para executar.',320,260,11,pale,uiFont)
 if(pausing){
  action(128,296,124,30,'settings','AJUSTES',false,pad?'Y':'O')
  action(248,296,100,30,'fx',quiet?'FX MÍN.':'FX ON')
  action(371,296,128,33,'pause','CONTINUAR',true)
  action(505,296,108,30,'back','MENU')
 }else{
  action(147,296,135,30,'hearRoar','RUGIDO',preview==='roar',pad?'LB':mobile?'':'K')
  action(320,296,162,33,'back','VOLTAR',true)
  action(493,296,135,30,'hearDie','GRITO  •  DIE!',preview==='die',pad?'RB':mobile?'':'I')
 }
}
function meter(x,y,w,h,f,light,dark,trail=0){
 box(x-2,y-2,w+4,h+4,'#020611')
 box(x-1,y-1,w+2,h+2,'#916947')
 box(x,y,w,h,'#201822')
 if(trail>f)box(x,y,trail*w,h,'#e3b485')
 const a=round(w*clamp(f,0,1))
 if(a){shade(x,y,a,h,light,dark,true);box(x,y,a,1,'#ffffff60');box(x+a-1,y,1,h,white)}
}
function icon(x,k){
 const y=21,c=k==='mute'&&mute?'#f6846a':pale
 plate(x-14,7,28,28,'#080c19da','#997957',6)
 if(k==='pause')for(const u of [-4,1])box(x+u,y-6,3,12,c)
 else if(k==='mute'){
  shape([[x-7,y-2],[x-4,y-2],[x,y-6],[x,y+6],[x-4,y+2],[x-7,y+2]],c)
  if(mute)line(x+3,y-4,x+8,y+4,c,2)
  else for(const r of [5,8])ring(x,y,r,c,1,-.72,.72)
 }else for(const dx of [-1,1])for(const dy of [-1,1]){
  const u=x+dx*7,v=y+dy*6
  line(u,v,u-4*dx,v,c,1.6);line(u,v,u,v-4*dy,c,1.6)
 }
 buttons.push({x,y,w:33,h:36,k})
}
function fullscreenUI(){
 if(mode==='menu'||paused){
  const x=569+edge,y=paused?18:321
  plate(x-57,y-12,114,24,selection==='screen'?'#164953':'#080c19cf',selection==='screen'?aqua:'#947754')
  text(full()?'Sair da tela cheia':'Tela cheia',x+9,y+4,11,pale,uiFont)
  for(const dx of [-1,1])for(const dy of [-1,1]){
   const u=x-41+dx*6,v=y+dy*5
   line(u,v,u-4*dx,v,pale);line(u,v,u,v-3*dy,pale)
  }
  buttons.push({x,y,w:114,h:28,k:'screen'})
 }else if(!full())icon(edge+542,'screen')
 if(!full()&&performance.now()<fullFailure)text('Tela cheia indisponível neste navegador',320,52,10,gold)
}
function button(x,y,r,k,label,active=false){
 buttons.push({x,y,r,k})
 const c=held[k]||active?aqua:'#f7dbacbf'
 g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=held[k]||active?'#0c5361bf':'#06101ecf';g.fill()
 ring(x,y,r,c);ring(x,y,r-3,c,1,-2.4,-.74);gem(x,y-r,2,c)
 text(label,x,y+3,r>=23?10:9,c,uiFont)
}
let seenBoss,trailHP=1,trailBoss=1,trailTime=0
function statusBars(){
 if(seenBoss!==b){seenBoss=b;trailHP=p.hp/100;trailBoss=b.hp/cfg.life;trailTime=time}
 const dt=max(0,time-trailTime);trailTime=time
 trailHP=max(p.hp/100,trailHP-dt*.34)
 trailBoss=max(b.hp/cfg.life,trailBoss-dt*.09)
 g.save();g.translate(-edge,0)
 shade(0,0,228,56,'#020711ed','#02071100')
 plate(30,7,171,37,'#050b17dc','#866445')
 novaRune(30,26,p.e>=100)
 track('EIRA',58,18,12,2,white,roman,'left')
 text(p.hp+' / 100',190,18,10,pale,'monospace','right')
 meter(57,22,134,8,p.hp/100,'#ff6452','#981c36',trailHP)
 meter(57,35,134,4,p.e/100,aqua,'#079caf')
 if(p.e>=100)track(novaInRange()?'NOVA PRONTA':'NOVA CARREGADA',123,56,10,1,novaInRange()?aqua:pale,uiFont)
 g.restore()
 const w=mobile&&!pad?224:352,x=320-w/2
 shade(x-32,309,w+64,51,'#02051000','#020510dc',true)
 for(const d of [-1,1]){
  line(320+d*54,323,320+d*w*.42,323,brass)
  gem(320+d*54,323,2,brass)
  gem(320+d*(w/2+7),337,5,night,brass)
  gem(320+d*(w/2+7),337,2,phase===2?red:gold)
 }
 track('VESPER',310,327,14,1.7,pale)
 text(phase===1?'I':'II',359,327,13,phase===1?gold:red,roman)
 meter(x,333,w,8,b.hp/cfg.life,'#fc563f','#7c1025',trailBoss)
 meter(x+6,346,w-12,4,b.post/100,'#ffe694','#cb7828')
 if(b.state==='break')glow(320,347,25,'#ffca644f')
}
function interlude(){
 g.save()
 const intro=mode==='intro'
 g.globalAlpha=intro?beat(1.44,1.93)*(1-beat(2.84,introEnd)):beat(0,.3)*(1-beat(1.84,2.1))
 shade(-wing,0,cv.width,46,'#020413f5','#03081600',true)
 shade(-wing,248,cv.width,112,'#04061600','#020513',true)
 rule(320,289,190)
 track(intro?'VESPER':'A HERESIA',320,319,25,5,pale)
 track(intro?'O CARRASCO DIVINO':'FASE  II',320,340,10,2,intro?white:red,uiFont)
 g.restore()
 if(intro)text('Pular  ›',599+edge,23,12,pale,uiFont)
}
function resultScreen(){
 const won=mode==='win',c=won?aqua:'#ff9272'
 box(-wing,0,cv.width,360,'#040614ad')
 plate(108,28,424,302,'#060e1cf5',brass,14)
 sun(320,62,13,c)
 track(won?'VEREDITO ANULADO':'EIRA CAIU',320,110,25,2,pale)
 rule(320,126,176)
 const rows=[['Tempo',t.toFixed(1)+' s'],['Dano recebido',stats.damage],['Combos',stats.combo],['Execuções',stats.exec],['Defesas',stats.parry],['Aparos perfeitos',stats.perfect],['Esquivas perfeitas',stats.dodges],['Golpes',stats.hits]]
 rows.forEach(([name,v],i)=>{
  const x=i<4?139:333,y=154+i%4*23
  text(name,x,y,11,mist,uiFont,'left');text(String(v),x+166,y,12,c,'monospace','right')
  box(x,y+7,166,1,'#263340')
 })
 text(pad?'Direcional     •     A  Confirmar     •     B  Menu':'Setas     •     Enter  Confirmar     •     Esc  Menu',320,241,10,aqua,uiFont)
 action(320,265,222,32,'attack','TENTAR NOVAMENTE',true)
 action(320,305,138,26,'back','MENU')
}

// Carved four-point star, split into two inlaid blades around a crystal.
function novaRune(x,y,lit){
 const pulse=lit?(quiet?.8:.5+.5*sin(time*(novaInRange()?6:3))):0
 g.save();g.translate(x,y)
 if(lit)glow(0,0,30+5*pulse,'#148affeb')
 const stone=g.createLinearGradient(-8,-18,9,17)
 stone.addColorStop(0,lit?'#13508a':'#63616a')
 stone.addColorStop(.5,lit?'#091c50':'#30323f')
 stone.addColorStop(1,'#0a101d')
 g.beginPath();g.arc(0,0,21,0,TAU);g.fillStyle=stone;g.fill()
 g.save();g.clip()
 for(let i=1;i<=155;i++){
   const u=round(20*sin(i*155.3)),v=round(20*cos(i*10.38))
   box(u,v,i%4+1,1,i%3?'#0204113a':'#ddd6bb25')
 }
 for(let j=0;j<4;j++){
   g.rotate(PI/2)
   shape([[-14,-16],[-9,-12],[-10,-9],[-5,-5],[-11,-9],[-11,-12]],'#080d1dcc')
 }
 g.restore()
 ring(0,0,21,'#0a0912',3);ring(0,0,21,lit?'#91eeff':brass,1.5)
 ring(0,0,18,lit?'#458dfb':'#16141c')
 for(let j=0;j<4;j++){
   g.rotate(PI/2);gem(0,-20,2,lit?white:brass,night)
   shape([[6,-13],[11,-11],[13,-6],[10,-10]],lit?ice:'#9f9076')
 }
 if(lit){glow(0,0,19+6*pulse,'#008effdb');g.shadowColor='#00bdff';g.shadowBlur=4+5*pulse}
 for(let j=0;j<2;j++){
   g.rotate(PI)
   const fork=[[0,-16],[5,-6],[14,0],[7,-1],[2,-5],[0,-10],[-2,-5],[-7,-1],[-14,0],[-5,-6]]
   if(!lit){g.translate(0,j?1:-1);shape(fork,'#918979');g.translate(0,j?-1:1)}
   shape(fork,lit?'#e1ffff':'#080f1b',lit?'#4ceaff':'#0b1019')
 }
 gem(0,0,4,lit?'#ffffff':'#101423',lit?'#4cffff':'#6b6861')
 if(lit){
  g.globalAlpha=.18+.45*pulse;glow(0,0,16,'#a9fbffdf')
  for(let j=0;j<4;j++){g.rotate(PI/2);gem(0,20,2+pulse*2,white)}
 }
 g.restore()
}
