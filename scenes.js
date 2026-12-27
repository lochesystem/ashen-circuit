'use strict'
function beat(a,b){
 const t=clamp((age-a)/(b-a),0,1)
 return t*t*(3-2*t)
}
function sceneCamera(){
 let z=1,x=320,y=180
 if(mode==='intro'){
   const pan=beat(.86,2.42),wide=beat(2.34,introEnd)
   z=1+(quiet?.33:1.15)*(1-wide)*(1-.37*pan)
   x=320+(-90+157*pan)*(1-wide)
   y=180+(41-64*pan)*(1-wide)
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
 const opening=mode==='intro'
 const i=opening?(age<1.58?0:age<1.72?1:age<2.19?2:age<2.38?1:0):
  [.12,.23,.31,.46,.59,.7,.85,.95,1.08,1.17,1.29,1.39,1.52,1.66,1.81,Infinity].findIndex(end=>age<end)
 const right=!opening&&b.x<p.x
 const core=[103,91,77,67,77,86,102,115,112,111,108,104,91,88,97,112][i]
 const x=b.x,y=b.y
 drawCorona(x,y-core-16,!opening&&age>=.88)
 g.save();g.translate(round(x),round(y));if(right)g.scale(-1,1)
 const sx=i%4*224,sy=floor(i/4)*192
 g.drawImage(art.heresy,sx,sy,224,192,-112,-192,224,192)
 if(!opening&&!quiet){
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
 const i=fallen?8+[.28,.55,.81,1.02,1.37,1.61,1.82,Infinity].findIndex(end=>age<end):
   [.25,.42,.55,.93,1.08,1.58,1.79,Infinity].findIndex(end=>age<end)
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
 g.drawImage(art.salute,i%4*112,floor(i/4)*80,112,80,-56,-80,112,80)
 if(!fallen&&!quiet&&i===3){
   const u=sin(PI*(age-.55)/.38)
   glow(6,-59,12*u,'#77fdffde');gem(6,-59,2*u,white)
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
