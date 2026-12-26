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
function setup(id=0,frames=8){
 start(true)
 b.x=390;p.x=290;b.y=p.y=210
 ax=0;ay=1
 wind(id);b.rem=(frames-.1)/120
 act('dash');advance(frames)
}
// Distance from dash start to damage at 120 Hz.
for(const [steps,count,hp] of [[1,1,100],[10,1,100],[11,0,100],[16,0,100],[17,0,88]]){
 setup(0,steps)
 assert.equal(stats.dodges,count)
 assert.equal(p.hp,hp)
 assert.equal(p.e,15*count)
}
for(const id of [0,1,2,4,6,7,9,12]){
 setup(id)
 assert.equal(stats.dodges,1,moves[id][0])
 assert.ok(echo.some(e=>e.perfect))
 assert.equal(p.cd,0)
 assert.equal(stats.perfect,0)
 assert.equal(b.post,0)
 receive(true)
 assert.equal(stats.dodges,1)
 assert.equal(p.e,15)
}
setup(12)
const stamp=t
paused=true;advance(20);assert.equal(focus,.4);paused=false
advance(48)
assert.ok(focus<1e-9)
assert.ok(abs(t-stamp-.14)<1e-7)
setup()
act('attack');advance(1)
assert.equal(p.hit.counter,true)
advance(30);assert.equal(b.hp,cfg.life-98)
setup()
act('dash');advance(1)
assert.equal(p.cd,cfg.cd)
assert.equal(p.evade.used,false)
start(true)
assert.equal(focus,0)
assert.equal(stats.dodges,0)
p.inv=.4;receive(true);assert.equal(stats.dodges,0)
for(const wave of [true,false]){
 start(true);p.e=95;wind(0)
 shots.push({x:p.x-44,y:p.y,a:0,r:26,wave,speed:520,life:2})
 act('dash');advance(11)
 assert.equal(stats.dodges,1)
 assert.equal(p.e,100)
 assert.equal(shots.length,0)
}
for(const id of [3,10]){
 start(true);b.x=405;p.x=265;p.y=b.y;wind(id)
 while(b.state!=='travel'||dist(p,b)>92)tick(1/120)
 act('dash');advance(9)
 assert.equal(stats.dodges,1)
 assert.equal(b.state,'travel')
 assert.equal(b.repel,0)
}
start(true);wind(8)
while(b.state!=='travel'||b.rem>.06)tick(1/120)
act('dash');advance(10);assert.equal(stats.dodges,1)
start(true);wind(1);p.y=305;b.rem=.05;act('dash');advance(10)
assert.equal(stats.dodges,0)
`,realm,{timeout:3000})
console.log('OK · janela de esquiva, área, investida, projétil, onda, pausa, revide e recarga')
