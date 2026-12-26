'use strict'
const Q=new URLSearchParams(location.search),flag=k=>Q.get(k)==='1'
const {hypot,cos,sin,atan2,PI,abs,min,max,round,floor,random}=Math,TAU=2*PI,clamp=(x,a,b)=>min(b,max(a,x)),dist=(a,b)=>hypot(a.x-b.x,a.y-b.y),dir=(a,b)=>atan2(b.y-a.y,b.x-a.x)
const at=(o,a,d)=>({x:o.x+cos(a)*d,y:o.y+sin(a)*d})
function move(o,a,d){
 Object.assign(o,at(o,a,d))
 o.x=clamp(o.x,o===b?94:31,o===b?546:609)
 o.y=clamp(o.y,o===b?143:95,o===b?280:313)
}
const moves=[
 ['Sentença','arc',.78,138],['Guilhotina','line',.94,240],['Trindade','arc',.73,140,.43,.79],
 ['Peregrinação','rush',.88,305],['Selo vermelho','seal',1.03,138],['Lâmina do juízo','shot',.73,650],
 ['Falso veredito','arc',1.24,155],['Liturgia carmesim','arc',.68,151,.4,.43,.72,.4],
 ['Queda celestial','fall',1.06,89],['Cruz da condenação','cross',.84,640,.58],
 ['Procissão','rush',.86,252,.73,.7],['Ruptura','wave',.8,350],['Eclipse','eclipse',1.38,640]]
