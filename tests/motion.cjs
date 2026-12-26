const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')
const realm = vm.createContext({assert, URLSearchParams,location:{search:''},music:{},sound(){}})
vm.runInContext(fs.readFileSync(path.join(__dirname,'../combat.js'),'utf8'),realm)
vm.runInContext(`
function stage(id){
 start(true)
 b.x=460;b.y=210;p.x=230;p.y=210
 wind(id)
}
stage(3)
while(b.state==='wind')tick(1/120)
assert.equal(b.state,'travel')
assert.equal(p.hp,100)
let frames=0
while(b.state==='travel'){
 const last=b.x
 tick(1/120)
 assert.ok(abs(b.x-last)<10)
 if(b.x>275)assert.equal(p.hp,100)
 frames++
}
assert.ok(frames>24)
assert.equal(stats.damage,12)
stage(3)
while(b.state!=='travel'||b.x>307)tick(1/120)
act('parry')
for(let j=0;j<15;j++)tick(1/120)
assert.equal(stats.perfect,1)
assert.equal(b.state,'recover')
stage(8)
for(let i=0;i<90;i++)tick(1/120)
assert.equal(p.hp,100)
assert.ok(b.x<460&&b.x>230)
for(let i=0;i<55;i++)tick(1/120)
assert.equal(stats.damage,22)
start(true)
p.x=b.x-78;p.y=b.y
const atStart={x:b.x,y:b.y}
for(let i=0;i<56;i++)tick(1/120)
assert.ok(dist(b,atStart)>38)
`,realm,{timeout:3000})
console.log('OK · movimentação próxima, avanço contínuo, parry em trânsito e pouso')
