const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const ctx=vm.createContext({assert,URLSearchParams,location:{search:''},sound(){},performance:{now:()=>0}})
for(const file of ['combat','navigation'])vm.runInContext(fs.readFileSync(require.resolve('../'+file+'.js'),'utf8'),ctx)
vm.runInContext(`
let lastPad=[],pad=false
function command(k){act(k)}
const gp={index:1,mapping:'standard',buttons:Array.from({length:17},()=>({pressed:false})),axes:[0,0]}
const navigator={getGamepads:()=>[{...gp,index:0,buttons:[],axes:[0,0]},gp]}
function press(i){
 gp.buttons[i].pressed=true
 assert.equal(activeController(),gp)
 activePanel();padMenu(gp,...padDirection(gp))
 gp.buttons[i].pressed=false
 activePanel();padMenu(gp,0,0)
}
press(13);press(13);press(13)
assert.equal(selection,'help')
press(0)
assert.equal(selection,'back')
press(14);assert.equal(selection,'hearRoar')
press(1);assert.equal(selection,'help')
press(13);assert.equal(selection,'settings')
press(13);assert.equal(selection,'attack')
start(true);act('pause');activePanel()
assert.equal(selection,'pause')
press(14);assert.equal(selection,'fx')
press(14);assert.equal(selection,'settings')
press(1);assert.equal(paused,false)
for(const state of ['win','dead']){
 mode=state;age=3;activePanel()
 assert.equal(selection,'attack')
 press(13);assert.equal(selection,'back')
 press(12);press(0)
 assert.equal(mode,'play')
}
gp.axes=[-.8,.12];assert.deepEqual(padDirection(gp),[-1,0])
gp.axes=[.1,-.9];assert.deepEqual(padDirection(gp),[0,-1])
gp.mapping='';gp.axes[9]=1/7
assert.deepEqual(padDirection(gp),[0,1])
gp.axes[9]=1.28;gp.axes[1]=0;gp.axes[6]=1
assert.deepEqual(padDirection(gp),[1,0])
`,ctx)
