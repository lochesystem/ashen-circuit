const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const ctx=vm.createContext({assert,URLSearchParams,location:{search:''},sound(){},music:{}})
for(const name of ['combat'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../'+name+'.js'),'utf8'),ctx)
vm.runInContext(`
for(const [x,y] of [[1,0],[1,1],[0,-1],[-1,1],[.5,0]]){
 start(true);p.y=200
 ax=x;ay=y
 const expected=197*.5*Math.min(1,Math.hypot(x,y))
 for(let i=0;i<60;i++)player(1/120)
 assert.ok(Math.abs(Math.hypot(p.x-225,p.y-200)-expected)<1e-6)
 assert.ok(Math.abs(p.stride-expected%56)<1e-6)
 const before=p.stride
 ax=ay=0
 player(1/120)
 assert.equal(p.walk,0)
 assert.equal(before,p.stride)
}
start(true)
ax=1;ay=0;player(1/120)
for(let i=0;i<20;i++){
 ax=i%2?.04:-.04;ay=-1;player(1/120)
 assert.equal(p.faceRight,true)
 assert.equal(p.runRow,8)
}
p.x=609;ax=1;ay=0;player(1/120)
assert.equal(p.walk,0)
`,ctx)
console.log('OK · deslocamento e passada, analógico parcial, diagonal, parede e direção vertical')
