"use strict";
const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>Array.from(el.querySelectorAll(s));
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const seq=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('');
const two=n=>String(n).padStart(2,'0');
const on=(s,fn)=>{let el=$(s); if(el) el.onclick=fn};
const ART=['night','glass','glass','isle','isle','dawn'];
const XY=[.65,.71,.63,.68,.75,.67];
const ICONS={
 sound:'<path d="M11 4 5.6 8H2v8h3.6L11 20zM15 8q4 4 0 8M18.5 5q7 7 0 14"/>',
 mute:'<path d="M11 4 5.6 8H2v8h3.6L11 20zM16 9l6 6m0-6-6 6"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 collapse:'<path d="M9 4v5H4m16 0h-5V4M9 20v-5H4m11 5v-5h5"/>',
 book:'<path d="M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-6-2-10 1zm0 1v13"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3m0 3h.01"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 headphones:'<path d="M3 16v-4a9 9 0 0 1 18 0v4"/><rect x="3" y="12" width="5" height="9" rx="2"/><rect x="16" y="12" width="5" height="9" rx="2"/>',
 radio:'<rect x="2" y="7" width="20" height="14" rx="2.6"/><path d="m4 7 14-5M13.5 12H19m-5.5 4H19"/><circle cx="8" cy="14" r="3"/>',
 disk:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 19l1.5-4h9l1.5 4M8 12h8a2 2 0 1 0 0-4H8a2 2 0 1 0 0 4Z"/><path d="M8 8v4m8-4v4"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-4 0h8"/>',
 play:'<path fill="currentColor" d="M6 4.3v15.4a.8.8 0 0 0 1.3.7L20 12.6a.7.7 0 0 0 0-1.2L7.3 3.6a.8.8 0 0 0-1.3.7Z"/>',
 pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
 check:'<path d="m4 12 5 5L20 6" stroke-width="2.2"/>',
 reset:'<path d="M4 5v5h5M4.8 9a8.2 8.2 0 1 1 1 8"/>',
 light:'<path d="M9 17c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8Zm1 4h4"/>',
 bulb:'<path d="m6 21 2-10h8l2 10M5 21h14M8 6h8v5H8zM6 6l6-4 6 4M1 6l4 2-4 2m22 0-4-2 4-2M12 15v2"/>',
 rain:'<path d="M6 14a4 4 0 1 1 1-8 6 6 0 0 1 11 2 3.4 3.4 0 1 1 0 6M10 12l-2 4m6-3-3 6m6-2-2 4m-9-2-1 2"/>',
 drop:'<path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z"/><path d="M8 15q0 3 3 3"/>',
 leaf:'<path d="M4 17Q-1 6 21 3 20 23 7 19M2 22l13-13"/>',
 wind:'<path d="M3 8h9a3 3 0 1 0-3-3m-7 7h17a3 3 0 1 0-2-5m-13 9h10a3 3 0 1 1-3 3"/>',
 train:'<rect x="5" y="2" width="14" height="16" rx="3"/><path d="M5 6h14M5 12h14M12 6v6M8 15h.1m7.9 0h.1M8 18l-3 4m11-4 3 4M7 21h10"/>',
 sea:'<path d="M2 7q2.5-3 5 0t5 0 5 0 5 0M2 12q2.5-3 5 0t5 0 5 0 5 0M2 17q2.5-3 5 0t5 0 5 0 5 0"/>',
 whale:'<path d="M12 16C10 9 4 15 1 4c4 3 8-1 11 5 3-6 7-2 11-5-3 11-9 5-11 12ZM3 19q2 2 4 0t5 0 5 0 4 0"/>',
 theme:'<path d="M9 17V5l12-2v12M9 9l12-2"/><ellipse cx="5.5" cy="17.5" rx="3.5" ry="3"/><ellipse cx="17.5" cy="15.5" rx="3.5" ry="3"/>',
 star:'<path d="M12 2Q11 11 2 12q9 1 10 10 1-9 10-10Q13 11 12 2Z" fill="currentColor"/>',
 time:'<circle cx="12" cy="13" r="8.5"/><path d="M10 2h4m-2 7v4l3 2m3-9 2-2"/>',
 eye:'<path d="M1 12Q12-3 23 12 12 27 1 12Z"/><circle cx="12" cy="12" r="3.5"/>',
 save:'<path d="M12 3v12m-5-4 5 5 5-5M4 15v5h16v-5"/>',
 postcard:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M12 4v16M5 10h4m-4 4h3m8-7h3v4h-3z"/>',
 mix:'<path d="M5 3v9m7-9v2m7-2v12M5 16v5m7-12v12m7-2v2"/><circle cx="5" cy="14" r="2"/><circle cx="12" cy="7" r="2"/><circle cx="19" cy="17" r="2"/>',
 home:'<path d="m2 11 10-9 10 9M5 9v12h5v-7h4v7h5V9"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 moon:'<path d="M21 14A9 9 0 1 1 10 3q-3 14 11 11Z"/>',
 sun:'<circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 bell:'<path d="M3 14h18q-3-2-3-6a6 6 0 1 0-12 0q0 4-3 6Zm7 3q2 3 4 0m-2 2v3"/>'
};
const ic=(key,size=22)=>'<svg aria-hidden="true" class="ico" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+ICONS[key]+'</svg>';
const data=[
 {hz:894,title:"玻璃温室",name:"屋檐的雨",short:"雨滴",key:"rain",spot:"温室",time:"23:18",act:"接通水管",
 intro:"最后一盆花明早就要上船了。\n可屋顶的雨，怎么也落不到它的叶子上。",
 rule:"轻点管节旋转，把左上方的雨水引到右下方的叶子。",
 caption:"雨落在最后一片叶子上。",
 story:"花匠给每一盆花都买了船票。他说，等到了新家，要是它们不肯开花，就把这场雨放给它们听。", quote:"把故乡的雨，种在另一片屋檐下。"},
 {hz:947,title:"风铃小铺",name:"檐下的风",short:"风铃",key:"wind",spot:"风铃铺",time:"00:42",act:"唤醒风铃",
 intro:"店主把钥匙留在了窗台上。\n五只玻璃风铃，还记得他关门时的手势。",
 rule:"先看风吹亮风铃的顺序，再按相同顺序轻点风铃。",
 caption:"门里传来一声清脆的响动。",
 story:"店主在门后留了张字条。『钥匙你带走吧。风来买东西的时候，它自己会开门。』",quote:"谁说空荡荡的店铺，没有客人。"},
 {hz:1013,title:"环岛末班车",name:"沿海的铁轨",short:"列车",key:"train",spot:"车站",time:"02:06",act:"排好站牌",
 intro:"列车长收起了最后一张车票。\n四块站牌散在座位上，得帮他排好行车路线。",
 rule:"从左到右排出四站的顺序。先点一块站牌，再点另一块交换位置。",
 caption:"空车在每一站都停了一分钟。",
 story:"『万一有谁忘了上车呢？』列车长指了指窗外。月光从第一站跟上来，一直坐到了海边。",quote:"末班车的靠窗座，留给月光。"},
 {hz:1062,title:"守夜灯塔",name:"礁石的潮汐",short:"海浪",key:"sea",spot:"灯塔",time:"04:35",act:"点亮灯塔",
 intro:"守塔人把灯转向夜空。\n点亮最后一排灯，录下撞在礁石上的浪。",
 rule:"让五盏灯同时亮起。每次轻点，自己和紧邻两侧的灯都会切换明暗。",
 caption:"光扫过鲸的眼睛，它眨了一下。",
 story:"守塔人翻开旧日志。每逢岛上有人远行，这头鲸就会在天上等一夜。『这一次，要走的是整座岛的人。』",quote:"灯光掠过海面，有谁眨了一下眼睛。"}
];
const RAIN_START = [0,0,2,3,1,0,2,0,2];
const RAIN_GOAL  = [1,2,2,1,3,0,0,1,1];
const RAIN_TURN  = [0,1,1,1,1,0,1,0,0];
const rim=i=>RAIN_TURN[i]?4:2;
function pipes(pos){
 const used=[],seen=new Set();let i=0,entry=3;
 while(i>=0&&i<9&&!seen.has(i)){
  const turn=pos[i]%4,ends=[turn,(turn+(RAIN_TURN[i]?1:2))%4];
  if(!ends.includes(entry))break;
  used.push(i);seen.add(i);
  const dir=ends[0]===entry?ends[1]:ends[0];
  if(dir===1&&i%3===2)return {used,won:i===8};
  if(dir===3&&i%3===0)break;
  i+=[-3,1,3,-1][dir];entry=(dir+2)%4;
 }
 return {used,won:false};
}
function flipLight(bits,n){return bits^((1<<n | 1<<(n+1) | (n>0?1<<(n-1):0))&31)}
function lightSteps(bits){
 for(let s=0;s<32;s++){
  let a=[],x=bits;
  for(let i=0;i<5;i++)if(s>>i&1){a.push(i);x=flipLight(x,i)}
  if(x===31)return a;
 }
 return null;
}
const CARS=["山脚","花田","旧街","码头"], initialCars=[3,2,0,1],goalCars=[1,0,2,3];
function railRules(a){return [a[3]===3,a.indexOf(0)+1===a.indexOf(2),a.indexOf(1)<a.indexOf(0)]}
const windOrder=[1,3,0,4,2];
const initialLamps= [0,2,3].reduce(flipLight,31);
const position=hz=>(hz-880)/200;
const nearest=hz=>data.findIndex(d=>Math.abs(d.hz-hz)<=4);
const waveHTML=(n=17)=>'<span class="wave" aria-hidden="true">'+seq(n,i=>'<b style="--level:'+Math.round(3+Math.abs(Math.cos(i*8.4)*Math.sin((i+1)/(n+1)*Math.PI))*21)+'px;--i:'+i+'"></b>')+'</span>';
const labels=['夜空','温室','风铃','列车','灯塔','晨光'];
const mixes=[
 {name:'凌晨靠窗座',art:3,gains:[23,0,35,0,0,27]},
 {name:'雨落温室',art:1,gains:[70,14,0,0,0,17]},
 {name:'蓝色长梦',art:0,gains:[0,13,0,47,29,0]},
 {name:'清晨海岸',art:5,gains:[0,23,0,50,12,37]}
];
const keys=['rain','wind','train','sea','whale','theme'];
const trackNames=['温室雨滴','玻璃风铃','夜行列车','岸边海浪','深海鲸鸣','岛屿主题曲'];
