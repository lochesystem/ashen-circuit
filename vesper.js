'use strict'
// Vesper's effects are sampled from the fixed combat clock. No gameplay RNG.
function stampFX(name,frame,x,y,w,h,a=0,opacity=1){
 if(frame<0||frame>=12||opacity<=0)return
 const im=art[name],sw=im.width/4,sh=im.height/3,n=floor(frame)
 g.save();g.translate(round(x),round(y));g.rotate(a);g.globalAlpha*=min(1,opacity)
 g.globalCompositeOperation='lighter'
 // The tall middle cels run off the sheet. For short eruptions, graft
 // the pointed crown of the rising flame over the open end.
 if(name==='flareFX'&&h<200&&n>=4&&n<=8){
   g.drawImage(im,sw*3,0,sw,sh*.42,-w/2,-h*.71,w,h*.42)
   g.drawImage(im,n%4*sw,floor(n/4)*sh+sh*.15,sw,sh*.85,-w/2,-h*.35,w,h*.85)
 }else g.drawImage(im,n%4*sw,floor(n/4)*sh,sw,sh,-w/2,-h/2,w,h)
 g.restore()
}
function fireLine(x,y,X,Y,w,tint='#ff5223'){
 line(x,y,X,Y,tint+'26',w*4.2)
 line(x,y,X,Y,tint+'ba',w*1.9)
 line(x,y,X,Y,'#ffe98e',w*.65)
}
function seal(x,y,r,t,alpha=1){
 g.save();g.globalAlpha*=alpha;g.translate(x,y);g.rotate(t)
 ring(0,0,r,'#ff4827',2);ring(0,0,r*.82,'#ffb854',1)
 for(let i=0;i<16;i++){
   g.rotate(PI/8);let d=r*.91
   ring(0,0,r*.96,'#ffd887',1,-.1,.1)
   line(d-3,0,d+2,-4,gold);line(d-3,0,d+2,4,gold)
   if(i%2===0){
     line(r*.82,0,r*.92,0,gold,2)
     line(r*.82,0,r*.82*cos(PI*.75),r*.82*sin(PI*.75),'#ff61276e')
     flare(r,0,0,i%4?5:10,white)
   }
 }
 g.restore()
}
function cinders(x,y,r,f,count=26,theta=0,sweep=TAU){
 for(let i=0;i<count;i++){
   let a=theta+sweep*(i/count-.5),q=(.62+.37*sin(i*75.74)),d=r*q*(1-(1-f)**3)
   let tx=x+cos(a)*d,ty=y+sin(a)*d*.69-45*sin(f*PI)*q
   line(tx,ty,tx-cos(a)*(1-f)*13,ty-sin(a)*(1-f)*7,i%3?gold:'#ff5623',1+i%2)
 }
}
// Branching scorch marks have stable vertices across frames.
function fracture(x,y,a,r,t,seed){
 let X=x,Y=y
 for(let j=1;j<=8;j++){
   const off=sin(j*17+seed*43)*r*.057,dist=r*j/8
   let u=x+cos(a)*dist-sin(a)*off,v=y+sin(a)*dist+cos(a)*off
   line(X,Y,u,v,'#150f1c',6-j*.51)
   if(t<.55)fireLine(X,Y,u,v,(1-t/.55)*(2.6-.2*j))
   if(j===4||j===6)line(u,v,u+cos(a+1)*17,v+sin(a+1)*17,t<.3?red:'#1b141f',1.5)
   X=u;Y=v
 }
}
function eclipseLanes(x){
 return [[-wing,x-185],[x-75,x+75],[x+185,640+wing]].map(([l,r])=>[max(l,-wing),min(r,640+wing)]).filter(([l,r])=>r>l)
}
function travelFX(){
 if(quiet||mode!=='play')return
 const {kind,a}=b
 if(b.state==='travel'&&kind==='rush'){
   const d=dist(b,b.from)
   g.save();g.translate(b.x,b.y-23);g.rotate(a)
   for(let j=0;j<9;j++){
     const v=sin(j*4)*23
     fireLine(-min(d,70+sin(j*73)*39),v,21,v*.45,j===0?5:1.2)
   }
   stampFX('arcFX',4,15,0,62,90,0,.9)
   g.restore();return
 }
 if(b.state==='travel'&&kind==='fall'){
   let lift=pose().air,t=1-b.rem/b.len
   for(let j=0;j<4;j++)fireLine(b.x+j*14-21,b.y-lift-14,b.x+j*14-21,b.y-lift-71-35*sin(j*3+t*6),1.6)
 }
}
function wakeFX(){
 if(quiet)return
 if(b.state==='travel'&&b.kind==='rush'){
   fireLine(b.from.x,b.from.y,b.x,b.y,4)
 }
 for(let o of casts){
   const {x,y,a,r,kind,step,target}=o,t=o.age
   g.save();g.globalAlpha=clamp(1-t/.91,0,1)
   if(kind==='line'||kind==='cross'){
     const cross=kind==='cross',ang=cross?(step?PI/4:-PI/4):a
     const X=cross?target.x:x,Y=cross?target.y:y
     fracture(X,Y,ang,r,t,2)
     if(cross)fracture(X,Y,ang+PI,r,t,4)
     g.translate(X,Y);g.rotate(ang)
     if(t<.34)fireLine(cross?-640:0,0,r,0,9*(1-t/.34),cross?'#ff174e':'#ff590d')
     for(let j=cross?-9:1;j<=9;j++){
       const d=j*(cross?48:r/10)
       line(d,0,d+sin(j*31)*24,cos(j*2)*22,t<.3?gold:'#301823',1.5)
     }
   }
   if(kind==='seal'||kind==='fall'||kind==='wave'){
     if(kind!=='wave')for(let j=0;j<11;j++)fracture(x,y,j*TAU/11,r*(.82+.17*sin(j*8)),t,j)
     if(kind==='seal')seal(x,y,r,time*.4)
     glow(x,y,kind==='wave'?84:r,'#fc3d1b88')
   }
   if(kind==='eclipse')for(let [l,h] of eclipseLanes(target.x)){
     const count=Math.ceil((h-l)/52),pitch=(h-l)/count
     for(let j=0;j<count;j++){
       const pos=l+pitch*(j+.5),seed=pos*.23
       fracture(pos,312,-PI/2,222+sin(seed)*27,t,j)
       // Anchor at the foot of the flame. Open cels overscan the viewport.
       const height=431+16*sin(seed),n=t*18.5+.62*(1+sin(seed))
       const width=min(143,pitch*2.75)
       stampFX('flareFX',n,pos,314-height*.408,width,height,0,1)
       stampFX('crashFX',t*23,pos,287,min(107,pitch*2),89,0,.9)
       if(t<.39)glow(pos,300,60,'#ff471588')
       for(let m=0;m<13;m++){
         const u=t*(1.1+.52*cos(m*17+seed)),v=sin(m*49+seed)
         const X=pos+v*pitch*.43+sin(seed+u*9)*4,Y=312-u*(176+110*sin(m*7))
         if(u<1)line(X,Y,X-v*3,Y+12*(1-u),m%3?gold:'#ff6424',m%2+1)
       }
     }
   }
   if(kind==='rush'){
     const end=o.end
     fireLine(x,y,end.x,end.y,3*(1-t/.91))
     for(let j=0;j<9;j++){
       let u=j/9
       stampFX('crashFX',t*23+j*.43,x+(end.x-x)*u,y+(end.y-y)*u-10,50,37,0,.75)
     }
   }
   g.restore()
 }
}
function strikesFX(){
 if(quiet)return
 for(let o of casts){
   let {kind,x,y,r,a,step,target,id,age:t}=o
   if(t>.72)continue
   g.save()
   if(kind==='arc'||kind==='shot'){
     const f=t/.405,heavy=id===6||id===7&&step===4||id===2&&step===2
     const angle=a+(id===7||id===2?(step%2?-.37:.31):0)
     let radius=kind==='shot'?76:r
     const sx=x+cos(a)*radius*.27,sy=y-26+sin(a)*radius*.27
     if(f<1){
       const combo=id===7||id===2
       const tint=id===7?'bloodFX':id===6?'sunFX':'arcFX'
       stampFX(tint,2+f*10,sx,sy,radius*(combo?1.44:1.56),radius*(combo?1.58:1.86),angle,.92)
       if(id===7&&step===4){
         stampFX('arcFX',1+f*11,sx,sy,radius*1.32,radius*1.71,a-.48,.87)
         flare(sx+cos(a)*r*.58,sy+sin(a)*r*.58,a,68*(1-f)**2,white)
       }
       if(id===6&&f<.53){
         for(let j=-2;j<=2;j++){
           let q=at(o,a+j*.56,r*.91)
           flare(q.x,q.y-26,time,24*(1-f*1.8),gold)
         }
       }
       if(heavy&&id!==7)stampFX('arcFX',f*12,sx,sy,radius*1.23,radius*1.43,angle-.3,.7)
       g.globalAlpha=(1-f)*.86
       cinders(x,y-23,radius*1.24,f,38,a,3.37)
       let hit=at(o,a,radius*.85);glow(hit.x,hit.y-24,76,'#ff6f226e')
       if(f<.5)flare(hit.x,hit.y-24,a,29*(1-2*f),white)
     }
   }
   if(kind==='fall'||kind==='seal'||kind==='wave'){
     let w=kind==='wave'?108:r*1.24
     stampFX('crashFX',t*21,x,y-w*.32,w*1.24,w)
     if(kind!=='wave'){
       for(let i=0;i<10;i++){
         let ang=i*TAU/10,d=r*(kind==='seal'?.84:.71)
         let X=x+cos(ang)*d,Y=y+sin(ang)*d
         let height=kind==='seal'?100+30*cos(ang*5):63
         stampFX(kind==='seal'?'flareFX':'crashFX',t*22-i%3,X,Y-height*.36,kind==='seal'?68:62,height,0,.79)
       }
     }
     if(t<.52){g.globalAlpha=1-t/.52;cinders(x,y,r*1.2,t/.52,40)}
   }
   if(kind==='line'||kind==='cross'){
     let cross=kind==='cross',ang=cross?(step?PI/4:-PI/4):a
     for(let j=cross?-8:1;j<=(cross?8:6);j++){
       let q=at(cross?target:o,ang,j*(cross?54:r/6))
       if(q.x<-40-wing||q.x>680+wing||q.y<30||q.y>390)continue
       let h=cross?73:70+abs(j)*11
       stampFX(cross?'crashFX':'flareFX',t*23-abs(j)*.41,q.x,q.y-h*.34,cross?91:70,h,0,.93)
     }
     if(cross&&t<.28){
       flare(target.x,target.y,ang,90*(1-t/.28),gold)
       flare(target.x,target.y,ang+PI/2,79*(1-t/.28),white)
     }
   }
   if(kind==='eclipse'){
     const X=x+(cos(a)>0?21:-21),f=min(1,t/.57)
     g.globalAlpha=1-f
     for(let j=0;j<8;j++)fracture(X,y,j*PI/8,88*(1-(1-f)**4),t,j)
     stampFX('crashFX',t*26+1,X,y-18,153,69)
     if(t<.12)flare(X,y,-.24,48*(1-t/.12),white)
     cinders(X,y,123,f,32)
     for(let j=0;j<18;j++){
       let u=sin(j*71),v=cos(j*35),dx=X+f*u*108,dy=y+f*v*32-(26+v*16)*sin(f*PI)
       box(dx,dy,3+j%4,3+j%3,'#211723');box(dx,dy,3+j%3,1,'#ffad48')
     }
   }
   if(kind==='rush'){
     stampFX('crashFX',t*28,o.end.x,o.end.y-32,117,92,a*.08,.88)
     stampFX(id===10?'bloodFX':'arcFX',t*27+2,o.end.x,o.end.y-27,112,153,a,.83)
   }
   g.restore()
 }
}
function missileFX(s){
 if(s.back){
   // Keep the leading point at the actual projectile position.
   const f=max(0,2-s.life),w=min(quiet?44:80,16+f*500),q=at(s,s.a,-w*.40)
   stampFX('reflectFX',floor(f*30)%12,q.x,q.y-20,w,min(quiet?30:51,w*.93),s.a)
   if(!quiet){
     glow(s.x,s.y-20,27,'#3beaff96')
     for(let i=0;i<7;i++){
       const k=(i*.617+f*3)%1
       const atTail=at(s,s.a,-k*w*.82)
       const v=at(atTail,s.a+PI/2,sin(k*7+i*3)*k*17)
       flare(v.x,v.y-20,s.a,4*(1-k),i%2?ice:gold)
     }
   }
   return
 }
 if(s.wave){
   if(quiet)return
   let radius=s.r
   ring(s.x,s.y,radius,'#ff472b45',17)
   for(let j=0;j<32;j++){
     let ang=TAU*j/32+time*.52
     let q=at(s,ang,radius)
     if(q.x<-30||q.x>670||q.y<-24||q.y>390)continue
     stampFX('crashFX',3+floor((j+time*17)%5),q.x,q.y,clamp(radius*.32,15,67),42,ang+PI/2,.83)
   }
   return
 }
 // The bright leading edge sits 90% across each cell. Keep it at the
 // collision point even while the fiery tail is growing out of the sword.
 const age=max(0,judgmentLife-s.life)
 const w=quiet?61:57+24*min(1,age/.13)
 const q=at(s,s.a,-w*.40)
 const frame=floor(age*30)%12
 if(!quiet){
   glow(s.x,s.y-20,24,'#ff861d87')
   glow(s.x,s.y+2,27,'#ff490532')
   for(let j=0;j<11;j++){
     const u=(j*.618+age*1.94)%1
     const tail=at(s,s.a,-w*(.29+u*.81))
     const point=at(tail,s.a+PI/2,(j%2?1:-1)*(3+11*u+6*sin(j*31+3*u)))
     box(point.x,point.y-20,1+2*(1-u),1+(1-u),j%3?'#ff7721cb':'#ffd886e5')
   }
 }
 stampFX('judgment',frame,q.x,q.y-20,w,quiet?56:75,s.a)
}

// Derive the two combo palettes once at load time, with no per-frame filters.
function palettes(){
 for(const id of ['bloodFX','sunFX']){
   const c=document.createElement('canvas')
   c.width=art.arcFX.width;c.height=art.arcFX.height
   const ctx=c.getContext('2d')
   ctx.drawImage(art.arcFX,0,0)
   try{
     let image=ctx.getImageData(0,0,c.width,c.height),v=image.data
     for(let k=0;k<v.length;k+=4){
       const r=v[k],m=v[k+1],b=v[k+2]
       if(id==='bloodFX'){
         v[k+1]=m*.13+b*.66
         v[k+2]=m*.31+b*.72
       }else{
         v[k+1]=r*.69+m*.35
         v[k+2]=m*.39+b*.73
       }
     }
     ctx.putImageData(image,0,0);art[id]=c
   }catch{art[id]=art.arcFX}
 }
}
