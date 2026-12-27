'use strict'
// Combat ribbons use independent leading, trailing and fracture times.
const ember=['#e41027','#ff531c','#ffab2b','#fff1b6']
const frost=['#1857e7','#1cbbff','#64fffa','#efffff']
function blade(x,y,a,r,f,palette,reverse=false){
 if(quiet||f<0||f>=1)return
 const head=1-(1-min(1,f*1.75))**2, tail=max(0,(f-.22)/.78)**1.45
 g.save();g.translate(round(x),round(y));g.scale(1,.72);g.rotate(a);if(reverse)g.scale(1,-1)
 g.globalCompositeOperation='lighter'
 for(let layer=0;layer<5;layer++){
   const start=tail+layer*.022,end=head-layer*.027
   if(end<=start)continue
   const pos=(k,inset)=>{
     let u=start+k*(end-start),theta=(u-.5)*3.13
     let width=(r*.14+3)*sin(PI*k)**.77*(1-f**3)
     let radius=r*(.82+.18*k)-width*inset
     return [round(radius*cos(theta)),round(radius*sin(theta))]
   }
   const [low,high]=[[-.34,1.62],[0,1],[-.01,.48],[1.32,1.48],[1.81,1.87]][layer]
   g.globalAlpha=(1-f*f)*[.24,.52,.92,.78,.57][layer]
   g.fillStyle=palette[[0,1,3,2,1][layer]]
   g.beginPath()
   for(let j=0;j<=64;j++)g.lineTo(...pos(j/64,low))
   for(let j=64;j>=0;j--)g.lineTo(...pos(j/64,high))
   g.fill()
 }
 for(let i=0;i<22;i++){
   let u=((i*23)%31)/31
   if(u>head||u<tail-.22)continue
   let angle=(u-.5)*3.13,rad=r*(.8+.25*sin(i*3.68)+.26*f)
   g.globalAlpha=(1-f)*.95
   line(cos(angle)*rad,sin(angle)*rad,cos(angle-.04)*rad,sin(angle-.04)*rad,palette[2],i%2+1)
 }
 g.restore()
}
function flare(x,y,a,r,c){
 g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath()
 for(let i=0;i<8;i++){
   const k=i%2?r*.1:i%4?r*.49:r
   g.lineTo(k*cos(i*PI/4),k*sin(i*PI/4))
 }
 g.fill();g.restore()
}
function details(ground){
 if(quiet)return
 for(let o of bursts){
   const {x,y,type,a,size:r}=o
   if(ground!==(type==='dust'||type==='slam'||type==='split'))continue
   if(type==='parry'||type==='return'){clashFX(o);continue}
   let u=o.age/(type==='dust'?.26:type==='hit'?.21:.44)
   if(u>1)continue
   let l=1-u,k=1-l**3
   g.save();g.globalAlpha=l
   if(type==='dust'){
     for(let i=0;i<8;i++){
       let theta=a+sin(i*3.1+2)*1.3,d=r*k*(1+i%3*.44)
       box(x+d*cos(theta),y+d*sin(theta)*.45-u*i*2,1+l*(i%5),2+l*2,i%2?'#ad9f8b99':'#f7934fa8')
     }
   }else if(type==='split'){
     g.translate(x,y);g.rotate(a)
     let left=r===640?-590:0
     for(let j=0;j<3;j++)line(left,0,r,0,[red+'44',red,white][j],[29,10,3][j]*l)
     for(let i=left;i<r;i+=9){
       let dy=sin(i)*7;line(i,dy,i+10,dy+cos(i)*28*k,gold,2)
     }
   }else if(type==='slam'){
     glow(x,y,r,'#fb321999')
     for(let i=0;i<18;i++){
       let ang=i*TAU/18,d=r*(.54+.36*sin(i*43))
       line(x,y,x+cos(ang)*d,y+sin(ang)*d,red,1+l*3)
       let dx=x+cos(ang)*k*r,dy=y+sin(ang)*k*r
       box(dx,dy-36*sin(PI*u),6*l,5*l,'#efa04a')
     }
     ring(x,y,k*r,'#ff8033',9*l);ring(x,y,k*r+3,white,2*l)
   }else{
     let tint=ice
     g.globalCompositeOperation='lighter'
     glow(x,y,r*1.4,tint+'a4')
     ring(x,y,r*k,tint,3*l,0,TAU,r*k*.81)
     flare(x,y,a+.3,r*l*l*1.37,tint)
     flare(x,y,a-.55,r*l*l*.72,white)
     if(type==='nova'){
       ring(x,y,r*k*1.3,white,1.4*l)
       for(let i=0;i<12;i++){
         let v=i*TAU/12+u*.36
         flare(x+cos(v)*r*k,y+sin(v)*r*k,v,10*l,white)
       }
     }
   }
   g.restore()
 }
}
// Per-frame hip offsets in atlas pixels relative to the bottom centre.
const anchors={
 nova:[-6,-6,-4,-3,0,-6,-5,-1,1,-3,1,-1,3,-2,0,1],
 recoil:[-7,-5,-4,-5,-7,-8,-8,-7,-9,-5,-6,-4,-7,-6,-6,-6],
 throw:[-10,-10,-9,-8,-9,-8,-9,-9,-9,-9,-10,-11,-7,8,4,-7],
 vault:[-2,-2,-1,0,0,0,0,0,0,0,0,0,0,0,0,0],
 duel:[-5,-1,-1,-2,2,8,11,11,-5,9,6,-2,-2,-2,4,6],
 power:[-8,-2,-1,6,9,9,12,13,10,2,-2,-5,-4,2,6,12],
 eclipse:[0,-1,-1,-2,-1,-1,0,0,4,-10,-12,-15,-14,-14,-14,-10],
 stride:[-13,-15,-12,-10,-13,-15,-12,-12,-15,-14,-16,-15],
 cut:[1,4,-4,-2,-6,-2,4,6,14,13,10,5],
 smite:[-7,-5,-3,-4,-12,-9,-16,6,-14,-12,-10,1],
 fence:[-6,-5,0,7,6,6,0,1,-1,-1,-1,6,-3,-1,2,1]
}
// Register sword poses to Eira's standing/running proportions. Each entry
// specifies horizontal percentage and crown height above the planted foot.
// Preserve each pose's actual reach in height, compressing only the hair band
// vertically. The extra rows go back into the torso, not the floor.
const swordFit={
 duel:[[94,37],[96,43],[100,48],[100,50],[96,52],[91,52],[91,49],[91,42],
       [89,39],[85,46],[90,53],[91,55],[92,56],[88,54],[90,54],[90,54]],
 power:[[81,34],[85,42],[84,44],[84,44],[82,35],[84,43],[82,45],[84,46],
        [84,48],[82,50],[84,50],[82,50],[86,51],[84,50],[82,49],[84,50]]
}
function drawSwordCel(id,i,sx,sy,dx){
 const [percent,crown]=swordFit[id][i]
 const scale=percent/100,left=round(dx*scale),width=round(112*scale)
 const hair=id==='power'||i===0||i===2?12:percent<=92?11:10
 const cut=94-crown
 const source=art[id]
 g.drawImage(source,sx,sy,112,cut,left,-94,width,cut)
 g.drawImage(source,sx,sy+cut,112,hair,left,-crown,width,10)
 g.drawImage(source,sx,sy+cut+hair,112,crown-hair,left,10-crown,width,crown-10)
}
function cel(id,i,x,y,right,bright=false,air=0){
 let sword=id==='duel'||id==='power',hero=sword||id==='vault'||id==='nova',small=id==='fence'||hero,w=hero?112:small?96:208,h=hero?96:small?80:192
 g.save();g.translate(round(x),round(y-air));if(right)g.scale(-1,1)
 if(!quiet&&bright)g.filter='brightness(1.75)'
 let sx=(i%4)*w,sy=floor(i/4)*h,dx=-w/2-anchors[id][i]
 if(sword)drawSwordCel(id,i,sx,sy,dx)
 else g.drawImage(art[id],sx,sy,w,h,dx,-h+2,w,h)
 if(!small&&phase===2&&!quiet){
   g.globalCompositeOperation='lighter';g.globalAlpha*=.23
   g.drawImage(art[id],sx,sy,w,h,dx,-h+2,w,h)
   if(id==='eclipse'){
     const core=[75,64,53,44,66,84,96,102,98,102,100,73,79,69,79,91][i]
     glow(dx+[102,98,93,89,97,98,101,105,108,90,86,82,82,77,79,91][i],-core,i<5?19:39,i<5?'#ff321384':'#ff631599')
   }else glow(-10,-71,42,'#ff3b168e')
 }
 g.restore()
}
function pose(){
 const state=b.state,f=clamp(1-b.rem/b.len,0,.9999),kind=b.kind
 const high=['seal','line','fall','wave','eclipse'].includes(kind)
 let id=high?'smite':'cut',i=0,air=0,right=cos(b.a)>0
 // Compress, draw breath, open the core, gather the sword and drive it down.
 if(kind==='eclipse' && (state==='wind'||state==='swing'||state==='recover'&&b.len<.8)){
   const frame=state==='wind'?[.07,.15,.23,.36,.46,.54,.63,.76,.83,.89,.96,1].findIndex(end=>f<end)
     :state==='swing'?(f<.64?12:13):f<.16?13:f<.42?14:f<.78?15:0
   return {id:'eclipse',i:frame,air:0,right}
 }
 if(state==='wait'||state==='recover'&&b.rem<.23&&b.len<.8){
   id='stride';right=state==='wait'&&b.rem<.14?cos(b.a)>0:cos(b.course)>0
   i=state==='wait'&&b.rem<.13?8+min(3,floor((.13-b.rem)*30)):floor(b.stride/13)%8
   if(i===3||i===7)air=4
 }else if(state==='wind'){
   if(kind==='fall')i=min(4,floor(f*11))
   else if(kind==='seal')i=f<.25?11:f<.52?1:f<.9?0:9
   else if(kind==='wave')i=f<.17?0:f<.41?1:f<.83?2:4
   else if(kind==='shot'){id='cut';i=f<.38?0:f<.8?2:3}
   else if(kind==='cross'){id='cut';i=b.step?(f<.65?9:5):(f<.6?2:4)}
   else if(b.id===6)i=f<.16?1:f<.27?2:f<.75?3:f<.94?4:5
   else if(kind==='rush'){id='stride';i=f<.55?11-floor(f*5):8}
   else if(high)i=f<.36?floor(f*9):f<.68?3:f<.91?4:7
   else i=f<.38?floor(f*8):f<.73?3:f<.89?4:f<.966?5:6
 }else if(state==='travel'){
   if(kind==='rush'){id='stride';i=f<.5?3:7;right=cos(b.a)>0}
   else{i=f<.24?5:f<.72?6:7;air=sin(PI*f)*min(93,max(15,b.y-148))}
 }else if(state==='swing'){
   if(kind==='rush'){id='stride';i=8+floor(f*3)}
   else if(high)i=f<.45?8:9
   else i=f<.19?6:f<.5?7:f<.82?8:9
 }else if(state==='recover'){
   i=f<.27?9:f<.48?10:11
 }
 return {id,i,air,right}
}
// Screen blend retains the open space between the gilt rays.
function drawCorona(x,y,erupt){
 const r=erupt?79:61,pulse=quiet?0:sin(time*3)
 g.save()
 g.translate(round(x),round(y))
 glow(0,0,r,erupt?'#f7411166':'#be602425')
 g.globalCompositeOperation='screen'
 g.imageSmoothingEnabled=true
 if(!quiet)g.rotate(.085*sin(time*.84))
 g.globalAlpha=erupt?.93:.69
 g.drawImage(art.corona,-r,-r,r*2,r*2)
 if(erupt){
  for(let i=0;i<8;i++){
   const a=i*PI/4,d=r*(i%2?.68:.71)
   glow(cos(a)*d,sin(a)*d,15+2*pulse,'#ff3904bc')
  }
 }
 g.restore()
}
function bossDraw(){
 let {id,i,air,right}=pose(),{x,y}=b
 const s=b.state,w=s==='wind',a=s==='swing',k=b.kind
 if(mode==='intro'){y+=round(28*max(0,1-age/2));id='smite';i=age<.72?9:age<1?10:age<1.22?11:1;right=false}
 let h=y-air-(id==='eclipse'?[108,94,78,63,82,99,109,118,117,122,126,108,99,84,92,114][i]:id==='stride'?81:97)
 if(mode!=='win'&&s!=='break'){
   const erupt=phase===2&&(mode!=='change'||age>.86)
   drawCorona(x,h,erupt)
 }
 if(mode==='win'||s==='break'||mode==='change'){
   let n=mode==='change'?(age<.5?4:8):5
   sprite((phase===2&&(mode!=='change'||age>.86)?'fire':'boss')+n,x,y,right,.5,b.blink>.06)
 }else cel(id,i,x,y,right,b.blink>.067,air)
 if(phase===2&&s!=='break'&&mode!=='win'&&!quiet){
   for(let j=0;j<13;j++){
     let u=(time*1.8+j*.618)%1
     let tx=x+(right?-1:1)*(21+u*45+cos(j*22)*24)
     box(tx,y-air-40-u*84+sin(j)*16,2,2+j%4,j%2?gold:'#ff4d23')
   }
 }
 if(a&&['arc','rush','shot'].includes(k))blade(x,y-32,b.a,min(b.r,136),.29+.7*(1-b.rem/b.len),ember,!!(b.step%2))
 if(s==='break')text((pad?'B':mobile?'EXEC.':'E')+'  ◆  EXECUTAR',clamp(x,62-wing,578+wing),max(61,y-107),11,gold)
}

