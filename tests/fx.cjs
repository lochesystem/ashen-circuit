const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const ctx=vm.createContext({assert,URLSearchParams,location:{search:''},sound(){},music:{}})
for(const name of ['combat','vesper'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../'+name+'.js'),'utf8'),ctx)
vm.runInContext(`
training=true
for(chosen=0;chosen<13;chosen++){
 start(true)
 wind(chosen)
 const seen=new Set()
 for(let j=0;j<1000;j++){
   tick(1/120)
   for(const c of casts){
     assert.equal(c.id,chosen)
     seen.add(c.step)
   }
   if(b.state==='recover')break
 }
 assert.equal(seen.size,moves[chosen].length-3,moves[chosen][0])
}
for(let x=31;x<=609;x+=17){
 p.x=x
 wind(12)
 const lanes=eclipseLanes(x)
 for(let i=0;i<=640;i++){
   assert.equal(lanes.some(([l,r])=>i>=l&&i<=r),inside({x:i,y:228})||[75,185].includes(Math.abs(x-i)))
 }
}
start(true)
assert.equal(casts.length,0)
`,ctx)
console.log('OK · 13 ataques, etapas dos combos, faixas do Eclipse e reinício')
