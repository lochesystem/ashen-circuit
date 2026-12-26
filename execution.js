'use strict'
// Presentation only. The fixed combat clock owns all three hits and the throw.
function executionDraw(){
 const e=execution,f=finisher,s=e.age,d=e.side
 const ramp=(a,z)=>clamp((s-a)/(z-a),0,1)
 const ease=(a,z)=>{const u=ramp(a,z);return u*u*(3-2*u)}
 const last=e.hits-1,dt=last<0?10:s-f.hits[last]
 const strike=max(0,1-dt/.16)**2
 const power=last===2?1.5:1
 const close=ease(0,.32)*(1-ease(1.87,2.66))
 const pan=ease(1.86,2.38)*(1-ease(2.4,f.end))
 const landing=clamp(b.x+d*179,31-wing,609+wing)
 const floor=clamp(b.y+12,95,313)
 const liftCam=ease(1.46,1.88)*(1-ease(2.08,2.4))
 const zoom=1+close*(quiet?.23:.48+.09*ease(.55,1.38)-.18*liftCam)+(quiet?0:.045*strike*power)+.12*pan
 const tx=(b.x-320)*close+(landing-320)*pan*(1-close)*.75
 const ty=(b.y-266)*close+(floor-224)*pan*(1-close)-12*liftCam
 const jolt=quiet?0:4*strike*power
 g.save()
 box(-wing,0,cv.width,360,'#070816')
 g.translate(320+sin(s*147)*jolt,180+cos(s*111)*jolt)
 g.scale(zoom,zoom);g.translate(-320-tx,-180-ty)
 // Dark reflected scenery beyond the walls accommodates shots in corners.
 drawHall()
 const backdrop=wing?floorArt:art.arena
 for(const sign of [-1,1]){
   g.save();g.translate(sign<0?-2*wing:1280+2*wing,0);g.scale(-1,1)
   g.globalAlpha=.32;g.drawImage(backdrop,-wing,0);g.restore()
 }
 g.save();g.scale(1,-1);g.globalAlpha=.28
 g.drawImage(backdrop,-wing,0);g.drawImage(backdrop,-wing,-720);g.restore()
 if(phase===2)box(-wing,0,cv.width,360,'#47001238')
 const shade=g.createRadialGradient(b.x,b.y-85,24,b.x,b.y-85,230)
 shade.addColorStop(0,'#08071933');shade.addColorStop(1,'#030310ef')
 g.save();g.globalAlpha=close;g.fillStyle=shade;g.fillRect(-wing-650,-370,cv.width+1300,1100);g.restore()
 shadow(b,54)
 const bossFrame=s<.12?2:s<.49?3:s<.67?4:s<.76?5:s<.99?4:s<1.09?7:
   s<1.24?3:s<1.42?5:s<1.53?6:s<1.66?7:s<1.74?8:s<1.81?9:s<1.89?10:
   s<1.97?11:s<2.035?12:s<2.2?13:s<2.4?14:15
 const by=b.y+round(strike*3)
 const bx=b.x
 glow(bx,by-72,74,'#ff49174d')
 cel('throw',bossFrame,bx,by,d>0,strike>.55)
 const leap=ramp(f.jump,f.mount),flight=ramp(f.toss,f.land)
 const grip=ease(1.74,1.93),slide=1-(1-ramp(f.land,2.6))**3
 let i,x,y,flip=d>0,rot=0
 const shoulder=bx+d*33
 if(s<f.mount){
   i=s<f.jump?0:leap<.23?1:leap<.62?2:3
   const u=ease(f.jump,f.mount)
   x=p.x+(shoulder-p.x)*u
   y=p.y+(by-92-p.y)*leap-4*leap*(1-leap)*60
   shadow({x,y:p.y+(b.y-p.y)*u},18-8*leap)
 }else if(s<f.grab){
   // Brace the feet on the pauldron. Contact poses lower the blade tip
   // into the armour, each timed to the matching recoil of Vesper.
   i=s<.535?4:s<.59?5:s<.67?6:s<.79?7:s<.86?8:s<.92?9:s<.99?10:
     s<1.1?11:s<1.16?4:s<1.23?3:s<1.31?5:s<1.42?6:7
   const lift=10*ease(1.1,1.31)
   x=shoulder+(i===11||i===10?d*14:0)
   y=by-88-lift+(i===7||i===11?16:0)+4*strike
 }else if(s<f.toss){
   i=s<1.74?8:s<1.81?4:12
   x=shoulder-d*55*grip
   y=by-82-22*grip
   if(i===12)flip=d<0
 }else if(s<f.land){
   const u=flight
   i=u<.34?12:u<.74?13:2
   flip=i===2?d>0:d<0
   x=bx-d*22+(landing-d*30-bx+d*22)*(1-(1-u)**1.8)
   y=by-104+(floor-by+104)*u-4*u*(1-u)*55
   rot=d*(u<.34?u*2.3:u<.74?(u-.54)*3.2:(u-1)*2.2)
   shadow({x,y:floor},8+u*10)
   if(!quiet){
     for(let j=1;j<4;j++){
       g.save();g.globalAlpha=.25/j
       cel('vault',i,x-d*j*12,y-j*5,flip);g.restore()
     }
   }
 }else{
   i=s<2.54?14:s<2.65?15:4
   x=landing-d*30*(1-slide);y=floor
   shadow({x,y},19)
 }
 if(!quiet){
   if(s>=f.jump&&s<f.mount)stampFX('aura',leap*4,p.x,p.y-19,74,49,0,.68*(1-leap))
   if(s>=f.toss&&s<f.toss+.21)stampFX('arcFX',(s-f.toss)*52,bx+d*37,by-103,153,113,d>0?PI:0,.75)
   if(s>=f.land){
     const k=ramp(f.land,2.69)
     g.save();g.globalAlpha=1-k
     cinders(x,floor,68,k,18);stampFX('aura',k*4,x,floor-12,84,33)
     g.restore()
   }
 }
 g.save();g.translate(round(x),round(y-24));g.rotate(rot)
 cel('vault',i,0,24,flip)
 g.restore()
 // Layer Vesper's closed fist in front of the captive sprite.
 if(bossFrame===10||bossFrame===11){
   const u=bossFrame===10?20:17
   g.save();g.beginPath();g.arc(bx-d*u,by-124,17,0,TAU);g.clip()
   cel('throw',bossFrame,bx,by,d>0);g.restore()
 }
 if(!quiet){
   if(i===6)flare(x-d*11,y-27,.17,9+sin(s*57)*4,ice)
   if(dt<.235){
     const u=dt/.235,X=bx+d*23,Y=by-(last===2?79:69)
     g.save();g.globalAlpha=1-u
     glow(X,Y,58*power,'#1afafbcb')
     stampFX('parryFX',1+u*10,X,Y,94*power,84*power,last===1?.7:0,.86)
     flare(X,Y,last===1?.67:-.28,40*power*(1-u),white)
     flare(X,Y,PI*.5,32*power*(1-u),ice)
     cinders(X,Y,102*power,u,25)
     g.restore()
   }
 }
 g.restore()
 const bars=round(26*(ease(0,.22)-ease(2.45,f.end)))
 box(-wing,0,cv.width,bars,'#02030a')
 box(-wing,360-bars,cv.width,bars,'#02030a')
}
