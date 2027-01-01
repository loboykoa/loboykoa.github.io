'use strict';
(()=>{
 const all=(q,el=document)=>Array.from(el.querySelectorAll(q));
 const id=key=>document.getElementById(key);
 const folds=all('[data-fold]');
 function reveal(hash){
   const target=id(hash.substring(1));
   const box=target?.closest('[data-fold]');
   if(box)box.hidden=false;
 }
 folds.forEach(el=>{
   el.hidden=true;
   const closer=el.querySelector('[data-close]');

   closer.hidden=false;
   closer.addEventListener('click',()=>{
     const at=el.dataset.fold==='box-game'?document.querySelector('.playbar a'):id(el.dataset.fold==='factory'?'home-factory':'home-duty');
     const section=el.dataset.fold==='box-game'?'examples':'tools';
     if(el.contains(id(location.hash.substring(1)))||!location.hash)history.replaceState(history.state,'','#'+section);
     el.hidden=true;
     at?.focus({preventScroll:true});
     at?.scrollIntoView({block:'center'});
   });
 });
 reveal(location.hash);
 window.addEventListener('hashchange',()=>{
   const dest=id(location.hash.substring(1));
   if(dest?.closest('[data-fold]')?.hidden){
     reveal(location.hash);
     requestAnimationFrame(()=>dest.scrollIntoView({block:'start'}));
   }
 });
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[href^="#"]');
   if(a&&!e.defaultPrevented&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0)reveal(a.hash);
 },true);
 const track=document.querySelector('.stops');
 if(track){
   const btns=all('button',track);
   function set(i){
     btns.forEach((b,j)=>{
       b.setAttribute('aria-pressed',String(i===j));
       id(b.getAttribute('aria-controls')).hidden=i!==j;
     });
     track.style.setProperty('--pos',i);
   }
   btns.forEach((b,i)=>b.addEventListener('click',()=>set(i)));
   track.hidden=false;set(0);
 }
 const sample=id('numberC');
 if(sample){
   const recalc=()=>{
     const n=sample.valueAsNumber;
     const fmt=n1=>n1.toLocaleString('ru-RU',{maximumFractionDigits:1});
     id('volC').textContent=Number.isInteger(n)&&sample.validity.valid?
       fmt(3*n)+' л → '+fmt(3.6*n)+' л. Разница '+fmt(0.6*n)+' л (+20%).':'Введите целое число от 1 до 100 000.';
   };
   sample.addEventListener('input',recalc);recalc();
 }
 const list=id('takeC');
 if(list){
   const rows=all('label',list);
   const report=()=>{
     const missing=rows.filter(x=>!x.querySelector('input').checked).length;
     id('tallyC').textContent=missing?'Осталось проверить '+missing+' из '+rows.length:'Вы отметили все пункты. Сверьте ответы со спецификацией.';
   };
   list.addEventListener('change',report);report();
   const dl=id('downloadC');dl.hidden=false;
   dl.addEventListener('click',()=>{
     const data=[['Вопрос для сверки','Статус по вашей отметке','Ответ фабрики','Строка в спецификации'],...rows.map(r=>[r.textContent.trim(),r.querySelector('input').checked?'Проверено':'Уточнить','',''])];
     const csv=data.map(r=>r.map(x=>'"'+x.replace(/"/g,'""')+'"').join(';')).join('\r\n');
     const url=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
     const a=document.createElement('a');a.href=url;a.download='proverka-fabriki.csv';
     document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
   });
   const print=id('printC');print.hidden=false;
   print.addEventListener('click',()=>window.print());
 }
})();
