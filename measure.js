"use strict";
(()=>{
const demo=document.getElementById('measure');
if(!demo)return;

const get=id=>document.getElementById(id),all=s=>Array.from(demo.querySelectorAll(s)),pressed=(el,on)=>el.setAttribute('aria-pressed',String(on)),reduce=matchMedia('(prefers-reduced-motion:reduce)');
let bow=true,current=-1,time=0,running=false,token=0,previous=0;
const poses=[[.53,.48],[0,Math.PI/2],[0,0],[.53,.48]];
function draw(a,v,n){
 const c=Math.cos(a),s=Math.sin(a),cv=Math.cos(v),sv=Math.sin(v),scale=14,h=bow?6:5;
 const point=(x,y,z)=>[320+scale*(x*c+y*s),196+scale*((x*s-y*c)*sv-(z-2.5)*cv)];
 const coord=p=>p.map(t=>t.toFixed(2)).join(',');
 let svg='<defs><linearGradient id="lid" x2=".7" y2="1"><stop stop-color="#f9deac"/><stop offset="1" stop-color="#d99b57"/></linearGradient><linearGradient id="side" x2=".7" y2="1"><stop stop-color="#da9f5c"/><stop offset="1" stop-color="#b97536"/></linearGradient><pattern id="grain" width="11" height="8" patternUnits="userSpaceOnUse"><path d="M0 2h5m2 4h2" stroke="#fff" stroke-width=".8" opacity=".14"/></pattern><filter id="soft" x="-50%" width="200%" y="-80%" height="260%"><feGaussianBlur stdDeviation="11"/></filter></defs>';
 function face(ps,fill,stroke='none',w=0){svg+='<polygon points="'+ps.map(p=>coord(point(...p))).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round"/>'}
 function edge(x,y,xx,yy,color='#173b51',width=2,dash=''){svg+='<path d="M'+x+' '+y+'L'+xx+' '+yy+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-dasharray="'+dash+'"/>'}
 function words(x,y,label,color='#143246',fs=23,anchor='middle'){svg+='<text x="'+x+'" y="'+y+'" font-size="'+fs+'" text-anchor="'+anchor+'" font-weight="660" fill="'+color+'">'+label+'</text>'}
 const top=(x,y,W,H,z=5)=>[[x,y,z],[x+W,y,z],[x+W,y+H,z],[x,y+H,z]];
 const front=(x,w,z,H)=>[[x,-10,z],[x+w,-10,z],[x+w,-10,z+H],[x,-10,z+H]];
 const right=(x,w,z,H)=>[[15,x,z],[15,x+w,z],[15,x+w,z+H],[15,x,z+H]];
 svg+='<g filter="url(#soft)" opacity=".20">';
 face(top(-15.1,-10.2,30.4,20.2,-.5),'#173441');
 svg+='</g>';
 face(front(-15,30,0,5),'url(#side)','#a26331',1);
 face(right(-10,20,0,5),'#a86632','#935026',1);
 face(front(-15,30,3.65,.23),'#965927');face(right(-10,20,3.65,.23),'#7a3f21');
 face(front(-15,30,3.88,1.12),'#d69654');face(right(-10,20,3.88,1.12),'#ba7137');
 face(front(-15,30,0,5),'url(#grain)');
 face(front(-12.9,6.1,.7,2.55),'#fffaf1');
 for(let i=0;i<17;i++)face(front(-12.5+i*.30,.105+.06*(i%3),1.14,1.14+.16*(i%2)),'#283a40');
 face(front(9,.14,1.1,1.8),'#6c3f20');face(front(10,.14,1.1,1.8),'#6c3f20');
 for(let xx of [9,10])face([[xx-.35,-10,2.53],[xx+.49,-10,2.53],[xx+.07,-10,3.16]],'#6c3f20');
 face(front(8.5,2.1,.84,.13),'#6c3f20');
 face(top(-15,-10,30,20),'url(#lid)','#bb7a3a',.8);
 face(top(-15,-10,30,20),'url(#grain)');
 if(bow){
  face(front(-1.05,2.1,0,5),'#aa2b17');face(right(-1.05,2.1,0,5),'#971e11');
  face(top(-15,-1.05,30,2.1),'#d24128');face(top(-1.05,-10,2.1,20),'#e64e30');
  face(top(-.92,-10,.1,20),'#ff987d');face(top(.86,-10,.10,20),'#ff987d');
  for(let sign of [-1,1]){
   
   const loop=(u,side)=>[sign*u,sign*u*.34+side*(.48+u*.11),5+.92*Math.sin(Math.PI*u/4)];
   for(let i=0;i<24;i++){const u=i/6,w=(i+1)/6;face([loop(u,-1),loop(w,-1),loop(w,1),loop(u,1)],i<10?'#b42d1e':i<15?'#fd7255':'#dc4028',i<10?'#b42d1e':i<15?'#fd7255':'#dc4028',.6)}
  }
  face([[-.76,-.75,5],[.76,-.75,5],[.76,-.75,6],[-.76,-.75,6]],'#b82c14');
  face([[.76,-.75,5],[.76,.75,5],[.76,.75,6],[.76,-.75,6]],'#921e0c');
  face(top(-.76,-.75,1.52,1.5,6),'#ff7153');
 }
 if(n===1){
  edge(110,360,530,360);edge(110,349,110,370);edge(530,349,530,370);
  words(320,388,'30 см');edge(87,56,87,336);edge(77,56,96,56);edge(77,336,96,336);
  svg+='<g transform="rotate(-90 64 196)">';words(64,196,'20 см');svg+='</g>';
  for(let i=1;i<30;i++)edge(110+i*14,360,110+i*14,360-(i%5===0?9:4),'#526b70',1);
  for(let i=1;i<20;i++)edge(87,56+i*14,87+(i%5===0?9:4),56+i*14,'#526b70',1);
 }else if(n===2){
   const yy=231-14*h;edge(85,231,589,231);edge(91,yy,577,yy,'#bc341d',2,'7 6');
   edge(561,yy,561,231,'#bc341d',3);edge(550,yy,572,yy,'#bc341d',3);edge(550,231,572,231,'#bc341d',3);
   words(574,203,h+' см','#b62b14',24,'start');
   words(320,82,bow?'Верхняя точка банта':'Плоская крышка','#9f2b12',26);edge(320,97,320,yy-5,'#bc341d');
   if(bow){edge(92,161,92,231);edge(83,161,101,161);words(75,203,'5 см','#233d47',22,'end')}
   words(320,288,'Измеряйте от плоскости стола','#274759',23);
 }else if(n===3){
   words(320,36,'30 × 20 × '+h+' см','#153e4e',27);
   words(320,378,bow?'3,6 л на набор':'3 л на набор','#ae341c',26)
 }
 get('drawing').innerHTML=svg;
 get('drawing').setAttribute('aria-label','Один набор в коробке. Длина 30 см, ширина 20 см, высота '+h+' см.');
}

function captions(n){
 const rows=[
 ['Соберите весь набор','Два полотенца, вкладыш и коробка продаются вместе. Положите всё внутрь и закройте упаковку.','Один набор · одна коробка','Шаг 1 из 4'],
 ['Измерьте стороны','Положите коробку на ровный стол. Измерьте длину и ширину между крайними точками упаковки.','30 × 20 см','Шаг 2 из 4 · вид сверху'],
 ['Проверьте высоту',bow?'Измерьте от стола до верхней точки банта. Ленту не прижимайте.': 'Без банта верхняя точка — крышка. Измерьте высоту от стола до неё.',bow?'5 + 1 = 6 см':'5 см','Шаг 3 из 4 · вид сбоку'],
 ['Сравните объём',bow?'Бант добавил 0,6 л к каждому набору. Для 50 наборов это ещё 30 л.':'Плоская коробка занимает 3 л. У 50 таких наборов суммарный объём 150 л.',bow?'30 × 20 × 6 = 3 600 см³':'30 × 20 × 5 = 3 000 см³','Шаг 4 из 4 · один набор']
 ];
 ['stepName','desc','formula','label'].forEach((id,i)=>get(id).textContent=rows[n][i]);
 all('.steps button').forEach((b,i)=>pressed(b,n===i));
}
let moving=false;
function render(){
 const n=Math.min(3,Math.floor(time/3000));
 const ms=time-n*3000;
 let fraction=reduce.matches||!running||!n?1:Math.min(1,ms/665);
 fraction=fraction*fraction*(3-2*fraction);
 if(current!==n)captions(n);
 if(n!==current||fraction<1||moving||!running){
  const from=poses[Math.max(0,n-1)],to=poses[n];
  const pos=to.map((x,i)=>from[i]+(x-from[i])*fraction);
  draw(pos[0],pos[1],fraction<1?0:n);
 }
 moving=fraction<1;current=n;
 get('progress').style.width=(100*time/12000)+'%';
}
function stop(){
 running=false;cancelAnimationFrame(token);
 if(moving)render();
 get('play').textContent=time>=12000?'▶ Повторить':time?'▶ Продолжить':'▶ Показать за 12 с';
}
function tick(t){
 if(!running)return;
 time=Math.min(12000,time+Math.max(0,t-previous));previous=t;render();
 if(time>=12000)stop();else token=requestAnimationFrame(tick);
}
function seek(n){stop();time=3000*n;current=-1;render();stop()}
get('play').onclick=()=>{
 if(running)return stop();
 if(time>=12000)seek(0);
 if(current>0&&time%3000<665)time=current*3000+665;
 running=true;previous=performance.now();
 get('play').textContent='Ⅱ Пауза';token=requestAnimationFrame(tick);
};
get('reset').onclick=()=>seek(0);
all('.steps button').forEach((button,i)=>button.onclick=()=>seek(i));
function choose(value){bow=value;pressed(get('pack'),bow);pressed(get('flat'),!bow);seek(current===3?3:2)}
get('pack').onclick=()=>choose(true);get('flat').onclick=()=>choose(false);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('pagehide',stop);
seek(0);demo.hidden=false;get('jumpDemo').hidden=false;
if(location.hash==='#measure')requestAnimationFrame(()=>demo.scrollIntoView({block:'start'}));
})();
