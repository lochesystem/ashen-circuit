const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const ctx=vm.createContext({assert,URLSearchParams,location:{search:''},sound(){}})
vm.runInContext(fs.readFileSync(require.resolve('../combat.js'),'utf8'),ctx)
vm.runInContext(`
for(const side of [-1,1])for(const stage of [1,2])for(const defend of [true,false]){
 start(true);phase=stage
 b.x=320+side*160;p.x=320-side*160;p.y=b.y=222
 wind(5)
 assert.equal(b.rem,.63*(stage===2?.93:1))
 while(!shots.length)tick(1/120)
 const shot=shots[0]
 assert.equal(shot.speed,384)
 assert(Math.abs(judgmentLife*shot.speed-680)<.001)
 let steps=1
 while(shot.life>0&&!shot.back&&steps<130){
  if(defend&&dist(shot,p)<35&&p.guard>.5)act('parry')
  tick(1/120);steps++
 }
 assert.equal(steps,95)
 if(defend){
  assert(shot.back);assert.equal(shot.speed,460)
  assert.equal(stats.perfect,1);assert.equal(p.hp,100)
 }else assert.equal(p.hp,stage===1?88:85)
}
`,ctx,{timeout:2000})
console.log('OK · Lâmina do Juízo, tempo de voo, alcance, dano, parry e reflexão nas duas fases')
