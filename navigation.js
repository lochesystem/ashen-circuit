'use strict'
// Logical actions, shared by controller, keyboard and pointer.
const options=['attack','train','eclipse','help','settings']
const panels={
 menu:[...options,'audio','screen'],
 help:['hearRoar','back','hearDie'],
 pause:['settings','fx','pause','back','screen'],
 result:['attack','back']
}
const defaults={menu:'attack',help:'back',pause:'pause',result:'attack'}
let panel='',selection='',homeSelection='attack',repeatAt=0,navHeld=''
function activePanel(){
 const next=paused?'pause':mode==='menu'||mode==='help'?mode:
  (mode==='dead'&&age>=defeatEnd||mode==='win'&&age>.53)?'result':''
 if(next!==panel){
  panel=next
  selection=next==='menu'?homeSelection:defaults[next]||''
 }
 return panel
}
function selectAction(k){
 if(k==='mute'||k==='enableAudio')k='audio'
 if(!panels[activePanel()]?.includes(k))return
 selection=k
 if(panel==='menu')homeSelection=k
}
function navigate(dx,dy){
 const items=panels[activePanel()]
 if(!items)return
 const i=items.indexOf(selection)
 if(panel==='menu'){
  if(dx)return selectAction(i<5?(i===4?'screen':'audio'):i===5?'help':'settings')
  if(i>=5)return selectAction(i===5?'screen':'audio')
  return selectAction(options[(i+dy+5)%5])
 }
 if(panel==='pause'){
  if(dy)return selectAction(items[(i+dy+items.length)%items.length])
  if(i===4)return selectAction('pause')
  return selectAction(items[(i+dx+4)%4])
 }
 selectAction(items[(i+(dy||dx)+items.length)%items.length])
}
function acceptSelection(){
 if(selection==='screen'){fullscreen(true);return}
 if(selection==='audio'){command(ac?.state==='running'?'mute':'enableAudio');return}
 command(selection)
}
function cancelPanel(){
 if(panel==='pause')command('pause')
 else if(panel==='help'||panel==='result')command('back')
 else if(panel==='menu')selectAction('attack')
}
const navKeys={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],
 ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]}
function panelKey(e){
 if(!activePanel())return false
 const k=e.code
 if(e.ctrlKey||e.metaKey||e.altKey||(!navKeys[k]&&!keys[k]&&!['NumpadEnter','KeyG','Backspace'].includes(k)))return false
 e.preventDefault()
 if(navKeys[k])navigate(...navKeys[k])
 else if(['Enter','NumpadEnter','Space','KeyJ'].includes(k))acceptSelection()
 else if(k==='Escape'||k==='Backspace')cancelPanel()
 else if(k==='KeyG')fullscreen(true)
 else if(panel==='menu'&&['KeyO','KeyH','KeyT','KeyV','KeyM'].includes(k))command(keys[k])
 else if(panel==='pause'&&['KeyO','KeyF','KeyM'].includes(k))command(keys[k])
 else if(panel==='help'&&['KeyK','KeyI'].includes(k))command(keys[k])
 return true
}
function padDirection(gp){
 const axis=i=>gp.axes[i]||0
 const pressed=i=>!!gp.buttons[i]?.pressed
 let x=+pressed(15)-pressed(14),y=+pressed(13)-pressed(12)
 // Some Android HID mappings report a hat instead of buttons 12–15.
 if(!x&&!y&&gp.mapping!=='standard'){
  const hat=axis(9)
  if(abs(hat)<=1&&abs(hat)>.08){
   const angle=round((hat+1)*3.5)*PI/4
   x=round(sin(angle));y=-round(cos(angle))
  }else if(gp.axes.length>=8&&(gp.buttons.length<16||abs(hat)>1)){
   x=axis(6);y=axis(7)
  }
 }
 if(!x&&!y){x=axis(0);y=axis(1)}
 if(max(abs(x),abs(y))<(navHeld ? .32 : .55))return [0,0]
 return abs(x)>abs(y)?[Math.sign(x),0]:[0,Math.sign(y)]
}
function padMenu(gp,dx,dy){
 const token=dx?'x'+dx:dy?'y'+dy:'',now=performance.now()
 if(!panel&&token)repeatAt=now+390
 if(panel&&token&&(token!==navHeld||now>=repeatAt)){
  pad=true;navigate(dx,dy)
  repeatAt=now+(token===navHeld?165:390)
 }
 navHeld=token
 if(!panel)return false
 const down=i=>gp.buttons[i]?.pressed&&!lastPad[i]
 if(down(1))cancelPanel()
 else if(down(9)&&panel==='pause')command('pause')
 else if(down(0)||down(2)||down(9))acceptSelection()
 else if(panel==='pause'&&down(3))command('settings')
 else if(panel==='menu'&&down(3))command('help')
 else if(panel==='help'&&(down(4)||down(5)))command(down(4)?'hearRoar':'hearDie')
 return true
}

// Android can expose an idle virtual device ahead of the physical pad.
let controllerIndex=-1
function activeController(){
 const pads=Array.from(navigator.getGamepads?.()||[]).filter(Boolean)
 const current=pads.find(gp=>gp.index===controllerIndex)
 const gp=pads.find(gp=>gp.buttons.some(b=>b.pressed))||
   pads.find(gp=>padDirection(gp).some(Boolean))||current||pads[0]
 if(gp&&gp!==current){
  controllerIndex=gp.index
  lastPad=[];navHeld=''
 }
 return gp
}
