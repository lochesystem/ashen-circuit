const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const events = []
const ctx = vm.createContext({
  URLSearchParams,location:{search:''}, music:{}, sound(id){
    if(id==='roar'||id==='die')events.push(id)
  }
})
vm.runInContext(fs.readFileSync(require.resolve('../combat.js'),'utf8'),ctx)
vm.runInContext(`
 start(true)
 wind(1)
 for(let i=0;i<125;i++)tick(1/120)
 damage(2800,0)
 paused=true
 for(let i=0;i<200;i++)tick(1/120)
`,ctx)
assert.deepEqual(events,['die'])
vm.runInContext('paused=false;for(let i=0;i<300;i++)tick(1/120)',ctx)
assert.deepEqual(events,['die','roar'])
console.log('OK · Guilhotina, pausa e rugido da segunda fase')
const all=[]
ctx.sound=id=>all.push(id)
for(let i=0;i<13;i++){
 const cue=vm.runInContext(`start(true);wind(${i});for(let j=0;j<190;j++)tick(1/120);attackVoices[${i}]`,ctx)
 assert(all.includes(cue),'Voz do padrão '+i)
 all.length=0
}
vm.runInContext(`
 start(true)
 damage(20,0)
 damage(10,150)
 beginExecution()
 for(let j=0;j<375;j++)tick(1/120)
`,ctx)
assert.deepEqual(all.filter(id=>['pain','groan','stab0','stab1','stab2','enough'].includes(id)),
 ['pain','groan','stab0','stab1','stab2','enough'])
console.log('OK · 13 ataques, dor, quebra, estocadas e arremesso')
