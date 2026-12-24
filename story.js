"use strict";
const view=$('#view'),nav=$('nav'),popup=$('#popup'),paper=$('#paper');
const STORE='whale-isle-fm.v1';
const defaults={done:[false,false,false,false],ended:false,started:false,hz:978,mix:mixes[3].gains.slice(),art:5,muted:false};
let prefs=JSON.parse(JSON.stringify(defaults)),canStore=true;
try{
 const x=JSON.parse(localStorage.getItem(STORE)||'{}');
 if(Array.isArray(x?.done)&&x.done.length===4){
  prefs.done=x.done.map(Boolean);prefs.started=!!x.started;prefs.ended=!!x.ended&&prefs.done.every(Boolean);
  prefs.muted=!!x.muted;
  if(Number.isInteger(x.hz))prefs.hz=clamp(x.hz,880,1080);
  if(Number.isInteger(x.art))prefs.art=clamp(x.art,0,5);
  if(Array.isArray(x.mix)&&x.mix.length===6&&x.mix.every(isFinite))prefs.mix=x.mix.map(v=>clamp(Math.round(v),0,100));
 }
}catch{canStore=false}
function save(){try{localStorage.setItem(STORE,JSON.stringify(prefs))}catch{canStore=false}}
let page='home',stage=-1,token=0,hz=prefs.hz,dialogCleanup=null,toastHandle;
const count=()=>prefs.done.filter(Boolean).length;
const later=(fn,ms)=>{const id=token;return setTimeout(()=>{if(id===token)fn()},ms)};
function toast(msg){
 const t=$('#notice');t.textContent=msg;t.classList.add('active');
 clearTimeout(toastHandle);toastHandle=setTimeout(()=>t.classList.remove('active'),2600)
}
function closePopup(){
 if(popup.open)popup.close();if(dialogCleanup)dialogCleanup();dialogCleanup=null;
}
function modal(title,inner,cls=''){
 closePopup();popup.className=cls;
 paper.innerHTML=`<div class="pop-head"><h2 id="popTitle">${title}</h2><button class="round" aria-label="关闭" data-act="close">${ic('close')}</button></div>${inner}`;
 popup.showModal();popup.scrollTop=0;
}
function navigate(next,art){
 if(page==='studio'&&next!=='studio')clearSleep();
 token++;closePopup();clearTimeout(stopStatic);
 document.body.classList.remove('immersive','dragging','transmitting');
 $('#notice').classList.remove('active');
 page=next;document.body.dataset.page=next;sky.show(art);
 view.className=next;view.innerHTML='';view.scrollTop=0;document.documentElement.scrollTop=0;
 toolbar();view.focus({preventScroll:true})
}
function menuAction(action,icon,title,txt=''){return `<button data-act="${action}" class="${txt?'navword':'round'}" aria-label="${title}" title="${title}">${ic(icon,21)}${txt?'<span>'+txt+'</span>':''}</button>`}
function toolbar(){
 nav.innerHTML= (page==='home'?menuAction('help','book','电台手册','电台手册'):
  (page==='studio'?menuAction('card','postcard','制作明信片','明信片'):menuAction('journal','disk','声音手记','手记 '+count()+'/4')))+
  menuAction('mute',prefs.muted?'mute':'sound',prefs.muted?'开启声音':'静音')+
  (document.fullscreenEnabled?menuAction('fullscreen',document.fullscreenElement?'collapse':'expand',document.fullscreenElement?'退出全屏':'全屏'):'');
 $('#logo').disabled=page==='home';
}
function action(id,icon,title,style='primary'){return `<button class="${style}" data-act="${id}">${ic(icon,21)}<span>${title}</span></button>`}
function subhead(msg){return `<div class="kicker">${waveHTML(13)}<span>${msg}</span></div>`}
function titleWave(){
 return `<svg viewBox="0 0 360 40" class="titlewave" fill="none" aria-hidden="true"><path d="M5 17Q51 4 105 18Q155 32 181 15T241 16 307 15Q332 9 355 14Q332 11 306 17Q276 27 243 18T182 18Q151 34 104 20Q43 7 5 17" fill="currentColor"/><path d="M92 26q27 9 58 4M224 9q13 1 24 4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`
}
function home(){
 navigate('home',0);stage=-1;audioDesk.switch(audioDesk.active?{theme:.48,sea:.145}:{});
 const title=prefs.ended?'自由收听':prefs.started?'继续调频':'开启电台';
 view.innerHTML=`<section class="welcome enter">
   <div class="hero-title"><h1>鲸屿电台</h1><span class="gild">${ic('star',29)}${ic('star',13)}</span>${titleWave()}</div>
   <p>有一头鲸，搁浅在了夜空。<br>今晚，试着把海播给它听。</p>
   <div class="actions">${action('start','radio',title)}${prefs.ended?action('radio','disk','重访海岛','ghost'):''}</div>
  </section>
  <footer class="home-foot"><span>${ic('headphones',18)} 戴上耳机，听见更多细节</span>
  <button class="foot-wave" data-act="preview" aria-label="试听主题曲">${waveHTML(28)} <b>FM</b> <span>97.8</span></button></footer>`;
}
function instructions(){
 modal('电台手册',`<div class="help-copy">
   <p class="lead">这座岛的最后一晚，由你值班。</p>
   <p>天亮时，岛上的人将乘船离开。把四处熟悉的声音录进磁带，播给停在夜空的鲸听。</p>
   <div class="guide">${ic('radio')}<p><b>寻找信号</b>拖动刻度或旋钮。也可以轻点收音机下方的四个预设键，直接跳到对应地点。</p>
   ${ic('light')}<p><b>解开机关</b>四处地点顺序不限。机关都有提示和重试，静音也能完成。</p>
   ${ic('mix')}<p><b>自由收听</b>播出后可自由调配六轨声音、定时停止、导出一分钟混音，也能制作海岛明信片。</p></div>
   <p class="technical">${canStore?'已收录的声音和混音保存在当前浏览器。':'当前浏览器未开启本地存储，关掉页面后进度可能丢失。'}键盘可用数字 1–4 选台，空格进入，M 静音，Esc 返回。</p>
   ${page==='home'?action('start','radio',prefs.ended?'自由收听':'进入电台'):action('close','check','知道了')}
  </div>`)
}
function journal(){
 modal('声音手记',`<p class="journal-note">已收录 ${count()} / 4 · 轻点磁带，重访地点</p>
 <div class="journal-list">${data.map((d,i)=>`<button class="tape ${prefs.done[i]?'got':''}" data-visit="${i}"><span class="tape-ico">${ic(d.key,25)}</span><span><strong>${d.title}</strong><small>FM ${d.hz/10} · ${prefs.done[i]?d.name:'等待收录'}</small></span>${ic(prefs.done[i]?'check':'radio',19)}</button>`).join('')}</div>
 <div class="journal-foot">${action('help','help','玩法','plain')}${prefs.ended?action('studio','mix','自由收听','soft'):count()===4?action('air','mic','准备播出','soft'):action('home','home','回到封面','plain')}</div>`)
}
function metallic(){
 return `<div class="receiver">
 <div class="screw s1"></div><div class="screw s2"></div><div class="screw s3"></div><div class="screw s4"></div>
 <div class="gridcase"><div class="readout"><small>FM</small><strong id="digits">97.8</strong><small>MHz</small></div>
 <div id="band" role="slider" aria-label="调频刻度" tabindex="0" aria-valuemin="88" aria-valuemax="108" aria-valuenow="97.8">
 <div class="ruler">
 ${seq(101,i=>`<i style="left:${i}%" class="${i%10===0?'long':i%5===0?'mid':''}">${i%20===0?'<small>'+(88+i/5)+'</small>':''}</i>`)}
 ${data.map((d,i)=>`<b style="left:${position(d.hz)*100}%" class="mark ${prefs.done[i]?'filled':''}"></b>`).join('')}
 <div id="pin"></div></div></div>
 <div class="meter"><span class="meter-led"></span>${waveHTML(19)}</div></div>
 <div class="hardware"><div class="grille" aria-hidden="true"></div><div class="presets" aria-label="预设频道">${data.map((d,i)=>`<button class="preset ${prefs.done[i]?'stored':''}" aria-label="${d.title} ${d.hz/10}兆赫" data-preset="${i}">${ic(d.key)}<span>${d.hz/10}</span><i></i></button>`).join('')}</div>
 <div class="knob" id="dial" aria-label="调频旋钮，拖动调频或轻点换台" tabindex="0" role="button" title="拖动调频，轻点切换频道"><i></i></div></div>
 </div>`;
}
let stopStatic;
function radio(preset=-1,first=false){
 if(preset>=0)hz=data[preset].hz;
 let i=nearest(hz);
 navigate('radio',i+1);prefs.started=true;save();stage=-2;
 view.innerHTML=`<section id="broadcast" aria-live="polite"></section>
  <div class="console enter"><div class="console-help">${ic('radio',18)}<span>拖动刻度调频，或轻点下方的预设键</span></div>${metallic()}</div>`;
 $('#pin').style.left=(position(hz)*100)+'%';bandControls();tune(hz,true);
 if(first){audioDesk.warm();sky.init()}
 if(!canStore)toast('本次进度仅在当前页面保留')
}
function tunedMix(i,drag=false) {
 const levels={theme:i<0?.38:.21};
 if(i>=0) levels[data[i].key]=[.43,.51,.32,.48][i];
 if(drag)levels.tune=i<0?.26:.10;
 audioDesk.switch(levels,drag?.11:.42)
}
function paintStation(i){
 let d=data[i],stored=prefs.done[i];
 const all=count()===4;
 let content;
 if(i<0){
   let fresh=count()===0;
   content=subhead(all?'四段声音已集齐':'鲸屿电台 · 值班室')+
   `<h2>${all?'该播出海的声音了':fresh?'今晚，你来值班':'还有 '+(4-count())+' 段声音'}</h2>
   <p>${all?'四处声音都在磁带里了。<br>天上那位听众，正等着你开播。':fresh?'天亮前，录下岛上的四段声音。<br>找到刻度上的四个光点。':'微弱的电波穿过云层。<br>调到亮点，听一听小岛的另一边。'}</p>
   <div class="actions">${all?action('air','mic','准备播出'):action('next','radio',fresh?'接收第一个信号':'接收下一段信号','ghost')}</div>`
 }else{
   content=subhead('FM '+d.hz/10+'　·　'+(stored?'已收录':'发现信号'))+
   `<h2>${d.title}</h2><p>${(stored?d.quote:d.intro).replace('\n','<br>')}</p>
    <div class="actions">${stored?(all?action('air','mic','准备播出'):action('next','radio','下一段信号')):action('play',d.key,d.act)}
    ${stored?action('memory','book','重读手记','ghost'):''}</div>`;
 }
 $('#broadcast').innerHTML='<div class="copy enter">'+content+'</div>';
}
function tune(value,settle=false,noise=false){
 hz=Math.round(clamp(value,880,1080));
 let i=nearest(hz);
 if(settle&&i>=0)hz=data[i].hz;
 const at=position(hz);
 $('#pin').style.left=at*100+'%';$('#dial i').style.transform='rotate('+(at*300-150)+'deg)';
 $('#digits').textContent=(hz/10).toFixed(1);$('#band').setAttribute('aria-valuenow',hz/10);
 $('.gridcase').classList.toggle('locked',i!==-1);
 $$('.preset').forEach((p,j)=>p.setAttribute('aria-pressed',String(i===j)));
 if(i!==stage){
  stage=i;sky.show(i+1);paintStation(i);
 }
 tunedMix(i,noise);
 if(settle){prefs.hz=hz;save()}
}
function selectStation(i){
 clearTimeout(stopStatic);
 tune(data[i].hz,true,true);stopStatic=later(()=>tunedMix(stage,false),190)
}
function bandControls(){
 const b=$('#band'),dial=$('#dial');
 function attach(el,rotate){
  let id=null,x0,y0,h0,moved=false;
  function drag(e){
   if(id!==e.pointerId)return;
   let r=$('.ruler').getBoundingClientRect(),dx=e.clientX-x0,dy=e.clientY-y0;
   if(Math.abs(dx)+Math.abs(dy)>4)moved=true;
   let val=rotate?h0+Math.round((dx-dy)*.82):880+200*(e.clientX-r.x)/r.width;
   tune(val,false,true);
  }
  el.onpointerdown=e=>{
   if(id!==null||e.button!==0)return;
   clearTimeout(stopStatic);id=e.pointerId;
   audioDesk.unlock();el.setPointerCapture(id);document.body.classList.add('dragging');
   x0=e.clientX;y0=e.clientY;h0=hz;moved=false;if(!rotate)drag(e)
  };
  el.onpointermove=drag;
  el.onlostpointercapture=e=>{
   if(id!==e.pointerId)return;
   id=null;document.body.classList.remove('dragging');if(page!=='radio')return;
   if(rotate&&!moved){let i=data.findIndex(d=>d.hz>hz);selectStation(i<0?0:i)}
   else tune(hz,true,false);audioDesk.cue('click',.34)
  };
  el.onkeydown=e=>{
   let d={ArrowLeft:-1,ArrowDown:-1,ArrowUp:1,ArrowRight:1,Home:880-hz,End:1080-hz}[e.key];
   if(d!=null){e.preventDefault();e.stopPropagation();tune(hz+d,false,false);prefs.hz=hz;save()}
   if(rotate&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();selectStation((stage+1)%4)}
  };
 }
 attach(b,false);attach(dial,true);
}
function getNext(){
 const i=Array.from({length:4},(_,k)=>(Math.max(-1,stage)+k+1)%4).find(j=>!prefs.done[j]);
 if(i===undefined){readyAir();return}
 if(page==='radio')selectStation(i);else radio(i)
}


