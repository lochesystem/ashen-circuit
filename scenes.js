'use strict'
function beat(a,b){
 const t=clamp((age-a)/(b-a),0,1)
 return t*t*(3-2*t)
}
function sceneCamera(){
 let z=1,x=320,y=180
 if(mode==='intro'){
   const pan=beat(.85,2.12),wide=beat(2.49,introEnd)
   z=1+(quiet?.33:1.15)*(1-wide)*(1-.37*pan)
   x=320+(-90+157*pan)*(1-wide)
   y=180+(41-92*pan)*(1-wide)
 }else if(mode==='change'){
   const u=beat(0,.74)*(1-beat(1.42,2.1))
   z+=u*(quiet?.17:.55)+(!quiet?.075*beat(.88,.97)*(1-beat(.97,1.29)):0)
   x+=(b.x-320)*u;y+=(b.y-241)*u
 }else if(mode==='dead'){
   const u=beat(0,1.83)
   z+=u*(quiet?.38:1.23)
   x+=(p.x-320)*beat(0,.91);y+=(p.y-206)*beat(0,1.06)
 }else if(p.inv>.69)z=1.06
 const dx=cv.width/2*(1-1/z),dy=180*(1-1/z),sh=quiet?0:shake
 g.translate(320+(random()-.5)*sh,180+(random()-.5)*sh)
 // Allow the lens past the walls during close-ups. Fade the room
 // into black there so neither the helmet nor the fallen body is cropped.
 if(mode==='change'||mode==='dead'){
   box(-cv.width,-360,cv.width*2,720,'#020410')
 }else{
   x=clamp(x,320-dx,320+dx);y=clamp(y,180-dy,180+dy)
 }
 g.scale(z,z);g.translate(-x,-y)
}
function sceneEdges(){
 if(mode!=='change'&&mode!=='dead')return
 const dark='#020410',clear='#02041000'
 shade(-wing,0,43,360,dark,clear)
 shade(597+wing,0,43,360,clear,dark)
 shade(-wing,0,cv.width,44,dark,clear,true)
 shade(-wing,320,cv.width,40,clear,dark,true)
}
function ritual(){
 if(mode==='intro')return taunt()
 const i=
  [.12,.23,.31,.46,.59,.7,.85,.95,1.08,1.17,1.29,1.39,1.52,1.66,1.81,Infinity].findIndex(end=>age<end)
 const right=b.x<p.x
 const core=[103,91,77,67,77,86,102,115,112,111,108,104,91,88,97,112][i]
 const x=b.x,y=b.y
 drawCorona(x,y-core-16,age>=.88)
 g.save();g.translate(round(x),round(y));if(right)g.scale(-1,1)
 const sx=i%4*224,sy=floor(i/4)*192
 g.drawImage(art.heresy,sx,sy,224,192,-112,-192,224,192)
 if(!quiet){
   const u=beat(.39,.91)*(1-beat(1.35,2.1))
   g.globalCompositeOperation='lighter';g.globalAlpha=.34*u
   g.drawImage(art.heresy,sx,sy,224,192,-112,-192,224,192)
   g.globalAlpha=u
   glow(-6,-core,45,'#ff7414b8')
   for(let j=0;j<36;j++){
     const t=(age*1.35+j*.618)%1,d=age<.88?1-t:t
     const a=j*2.4+age,r=16+d*(40+j%58)
     g.globalAlpha=u*sin(PI*t)
     box(-6+cos(a)*r,-core+sin(a)*r,2,2+j%4,j%3?gold:'#ff4611')
   }
 }
 g.restore()
}
function eiraScene(){
 const fallen=mode==='dead'
 let i=fallen?8+[.28,.55,.81,1.02,1.37,1.61,1.82,Infinity].findIndex(end=>age<end):
   [.23,.4,.53,.65,1.07,2.47,2.69,Infinity].findIndex(end=>age<end)
 if(!fallen&&i===5&&age>1.43&&age<1.86)i=4
 g.save();g.translate(round(p.x),round(p.y))
 if(fallen&&p.leftFall)g.scale(-1,1)
 if(fallen){
   const fade=beat(.14,1.78)
   glow(0,-22,42*(1-fade),'#5cefff8a')
   if(!quiet)for(let j=0;j<20;j++){
     const u=clamp((age-.08-j*.031)/1.37,0,1)
     g.globalAlpha=sin(u*PI)*.85
     box(cos(j*8)*(7+31*u),-21+sin(j)*11-u*(28+j*2),1+j%2,2,ice)
   }
   g.globalAlpha=1
 }
 g.drawImage(fallen?art.salute:art.challenge,i%4*112,floor(i/4)*80,112,80,-56,-80,112,80)
 if(!fallen&&!quiet&&i===4&&age<1.07){
   const u=sin(PI*(age-.65)/.42)
   glow(33,-50,12*u,'#77fdffde');gem(33,-50,2*u,white)
 }
 g.restore()
}
function fallShade(){
 const u=beat(.02,1.52)
 g.save();g.globalAlpha=u
 box(-cv.width,-360,cv.width*2,720,'#06091b78')
 const grad=g.createRadialGradient(p.x,p.y-22,18,p.x,p.y-22,170)
 grad.addColorStop(0,'#00031100');grad.addColorStop(1,'#01030ee6')
 g.fillStyle=grad;g.fillRect(-cv.width,-360,cv.width*2,720);g.restore()
}

// The gauntlet curls twice while the greatsword stays on his shoulder.
function taunt(){
 const beatEnds=[1.21,1.34,1.49,1.76,1.91,2.04,2.15,2.26,2.37,2.46,2.58,2.72,Infinity]
 const i=[0,1,2,3,4,5,6,5,4,5,6,7,3][beatEnds.findIndex(t=>age<t)]
 const x=round(b.x),y=round(b.y)
 drawCorona(x,y-117,false)
 g.drawImage(art.taunt,i%4*224,floor(i/4)*192,224,192,x-112,y-192,224,192)
 if(!quiet){
   const u=beat(1.63,2.11)*(1-beat(2.44,2.89))
   glow(x-5,y-103,12+12*u,'#ff300586')
 }
}
