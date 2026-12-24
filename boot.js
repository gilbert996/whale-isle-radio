"use strict";
function adjustMute(){
 
 audioDesk.unlock();prefs.muted=!prefs.muted;audioDesk.mute(prefs.muted);save();toolbar();
 if(page==='studio')paintMix();
 if(page==='home'&&!prefs.muted)audioDesk.switch({theme:.51,sea:.14});
 toast(prefs.muted?'声音已关闭':'声音已开启')
}
function start(){
 audioDesk.unlock();
 if(prefs.ended){studio();return}
 if(count()===4){readyAir();return}
 const isNew=!prefs.started;
 if(!isNew&&nearest(hz)>=0&&prefs.done[nearest(hz)])hz=data[prefs.done.indexOf(false)].hz;
 radio(-1,true)
}
async function full(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{toast('当前浏览器暂不支持全屏')}
}
const go={
 home,start,download:saveMix,preview:()=>{if(!audioDesk.active&&!prefs.muted){audioDesk.unlock();audioDesk.switch({theme:.51,sea:.14});toast('正在试听 · 岛屿主题曲')}else adjustMute()},help:instructions,journal,play:()=>puzzle(stage),retry:()=>puzzle(stage),memory:()=>memory(stage),next:getNext,air:readyAir,transmit,finish:finishStory,card,studio,
 radio:()=>radio(['memory','puzzle'].includes(page)?stage:-1,true),hide:()=>{document.body.classList.add('immersive');$('#quietMode').focus({preventScroll:true})},show:()=>document.body.classList.remove('immersive'),mute:adjustMute,close:closePopup,fullscreen:full
};
function escape(){
 if(document.body.classList.contains('immersive'))go.show();
 else if(['memory','puzzle','ready','studio'].includes(page))go.radio();
 else if(page==='film')go.finish();else if(page!=='home')go.home()
}
document.addEventListener('click',e=>{
  const el=e.target.closest('button,[data-act]');
  if(!el||el.disabled)return;
  const a=el.dataset.act;
  if(a!=='preview'&&a!=='mute'&&a!=='fullscreen'&&a!=='help'&&a!=='close')audioDesk.unlock();
  if(!el.classList.contains('chime')&&!['mute','hide','show'].includes(a))audioDesk.cue('click',.38);
  if(a&&go[a])go[a]();
  else if(el.dataset.preset!=null)selectStation(Number(el.dataset.preset));
  else if(el.dataset.visit!=null){
    let j=Number(el.dataset.visit);hz=data[j].hz;prefs.hz=hz;save();
    if(prefs.done[j])memory(j);else radio(j)
  }
});
popup.addEventListener('cancel',e=>{e.preventDefault();closePopup()});
popup.addEventListener('click',e=>{if(e.target===popup)closePopup()});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing||e.repeat||popup.open)return;
 let key=e.key.toLowerCase(),t=e.target;
 if(key==='escape'){escape();return}
 if(key==='m'){adjustMute();return}
 if(t.tagName==='INPUT')return;
 if(page==='radio'&&'1234'.includes(key)){selectStation(+key-1);return}
 if(key===' '&&!t.closest('button,[role=slider]')){
   e.preventDefault();
   if(page==='home')start();
   else if(page==='radio'){
    if(stage<0)getNext();else if(prefs.done[stage])memory(stage);else puzzle(stage)
   }else if(page==='studio')togglePlay()
 }
});
document.addEventListener('fullscreenchange',toolbar);
document.addEventListener('pointerdown',()=>{if(audioDesk.active&&audioDesk.state!=='running')audioDesk.unlock()},{passive:true});
audioDesk.mute(prefs.muted);home();
window.addEventListener('load',()=>setTimeout(()=>{if(!navigator.connection?.saveData)sky.init()},850));
