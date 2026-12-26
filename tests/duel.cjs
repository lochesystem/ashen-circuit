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
assert.deepEqual([.084,.085,.179,.18].map(defend),[2,1,1,0])
for(const [delay,grade] of [[.05,2],[.11,1],[.21,0]]) {
  start(true)
  p.x=b.x-95;p.y=b.y+10
  wind(0)
  b.rem=delay
  act('parry')
  advance(35)
  assert.equal(stats.perfect,Number(grade===2))
  assert.equal(stats.parry,Number(grade===1))
  assert.equal(p.hp,grade?100:88)
}
training=true
for(chosen=0;chosen<moves.length;chosen++){
  start(true)
  advance(460)
  assert.equal(b.id,chosen)
  assert.ok(Number.isFinite(b.x+p.y))
}
training=false
start(true)
damage(2500,0)
assert.equal(mode,'change')
advance(300)
assert.equal(phase,2)
assert.equal(mode,'play')
damage(1,125)
assert.equal(b.state,'break')
p.x=b.x-74;p.y=b.y+25
act('execute')
advance(20)
assert.equal(stats.exec,1)
advance(350)
assert.equal(execution,null)
assert.equal(b.hp,cfg.life-2500-1-295)
damage(6000,0)
assert.equal(mode,'win')
start(true)
for(let i=0;i<10;i++){p.inv=0;receive()}
assert.equal(mode,'dead')
start(true)
assert.equal(p.hp,100)
assert.equal(shots.length,0)
`,realm)
console.log('OK · 13 padrões, defesa, transição, execução, vitória, derrota e reinício')
