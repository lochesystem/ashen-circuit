'use strict'
// Fixed outlines in the painting's 640x360 coordinate system. Cache each
// cutout at native resolution once, so the portraits can breathe independently.
function titleLayers(){
 function cut(paths){
  const c=document.createElement('canvas')
  c.width=1280;c.height=720
  const ctx=c.getContext('2d')
  ctx.scale(2,2)
  for(const path of paths){
   ctx.save()
   ctx.clip(new Path2D(path))
   ctx.drawImage(art.dawn,0,0,640,360)
   ctx.restore()
  }
  return c
 }
 art.knight=cut([
  'M342 119 Q365 81 412 85 L403 77 L392 69 L413 68 L442 75 L433 62 L458 68 L472 72 L480 79 L489 75 L495 56 L505 32 L514 42 L552 58 L557 103 L565 104 L565 116 Q595 88 601 119 Q618 117 640 153 L640 190 L621 191 L600 193 L581 191 L553 183 L517 197 L502 204 L504 164 L489 146 L472 133 L445 121 L405 110 L355 108 Z',
  'M484 77 L488 63 Q453 51 494 12 Q472 42 493 46 Q489 31 502 20 Q491 40 502 40 Q515 30 537 26 L540 7 L548 38 L558 57 Q580 65 574 34 Q604 72 564 79 L554 98 L551 115 L520 89 Z'
 ])
 art.duelist=cut([
  'M244 360 L260 340 L281 315 L276 314 L113 360 L106 360 L220 318 L236 311 L260 300 L265 299 Q267 285 280 286 Q279 271 295 264 Q306 253 320 263 L327 260 Q347 236 373 252 L373 236 L382 236 L378 225 L354 232 L348 226 L345 218 L339 216 L343 210 L336 207 L342 196 L338 191 L350 158 L418 157 L439 215 L442 232 L469 229 L499 239 L491 264 L505 282 L510 300 L508 362 L245 362 Z',
  'M320 169 L330 139 L347 137 Q363 115 388 116 Q417 118 438 135 L470 163 L476 179 L450 211 L434 222 L421 219 L388 233 L378 213 L350 177 L343 197 L330 229 Z'
 ])
 // Only illuminated hair strands survive in the outer margin.
 const locks=cut(['M294 210 L302 170 L333 134 L331 119 L362 108 L407 111 L447 125 L473 134 L503 164 L482 209 L456 229 L441 227 L417 210 L359 183 L358 218 L342 247 L301 239 L317 210 Z'])
 const c=locks.getContext('2d')
 // Browsers can deny pixel reads for file:// pages.
 let pix
 try{pix=c.getImageData(580,216,430,278)}
 catch{art.knight=null;return}
 const v=pix.data
 for(let i=0;i<v.length;i+=4){
  const lum=v[i]*.3+v[i+1]*.5+v[i+2]*.2
  v[i+3]*=clamp((lum-58)/44,0,1)
 }
 c.putImageData(pix,580,216)
 art.duelist.getContext('2d').drawImage(locks,0,0,640,360)
}
// Cross sections of a tapered fabric sheet. A travelling wave moves its
// centreline and a slower twist exposes alternate faces of the folds.
const silk=['#032637','#044051','#086272','#0a8e9c','#26b9c0','#65ece2','#b9fff4']
const velvet=['#190a19','#310817','#510b20','#74091c','#9e1025','#da2b33','#fc7740']
function pennant(t,colors,x,y,len,rise,breadth,amp,phase,tip=0){
 const strips=[[],[],[],[],[],[],[]],count=64,dir=Math.sign(len)
 const wind=3.08*t+phase+.53*sin(1.4*t)
 for(let i=0;i<=count;i++){
  const u=i/count,v=u*u
  const wave=wind-7.4*u
  const bend=sin(wave)+.24*sin(wave*2+.7)+.33*cos(2.03*t+phase-3*u)
  const roll=sin(wave-1.5)
  const fringe=sin(i*3.7+phase)*sin(i*.51+phase)
  const px=x+len*u-dir*v*(5+4*cos(wave))+tip*max(0,u-.68)*fringe*8
  const py=y+rise*u+amp*bend*u
  const spread=breadth*(.25+.75*sin(u*2.52))*(1+.31*roll)*(1-tip*v*v)
  const snags=max(0,u-.49)*tip
  const twist=dir*spread*.24*cos(wave)
  const edge=snags*(1.1*fringe+.42*cos(46*u))
  const fold=[-1+edge*.34,-.95+.034*roll+edge*.34,-.8+.15*roll+.06*fringe,-.43+.24*roll,.12+.38*roll,.71+edge*.45,1+edge]
  for(let j=0;j<7;j++)strips[j].push([px+fold[j]*twist,py+fold[j]*spread])
 }
 function band(a,b,fill){
  g.beginPath()
  for(let i=0;i<=count;i++)g.lineTo(...strips[a][i])
  for(let i=count;i>=0;i--)g.lineTo(...strips[b][i])
  g.fillStyle=fill;g.fill()
 }
 // Light sweeps over the ridges from the eclipse. Keep a few flat,
 // hard-edged facets to match the pixel shading on the armour.
 const ridge=g.createLinearGradient(x,y,x+len,y)
 for(let j=0;j<=8;j++){
  const q=sin(wind-j*.92)
  ridge.addColorStop(j/8,colors[q>.58?5:q>-.38?4:2])
 }
 band(0,6,colors[1])
 band(0,4,colors[2])
 band(0,3,colors[3])
 band(0,2,ridge)
 band(0,1,colors[5])
 band(4,5,colors[0])
 for(const j of [4,15,23,38,50]){
  if(sin(wind-j*.116)>.17){
   shape([strips[0][j-2],strips[1][j+4],strips[2][j+11],strips[1][j+1]],colors[5])
   shape([strips[2][j],strips[2][j+5],strips[3][j+11]],colors[4])
  }else{
   shape([strips[2][j],strips[3][j+9],strips[2][j+5]],colors[2])
   shape([strips[4][j-3],strips[3][j+3],strips[4][j+10]],colors[0])
  }
 }
 if(tip&&breadth>16){
  for(const j of [38,45,52,56]){
   const [ex,ey]=strips[6][j]
   shape([strips[5][j-2],[ex,ey],[ex+dir*(5+j%8),ey+4+4*sin(wind+j)],strips[6][j+3]],colors[2])
  }
 }
}
function cloak(t){
 // Inside of the mantle revealed as the two figures change depth.
 shape([[344,126],[394,88],[483,86],[620,162],[694,189],[694,378],[398,378]],'#100d19')
 pennant(t,velvet,526,164,-171,100,48,16,4)
 pennant(t,velvet,587,177,-146,70,27,16,3.2,1)
 pennant(t,velvet,544,159,154,90,55,13,3)
 pennant(t,velvet,471,122,-171,29,46,13,3.7,1)
 pennant(t,velvet,487,97,-242,101,29,31,4,1)
 pennant(t,velvet,463,93,-183,73,44,26,3.6,1)
 pennant(t,velvet,458,89,-205,35,31,29,3.2,1)
 pennant(t,velvet,458,95,-170,-10,18,22,2.9,1)
 pennant(t,velvet,424,93,-151,11,5,21,2.8,1)
 pennant(t,velvet,512,149,176,79,44,16,2)
}
function scarf(t){
 pennant(t,silk,440,254,230,-37,18,49,1.6,1)
 pennant(t,silk,483,249,151,-46,3,33,1.3,1)
 pennant(t,silk,429,246,258,58,49,25,.8)
 pennant(t,silk,432,243,261,27,19,39,.5)
 pennant(t,silk,445,239,181,39,4,30,.32,1)
}
