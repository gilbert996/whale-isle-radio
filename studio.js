"use strict";
let sleepHandle,sleepAt=0,playing=true,cardRevision=0;
const lastVolumes=[35,38,26,50,22,35];
function clearSleep(){
 clearInterval(sleepHandle);sleepAt=0
}
function updateAudio(duration=.13){
 if(page!=='studio')return;
 const song={};
 if(playing)keys.forEach((name,n)=>{
  song[name]=trackScale[n]*prefs.mix[n]/100
 });
 audioDesk.switch(song,duration);
}
function paintMix(){
 $$('.stem').forEach((el,k)=>{
  let v=prefs.mix[k];
  let s=$('input',el),btn=$('button',el);s.value=v;
  s.style.setProperty('--pct',v+'%');
  btn.setAttribute('aria-pressed',v>0);btn.title=v?'关闭此轨':'开启此轨';
  el.classList.toggle('off',v===0);$('output',el).textContent=v+'%';
 });
 $$('.mixpick').forEach((el,k)=>el.setAttribute('aria-pressed',mixes[k].gains.every((v,i)=>prefs.mix[i]===v)));
 const audible=playing&&!prefs.muted&&prefs.mix.some(v=>v);
 $('#toggleMix').innerHTML=ic(audible?'pause':'play',17)+(audible?'暂停':'播放');
 $('.studio').classList.toggle('resting',!playing||prefs.muted||prefs.mix.every(x=>!x));
 $$('.bgpick').forEach((el,k)=>el.setAttribute('aria-pressed',k===prefs.art));
 $('#bigTitle').textContent=(mixes.find(m=>m.gains.every((v,k)=>prefs.mix[k]===v))||{name:'我的海岛'}).name;
 $('#quietMode').innerHTML=ic(audible?'pause':'play',20);
 $('#quietMode').setAttribute('aria-label',audible?'暂停':'播放');
}
function audioResume(){
 audioDesk.unlock();playing=true;
 if(prefs.muted){prefs.muted=false;audioDesk.mute(false);toolbar()}
}
function applyMix(t=.19){
 paintMix();updateAudio(t);save();
}
function togglePlay(){
 if(playing&&!prefs.muted&&prefs.mix.some(v=>v))playing=false;
 else{audioResume();if(!prefs.mix.some(v=>v))prefs.mix=mixes[3].gains.slice()}
 applyMix(.32)
}
function studio(){
 if(!prefs.ended)return;
 navigate('studio',prefs.art);playing=true;clearSleep();
 view.innerHTML=`<section class="mix-wrap enter">
 <div class="mix-head"><h2>自由收听</h2><button class="soft" id="toggleMix"></button></div>
 <div class="moods">${mixes.map((m,i)=>`<button class="mixpick" data-mix="${i}">${m.name}</button>`).join('')}</div>
 <div class="stems">${keys.map((k,i)=>`<label class="stem">
 <button type="button" aria-label="开关${trackNames[i]}" data-track="${i}">${ic(k,20)}</button><span>${trackNames[i]}</span><input type="range" min="0" max="100" aria-label="${trackNames[i]}音量" value="${prefs.mix[i]}"><output>${prefs.mix[i]}%</output></label>`).join('')}</div>
 <div class="backdrops"><span>场景</span>${labels.map((l,k)=>`<button class="bgpick" title="${l}" aria-label="${l}场景" data-art="${k}">${ic(['moon','rain','wind','train','bulb','sun'][k],18)}</button>`).join('')}</div>
 <div class="studio-foot">
 <button class="plain" id="sleep">${ic('time',19)} <span id="timer">定时停止</span></button>
 ${action('download','save','导出','plain')}${action('radio','radio','调频','plain')}${action('hide','eye','纯景','plain')}</div>
 </section>
 <section class="listen-brand"><span class="kicker">${waveHTML(17)}鲸屿电台</span><h2 id="bigTitle"></h2></section>
 <div id="unhide"><button class="round" id="quietMode"></button>${action('show','mix','显示控制','ghost')}</div>`;
 const stems=$$('.stem');
 for(const [k,el] of stems.entries()){
  let s=$('input',el);
  s.oninput=()=>{
   prefs.mix[k]=Number(s.value);if(prefs.mix[k]>0)lastVolumes[k]=prefs.mix[k];
   audioResume();applyMix(.05)
  };
  $('button',el).onclick=e=>{
   e.preventDefault();
   if(prefs.mix[k]){lastVolumes[k]=prefs.mix[k];prefs.mix[k]=0}
   else{audioResume();prefs.mix[k]=lastVolumes[k]}
   applyMix()
  }
 }
 $$('.mixpick').forEach((el,k)=>el.onclick=()=>{
  prefs.mix=mixes[k].gains.slice();prefs.art=mixes[k].art;audioResume();sky.show(prefs.art);applyMix(.8)
 });
 $$('.bgpick').forEach((el,k)=>el.onclick=()=>{prefs.art=k;save();sky.show(k);paintMix()});
 on('#sleep',sleepMenu);on('#toggleMix',togglePlay);on('#quietMode',togglePlay);
 applyMix(.77)
}
function tickClock(){
 if(!sleepAt||page!=='studio')return;
 let left=Math.ceil((sleepAt-Date.now())/1000);
 if(left<=0){
   clearSleep();$('#timer').textContent='定时停止';playing=false;paintMix();updateAudio(.93);toast('定时结束，已停止播放');return;
 }
 $('#timer').textContent=two(Math.floor(left/60))+':'+two(left%60);
}
function sleepMenu(){
 modal('定时停止',`<div class="sleep-choice">${[5,15,30,45,60,90].map(m=>`<button data-time="${m}">${m} 分钟</button>`).join('')}</div>
 <p class="technical">定时结束后，所有声轨将淡出。请保持页面打开，手机锁屏或切换应用时，浏览器可能暂停声音。</p>
 ${sleepAt?'<button class="soft" data-time="0">取消定时</button>':''}`);
 $$('[data-time]').forEach(el=>el.onclick=()=>{
  const m=Number(el.dataset.time);clearSleep();closePopup();
  if(m){
    sleepAt=Date.now()+m*60000;tickClock();sleepHandle=setInterval(tickClock,400);toast('将在 '+m+' 分钟后停止播放')
  }else{$('#timer').textContent='定时停止';toast('定时已取消')}
 })
}
document.addEventListener('visibilitychange',tickClock);
const albumImages={};
async function makeCard(pic,text){
 const name=ART[pic];
 let img=albumImages[name]||(albumImages[name]=new Image());
 if(!img.src)img.src='assets/'+name+'.webp';
 if(!img.complete||!img.naturalWidth)await img.decode();
 await document.fonts.ready;
 const w=1440,h=1056,c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');
 const gradient=g.createLinearGradient(0,0,w,h);gradient.addColorStop(0,'#fff9e9');gradient.addColorStop(1,'#ede3c9');g.fillStyle=gradient;g.fillRect(0,0,w,h);
 const sh=pic>0&&pic<5?img.naturalHeight/2:img.naturalHeight,sy=pic===2||pic===4?sh:0;
 g.drawImage(img,0,sy+1,img.naturalWidth,sh-2,42,42,w-84,678);
 g.textBaseline='middle';g.textAlign='left';g.fillStyle='#193e49';
 g.font='bold 26px sans-serif';g.letterSpacing='5px';
 const nameLine=pic===0?'WHALE ISLE   /   FM 97.8':pic===5?'WHALE ISLE   /   05:39':'WHALE ISLE   /   FM '+data[pic-1].hz/10;
 g.fillText(nameLine,66,787);
 g.fillStyle='#b25332';g.fillRect(66,832,70,4);
 let msg=Array.from(text.trim()).slice(0,30).join('')||cardQuotes[pic];
 g.fillStyle='#113444';let fs=57;
 do{g.font='700 '+fs+'px IsleSerif, "Songti SC", Georgia, serif';g.letterSpacing='1px';fs--}while(g.measureText(msg).width>1070&&fs>31);
 g.fillText(msg,66,915,1070);
 g.save();g.translate(1263,875);g.rotate(-.19);g.lineWidth=3;g.strokeStyle='#b25636';g.fillStyle='#b25636';g.letterSpacing='0px';
 for(let r of [94,105]){
  g.beginPath();g.arc(0,0,r,0,2*Math.PI);g.stroke()
 }
 g.textAlign='center';g.font='700 30px IsleSerif, serif';g.fillText('鲸屿电台',0,38);
 g.beginPath();g.moveTo(0,9);
 g.bezierCurveTo(-20,-24,-52,-7,-62,-53);
 g.bezierCurveTo(-50,-43,-17,-57,0,-21);
 g.bezierCurveTo(17,-57,50,-43,62,-53);g.bezierCurveTo(52,-7,20,-24,0,9);g.fill();
 g.restore();return new Promise((resolve,reject)=>c.toBlob(blob=>blob?resolve(blob):reject(Error('Image encoding failed')),'image/jpeg',.96))
}
const cardQuotes=['有一头鲸，搁浅在了夜空。',...data.map(d=>d.quote),'海，收到。'];
function card(){
 if(!prefs.ended)return;
 let id=page==='studio'?prefs.art:5;
 modal('海岛明信片',`<div class="stamp-view"><img id="postPic" alt="明信片预览"></div>
 <div class="card-picks">${labels.map((s,i)=>`<button data-card="${i}">${s}</button>`).join('')}</div>
 <input class="card-line" aria-label="自定义明信片上的一句话" maxlength="30" placeholder="想留下一句什么话？最多 30 字">
 <div class="card-send"><span>也可以长按图片保存</span><a class="soft" id="savecard" download="鲸屿电台.jpg">${ic('save',18)}保存图片</a></div>`,'card-pop');
 let currentURL=null,input=$('.card-line');input.value=cardQuotes[id];
 async function update(){
   const v=++cardRevision,link=$('#savecard');
   link.removeAttribute('href');link.setAttribute('aria-disabled','true');
   $$('[data-card]').forEach((el,k)=>el.setAttribute('aria-pressed',k===id));
   try{
    const blob=await makeCard(id,input.value);
    if(v!==cardRevision||!$('#postPic'))return;
    if(currentURL)URL.revokeObjectURL(currentURL);
    currentURL=URL.createObjectURL(blob);$('#postPic').src=currentURL;link.href=currentURL;link.download='鲸屿电台_'+labels[id]+'.jpg';link.removeAttribute('aria-disabled')
   }catch{if(v===cardRevision&&$('.stamp-view'))$('.stamp-view').textContent='场景未载入，请重新打开明信片。'}
 }
 $$('[data-card]').forEach((el,i)=>el.onclick=()=>{
  if(cardQuotes.includes(input.value))input.value=cardQuotes[i];
  id=i;update()
 });
 input.oninput=update;dialogCleanup=()=>{cardRevision++;if(currentURL)setTimeout(()=>URL.revokeObjectURL(currentURL),30000)};update()
}

