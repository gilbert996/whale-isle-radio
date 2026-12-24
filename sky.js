"use strict";
const sky=(()=>{
 const cv=$('#air'),c=cv.getContext('2d',{alpha:true}),host=$('#photos');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let W=0,H=0,scene=-1,then=0,limit=36,paused=false,raf=0;
 const make=(n)=>Array.from({length:n},()=>({x:Math.random(),y:Math.random(),phase:Math.random()*100,scale:Math.random(),p:Math.random()}));
 const motes=make(85),drops=make(115),spark=make(120),flares=make(46);
 let pics=[$('.scene')],burstStart=-2000;
 function init(){
  if(pics.length>1)return;
  for(let i=1;i<6;i++){
   const d=document.createElement('div'), isHalf=i>0&&i<5;
   d.className='scene';d.dataset.id=i;
   d.innerHTML='<div class="plate '+(isHalf?'twin ':'')+(i===2||i===4?'lower':'')+'" style="background-image:url(assets/'+ART[i]+'.webp);--x:'+(i===4?57:45)+'%"></div>';
   host.appendChild(d);pics.push(d)
  }
 }
 function show(index){
   if(index===scene)return;
   if(index!==0)init();
   scene=index;document.body.dataset.scene=index;
   pics.forEach((el,k)=>el.classList.toggle('shown',index===k)); if(reduce.matches)draw(0);
 }
 function res(){
  let r=cv.getBoundingClientRect(),s=Math.min(1.65,window.devicePixelRatio||1);
  W=r.width;H=r.height;cv.width=Math.round(W*s);cv.height=Math.round(H*s);c.setTransform(s,0,0,s,0,0);
  limit=W>950?36:40;draw(0)
 }
 function star(x,y,r,o){
   c.globalAlpha=o;c.beginPath();c.moveTo(x,y-r);
   c.quadraticCurveTo(x,y,x+r*.76,y);c.quadraticCurveTo(x,y,x,y+r);
   c.quadraticCurveTo(x,y,x-r*.76,y);c.quadraticCurveTo(x,y,x,y-r);c.fill();
 }
 function draw(ms){
  const t=ms*.001,s=scene;
  c.clearRect(0,0,W,H);
  if(s===1){
   c.strokeStyle='#b9ebf9'; c.lineWidth=1;
   for(let p of drops){
    const y=((p.y+t*(.25+p.p*.32))%1)*(H+50)-30,x=((p.x+1-y*.053/W)%1)*W;
    c.beginPath();c.moveTo(x,y);c.lineTo(x-1,y+4+p.scale*16);c.globalAlpha=.05+p.scale*.19;c.stroke();
   }
  }
  if([0,3,4].includes(s)){
   c.fillStyle='#fff9e5';
   for(let p of spark){
    let alpha=(1+Math.sin(t*(1+p.p*1.6)+p.phase))*.48;
    const x=p.x*W,y=p.y*H*.61;
    if(p.scale>.88)star(x,y,p.scale*(1+alpha*3.2),alpha*.82);
    else{c.globalAlpha=alpha*.8;c.fillRect(x,y,.55+p.scale,.55+p.scale)}
   }
   let n=(t+3.8)%11;
   if(n<1.65&&s===0){
     let x=W*.55-n*.14*W,y=.02*H+n*H*.12;
     let g=c.createLinearGradient(x,y,x+93,y-41);g.addColorStop(0,'#ffe5bc');g.addColorStop(1,'transparent');
     c.globalAlpha=.81*Math.sin(Math.PI*n/1.65);c.strokeStyle=g;c.lineWidth=1.3;c.beginPath();c.moveTo(x,y);c.lineTo(x+93,y-41);c.stroke();
     star(x,y,4,c.globalAlpha);
   }
  }
  if(s===4||s===5){
   c.fillStyle='#fff7d5';
   for(const p of spark){
    let a=Math.max(0,Math.sin(t*2+p.phase))**5;
    if(a>.1)star(p.x*W,(.57+p.y*.38)*H+Math.sin(t+p.phase)*2,1+3*p.p*a,.63*a);
   }
  }
  c.fillStyle=s===2?'#ffbf83':'#ffdf93';
  for(const p of motes){
   const x=(p.x*W+W*5+Math.cos(t*.8+p.phase)*16-(s===2?32:2.2)*t%(W*2))%W, y=(((p.y-t*(.008+p.p*.018))%1+1)%1)*H;
   const a=.25+.23*Math.sin(t*1.5+p.phase);
   let r=.63+p.scale*1.63;
   if(s===2&&p.p>.7){
     c.save(); c.translate(x,y);c.rotate(t+p.phase);c.globalAlpha=a+.1;
     c.beginPath();c.ellipse(0,0,r*2.2,r*.66,0,0,Math.PI*2);c.fill();c.restore();
   }else{
    c.globalAlpha=a;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    c.globalAlpha=a*.18;c.beginPath();c.arc(x,y,2.7*r,0,Math.PI*2);c.fill();
   }
  }
  let z=(ms-burstStart)/1550;
  if(z>=0&&z<1){
    c.fillStyle='#ffe0a5';
    for(const p of flares){
     let ang=p.phase,r=(1-(1-z)**3)*(.4+p.x)*Math.min(W,H)*.45;
     star(W*.5+Math.cos(ang)*r,H*.5+Math.sin(ang)*r+z*42,(1-z)*p.p*9,(1-z)*.95)
    }
  }
  c.globalAlpha=1;
 }
 function frame(now){
  if(!paused&&now-then>=limit){then=now;draw(now)}
  if(!paused&&!reduce.matches)raf=requestAnimationFrame(frame);
 }
 function check(){
  cancelAnimationFrame(raf);paused=document.hidden||reduce.matches;
  if(!paused)raf=requestAnimationFrame(frame);else if(reduce.matches)draw(0);
 }
 document.addEventListener('visibilitychange',check);
 reduce.addEventListener?.('change',check);
 new ResizeObserver(res).observe(cv);
 res();check();show(0);
 return {show,init,reduce,burst(){burstStart=performance.now()}};
})();
