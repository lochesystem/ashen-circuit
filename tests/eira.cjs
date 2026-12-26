const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const ctx=vm.createContext({assert,URLSearchParams,location:{search:''},sound(){},music:{}})
for(const name of ['combat','vesper','motion'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../'+name+'.js'),'utf8'),ctx)
vm.runInContext(`
for(const count of [30,77,78,210]){
 start(true)
 held.heavy=true
 act('heavy')
 bossState("break",3);for(let i=0;i<count;i++)tick(1/120)
 assert.equal(p.hit,null)
 assert.equal(p.charge>=cfg.charge,count>=78)
 held.heavy=false;player(1/120)
 assert.equal(p.hit.charged,count>=78)
 assert.equal(p.hit.dmg,count>=78?86:30)
 assert.equal(p.charge,0)
}
for(const id of [0,1,2,3,4,5,6,7,8,9,10,11,12]){
 start(true);wind(id)
 while(b.state==='wind'){
   assert.equal(b.x,b.origin.x)
   assert.equal(b.y,b.origin.y)
   tick(1/120)
 }
}
for(const extra of [80,128]){
 fitCombat(extra)
 for(const sign of [-1,1]){
   start(true)
   move(p,sign>0?0:PI,1100);move(b,sign>0?0:PI,1100)
   assert.equal(p.x,320+sign*(289+extra))
   assert.equal(b.x,320+sign*(271+extra))
   wind(12)
   for(let x=-extra;x<=640+extra;x++)assert.equal(eclipseLanes(p.x).some(([l,r])=>x>=l&&x<=r),inside({x,y:200})||[75,185].includes(abs(x-p.x)))
 }
}
fitCombat(0)
assert.ok(p.x<=609&&b.x<=591)
for(let index=0;index<4;index++){
 const h={age:0,total:.24,index,wind:.085}
 const frames=new Set()
 for(let j=0;j<29;j++){h.age=j/120;frames.add(swordPose(h).i)}
 assert.ok(frames.size>=8)
}
`,ctx,{timeout:3000})
console.log('OK · carga e soltura, preparação dos 13 ataques, limites largos e poses do combo')
