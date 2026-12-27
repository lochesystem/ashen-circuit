'use strict'
const Q=new URLSearchParams(location.search),flag=k=>Q.get(k)==='1'
const {hypot,cos,sin,atan2,PI,abs,min,max,round,floor,random}=Math,TAU=2*PI,clamp=(x,a,b)=>min(b,max(a,x)),dist=(a,b)=>hypot(a.x-b.x,a.y-b.y),dir=(a,b)=>atan2(b.y-a.y,b.x-a.x)
const at=(o,a,d)=>({x:o.x+cos(a)*d,y:o.y+sin(a)*d})
// Coordinates stay centered at (320,180). The floor expands with the viewport.
let wing=0
function fitCombat(extra){
 wing=extra
 if(!p||!b)return
 move(p,0,0);move(b,0,0)
 if(nova)nova.side=novaSide()
 for(const point of [b.origin,b.from,b.to])if(point)point.x=clamp(point.x,49-wing,591+wing)
 if(b.target)b.target.x=clamp(b.target.x,31-wing,609+wing)
}
function move(o,a,d){
 Object.assign(o,at(o,a,d))
 o.x=clamp(o.x,(o===b?49:31)-wing,(o===b?591:609)+wing)
 o.y=clamp(o.y,o===b?111:95,o===b?306:313)
}
const introEnd=3.18,defeatEnd=2.28
const judgmentSpeed=384,judgmentLife=680/judgmentSpeed
const moves=[
 ['Sentença','arc',.78,138],['Guilhotina','line',.94,240],['Trindade','arc',.73,140,.43,.79],
 ['Peregrinação','rush',.88,305],['Selo vermelho','seal',1.03,138],['Lâmina do juízo','shot',.63,650],
 ['Falso veredito','arc',1.24,155],['Liturgia carmesim','arc',.68,151,.4,.43,.72,.4],
 ['Queda celestial','fall',1.06,89],['Cruz da condenação','cross',.84,640,.58],
 ['Procissão','rush',.86,252,.73,.7],['Ruptura','wave',.8,350],['Eclipse','eclipse',1.38,640]]