const cfg={perfect:.085,guard:.18,miss:.38,dash:.16,cd:.45,life:5400}
let p,b,mode='menu',phase,t,age=0,freeze,shake,flash,stats,fx=[],shots=[],echo=[],training=flag('training'),chosen=0,queue=[],recent=[],lastHit='',labelTime=0,paused=false,returnMode
let ax=0,ay=0,held={},time=0,rate=flag('slow')?.45:1,debug=flag('debug'),boxes=flag('hitbox'),quiet=false
function start(skip=false){
 phase=Q.get('phase')==='2'||training&&chosen>=7?2:1
 p={x:290,y:268,hp:100,e:0,a:-1.57,walk:0,cd:0,dash:0,inv:0,guard:9,reply:0,combo:0,chain:0,hurt:0,charge:0}
 b={x:360,y:169,hp:phase===2?2970:cfg.life,post:0,state:'wait',rem:1.12,a:2,blink:0,id:-1,step:0,calm:0}
 stats={parry:0,perfect:0,exec:0,hits:0,combo:0,damage:0}
 queue=[];shots=[];fx=[];echo=[];recent=[];paused=false
 t=age=freeze=shake=flash=labelTime=0
 mode=skip||flag('skip')||training?'play':'intro'
}
function act(k){
 if(mode==='help'){mode='menu';return}
 if(mode==='menu'){if(k==='help'){mode='help';return}start();return}
 if(mode==='intro'){mode='play';age=0;return}
 if(mode==='win'||mode==='dead'){if(age>.5)start(true);return}
 if(k==='pause'){paused=!paused;return}
 if(paused||mode!=='play')return
 queue.push({k,ttl:.145})
}
function impact(n,color,x,y,d=.04){
 freeze=max(freeze,d);shake=max(shake,n/6);flash=max(flash,n/150)
 for(let i=0;i<n;i++){
 let a=random()*TAU,s=40+random()*230
 fx.push({x,y,vx:cos(a)*s,vy:sin(a)*s-25,life:.1+random()*.34,color:i%3?color:'#fffce1'})}
}
function say(msg){lastHit=msg;labelTime=.68}
function bossState(state,d){b.state=state;b.rem=b.len=d}
function damage(amount,post){
 b.hp=max(training?1:0,b.hp-amount);b.blink=.105;b.calm=2
 if(b.state!=="break")b.post+=post*.8
 if(b.hp<=0){mode='win';age=0;shots=[];impact(80,'#ff6138',b.x,b.y-67,.13);sound('boom');return}
 if(phase===1&&b.hp<=cfg.life*.55&&!training){
 phase=2;mode='change';age=0;shots=[];b.post=0;p.hit=null;p.charge=0;queue=[];bossState('wait',1)
 sound('boom');return}
 if(b.post>=100&&b.state!=='break'){bossState('break',3);b.post=100;shots=[];say('POSTURA QUEBRADA');sound('boom');impact(32,'#ffb648',b.x,b.y-42,.1)}
}
function defend(elapsed){return elapsed<cfg.perfect?2:elapsed<cfg.guard?1:0}
function receive(red=false,shot=null){
 if(p.inv>0||mode!=='play')return
 const grade=red?0:defend(p.guard)
 if(grade){
 const best=grade===2
 p.guard=9;p.inv=.16;p.reply=best?.4:0;p.e=min(100,p.e+(best?34:13));stats[best?'perfect':'parry']++
 say(best?'PERFEITO':'APARADO');sound(best?'perfect':'ting')
 impact(best?42:18,best?'#ffe584':'#61ecff',p.x+cos(dir(p,b))*17,p.y-28,best?.06:.04)
 if(shot){shot.back=true;shot.a=dir(shot,b);shot.speed=460;shot.life=2}
 damage(best?22:5,best?34:15)
 return
 }
 let d=red?22:phase===2?15:12
 if(!training&&!flag('god')){p.hp=max(0,p.hp-d);stats.damage+=d}
 p.hurt=.23;p.inv=.65;p.chain=p.charge=0;p.hit=null;p.reply=0
 impact(20,'#fa453d',p.x,p.y-25,.055);sound('hurt');move(p,dir(b,p),16)
 if(!p.hp){mode='dead';age=0}
}
function player(dt){
 let mag=min(1,hypot(ax,ay)),a=mag?atan2(ay,ax):dir(p,b)
 for(let k of ['inv','hurt','reply','chain','cd','dash'])p[k]=max(0,p[k]-dt)
 p.guard+=dt
 if(!p.chain)p.combo=0
 if(p.dash>0){move(p,p.a,590*dt);if(echo.length===0||echo.at(-1).life<.14)echo.push({...p,life:.17});return}
 if(p.hurt>0)return
 let h=p.hit
 if(h){
 h.age+=dt
 if(h.age<h.wind)move(p,p.a,min(h.speed*dt,max(0,dist(p,b)-49)))
 if(!h.done&&h.age>=h.wind){
 h.done=true;sound('cut')
 if(dist(p,b)<=h.reach){
 stats.hits++;impact(h.heavy?24:13,'#56edff',b.x,b.y-48,h.heavy?.05:.025)
 damage(h.dmg,h.post)
 if(h.counter){move(p,p.a,106);p.inv=.25}
 }}
 if(h.age>=h.total)p.hit=null
 }
 if(mode!=='play')return
 const can=!p.hit||h.age>h.total*.56
 for(const item of queue){
 const k=item.k
 if(!can||p.guard<cfg.miss)continue
 if(k==='dash'&&!p.cd){p.a=a;p.dash=cfg.dash;p.inv=.13;p.cd=cfg.cd;p.hit=null;p.charge=0;sound('dash')}
 else if(k==='parry'){p.guard=0;p.a=dir(p,b);p.hit=null;p.charge=0;sound('guard')}
 else if(k==='execute'&&b.state==='break'&&dist(p,b)<128){
 move(p,dir(p,b),max(0,dist(p,b)-39));p.inv=.85;stats.exec++;b.post=0;bossState('recover',1)
 p.hit={age:0,wind:0,done:true,total:.45,heavy:true,index:3}
 say('EXECUÇÃO');impact(62,'#ffcb76',b.x,b.y-46,.12);sound('boom');damage(295,0)}
 else if(k==='special'&&p.e>=100){p.e=0;p.inv=.55;impact(52,'#31faff',p.x,p.y-22,.08);sound('perfect');say('SUPER NOVA');damage(165,23)}
 else if(k==='heavy'){p.charge=.001;p.hit=null}
 else if(k==='attack'&&(!h||h.age>=h.total*.78)){
 const i=p.combo,c=p.reply>0
 p.a=dir(p,b);p.reply=p.charge=0
 p.hit={age:0,wind:c?.065:.085+i*.018,total:c?.31:[.24,.25,.30,.41][i],speed:c?990:235,reach:c?152:99,dmg:c?98:[12,14,18,28][i],post:c?22:4+i,heavy:c||i===3,counter:c,index:i}
 p.combo=(i+1)%4;p.chain=.61;if(i===3)stats.combo++
 }else continue
 item.ttl=0;break
 }
 if(p.charge){
 p.charge+=dt
 if(!held.heavy||p.charge>=.65){let full=p.charge>=.65;p.charge=0;p.a=dir(p,b)
 p.hit={age:0,wind:.14,total:.48,speed:340,reach:126,dmg:full?86:30,post:full?29:9,heavy:true,index:3}}}
 if(!p.hit&&!p.dash&&p.guard>=cfg.guard){
 if(mag){p.a=a;p.walk+=dt*mag;move(p,a,dt*mag*(p.charge?90:197))}
 else p.walk=0}
}
function wind(id,step=0){
 const [name,kind,d,r,...more]=moves[id]
 Object.assign(b,{id,kind,name,r,step,a:dir(b,p),target:{x:p.x,y:p.y},origin:{x:b.x,y:b.y},red:['fall','seal','wave','eclipse'].includes(kind)})
 bossState('wind',(step?more[step-1]:d)*(phase===2?.93:1))
 b.warn=false
}
function next(){
 if(moves[b.id].length>4+b.step)wind(b.id,b.step+1)
 else bossState('recover',phase===2?.42:.63)
}
function inside(o){
 let dx=o.x-b.origin.x,dy=o.y-b.origin.y,u=dx*cos(b.a)+dy*sin(b.a),v=dy*cos(b.a)-dx*sin(b.a)
 switch(b.kind){
 case 'arc':return hypot(dx,dy)<b.r&&u>-.24*hypot(dx,dy)
 case 'rush':case 'line':return u>=-8&&u<b.r&&abs(v)<(b.kind==='rush'?34:26)
 case 'fall':return dist(o,b.target)<b.r
 case 'seal':return hypot(dx,dy)<b.r
 case 'cross':return abs((o.x-b.target.x)+(b.step?-1:1)*(o.y-b.target.y))<37
 case 'eclipse':return abs(o.x-b.target.x)<75||abs(o.x-b.target.x)>185
 }
}
function ai(dt){
 b.rem-=dt;b.calm-=dt;b.blink=max(0,b.blink-dt)
 if(b.state!=='break'&&b.calm<0)b.post=max(0,b.post-dt*5)
 if(b.state==='break'){if(b.rem<=0){b.post=0;bossState('wait',.5)}return}
 if(b.state==='wait'){
 b.a=dir(b,p)
 if(dist(p,b)>103)move(b,b.a,dt*(phase===1?62:88))
 if(b.rem<=0){
 let pool=dist(p,b)>148?[1,3,5,8,9,10,12]:[0,1,2,4,6,7,8,11,12]
 pool=pool.filter(i=>(i<7||phase===2)&&!recent.includes(i))
 if(!pool.length)pool=[3,5]
 let id=training?chosen:!recent.length?(phase===2?7:0):pool[floor(random()*pool.length)]
 recent=[id,...recent.slice(0,1)];wind(id)
 }
 }else if(b.state==='wind'){
 if(!b.warn&&b.rem<=.19){sound(b.red?'danger':'cue');b.warn=true}
 if(b.rem<=0){
 bossState('swing',.16);sound(b.red?'boom':'slash')
 if(b.kind==='shot'||b.kind==='wave')shots.push({x:b.x,y:b.y,a:b.a,wave:b.kind==='wave',speed:272,life:2.5,r:0})
 else {
 const hit=inside(p)
 if(b.kind==='fall'){Object.assign(b,b.target);move(b,0,0)}
 if(b.kind==='rush')move(b,b.a,b.r)
 if(b.red||b.kind==='line')impact(15,'#ff7d42',b.x,b.y,.016)
 if(hit)receive(b.red)
 }
 }
 }else if(b.rem<=0){if(b.state==='swing')next();else bossState('wait',.23+random()*.32)}
}
function tick(dt){
 if(paused)return
 time+=dt
 if(freeze>0){freeze-=dt;return}
 age+=dt;shake=max(0,shake-43*dt);flash=max(0,flash-2.2*dt);labelTime-=dt
 for(let f of fx){f.life-=dt;f.x+=dt*f.vx;f.y+=dt*f.vy;f.vy+=dt*366}
 fx=fx.filter(f=>f.life>0);echo=echo.filter(f=>(f.life-=dt)>0)
 if(mode==='intro'&&age>2.6){mode='play';age=0}
 if(mode==='change'){if(age-dt<.88&&age>=.88){impact(74,'#ff572e',b.x,b.y-64,.1);sound('boom');music.currentTime=32}
 if(age>2.1){mode='play';age=0;p.guard=9;p.inv=.4}}
 if(mode!=='play')return
 t+=dt;player(dt);queue=queue.filter(i=>(i.ttl-=dt)>0)
 if(mode!=='play')return
 if(dist(p,b)<40&&!p.dash)move(p,dir(b,p),(40-dist(p,b))*.45)
 ai(dt)
 for(let s of shots){s.life-=dt
 if(s.wave){s.r+=dt*209;if(abs(dist(s,p)-s.r)<7){receive(true);s.life=0}}
 else{Object.assign(s,at(s,s.a,s.speed*dt))
 if(s.back&&dist(s,b)<36){s.life=0;damage(85,22);impact(22,'#74ffff',b.x,b.y-32)}
 else if(!s.back&&dist(s,p)<17){receive(false,s);if(!s.back)s.life=0}}
 }
 shots=shots.filter(s=>s.life>0)
}