// The katana follows a different line on each guard cel. The glint travels
// along the steel before contact, then fades with the counter window.
function bladeLight(x,y,frame,flip){
 const [tx,ty,hx,hy]=[[-11,-59,-11,-36],[-21,-52,-14,-36],[-32,-44,-15,-31],[-37,-36,-18,-29]][frame-12]
 const sign=flip?-1:1,t=p.reply?1-p.reply/.4:min(1,p.guard/.18)
 const u=x+sign*(hx+(tx-hx)*t),v=y+hy+(ty-hy)*t
 g.save();g.globalCompositeOperation='lighter'
 g.globalAlpha=p.reply?.88:.59
 line(x+sign*hx,y+hy,x+sign*tx,y+ty,ice,1.5)
 glow(u,v,13,'#39eafda6')
 flare(u,v,t*1.6,3+5*sin(PI*t),p.reply?gold:ice)
 g.restore()
}
function clashFX(o){
 const perfect=o.size===65,returned=o.type==='return'
 const f=o.age/(perfect?.39:returned?.25:.24)
 if(f>=1)return
 const radius=perfect?104:returned?84:68
 const bright=perfect?gold:ice
 glow(o.x,o.y,55*(1-f),bright+'7b')
 stampFX('parryFX',1+f*11,o.x,o.y,radius,radius,o.a*.22,perfect?1:.85)
 if(perfect&&f<.55){
   g.save();g.translate(o.x,o.y);g.rotate(o.a-.45)
   g.scale(1,.27);flare(0,0,0,62*(1-f/.55)**2,white);g.restore()
 }
}

