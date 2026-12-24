'use strict';
/* The audio engine plays pre-recorded tracks. Only the recording levels are automated. */
const audioDesk=(()=>{
 let ctx,main,ready=false,muted=false,failed=false,desired={},fade=0.45,revision=0;
 const clips={},tracks={},files={};
 for(const k of [...keys,'tune','click','bell'])files[k]='assets/'+k+'.mp3';
 function fail(){
   if(!failed){failed=true;toast('音频暂时无法播放，画面提示仍然可用');}
 }
 async function load(k) {
   if(!ctx)return;
   if(!clips[k])clips[k]=(async()=>{
    let r=await fetch(files[k]);
    if(!r.ok)throw Error('Track '+k);
    return ctx.decodeAudioData(await r.arrayBuffer());
   })().catch(()=>{delete clips[k];fail()});
   return clips[k];
 }
 function change(g,val,d){
   let now=ctx.currentTime;
   if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(now);
   else {let x=g.value;g.cancelScheduledValues(now);g.setValueAtTime(x,now)}
   g.linearRampToValueAtTime(val,now+Math.max(.015,d));
 }
 function unlock(){
  if(!ctx)try{
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    const protect=ctx.createDynamicsCompressor();
    protect.threshold.value=-10;protect.ratio.value=6;protect.knee.value=10;
    main=ctx.createGain();main.gain.value=muted?0:.87;
    main.connect(protect);protect.connect(ctx.destination);
    load('click');load('bell');load('theme');load('tune');ready=true;sync();
  }catch(e){fail();return}
  if(ctx.state!=='running'&&ctx.state!=='closed')ctx.resume().catch(fail);
 }
 function play(k,v,len,loop){
  if(!ready)return;
  let start=performance.now();
  load(k).then(clip=>{
   if(!clip)return;
   if(!loop&&(muted||performance.now()-start>330))return;
   if(loop&&(!desired[k]||tracks[k]))return;
   let src=ctx.createBufferSource(),gain=ctx.createGain();
   src.buffer=clip;src.loop=loop;src.connect(gain);gain.connect(main);
   gain.gain.value=loop?0:v;
   if(loop){
    tracks[k]={src,gain};change(gain.gain,desired[k],Math.max(.13,len));
   }
   src.onended=()=>{gain.disconnect();src.disconnect()};src.start();
  }).catch(fail);
 }
 function sync(){
  if(!ready)return;
  const id=++revision;
  for(const k of new Set([...Object.keys(tracks),...Object.keys(desired)])){
   let t=tracks[k],val=desired[k]||0;
   if(t){change(t.gain.gain,val,fade)}
   else if(val)play(k,val,fade,true);
  }
  setTimeout(()=>{
   if(id!==revision)return;
   for(const [k,t] of Object.entries(tracks))if(!desired[k]){
    try{t.src.stop()}catch{}
    delete tracks[k];
   }
  },(fade+.12)*1000);
 }
 return {
  unlock,
  switch(val,duration=.56){desired={...val};fade=duration;sync()},
  cue(k,v=.55){if(ready&&!muted)play(k,v,0,false)},
  mute(x){muted=!!x;if(main)change(main.gain,muted?0:.87,.09)},
  get muted(){return muted}, get active(){return ready},
  get state(){return ctx?.state},
  warm(){if(ready)for(const k of keys)load(k)},
  get failed(){return failed},
  load
 };
})();
