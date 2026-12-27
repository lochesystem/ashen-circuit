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
 // Torn ends of Vesper's cape against the cathedral.
 strip(331,76,-61,13,4,6,1,'#5e0a21','#b0102a')
 strip(310,95,-74,40,5,10,.5,'#53071d','#920728')
 strip(291,147,-48,53,3,8,3,'#420a1a','#811129')
 // Silver flyaways, with different lengths and inertia.
 strip(425,155,73,18,2.8,6,1.3,'#a59aaa','#ffe4d8')
 strip(439,166,50,27,2,5,2,'#746f86','#dbcbd3')
 strip(433,176,40,28,1.5,3,3,'#595870','#a9a9be')
 strip(326,159,-23,42,1.05,3,.3,'#d2b6ad','#fff0d2')
 // Wind catches both tails of the turquoise scarf.
 strip(526,248,123,-56,7,12,1.9,'#0b6977','#4ad7d5')
 strip(553,225,90,-31,3,9,2.2,'#169eaa','#79f2ed')
 strip(462,237,116,29,3,8,.1,'#0a525f','#45bdc7')
 strip(491,340,166,-48,13,14,1.4,'#075868','#24acb7')
 strip(448,329,197,-28,4,11,1.7,'#0d7e8c','#53d6d3')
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
 for(let j=0;j<48;j++){
  const v=(t*(.68+.14*(j%4))+j*.618)%1
  const a=j%2?-2.92+(j%19)*.044:-1.04+(j%17)*.06
  const c=cos(a),s=sin(a),x=507+c*72,y=68+s*72
  const h=sin(v*PI)*(4+j%11),bend=4*sin(j+t*5)
  g.globalAlpha=.72*sin(v*PI)
  shape([[x-s*3,y+c*3],[x+c*h*.5-s*bend,y+s*h*.5+c*bend],[x+c*h+s*bend,y+s*h-c*bend],[x+c*h*.45+s*2,y+s*h*.45-c*2],[x+s*2,y-c*2]],j%3?'#fe681b':'#ffbd34')
 }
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
 g.save();g.translate(x,y);g.scale(w/640,h/360)
 eclipseSky(time)
 titleWind(time)
 titleBlink(time)
 titleEmbers(time)
 titleLight(time)
 g.restore()
}