/* Export only the existing recorded tracks, following the listener's mixer settings. */
const trackScale=[.71,.9,.7,.96,.75,.82];
function waveFile(left,right,rate){
 const frames=left.length,bytes=4*frames,bank=new ArrayBuffer(44+bytes),fields=new DataView(bank);
 const put=(pos,s)=>{for(const [i,k] of Array.from(s).entries())fields.setUint8(pos+i,k.charCodeAt(0))};
 const d=(p,n)=>fields.setUint32(p,n,true),w=(p,n)=>fields.setUint16(p,n,true);
 put(0,'RIFF');d(4,36+bytes);put(8,'WAVEfmt ');d(16,16);w(20,1);w(22,2);d(24,rate);d(28,rate*4);w(32,4);w(34,16);put(36,'data');d(40,bytes);
 let peak=.001;
 for(let f=0;f<frames;f++)peak=Math.max(peak,Math.abs(left[f]),Math.abs(right[f]));
 const gain=32767*Math.min(.924/peak,1.66);
 for(let f=0;f<frames;f++){
  const vol=gain*Math.min(1,f/(.3*rate),(frames-1-f)/(2.5*rate));
  fields.setInt16(44+f*4,Math.round(left[f]*vol),true);
  fields.setInt16(46+f*4,Math.round(right[f]*vol),true)
 }
 return new Blob([bank],{type:'audio/wav'})
}
async function saveMix(){
 if(!prefs.mix.some(v=>v)){toast('请先调高至少一条声轨的音量');return}
 const levels=prefs.mix.slice(),name=$('#bigTitle').textContent;
 const enabled=keys.map((k,i)=>levels[i]>0?i:-1).filter(k=>k!==-1);
 modal('把声音带走',`<div class="export-note">${waveHTML(36)}
 <h3>${name}</h3><p>${enabled.map(n=>trackNames[n]).join(' · ')}</p>
 <div id="waveLink" role="status">正在按当前音量混合录音…</div></div>`);
 let expired=false,url;
 dialogCleanup=()=>{expired=true;if(url)setTimeout(()=>URL.revokeObjectURL(url),90000)};
 try{
  const clips=await Promise.all(enabled.map(n=>audioDesk.load(keys[n])));
  if(expired)return;
  if(clips.some(b=>!b))throw Error('Missing clip');
  const rate=44100,length=60*rate;
  const offline=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,length,rate);
  clips.forEach((clip,j)=>{
    const n=enabled[j],src=offline.createBufferSource(),gain=offline.createGain();
    src.buffer=clip;src.loop=true;src.connect(gain);gain.connect(offline.destination);
    gain.gain.value=trackScale[n]*levels[n]/100;src.start()
  });
  const out=await offline.startRendering();if(expired)return;
  const wav=waveFile(out.getChannelData(0),out.getChannelData(1),rate);
  url=URL.createObjectURL(wav);
  $('#waveLink').innerHTML=`<p>立体声 WAV · 60 秒 · 10.6 MB</p><a class="soft" href="${url}" download="鲸屿电台_${name}.wav">${ic('save',19)}保存音频</a>`
 }catch{
  if(!expired)$('#waveLink').textContent='当前浏览器无法导出这段录音，请换用新版浏览器再试。'
 }
}