// Every sequence has a contact pose. The combat clock determines when it is
// shown, including the exact frame held during hitstop.
const swordCuts={
 down:['duel',[1,2,3,12,13,14,6,5,4,7],6],
 rise:['duel',[8,9,15,10,14,13,12,11,3,2],3],
 thrust:['power',[11,12,13,14,15,7,8,9,10],4],
 sweep:['power',[1,2,3,4,5,6,7,8,9,10,11],6],
 release:['power',[2,1,0,4,5,6,7,8,9,10,11,12],6]
}
function swordPose(h){
 const type=h.release?'release':h.counter?'thrust':['down','rise','thrust','sweep'][h.index]
 const [sheet,frames,contact]=swordCuts[type]
 const hit=h.wind||.12
 const u=h.age<hit?contact*h.age/hit:contact+(frames.length-contact)*(h.age-hit)/(h.total-hit)
 return {sheet,i:frames[min(frames.length-1,floor(u))],type,hit}
}
function chargeAura(x,y,flip,front){
 const t=p.charge,level=min(t/cfg.charge,1),ready=level===1
 const q=t-cfg.charge
 const side=flip?-1:1
 if(!front){
   if(quiet)return
   glow(x,y-24,32+level*26,ready?'#ffb92792':'#2df7f58a')
   const size=49+level*33
   stampFX('aura',(ready?4:0)+floor(t*15)%4,x,y-size*.43,size*1.14,size,0,.42+.29*level)
   for(let j=0;j<10;j++){
     const u=(t*1.9+j*.618)%1,angle=j*4+t*2
     const dx=cos(angle)*(1-u)*44,dy=sin(angle)*9-8-20*u
     box(x+dx,y+dy,1+j%2,2+j%3,ready?gold:ice)
   }
 }else{
   // Katana tip at the trailing edge of the held pose.
   const X=x+side*(t<.14?28:24),Y=y-(t<.14?13:23)
   if(!quiet)stampFX('aura',8+floor(t*16)%4,X,Y,14+level*23,14+level*23,0,.8)
   if(!ready)return
   const f=max(0,1-q/.24),size=24+f*43+4*sin(q*10)
   stampFX('aura',8+min(3,floor(q*19)),X,Y,size,size)
   flare(X,Y,.1,8+f*14,white)
   if(!quiet&&q<.23)stampFX('aura',8+q*17,x,y-33,86,86,0,.94)
 }
}
function swordDraw(h,x,y,a,flip){
 const {sheet,i,type,hit}=swordPose(h)
 const dt=h.age-hit,thrust=type==='thrust',wide=h.charged||type==='sweep'
 const u=(dt+.064)/(wide?.33:thrust?.19:.21)
 // Face the locked target during recovery, even if it moves past Eira.
 if(!quiet&&dt>-.052&&dt<.08){
   const prior=swordPose({...h,age:max(0,h.age-.035)})
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.22
   cel(prior.sheet,prior.i,x-7*cos(a),y-5*sin(a),flip);g.restore()
 }
 cel(sheet,i,x,y,flip)
 if(quiet||u<0||u>=1)return
 const radius=h.charged?121:h.counter?117:wide?98:84
 const progress=u<.3?u/.3:1+(u-.3)*3/.7
 const tint=h.charged?['#933512','#fe901d','#ffe88b','#ffffdb']:frost
 if(!thrust)blade(x,y-24,a,radius*.8,u,tint,type==='rise')
 g.save();g.translate(round(x),round(y-24));g.rotate(a-PI)
 if(type==='rise')g.scale(1,-1)
 stampFX('slash', (h.charged?8:thrust?4:0)+min(3,floor(progress)), -radius*.54,0,radius*1.12,thrust?76:radius*1.32,0,.85)
 if(dt>=0&&dt<.12){
   const k=1-dt/.12
   flare(-radius*.79,0,.14,18*k,white)
   if(h.charged)stampFX('aura',8+dt*30,-radius*.75,0,92,92)
 }
 g.restore()
}
