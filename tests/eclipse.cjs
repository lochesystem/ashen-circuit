const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const ctx=vm.createContext({assert,URLSearchParams,location:{search:''},sound(){},music:{}})
for(const name of ['combat','motion','vesper'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../'+name+'.js'),'utf8'),ctx)
vm.runInContext(`
training=false
chosen=12
for(const right of [true,false]){
 start(true);phase=2
 b.x=320
 p.x=right?445:195
 wind(chosen)
 const frames=new Set()
 for(let j=0;j<300&&b.state!=='wait';j++){
   const q=pose()
   assert.equal(q.id,'eclipse')
   assert.equal(q.right,right)
   assert.equal(b.x,320)
   frames.add(q.i)
   if(b.state==='wind'){
     assert.ok(q.i<12)
     assert.equal(p.hp,100)
     assert.equal(casts.length,0)
   }
   tick(1/120)
   if(casts.length&&casts[0].age===0){
     assert.equal(pose().i,12)
     assert.ok(p.hp<100)
   }
 }
 assert.equal(frames.size,16)
 assert.ok(p.hp<100)
 wind(chosen)
 bossState('break',3)
 assert.notEqual(pose().id,'eclipse')
}
start(true)
assert.equal(casts.length,0)
`,ctx)
console.log('OK · 16 poses nas duas direções, contato, dano e interrupção')
