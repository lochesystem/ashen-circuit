const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const ctx=vm.createContext({assert,URLSearchParams,location:{search:''},sound(){}})
vm.runInContext(fs.readFileSync(require.resolve('../combat.js'),'utf8'),ctx)
vm.runInContext(`
const step=(n=1)=>{while(n--)tick(1/120)}
function stage(x=400,y=234,gap=-100){
 start(true);b.x=x;b.y=p.y=y;p.x=x+gap;p.e=100;wind(0)
}
for(const w of [0,80]){
 fitCombat(w)
 for(const x of [49-w,591+w,310])for(const y of [111,306]){
  stage(x,y,x<320?185:-185)
  shots=[{x:302,y:210,a:0,speed:167,life:3}]
  act('special');step()
  assert(nova);assert.equal(p.e,0)
  const still=JSON.stringify([time,t,age,b.rem,shots])
  step(25);act('pause');const s=nova.age;step(80);assert.equal(nova.age,s);act('pause')
  const losses=[]
  while(nova){
   assert.equal(JSON.stringify([time,t,age,b.rem,shots]),still)
   act('attack');act('special');act('dash')
   const hp=b.hp;step()
   if(hp!==b.hp)losses.push(hp-b.hp)
  }
  assert.deepEqual(losses,[55,55,55,55,55,55,210])
  assert.equal(stats.hits,7);assert.equal(b.hp,4860);assert.equal(p.hp,100)
  assert.equal(queue.length,0);assert.equal(b.post,36)
  assert(p.x>=31-w&&p.x<=609+w&&dist(p,b)>=100)
  step();assert(shots[0].x>302)
 }
}
fitCombat(0)
stage(390,220,-185.1);act('special');step(3)
assert(!nova);assert.equal(p.e,100);assert.equal(b.hp,cfg.life)
stage();p.e=99;act('special');step();assert(!nova)
stage();b.kind='fall';bossState('travel',.5);assert(!novaInRange())
stage();bossState('break',2);b.post=100;act('special');step(312)
assert.equal(b.state,'break');assert(b.rem>1.9);act('execute');step();assert(execution)
for(const [hp,end] of [[33,'win'],[3200,'change'],[4200,'play']]){
 stage();b.hp=hp;act('special');step(250)
 assert.equal(mode,'play');assert.equal(nova.hits,7)
 step(70);assert.equal(mode,end);assert(!nova)
}
training=true;stage();b.hp=50;act('special');step(314);assert.equal(b.hp,1)
stage();act('special');step();start(true);assert(!nova)
`,ctx,{timeout:3000})
console.log('OK · Nova, alcance, tempo parado, pausa, bordas, sete impactos, quebra, vitória, treino e reinício')