function puzzle(i){
 if(i<0)return;
 const d=data[i];
 navigate('puzzle',i+1);stage=i;tunedMix(i);
 view.innerHTML=`<section class="puzzle-wrap enter">
  <div class="puzzle-head"><div class="kicker">${ic(d.key,19)} FM ${d.hz/10}</div>
  <button class="round" aria-label="回到调频" data-act="radio">${ic('close')}</button></div>
  <h2>${d.title}</h2><p class="explain">${d.rule}</p>
  <div id="mechanism"></div><div class="feedback" id="feed" role="status"></div>
  <div class="puzzle-foot">
   <button class="plain" id="reset">${ic('reset',18)}重试</button>
   <button class="soft" id="hint">${ic('light',18)}提示</button>
  </div>
 </section>`;
 let host=$('#mechanism'),feed=$('#feed'),hint=$('#hint'),won=false;
 function say(s){feed.textContent=s}
 function finish(){
  if(won)return;
  won=true;host.classList.add('won');prefs.done[i]=true;save();toolbar();
  $('#reset').disabled=hint.disabled=true;
  say('收录成功 · '+d.name);audioDesk.cue('bell',.5);sky.burst();
  later(()=>memory(i),980)
 }
 on('#reset',()=>puzzle(i));
 if(i===0){
  const pipesPos=RAIN_START.slice();
  host.innerHTML=`<div class="pipe-mat"><div class="pipe-icon start">${ic('drop',21)}</div>
    ${seq(9,n=>`<button class="pipe" aria-label="第${Math.floor(n/3)+1}行第${1+n%3}列管节" data-pipe="${n}"><svg viewBox="0 0 64 64" width="100%" height="100%"><path d="${RAIN_TURN[n]?'M32 0V16Q32 32 48 32H64':'M32 0V64'}"/></svg></button>`)}
    <div class="pipe-icon end">${ic('leaf',22)}</div></div>`;
  const tiles=$$('.pipe');
  function paint(){
   const {used,won:done}=pipes(pipesPos);
   tiles.forEach((el,n)=>{
    el.classList.toggle('wet',used.includes(n));el.classList.remove('hinted');
    $('svg',el).style.transform='rotate('+pipesPos[n]*90+'deg)';
    const dir=pipesPos[n]%4;
    const a=['上','右','下','左'];el.setAttribute('aria-label',`第${Math.floor(n/3)+1}行第${1+n%3}列，${a[dir]}接${a[(dir+(RAIN_TURN[n]?1:2))%4]}${used.includes(n)?'，已通水':''}`)
   });
   say(used.length?'水流已通过 '+used.length+' 节水管':'从水滴旁的第一节开始');
   if(done)finish()
  }
  tiles.forEach((el,n)=>el.onclick=()=>{if(won)return;pipesPos[n]++;paint()});
  hint.onclick=()=>{
    let n=[0,1,4,3,6,7,8].find(k=>pipesPos[k]%rim(k)!==RAIN_GOAL[k]);
    if(n==null)return;
    tiles.forEach(el=>el.classList.remove('hinted'));tiles[n].classList.add('hinted');
    const steps=(RAIN_GOAL[n]-pipesPos[n]%rim(n)+rim(n))%rim(n);
    say('再转动发光的管节 '+steps+' 次')
  };
  paint()
 }
 if(i===1){
  let order=windOrder.slice(),turn=0,playing=false,shown=false,replayId=0,showOrder=false;
  host.innerHTML=`<div class="bell-row">${seq(5,n=>`<button class="chime" data-bell="${n}" aria-label="风铃 ${n+1}" style="--tint:${['#96dcc7','#ff9177','#ffd685','#a7cafb','#eea2be'][n]};--len:${[39,23,12,23,39][n]}px"><svg viewBox="0 0 54 119" fill="none" aria-hidden="true">
   <path d="M27 6v63" stroke="#ffe3ae" stroke-width="1.6"/>
   <circle cx="27" cy="5" r="3" stroke="currentColor" stroke-width="2"/>
   <path d="M27 10C9 10-1 31 8 46q18 8 38 0C55 31 45 10 27 10Z" fill="currentColor" fill-opacity=".27" stroke="currentColor" stroke-width="2"/>
   <ellipse cx="27" cy="46" rx="19" ry="4" stroke="currentColor" stroke-width="1.4"/><circle cx="27" cy="55" r="3" fill="currentColor"/>
   <path d="M11 29q1-7 7-11" stroke="white" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/>
   <path d="M19 65h16l-1 42-7-4-8 5Z" fill="currentColor"/>
   <text x="27" y="89" text-anchor="middle" fill="#102633" font-size="17" font-weight="bold">${n+1}</text></svg></button>`)}</div>
   <div class="sequence">${seq(5,()=>'<span>·</span>')}</div>
   <button id="again" class="plain">${ic('play',15)} 再看一次</button>`;
  const bells=$$('.chime'),slots=$$('.sequence span');
  function pulse(n,ms){
   bells[n].classList.add('ringing');audioDesk.cue('bell',.78);
   later(()=>bells[n].classList.remove('ringing'),ms)
  }
  function clear(){
   slots.forEach(v=>{v.textContent='·';v.className=''});turn=0
  }
  function run(){
   if(playing||won)return;
   playing=true;clear();let id=++replayId;
   $('#again').disabled=true;say('留意依次亮起的风铃…');
   order.forEach((v,k)=>later(()=>{
    if(id!==replayId)return;
    pulse(v,480);slots[k].textContent=v+1;slots[k].className='lit';
   },k*730+420));
   later(()=>{if(id!==replayId)return;shown=true;playing=false;clear();$('#again').disabled=false;
    say(showOrder?'风铃顺序是 '+order.map(n=>n+1).join(' · '):'轮到你了，按刚才的顺序轻点风铃')},order.length*730+560)
  }
  bells.forEach((el,n)=>el.onclick=()=>{
    if(playing||!shown||won)return;
    pulse(n,275);
    if(order[turn]===n){
      slots[turn].textContent=n+1;slots[turn++].className='lit';say(showOrder?'风铃顺序是 '+order.map(n=>n+1).join(' · '):'已经响起 '+turn+' / 5 只风铃');
      if(turn===order.length)finish()
    }else{
      el.classList.add('oops');later(()=>el.classList.remove('oops'),420);say('这一只不对。保留之前的顺序，再试一次。')
    }
  });
  hint.onclick=()=>{if(won)return;showOrder=true; say('风铃顺序是 '+order.map(n=>n+1).join(' · '))};
  on('#again',run);run()
 }
 if(i===2){
  let a=initialCars.slice(),chosen=-1;
  const lines=['最后一站是码头','山脚的下一站就是旧街','先到花田，再到山脚'];
  host.innerHTML=`<div class="clues">${lines.map(t=>`<div>${ic('check',17)} ${t}</div>`).join('')}</div>
   <div class="railway">${seq(4,n=>`<button aria-label="第${n+1}站" data-stop="${n}" class="car"><b></b><span></span></button>`)}</div>`;
  const cars=$$('.car'),clues=$$('.clues div');
  function paint(){
   let rules=railRules(a);
   cars.forEach((el,k)=>{
    $('span',el).textContent=CARS[a[k]];$('b',el).textContent=two(k+1);
    el.classList.toggle('selected',k===chosen);el.setAttribute('aria-pressed',k===chosen);
    el.setAttribute('aria-label',`第${k+1}站 ${CARS[a[k]]}`)
   });
   clues.forEach((el,k)=>el.classList.toggle('ok',rules[k]));
   say(chosen===-1?'已满足 '+rules.filter(Boolean).length+' / 3 条线索':'选中了'+CARS[a[chosen]]+'，再选一站交换');
   if(rules.every(Boolean))finish()
  }
  cars.forEach((el,n)=>el.onclick=()=>{
   if(won)return;
   if(chosen<0)chosen=n;
   else{[a[n],a[chosen]]=[a[chosen],a[n]];chosen=-1}
   paint()
  });
  hint.onclick=()=>{const k=a.findIndex((v,k)=>v!==goalCars[k]);if(k>=0){say('把「'+CARS[goalCars[k]]+'」移到第 '+(k+1)+' 站');chosen=-1;cars.forEach(el=>{el.classList.remove('selected');el.setAttribute('aria-pressed','false')})}};paint()
 }
 if(i===3){
   let bits=initialLamps;
   host.innerHTML=`<div class="lamp-house"><svg viewBox="0 0 320 73" aria-hidden="true">
   <path d="M9 67Q98 61 160 19Q222 61 311 67ZM38 67H282" fill="#183949" stroke="#edc98c" stroke-width="2"/>
   <path d="M15 72h290M160 19v-9M87 67l73-48 73 48" stroke="#edc98c" stroke-width="2" fill="none"/><circle cx="160" cy="7" r="4" fill="#edc98c"/></svg>
   <div class="lamps">${seq(5,n=>`<button class="lamp" data-lamp="${n}"><span><i></i></span><b>${n+1}</b></button>`)}</div></div>`;
   let lamps=$$('.lamp');
   function paint(){
    lamps.forEach((el,k)=>{
      let lit=!!(bits>>k&1);
      el.classList.toggle('on',lit);el.setAttribute('aria-pressed',lit);el.setAttribute('aria-label','灯 '+(k+1)+(lit?' 亮':' 灭'));
      el.classList.remove('hinted')
    });
    say('亮起了 '+lamps.filter(el=>el.classList.contains('on')).length+' / 5 盏灯');
    if(bits===31)finish()
   }
   lamps.forEach((el,n)=>el.onclick=()=>{if(won)return;bits=flipLight(bits,n);paint()});
   hint.onclick=()=>{let steps=lightSteps(bits); if(steps?.length){say('按这个顺序轻点灯盏　'+steps.map(n=>n+1).join(' · '));lamps[steps[0]].classList.add('hinted')}};
   paint()
 }
}
function memory(i){
 if(i<0||!prefs.done[i])return;
 stage=i;const d=data[i];
 navigate('memory',i+1);tunedMix(i);const last=count()===4;
 view.innerHTML=`<div class="copy enter">
  ${subhead(d.time+'　/　'+d.title)}
  <h2>${d.name}</h2>
  <p class="caption">${d.caption}</p><p class="story">${d.story}</p>
  <div class="recorded">${ic('disk',19)} 已收录　${count()} / 4</div>
  <div class="actions">${last?action('air','mic','准备播出'):action('next','radio','下一段信号')}
    ${action('retry','reset','重玩','ghost')}${action('radio','radio','调频','ghost')}</div>
 </div>`
}
function readyAir(){
 if(count()<4)return;
 navigate('ready',0);audioDesk.switch({theme:.4,wind:.21,sea:.2});
 view.innerHTML=`<div class="copy enter">${subhead('05:12　/　天亮前')}
 <h2>唯一的听众</h2>
 <p class="story">最后一班船就要离岸了。<br>你把磁带放进卡座，按下话筒。</p>
 <p class="quote">“这里是鲸屿电台。<br>接下来的节目，送给天上的你。”</p>
 <div class="actions">${action('transmit','mic','把海播给它听')}${action('radio','radio','回到调频','ghost')}</div></div>`;
}
function transmit(){
 navigate('film',0);
 const lines=[
 [0,1,'玻璃温室，落下第一滴雨。',{rain:.55,theme:.16}],
 [4200,2,'风经过小铺，顺手关上了门。',{wind:.72,rain:.13,theme:.19}],
 [8400,3,'最后一班车，送月亮到了码头。',{train:.44,wind:.18,theme:.15}],
 [12600,4,'接着，是一整片海。',{sea:.68,train:.09,theme:.17}],
 [17300,0,'信号传到了云层之上。',{sea:.31,theme:.12}],
 [20100,0,'收音机里，传来一声悠长的回答。',{whale:.82,sea:.34,theme:.09}],
 [25700,5,'天亮了。',{sea:.55,whale:.18,theme:.37}]
 ];
 view.innerHTML=`<div class="cinema"><div id="filmLine" role="status"></div>
   <div class="film-tools"><span>${waveHTML(15)} 正在播出</span>
   <button class="ghost" data-act="finish">跳过</button></div>
   <div class="film-track"><i></i></div></div>`;
 function line(k){
  const [at,art,s,levels]=lines[k];
  sky.show(art);audioDesk.switch(levels,k===5?.28:1.15);
  $('#filmLine').innerHTML='<span class="enter">'+s+'</span>';
  if(k===6)sky.burst()
 }
 line(0);
 for(let i=1;i<lines.length;i++)later(()=>line(i),lines[i][0]);
 later(finishStory,30200)
}
function finishStory(){
 prefs.ended=true;save();navigate('end',5);audioDesk.switch({theme:.46,sea:.36,whale:.095},1.7);
 view.innerHTML=`<div class="copy enter">${subhead('05:39　/　鲸屿电台')}
 <h2>海，收到。</h2>
 <p class="story">船开出很远，岛上的灯已经看不见了。<br>有人打开收音机，屋檐下的雨还在下。</p>
 <p class="story">船底轻轻一震。<br>有一头鲸，一直陪他们游到了对岸。</p>
 <div class="actions">${action('studio','mix','自由收听')}${action('card','postcard','带走明信片','ghost')}</div>
 </div>`;
}