const cfg={dodgeWindow:.08,focusTime:.4,focusRate:.35,charge:.65,perfect:.085,guard:.18,miss:.38,dash:.16,cd:.45,life:5400}
let p,b,mode='menu',phase,t,age=0,freeze,shake,flash,stats,fx=[],shots=[],echo=[],training=flag('training'),chosen=0,queue=[],recent=[],lastHit='',labelTime=0,paused=false,returnMode
let casts=[],focus=0,execution=null,nova=null
let bursts=[],ghosts=[]
let ax=0,ay=0,held={},time=0,rate=flag('slow')?.45:1,debug=flag('debug'),boxes=flag('hitbox'),quiet=false
function start(skip=false){
 execution=nova=null
 phase=Q.get('phase')==='2'||training&&chosen>=7?2:1
 focus=0
 p={evade:null,riposte:0,x:225,y:258,hp:100,e:0,a:-1.57,walk:0,stride:0,runRow:0,faceRight:false,cd:0,dash:0,inv:0,guard:9,reply:0,combo:0,chain:0,hurt:0,charge:0}
 casts=[];bursts=[];ghosts=[]
 b={stride:0,dust:0,turn:0,side:-1,course:2,x:410,y:184,hp:phase===2?2970:cfg.life,post:0,state:'wait',rem:.79,len:.79,a:2,blink:0,id:-1,step:0,calm:0}
 stats={dodges:0,parry:0,perfect:0,exec:0,hits:0,combo:0,damage:0}
 queue=[];shots=[];fx=[];echo=[];recent=[];paused=false
 t=age=freeze=shake=flash=labelTime=0
 mode=skip||flag('skip')||training?'play':'intro'
}
function act(k){
 if(mode==='help'){mode='menu';return}
 if(mode==='menu'){if(k==='help'){mode='help';return}start();return}
 if(mode==='intro'){mode='play';p.x=225;p.walk=0;age=0;return}
 if(mode==='win'||mode==='dead'){if(mode==='dead'?age>=defeatEnd:age>.5)start(true);return}
 if(mode==='change')return
 if(k==='pause'){paused=!paused;return}
 if(paused||mode!=='play'||execution||nova)return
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
 if(b.hp<=0){mode='win';age=0;shots=[];sound('groan');impact(80,'#ff6138',b.x,b.y-67,.13);sound('boom');return}
 if(phase===1&&b.hp<=cfg.life*.55&&!training){
 casts=[];phase=2;mode='change';age=0;shots=[];b.post=0;p.hit=null;p.charge=0;queue=[];bossState('wait',1)
 sound('boom');return}
 if(b.post>=100&&b.state!=='break'){bossState('break',3);b.post=100;shots=[];say('POSTURA QUEBRADA');sound('groan');sound('boom');impact(32,'#ffb648',b.x,b.y-42,.1)}
 else if(amount>0)sound('pain')
}
function defend(elapsed){return elapsed<cfg.perfect?2:elapsed<cfg.guard?1:0}
// A dash can carry Eira clear of a narrow strike before its damage tick.
// Test both her current position and the point she actually escaped from.
function dodgeOpen(){
 return p.evade&&!p.evade.used&&p.inv>0&&cfg.dash-p.dash<cfg.dodgeWindow
}
function threatened(test){
 return test(p)||(dodgeOpen()&&test(p.evade))
}
function perfectDodge(){
 p.evade.used=true
 p.cd=0;p.reply=0;p.riposte=.4;p.e=min(100,p.e+15);stats.dodges++
 focus=cfg.focusTime;freeze=0
 echo.push({...p.evade,a:p.a,life:.29,perfect:true})
 for(const e of echo)e.perfect=true
 say('ESQUIVA PERFEITA');sound('evade')
}
function receive(red=false,shot=null){
 if(mode==='play'&&dodgeOpen()){perfectDodge();return}
 if(p.inv>0||mode!=='play')return
 const grade=red?0:defend(p.guard)
 if(grade){
 const angle=dir(p,b)
 p.a=angle
 const contactX=p.x+(cos(angle)>0?21:-21),contactY=p.y-34
 burst('parry',contactX,contactY,angle,grade===2?65:32)
 const best=grade===2
 if(best&&b.state==='swing'){b.repel=.13;b.stepLength=0}
 p.guard=9;p.inv=.16;p.reply=best?.4:0;p.e=min(100,p.e+(best?34:13));stats[best?'perfect':'parry']++
 say(best?'PERFEITO':'APARADO');sound(best?'perfect':'ting')
 impact(best?19:8,best?'#ffe584':'#61ecff',contactX,contactY,best?.06:.04)
 if(shot){shot.back=true;shot.a=dir(shot,b);shot.speed=460;shot.life=2}
 damage(best?22:5,best?34:15)
 return
 }
 let d=red?22:phase===2?15:12
 if(!training&&!flag('god')){p.hp=max(0,p.hp-d);stats.damage+=d}
 p.riposte=0;p.hurt=.23;p.inv=.65;p.chain=p.charge=0;p.hit=null;p.reply=0
 impact(20,'#fa453d',p.x,p.y-25,.055);sound('hurt');move(p,dir(b,p),16)
 if(!p.hp){
   mode='dead';age=0;p.leftFall=b.x<p.x
   queue=[];shots=[];labelTime=0;echo=[];ghosts=[]
 }
}
function player(dt){
 let mag=min(1,hypot(ax,ay)),a=mag?atan2(ay,ax):dir(p,b)
 for(let k of ['inv','hurt','reply','riposte','chain','cd','dash'])p[k]=max(0,p[k]-dt)
 p.guard+=dt
 if(!p.chain)p.combo=0
 if(p.dash>0){
   const cancel=p.evade?.used&&queue.some(item=>item.k==='dash'||item.k==='attack')
   if(!cancel){
     move(p,p.a,590*dt)
     const perfect=!!p.evade?.used
     if(!echo.length||dist(echo.at(-1),p)>12)
       echo.push({x:p.x,y:p.y,a:p.a,life:perfect?.26:.17,perfect})
     return
   }
   p.dash=0
 }
 if(p.hurt>0)return
 let h=p.hit
 if(h){
 if(h.age<h.wind-.05&&h.age+dt>=h.wind-.05)sound(h.heavy?'heavyCut':'cut',h.index)
 h.age+=dt
 if(h.age<h.wind)move(p,p.a,min(h.speed*dt,max(0,dist(p,b)-49)))
 if(!h.done&&h.age>=h.wind){
 h.done=true
 if(dist(p,b)<=h.reach&&!(b.state==='travel'&&b.kind==='fall')){
 sound(h.heavy?'crush':'strike')
 stats.hits++;burst("hit",b.x,b.y-48,p.a,h.heavy?49:29);impact(h.heavy?24:13,'#56edff',b.x,b.y-48,h.heavy?.05:.025)
 damage(h.dmg,h.post)
 if(h.counter){burst('split',p.x,p.y-24,p.a,145);move(p,p.a,106);p.inv=.25}
 }}
 if(h.age>=h.total)p.hit=null
 }
 if(mode!=='play')return
 const can=!p.hit||h.age>h.total*.56
 for(const item of queue){
 const k=item.k
 if(!can||p.guard<cfg.miss)continue
 if(k==='dash'&&!p.cd){
   p.evade={x:p.x,y:p.y,used:false};p.a=a;p.dash=cfg.dash;p.inv=.13;p.cd=cfg.cd;p.hit=null;p.charge=0;sound('dash')}
 else if(k==='parry'){p.guard=0;p.a=dir(p,b);p.hit=null;p.charge=0;sound('guard')}
 else if(k==='execute'&&b.state==='break'&&dist(p,b)<128){
   beginExecution();return
 }
 else if(k==='special'&&p.e>=100){item.ttl=0;beginNova();return}
 else if(k==='heavy'){p.charge=.001;p.a=dir(p,b);p.riposte=p.reply=0;p.hit=null}
 else if(k==='attack'&&(!h||h.age>=h.total*.78)){
 const i=p.combo,c=p.reply>0||p.riposte>0
 p.a=dir(p,b);p.riposte=p.reply=p.charge=0
 p.hit={age:0,wind:c?.065:.085+i*.018,total:c?.31:[.24,.25,.30,.41][i],speed:c?990:235,reach:c?152:99,dmg:c?98:[12,14,18,28][i],post:c?22:4+i,heavy:c||i===3,counter:c,index:i}
 p.combo=(i+1)%4;p.chain=.61;if(i===3)stats.combo++
 }else continue
 item.ttl=0;break
 }
 if(p.charge){
 if(held.heavy)p.charge+=dt
 if(!held.heavy){let full=p.charge>=cfg.charge;p.charge=0;p.a=dir(p,b)
 p.hit={age:0,release:true,charged:full,wind:.14,total:.48,speed:340,reach:126,dmg:full?86:30,post:full?29:9,heavy:true,index:3}}}
 if(!p.hit&&!p.dash&&p.guard>=cfg.guard){
 if(mag){
   const x=p.x,y=p.y
   if(!p.charge)p.a=a
   move(p,a,dt*mag*(p.charge?90:197))
   const distance=hypot(p.x-x,p.y-y)
   p.walk=distance>.0001?1:0
   p.stride=(p.stride+distance)%56
   // Preserve facing near the vertical axis, even with stick noise.
   if(abs(cos(a))>.22)p.faceRight=cos(a)>0
   const vertical=abs(sin(a))
   if(vertical>.65)p.runRow=sin(a)<0?8:4
   else if(vertical<.54)p.runRow=0
 }
 else p.walk=0}
}
// move order matches moves[]. A multi-hit pattern has one lead vocal.
const attackVoices=['hah','die','hyah','hrah','burn','begone','kneel','perish','fall','judgment','hyah','rage','burn']
function wind(id,step=0){
 const [name,kind,d,r,...more]=moves[id]
 Object.assign(b,{id,kind,name,r,step,a:dir(b,p),target:{x:p.x,y:p.y},origin:{x:b.x,y:b.y},red:['fall','seal','wave','eclipse'].includes(kind)})
 bossState('wind',(step?more[step-1]:d)*(phase===2?.93:1))
 b.stepLength=0;b.repel=0

 if(kind==='rush'){
   const dx=cos(b.a),dy=sin(b.a)
   b.r=min(r,abs(((dx>0?591+wing:49-wing)-b.x)/(dx||1e-6)),abs(((dy>0?306:111)-b.y)/(dy||1e-6)))+23
 }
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
// Windups lock their attack geometry. The attacker can change distance before that lock.
function footwork(dt){
 const r=dist(p,b),a=dir(b,p),turn=b.side,far=r>150
 let u=far?1:r<82?-.69:r>115?.82:.26
 let v=turn*(far?.26:.96)
 let vx=u*cos(a)-v*sin(a),vy=u*sin(a)+v*cos(a)
 // Turn along the wall smoothly instead of reversing on consecutive ticks.
 vx+=clamp((110-wing-b.x)/48,0,1)*1.6-clamp((b.x-530-wing)/48,0,1)*1.6
 vy+=clamp((172-b.y)/48,0,1)*1.6-clamp((b.y-241)/48,0,1)*1.6
 if(abs(vx)<.35&&abs(vy)<.47)vx=b.x>320?-1:1
 let step=atan2(vy,vx)
 b.a=a
 let speed=phase===2?245:178
 speed*=clamp((b.rem-.13)/.13,0,1)
 travel(step,speed*dt)
}
function travel(a,d){
 let x=b.x,y=b.y
 move(b,a,d)
 b.stride+=hypot(b.x-x,b.y-y);if(abs(cos(a))>.36)b.course=a
 if(b.stride-b.dust>20){
   b.dust=b.stride
   burst('dust',x,y,a+PI,12)
 }
}
function burst(type,x,y,a,size){bursts.push({type,x,y,a,size,age:0})}
function cast(){
 const {kind,id,step,origin,target,r,a}=b
 const position=kind==='fall'?target:origin
 casts.push({...position,kind,id,step,target:{...target},r,a,age:0,end:{x:b.x,y:b.y}})
}
function lunge(dt){
 const f=min(1,1-b.rem/b.len)
 const prev={x:b.x,y:b.y}
 const q=b.kind==='fall'?f*f*(3-2*f):f
 b.x=b.from.x+(b.to.x-b.from.x)*q
 b.y=b.from.y+(b.to.y-b.from.y)*q
 if(b.kind==='rush'){
   if(b.ghost-f<-.095){b.ghost=f;ghosts.push({...prev,a:b.a,life:.16})}
   if(!b.touched&&threatened(o=>dist(b,o)<41&&inside(o))){
     b.touched=true
     receive()
     if(b.state!=='travel'||mode!=='play')return
     if(p.reply>0&&!p.dash){cast();bossState('recover',.53);b.repel=.17;return}
   }
 }
 if(b.rem<=0){
   cast();bossState('swing',.17)
   if(b.kind==='fall'){
     burst('slam',b.x,b.y,0,b.r);impact(32,'#ff8834',b.x,b.y,.04);sound('boom')
     if(threatened(inside))receive(true)
   }else burst('dust',b.x,b.y,b.a+PI,30)
 }
}
function ai(dt){
 b.rem-=dt;b.calm-=dt;b.blink=max(0,b.blink-dt)
 if(b.state!=='break'&&b.calm<0)b.post=max(0,b.post-dt*5)
 if(b.state==='break'){if(b.rem<=0){b.post=0;bossState('wait',.5)}return}
 if(b.state==='travel'){lunge(dt);return}
 if(b.state==='wait'){
   footwork(dt)
   if(b.rem<=0){
     let far=dist(p,b)>145
     let pool=far?[1,3,5,8,9,10,12]:[0,1,2,3,4,6,7,8,10,11,12]
     pool=pool.filter(i=>(i<7||phase===2)&&!recent.includes(i))
     if(!pool.length)pool=[3,5]
     const special=phase===2?[8,10,7]:[3]
     let id=training?chosen:!recent.length?(phase===2?7:0):b.turn%3===1?special[floor(b.turn/3)%special.length]:pool[floor(random()*pool.length)]
     b.turn++;recent=[id,...recent.slice(0,1)];wind(id)
   }
 }else if(b.state==='wind'){
   // Hold the planted position until the actual strike or takeoff.
   const lead=b.kind==='fall'?.76:[1,4,5,6,7,9,11,12].includes(b.id)?.44:.16
   if(!b.step&&b.rem<=lead&&b.rem+dt>lead)sound(attackVoices[b.id])
   if(b.kind==='fall'&&b.rem<=.54){
     b.from={x:b.x,y:b.y};b.to={...b.target}
     burst('dust',b.x,b.y,b.a+PI,35);sound('dash');bossState('travel',.54);return
   }
   if(b.rem<=0){
     if(b.kind==='rush'){
       b.from={x:b.x,y:b.y};b.to=at(b,b.a,b.r)
       b.to.x=clamp(b.to.x,49-wing,591+wing);b.to.y=clamp(b.to.y,111,306)
       b.touched=false;b.ghost=-1;bossState('travel',max(.1,dist(b.from,b.to)/1030));sound('slash');return
     }
     cast();bossState('swing',.185);sound(b.red?'boom':'slash')
     if(b.kind==='shot'||b.kind==='wave')shots.push({x:b.x,y:b.y,a:b.a,wave:b.kind==='wave',speed:judgmentSpeed,life:b.kind==='wave'?2.5:judgmentLife,r:0})
     else{
       const hit=threatened(inside)
       if(b.kind==='arc'||b.kind==='line'){
         b.stepStart={x:b.x,y:b.y}
         b.stepLength=clamp(dist(b,p)-48,8,b.kind==='line'?54:40)
       }
       if(b.kind==='line'||b.kind==='cross')burst('split',b.kind==='line'?b.x:b.target.x,b.kind==='line'?b.y:b.target.y,b.kind==='line'?b.a:b.step?PI/4:-PI/4,b.kind==='line'?b.r:640)
       if(b.kind==='seal')burst('slam',b.x,b.y,b.a,b.r)
       if(b.kind==='eclipse')impact(32,'#ffad42',b.x+(cos(b.a)>0?21:-21),b.y,.06)
       else if(b.red||b.kind==='line')impact(15,'#ff7d42',b.x,b.y,.016)
       if(hit)receive(b.red)
     }
   }
 }else{
   if(b.repel>0){b.repel-=dt;travel(b.a+PI,dt*218)}
   else if(b.state==='swing'&&b.stepLength&&b.rem>0)travel(b.a,b.stepLength*dt/b.len)
   if(b.state==='recover'&&b.kind!=='eclipse'&&b.rem<.23&&b.len<.8){
     let d=dist(b,p),a=dir(b,p)+(d<108?2.28:1.06)*b.side
     travel(a,dt*(phase===2?285:205))
   }
   if(b.rem<=0){
     if(b.state==='swing')next()
     else {b.side*=-1;bossState('wait',phase===2?.39:.52)}
   }
 }
}
// The sequence owns both actors. Resolve phase changes and lethal damage
// only after landing so neither transition can interrupt the throw.
const finisher={jump:.13,mount:.49,hits:[.67,.99,1.42],damage:[65,85,145],grab:1.66,toss:1.97,land:2.39,end:2.71}
function beginExecution(){
 const left=b.x-(31-wing),right=609+wing-b.x
 const side=left<164?1:right<164?-1:p.x<b.x?-1:1
 execution={age:0,side,hits:0,hold:0,landed:false}
 stats.exec++;focus=freeze=labelTime=0
 p.hit=p.evade=null;p.charge=p.reply=p.riposte=p.dash=p.walk=p.chain=p.combo=0
 p.guard=9;p.a=dir(p,b);b.post=b.blink=b.repel=0
 bossState('execution',finisher.end)
 shots=[];echo=[];ghosts=[];queue=[];bursts=[];casts=[];fx=[]
 sound('guard')
}
function advanceExecution(dt){
 const e=execution,f=finisher
 if(e.hold>0){e.hold=max(0,e.hold-dt);return}
 const prev=e.age
 e.age+=dt
 if(prev<f.jump&&e.age>=f.jump)sound('dash')
 if(e.hits<3&&e.age>=f.hits[e.hits]){
   const i=e.hits++
   b.hp=max(training?1:0,b.hp-f.damage[i])
   e.hold=[.042,.05,.095][i]
   sound('cut');sound(i===2?'crush':'strike');sound('stab'+i)
 }
 if(prev<f.grab&&e.age>=f.grab)sound('guard')
 if(prev<f.toss&&e.age>=f.toss){sound('enough');sound('slash');sound('dash')}
 if(!e.landed&&e.age>=f.land){e.landed=true;sound('boom')}
 if(e.age<f.end)return
 p.x=clamp(b.x+e.side*179,31-wing,609+wing)
 p.y=clamp(b.y+12,95,313)
 p.a=dir(p,b);p.inv=.24;p.cd=0;b.a=dir(b,p)
 execution=null;queue=[]
 bossState('wait',.56)
 damage(0,0)
}
// During Nova only its own clock advances. Preserve projectiles, cooldowns
// and any existing posture break until Eira touches down.
const novaRadius=185
const novaTimes=[.56,.81,1.03,1.22,1.39,1.55,1.96]
const novaDamage=[55,55,55,55,55,55,210]
function novaInRange(){
 return dist(p,b)<=novaRadius&&!(b.state==='travel'&&b.kind==='fall')
}
function novaSide(){
 const side=p.x<=b.x?1:-1
 return b.x+side*102<31-wing||b.x+side*102>609+wing?-side:side
}
function beginNova(){
 if(!novaInRange()){
  say(dist(p,b)>novaRadius?'APROXIME-SE':'AGUARDE O POUSO')
  return
 }
 nova={age:0,hits:0,side:novaSide(),right:p.x>b.x}
 p.e=p.charge=p.reply=p.riposte=p.walk=p.combo=p.chain=0
 p.hit=p.evade=null;p.guard=9;p.a=dir(p,b)
 queue=[];focus=labelTime=shake=flash=0
 sound('evade')
}
function advanceNova(dt){
 const n=nova,prev=n.age
 n.age+=dt
 if(prev<.38&&n.age>=.38)sound('dash')
 const i=n.hits
 if(i<novaTimes.length&&n.age>=novaTimes[i]){
  n.hits++;stats.hits++
  b.hp=max(training?1:0,b.hp-novaDamage[i])
  if(i===6){sound('boom');sound('perfect');sound('groan')}
  else{
   sound('rift'+i);if(i%2===0)sound('strike')
   if(i===0||i===4)sound('pain')
  }
 }
 if(n.age<2.58)return
 p.x=clamp(b.x+102*n.side,31-wing,609+wing)
 p.y=clamp(b.y+14,95,313);p.a=dir(p,b);p.inv=max(.38,p.inv)
 b.a=dir(b,p);b.repel=0;b.blink=0
 if(b.state!=='break')bossState('wait',.58)
 nova=null;casts=[];ghosts=[];echo=[];bursts=[];fx=[]
 say('SUPER NOVA')
 damage(0,45)
}
function tick(dt){
 if(paused)return
 if(nova&&mode==='play'){advanceNova(dt);return}
 if(mode!=='play')focus=0
 if(focus>0){
   const slow=min(dt,focus)
   focus=max(0,focus-slow)
   dt-=slow*(1-cfg.focusRate)
 }
 const sceneDt=dt
 if(mode==='dead')dt*=.19
 time+=dt
 if(freeze>0){freeze-=sceneDt;return}
 casts=casts.filter(o=>(o.age+=dt)<.91)
 bursts=bursts.filter(o=>(o.age+=dt)<.55);ghosts=ghosts.filter(o=>(o.life-=dt)>0)
 age+=sceneDt;shake=max(0,shake-43*dt);flash=max(0,flash-2.2*dt);labelTime-=dt
 for(let f of fx){f.life-=dt;f.x+=dt*f.vx;f.y+=dt*f.vy;f.vy+=dt*366}
 fx=fx.filter(f=>f.life>0);echo=echo.filter(f=>(f.life-=dt)>0)
 if(mode==='dead'){
   if(age-sceneDt<1.02&&age>=1.02)burst('dust',p.x,p.y,0,23)
   return
 }
 if(mode==='intro'){
   p.a=dir(p,b);p.faceRight=true
   if(age>=introEnd){mode='play';age=0}
 }
 if(mode==='change'){if(age-dt<.48&&age>=.48)sound('roar');if(age-dt<.88&&age>=.88){impact(74,'#ff572e',b.x,b.y-64,.1);sound('boom')}
 if(age>2.1){mode='play';age=0;p.guard=9;p.inv=.4}}
 if(mode!=='play')return
 if(execution){advanceExecution(dt);return}
 t+=dt;player(dt);queue=queue.filter(i=>(i.ttl-=dt)>0)
 if(mode!=='play'||execution||nova)return
 if(b.state!=='travel'&&dist(p,b)<40&&!p.dash)move(p,dir(b,p),(40-dist(p,b))*.45)
 ai(dt)
 if(mode!=='play')return
 for(let s of shots){
 if(mode!=='play')breaks.life-=dt
 if(s.wave){s.r+=dt*209;if(threatened(o=>abs(dist(s,o)-s.r)<7)){receive(true);s.life=0}}
 else{Object.assign(s,at(s,s.a,s.speed*dt))
 if(s.back&&dist(s,b)<36){s.life=0;burst('return',s.x,s.y-21,s.a,45);damage(85,22);impact(22,'#74ffff',b.x,b.y-32)}
 else if(!s.back&&threatened(o=>dist(s,o)<17)){receive(false,s);if(!s.back)s.life=0}}
 }
 shots=shots.filter(s=>s.life>0)
}
