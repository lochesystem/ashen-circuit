const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const path = require('node:path')
const realm = vm.createContext({
  assert, URLSearchParams, location: {search:''}, music: {}, sound() {}
})
vm.runInContext(fs.readFileSync(path.join(__dirname,'../combat.js'),'utf8'), realm)
vm.runInContext(`
const advance = frames => { for(let i=0;i<frames;i++) tick(1/120) }
for(const extra of [0,80]){
 fitCombat(extra)
 for(const x of [49-wing,320,591+wing])for(const y of [111,306]){
   start(true);b.x=x;b.y=y;p.x=x+(x>320?-76:76);p.y=y
   bossState('break',3);act('execute');advance(1)
   assert.equal(b.state,'execution');assert.equal(stats.exec,1)
   act('pause');advance(50);assert.equal(execution.age,0);act('pause')
   const hp=b.hp
   const losses=[]
   while(execution){
     act('execute');act('attack');act('dash')
     const last=b.hp
     advance(1)
     if(last!==b.hp)losses.push(last-b.hp)
   }
   assert.deepEqual(losses,[65,85,145])
   assert.equal(p.hp,100);assert.equal(b.hp,hp-295)
   assert.equal(stats.exec,1);assert.equal(queue.length,0)
   assert.ok(p.x>=31-wing&&p.x<=609+wing&&p.y>=95&&p.y<=313)
   assert.ok(dist(p,b)>160)
   assert.equal(b.state,'wait')
 }
}
for(const [hp,result] of [[290,'win'],[3100,'change'],[4100,'play']]){
 start(true);b.hp=hp;p.x=b.x-75;p.y=b.y;bossState('break',3)
 act('execute');advance(230)
 assert.equal(mode,'play');assert.equal(execution.hits,3)
 advance(130);assert.equal(mode,result)
 assert.equal(execution,null)
}
start(true);bossState('break',3);act('execute');advance(2);assert.equal(stats.exec,0)
training=true;start(true);b.hp=50;p.x=b.x-80;p.y=b.y;bossState('break',3)
act('execute');advance(360);assert.equal(b.hp,1);assert.equal(mode,'play')
`,realm,{timeout:3000})
console.log('OK · execução, 3 estocadas, arremesso, bordas, pausa, treino, mudança de fase e vitória')
