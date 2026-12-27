const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const heard=[]
const ctx=vm.createContext({assert,URLSearchParams,location:{search:''},heard,sound(k){heard.push(k)}})
vm.runInContext(fs.readFileSync(require.resolve('../combat.js'),'utf8'),ctx)
vm.runInContext(`
for(const near of [false,true])for(const heavy of [false,true]){
 start(true);p.x=180;b.x=near?238:480;p.y=b.y=222
 p.chain=.6;p.combo=heavy?3:0
 heard.length=0
 act('attack')
 for(let i=0;i<25;i++)tick(1/120)
 const events=heard.filter(k=>['cut','heavyCut','strike','crush'].includes(k))
 assert.equal(events.join(','),(heavy?'heavyCut':'cut')+(near?(heavy?',crush':',strike'):''))
}
`,ctx)
