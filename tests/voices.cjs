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
