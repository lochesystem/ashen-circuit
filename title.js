'use strict'
// Coordinates follow the original 640 × 360 painting. All movement is
// confined to the illustration. Navigation and type stay on the UI grid.
function titleWind(t){
 const gust=sin(1.65*t)+.38*sin(3.2*t)
 // Each strip has a pinned root. A gust travels along its length, then
 // curls the free tip. The lit edge follows the upper contour.
 function strip(x,y,length,rise,width,wave,phase,base,light){
  const upper=[],lower=[],edge=[]
  for(let j=0;j<=24;j++){
   const u=j/24,q=t*3.5-u*5+phase
   const f=sin(q)+.32*sin(2*q+t)+.26*gust
   const px=x+u*length-2*u*u*sin(q)
   const py=y+rise*u+wave*u*f
   const w=width*(1-u)*(.47+.82*sin(PI*u))*(1+.25*cos(q))
   upper.push([px,py-w])
   edge.push([px,py-w*.54+.24])
   lower.push([px,py+w])
  }
  shape(upper.concat(lower.reverse()),base)
  shape(upper.concat(edge.reverse()),light)
 }
 // Silver flyaways, with different lengths and inertia.
 strip(397,143,94,32,6,11,1.9,'#8f809a','#d9cfdb')
 strip(419,167,60,35,5,10,1.72,'#706b83','#aca4b8')
 strip(393,132,81,12,2.1,8,1.55,'#c1b6c4','#fff5dc')
 strip(425,155,73,18,2.8,9,1.3,'#a59aaa','#ffe4d8')
 strip(439,166,50,27,2,5,2,'#746f86','#dbcbd3')
 strip(433,176,40,28,1.5,3,3,'#595870','#a9a9be')
 strip(326,159,-23,42,1.05,3,.3,'#d2b6ad','#fff0d2')
}
function titleBlink(t){
 const cycle=t%9.8
 const elapsed=cycle>=7.85?cycle-7.85:cycle-2.45
 if(elapsed<0||elapsed>=.225)return
 const f=min(1,elapsed/.075,(.225-elapsed)/.116)
 const lid=186.5-5.5*(1-f)
 g.save()
 g.beginPath();g.moveTo(350,178);g.lineTo(367,173);g.lineTo(367,lid-5)
 g.quadraticCurveTo(357,lid+3*f,351,lid+2);g.clip()
 const skin=g.createLinearGradient(352,177,356,189)
 skin.addColorStop(0,'#a5747a');skin.addColorStop(1,'#daaba6')
 g.fillStyle=skin;g.fillRect(349,172,20,20)
 g.restore()
 g.beginPath();g.moveTo(351,lid+2);g.quadraticCurveTo(357,lid+3*f,367,lid-5)
 g.strokeStyle='#281422';g.lineWidth=1.5;g.stroke()
}
function titleSpark(x,y,r,color){
 glow(x,y,r*2.4,color)
 shape([[x-r,y],[x-.8,y-.65],[x,y-r*.66],[x+.8,y-.65],[x+r,y],[x+.8,y+.65],[x,y+r*.66],[x-.8,y+.65]],'#fffdeb')
}
function eclipseSky(t){
 g.save();g.globalCompositeOperation='lighter'
 const intensity=.5+.5*sin(t*2.4)
 g.globalAlpha=.38+.25*intensity
 glow(447,28,48,'#ff4d1399');glow(572,29,52,'#ff420e99')
 // Short, curling tongues of plasma grow on the exposed solar limb.
 for(let j=0;j<68;j++){
  const v=(t*(.68+.14*(j%4))+j*.618)%1
  const a=j%2?-2.92+(j%19)*.044:-1.04+(j%17)*.06
  const c=cos(a),s=sin(a),x=505+c*65,y=58+s*62
  const h=sin(v*PI)*(5+j%17),bend=4*sin(j+t*5)
  g.globalAlpha=.72*sin(v*PI)
  shape([[x-s*3,y+c*3],[x+c*h*.5-s*bend,y+s*h*.5+c*bend],[x+c*h+s*bend,y+s*h-c*bend],[x+c*h*.45+s*2,y+s*h*.45-c*2],[x+s*2,y-c*2]],j%3?'#fe681b':'#ffbd34')
 }
 g.restore()
}
function visor(t){
 g.save();g.globalCompositeOperation='lighter'
 const glare=(.5+.5*cos(t*1.76))**6
 g.globalAlpha=.4+.6*glare
 glow(541,73,21+glare*19,'#ff2104a8')
 if(glare>.005){
  g.globalAlpha=glare*.68
  shape([[485,73],[541,72],[595,73],[541,74]],'#ff4416')
  titleSpark(541,73,6,'#ff3902ce')
 }
 g.restore()
}
function titleEmbers(t){
 g.save();g.globalCompositeOperation='lighter'
 for(let j=0;j<96;j++){
  const u=(j*.618034+t*(.085+.015*(j%6)))%1
  const near=j%9===0
  const x=213+(j*131)%432+u*53+13*sin(6*u+j)+6*sin(11*u+j)
  const y=385-420*u+11*cos(j+7*u)
  if(x<248||x>641||x>325&&x<413&&y>148&&y<244)continue
  g.globalAlpha=sin(u*PI)*(.52+.36*sin(14*u+j)**2)
  const r=near?2.4:1
  if(near)glow(x,y,9,'#ff5107ad')
  shape([[x-r,y+r],[x,y-1],[x+r*1.4,y-r],[x+.6,y+.6]],j%3?'#ff6423':'#ffd192')
 }
 g.restore()
}
function titleLight(t){
 const u=((t+1.25)%5.6)/1.22
 if(u<1){
  const x=261-147*u,y=309+50*u
  g.save();g.globalAlpha=sin(PI*u)
  titleSpark(x,y,9,'#4ebaffcc')
  g.restore()
 }
 const glint=(.5+.5*cos(t*2.4-1.6))**9
 if(glint>.03){
  g.save();g.globalAlpha=.64*glint
  glow(357,184,6,'#1bf7feb0')
  box(357,183,1,1,'#ffffff')
  g.restore()
 }
}
function livingTitle(x,y,w,h){
 const t=time,breath=sin(t*2.3),push=(1-clamp(t/1.48,0,1))**3
 g.save();g.translate(x,y);g.scale(w/640,h/360)
 g.beginPath();g.rect(0,0,640,360);g.clip()
 g.imageSmoothingEnabled=true
 // Push in to the duel, then settle into a slow track across the hall.
 const z=1.009+.09*push+.01*(1-cos(t*.85))
 g.translate(422,148);g.scale(z,z);g.translate(-422,-148)
 g.drawImage(art.choir,0,0,640,360)
 eclipseSky(t)
 shade(156,0,250,360,'#030716da','#0a0a1900')
 g.save()
 g.translate(5*cos(.76*t)+10*push,2.7*sin(t*1.61))
 cloak(t)
 glow(450,173,88,'#160e22ce')
 g.drawImage(art.knight,0,0,640,360)
 visor(t)
 g.restore()
 titleEmbers(t)
 g.save()
 g.translate(-5*cos(.76*t)-10*push,-2.8*breath+5*push)
 scarf(t)
 g.drawImage(art.duelist,0,0,640,360)
 titleWind(t)
 g.save();g.globalCompositeOperation="lighter";g.globalAlpha=.18+.22*(.5+.5*sin(t*2.4))
 glow(390,120,56,"#ff944e99");glow(470,175,34,"#ff5a2a65");g.restore()
 titleBlink(t)
 const charge=(.5+.5*sin(1.43*t))**4
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.2+.74*charge
 glow(235,320,60,'#269aff60')
 line(117,359,259,309,'#80eaff',1)
 for(let i=0;i<14;i++){
  const v=(t*.83+i*.618)%1,px=163+i*7+8*v
  g.globalAlpha=sin(PI*v)*charge
  gem(px,345-i*2.6-v*(11+i%6*6),i%3?1:1.8,ice)
 }
 g.restore()
 titleLight(t)
 pennant(t,silk,365,393,337,-77,41,41,3.3)
 pennant(t,silk,377,380,315,-93,10,40,3.24)
 g.restore()
 g.save();g.globalCompositeOperation='lighter'
 for(let j=0;j<42;j++){
  const v=(t*(.12+j%6*.023)+j*.618)%1
  const px=260+(j*97)%383+v*52+sin(7*v+j)*14,py=390-435*v
  if(px>313&&px<440&&py>130&&py<241)continue
  g.globalAlpha=sin(PI*v)*.8
  const size=j%6===0?2.6:1
  if(size>1)glow(px,py,14,'#ff45098b')
  shape([[px-1,py+size],[px,py-size],[px+size*1.6,py-size*1.7],[px+1,py]],j%3?'#ff6a1a':'#ffd993')
 }
 g.restore()
 g.restore()
}
