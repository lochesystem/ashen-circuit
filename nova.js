'use strict'
// The six travel vectors are also the centre lines of the scars.
// Angle, direction, sword pose, vertical offset from Vesper's breastplate.
const novaPaths=[
 [-.51,1,4,0],[.53,-1,6,-3],[-.23,1,7,10],[.28,-1,5,-11],
 [-.81,-1,11,-7],[.74,1,9,0]
]
function novaRibbon(x,y,a,w,h,frame,alpha){
 if(alpha<=0)return
 g.save();g.translate(x,y);g.rotate(a)
 g.globalAlpha*=alpha;g.globalCompositeOperation='lighter'
 g.drawImage(art.rift,0,80*frame,576,80,-w/2,-h/2,w,h)
 g.restore()
}
function novaDraw(){
 const {age:s,side:d,hits,right}=nova
 const ramp=(a,z)=>clamp((s-a)/(z-a),0,1)
 const ease=(a,z)=>{const u=ramp(a,z);return u*u*(3-2*u)}
 const cx=b.x,cy=b.y-61,land=clamp(b.y+14,95,313)
 const last=hits-1,dt=hits?s-novaTimes[last]:10
 const burstTime=s-novaTimes[6],finish=burstTime>=0
 const kick=max(0,1-dt/(finish?.21:.094))**2
 const lock=ease(0,.35)*(1-ease(2.19,2.58))
 const zoom=1+lock*(quiet?.24:.48+.16*ease(.46,1.8)-.25*ease(1.94,2.15))
 const pan=d*(ease(1.56,1.87)*36-10)
 const tx=320+(cx+pan-320)*lock,ty=180+(cy-11-180)*lock
 const shake=quiet?0:kick*(finish?7:2.3)
 g.save()
 box(-wing,0,cv.width,360,'#010513')
 g.translate(320+shake*cos(s*134),180+shake*sin(s*157))
 g.scale(zoom,zoom);g.translate(-tx,-ty)
 drawHall()
 for(const shot of shots)missileFX(shot)
 motes()
 const vignette=g.createRadialGradient(cx,cy,15,cx,cy,220)
 vignette.addColorStop(0,'#072343a1');vignette.addColorStop(.6,'#061232d9');vignette.addColorStop(1,'#010414fa')
 g.save();g.globalAlpha=lock
 box(-wing-560,-320,cv.width+1120,1000,vignette)
 if(!quiet){
  // Crystalline fragments hang motionless until the last stroke releases them.
  for(let i=0;i<68;i++){
   const a=i*2.4,r=62+(i*43%162)+max(0,burstTime)*(50+i*5)
   const x=cx+r*cos(a),y=cy+r*.69*sin(a)
   g.globalAlpha=lock*(.18+.34*(i%5)/4)
   if(i%4)box(x,y,1+i%2,1+i%3,ice)
   else flare(x,y,i,3+i%7,i%3?ice:white)
  }
 }
 g.restore()
 shadow(b,53)
 if(!hits)bossDraw()
 else{
  const stage=finish?(dt<.065?10:dt<.13?2:dt<.23?3:dt<.31?4:dt<.4?12:dt<.48?13:dt<.55?14:15)
   :[[1,2],[3,4],[8,9],[5,7],[11,10],[6,5]][last][dt>.075?1:0]
  const dx=(last%2?-1:1)*d*kick*5
  if(b.state!=='break')drawCorona(cx,b.y-96,phase===2)
  cel('recoil',stage,cx+dx,b.y,right,kick>.52)
 }
 // Cuts appear behind the moving blade, never before contact.
 for(let i=0;i<6;i++){
  const t=s-novaTimes[i]
  if(t<0)break
  const [angle,dir,,off]=novaPaths[i],a=(d<0?PI-angle:angle)+(dir<0?PI:0)
  const u=min(1,t/.075),width=230+24*(i%3)
  const persisting=finish?max(0,1-burstTime*4):1
  if(t<.26)novaRibbon(cx-(1-u)*width*.23*cos(a),cy+off-(1-u)*width*.23*sin(a),a,
     width*(.52+.48*u),quiet?18:42,t<.08?1:t<.15?2:3,1-t/.26)
  novaRibbon(cx,cy+off,a,width,22,0,(quiet?.32:.54)*persisting)
 }
 if(!finish&&hits&&dt<.17&&!quiet){
  stampFX('parryFX',dt*64,cx,cy,65,55,s,.77)
  flare(cx,cy,s*3,21*kick,white)
 }
 if(s<.46){
  const u=ease(.32,.46)
  shadow(p,19)
  g.save();g.globalAlpha=1-u
  cel('nova',min(3,floor(s*10)),p.x,p.y,!right)
  g.restore()
  const x=p.x+(right?-1:1)*15,y=p.y-21
  glow(x,y,38+25*u,'#1affffd4')
  flare(x,y,-.08,5+36*sin(PI*min(1,s/.46))**3,white)
  if(!quiet)for(let j=0;j<14;j++){
   let a=j*2.4,r=(1-ramp(0,.42))*(30+j*4)
   line(x+cos(a)*r,y+sin(a)*r,x+cos(a)*r*.87,y+sin(a)*r*.87,ice)
  }
 }else if(s<1.7){
  // The body crosses the impact point on the exact simulation tick of each hit.
  for(let i=0;i<6;i++){
   const t=s-novaTimes[i]
   if(t<-.105||t>.19)continue
   const [a,dir,pose,off]=novaPaths[i]
   const vx=d*dir*cos(a),vy=sin(a)*dir
   const travel=q=>104*Math.tanh(q*17)
   const opacity=clamp((t+.105)*32,0,1)*clamp((.19-t)*9,0,1)
   for(let j=quiet?0:3;j>=0;j--){
    const v=travel(t-j*.017)
    g.save()
    g.globalAlpha=opacity*(j?.42/j:1)
    if(j)g.globalCompositeOperation='lighter'
    cel('nova',pose,cx+vx*v,cy+off+vy*v+23,vx>0,j>0)
    g.restore()
   }
   if(!quiet&&t>0&&t<.13){
    const v=travel(t)
    flare(cx+vx*v,cy+off+vy*v,a,8*(1-t/.13),ice)
   }
  }
 }else{
  const x=cx+102*d
  const i=s<1.76?8:s<1.82?10:s<1.90?11:s<2.16?12:s<2.31?13:s<2.46?14:15
  const y=land-76*(1-ease(1.68,1.92))
  shadow({x,y:land},19)
  cel('nova',i,x,y,d<0)
  if(s<1.97)flare(x-20*d,y-18,0,23*ease(1.77,1.94),white)
 }
 if(finish&&burstTime<.5){
  const u=burstTime/.5
  for(const a of [-.53,.53]){
   novaRibbon(cx,cy,a,330+125*u,quiet?38:95,Math.min(3,1+floor(u*3)),1-u)
  }
  if(!quiet){
   glow(cx,cy,146*(1-u),'#59fffce3')
   flare(cx,cy,.06,110*kick,white)
   for(let i=0;i<44;i++){
    const a=i*2.4,l=(56+i*19%173)*Math.sqrt(u)
    g.save();g.globalAlpha=1-u
    line(cx+cos(a)*l,cy+sin(a)*l,cx+cos(a)*l*1.12,cy+sin(a)*l*1.12,i%3?ice:gold,1+i%2)
    g.restore()
   }
  }
 }
 g.restore()
 const bars=round(lock*15)
 box(-wing,0,cv.width,bars,'#010511');box(-wing,360-bars,cv.width,bars,'#010511')
}
