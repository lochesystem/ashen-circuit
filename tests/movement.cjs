// Uso: node tests/movement.cjs [caminho para combat.js]
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const file=process.argv[2]||path.join(__dirname,'../combat.js')
let ctx=vm.createContext({URLSearchParams,location:{search:'?god=1'},sound(){},music:{}})
const runs=vm.runInContext(fs.readFileSync(file,'utf8')+`
 Array.from({length:40},(_,run)=>{
 let seed=run*13+19
 Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 start(true)
 b.x=390;b.y=202;p.x=306;p.y=202
 let moved=0
 for(let i=0;i<100;i++){
   let prev={...b}
   for(let j=0;j<12;j++)tick(1/120)
   if(dist(prev,b)>1)moved++
 }
 return moved
 })`,ctx)
console.log('40 simulações de 10 s, Eira sem comandos e invulnerável. Percentual médio dos intervalos de 100 ms com deslocamento de Vesper superior a 1 px:',runs.reduce((a,b)=>a+b)/runs.length)
