'use strict';
(()=>{
const $=s=>document.getElementById(s);
const search=$('q'), list=$('matches'), money=$('price'), qty=$('qty'), form=$('duty');
const book=window.BOOK, root=document.body.dataset.root||'';
const fmt=n=>new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}).format(n), rub=n=>fmt(n)+' ₽';
const codeText=s=>s.slice(0,4)+' '+s.slice(4,6)+' '+s.slice(6,9)+' '+s.slice(9);
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[ё]/g,'е').replace(/[-–—/\\.,()+]/g,' ').replace(/\s+/g,' ').trim();
const specials={
 '4819100000':['Коробки из гофрокартона','Проверьте, есть ли между слоями волнистый слой. Сравните с кодом 4819 20 000 0 для складных коробок из негофрированного картона.','гофрокоробки гофрокартон картонная упаковка'],
 '4819200000':['Складные коробки из негофрированного картона','Для проверки нужны материал, фото развёртки и способ складывания коробки.','картонная упаковка'],
 '3923100000':['Пластмассовые коробки и ящики для упаковки','Уточните назначение. Упаковочная тара и бытовой органайзер могут классифицироваться по-разному.','пластиковые коробки тара ящики пластик'],
 '3923301090':['Прочие пластиковые флаконы и бутылки до 2 л включительно','Нужны материал и объём. Для преформ и ёмкостей более двух литров предусмотрены другие позиции.','пластиковые бутылки тара флаконы пластик'],
 '8507600000':['Литий-ионные аккумуляторы','Проверьте состав, назначение и комплектность. Для прибора со встроенной батареей код самой батареи может не подойти.','литий ионный литиевые аккумуляторы батареи'],
 '8482109008':['Подшипники шариковые, прочие','Для ряда подшипников из Китая действует отдельная антидемпинговая мера. Проверьте вид подшипника и производителя. Показан только базовый тариф.','подшипники качения шариковые'],
 '8517130000':['Смартфоны','Сверьте функции устройства и комплектацию поставки. Нулевая пошлина не отменяет остальные проверки и платежи.','смартфон телефоны мобильные']
};
let current=null, options=[], picked=-1;
const records=book?book.rows.map(r=>({r:r, own:normalize(r[1]+' '+(specials[r[0]]?.[0]||'')+' '+((specials[r[0]]||[])[2]||'')),main:normalize(book.parents[r[0].slice(0,4)]||''),group:normalize(book.groups[r[0].slice(0,2)][1])})):[];
const rowMap=new Map(records.map(d=>[d.r[0],d.r]));
const title=r=>specials[r[0]]?.[0]||r[1]||'Товарная позиция';
function clearList(){list.replaceChildren();list.hidden=true;search.setAttribute('aria-expanded','false');search.removeAttribute('aria-activedescendant');picked=-1;options=[]}
function reset(){current=null;$('cid').textContent='Предварительный расчёт';$('rtitle').textContent='Выберите товар в списке';$('rinfo').textContent='Для точной классификации проверьте материал, назначение и комплектность. Десятизначный код можно ввести с пробелами.';$('rate').textContent='—';$('total').textContent='—';$('unit').textContent='';$('warn').textContent='';$('sources').hidden=true;$('math').textContent='';$('rateFlag').textContent='';$('morecode').hidden=true;$('doc').removeAttribute('href')}
function fill(r){
 reset();clearList();current=r;
 let [code,desc,rate,page,foot]=r, pref=code.slice(0,2),parent=book.parents[code.slice(0,4)];
 search.value=codeText(code);$('cid').textContent='ТН ВЭД  ·  '+codeText(code);
 $('rtitle').textContent=title(r);
 $('rinfo').textContent=(parent||book.groups[pref][1])+(specials[code]?' · '+desc:'');
 $('rate').textContent=rate==null?'Уточнить':fmt(rate)+' %';$('sources').hidden=false;
 $('doc').href=book.groups[pref][0]+(page?'#page='+page:'');$('doc').textContent='ЕЭК · группа '+pref+(page?', стр. '+page:'');
 $('noteDoc').hidden=!foot;$('noteDoc').textContent=foot?'Сноска '+foot+'С':'';
 $('measure').hidden=!code.startsWith('8482');
 $('warn').textContent=rate==null?'Для этого кода ставка требует проверки по первоисточнику. Возможны специальные условия, сноска или расчёт по весу либо количеству. Автоматическую сумму не показываю.':specials[code]?.[1]||(code.startsWith('8482')?'Проверьте антидемпинговые меры и изготовителя. Они могут изменить сумму.':'Сопоставьте описание с полным текстом позиции и проверьте особые меры для страны происхождения.');
 if(code.startsWith('854470000'))$('warn').textContent='Коды обновились в справочнике ФНС. Сверьте дату действия и редакцию ЕТТ по решению № 150 от 24.11.2026. Расчёт отключён.';
 if(['4819100000','3923100000','8507600000'].includes(code)){$('morecode').hidden=false;$('morecode').href=root+'tnved/'+code+'/index.html'}
 if(foot)$('rateFlag').textContent='Временная нулевая ставка по сноске '+foot+'С закончилась 30.09.2022.';
 compute()
}
function parse(value, integer=false){
 const cleaned=value.trim().replace(/[\s\u00a0\u202f]/g,'').replace(',','.');
 if(!(integer?/^[0-9]{1,9}$/:/^[0-9]{1,12}(?:\.[0-9]{1,2})?$/).test(cleaned)||Number(cleaned)<=0)return null;
 return Number(cleaned)
}
function compute(show=false){
 $('total').textContent='—';$('unit').textContent='';$('math').textContent='';
 if(!current){if(show)$('math').textContent='Сначала выберите действующий код из справочника.';return}
 const rate=current[2],val=parse(money.value),units=parse(qty.value,true);
 if(rate==null){$('total').textContent='По таблице';return}
 if(!val){if(show||money.value.trim())$('math').textContent='Введите положительную таможенную стоимость в рублях, до двух знаков после запятой.';return}
 const kopecks=BigInt(Math.round(val*100)),basisPoints=BigInt(Math.round(rate*100));
 const sum=Number((kopecks*basisPoints+5000n)/10000n)/100;
 $('math').textContent=rub(val)+' × '+fmt(rate)+' % = '+rub(sum);
 $('total').textContent=rub(sum);
 if(qty.value.trim())$('unit').textContent=units?'Пошлина на единицу ≈ '+rub(sum/units):'Количество должно быть целым числом больше нуля.';
}
function find(){
 reset();clearList();const input=normalize(search.value);if(!input)return;
 let raw=search.value.trim(),num=/^[\s0-9.\-]+$/.test(raw), digits=raw.replace(/\D/g,'');
 if(num&&digits.length===10&&rowMap.has(digits)){fill(rowMap.get(digits));return}
 const keys=input.split(' ').filter(Boolean).map(k=>k.length>=6?k.replace(/(ые|ие|ая|ое|ов|ам|ки|ка|ый|и|ы|а|я|у|ь)$/,''):k);
 let found=[];
 if(num&&digits.length>0&&digits.length<10)found=records.filter(d=>d.r[0].startsWith(digits))
 else if(!num&&input.length>=2)found=records.filter(d=>keys.every(k=>d.own.includes(k)||d.main.includes(k)||d.group.includes(k))).sort((a,b)=>{const value=d=>keys.reduce((p,k)=>p+(d.own.includes(k)?12:d.main.includes(k)?3:0),0)+(specials[d.r[0]]?1:0);return value(b)-value(a)});
 if(!num&&input.length<2)return;
 options=found.slice(0,18).map(d=>d.r);list.hidden=false;search.setAttribute('aria-expanded','true');
 if(!options.length){const p=document.createElement('p');p.textContent=num?'Такого кода в срезе нет. Проверьте цифры или введите первые четыре.':'Ничего не найдено. Попробуйте материал, назначение или код.';list.append(p);return}
 options.forEach((r,i)=>{const b=document.createElement('button');b.type='button';b.id='choice'+i;b.setAttribute('role','option');const c=document.createElement('b'),n=document.createElement('span'),sub=document.createElement('small');c.textContent=codeText(r[0]);n.textContent=title(r);sub.textContent=(book.parents[r[0].slice(0,4)]||book.groups[r[0].slice(0,2)][1]).slice(0,110);n.append(sub);b.append(c,n);b.onclick=()=>fill(r);list.append(b)});
 if(found.length>options.length){const p=document.createElement('p');p.textContent='Показаны первые '+options.length+' из '+found.length+'. Уточните запрос.';list.append(p)}
}
if(!book){reset();$('warn').textContent='Не удалось загрузить справочник. Откройте страницу из полной папки сайта.';search.disabled=true;return}
search.addEventListener('input',find);search.addEventListener('keydown',e=>{
 if(e.key==='Escape')clearList();
 if(!options.length)return;
 if(e.key==='Enter'){e.preventDefault();if(picked>=0||options.length===1)fill(options[Math.max(picked,0)]);else $('math').textContent='Выберите подходящий вариант из списка.'}
 if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();picked=(picked+(e.key==='ArrowDown'?1:-1)+options.length)%options.length;list.querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('chosen',i===picked);b.setAttribute('aria-selected',i===picked?'true':'false')});search.setAttribute('aria-activedescendant','choice'+picked);$('choice'+picked).scrollIntoView({block:'nearest'})}
});
document.querySelectorAll('[data-code]').forEach(b=>b.addEventListener('click',()=>{let r=rowMap.get(b.dataset.code);if(r){fill(r);money.focus({preventScroll:true})}}));
[money,qty].forEach(el=>el.addEventListener('input',()=>compute()));
form.addEventListener('submit',event=>{event.preventDefault();if(!current&&options.length===1)fill(options[0]);compute(true);if(innerWidth<801)$('answer').scrollIntoView({block:'nearest'})});
const query=new URLSearchParams(location.search).get('code'),preset=query||document.body.dataset.preset;
if(preset&&rowMap.has(preset))fill(rowMap.get(preset));else if(query){reset();search.value=query.slice(0,52);find()}else reset();
const task=$('task'),transfer=$('transfer');
function prefill(){
 if(!current||!task||task.value.trim())return;
 const name=title(current).slice(0,220);
 task.value='Товар — '+name+'. Предварительный код ТН ВЭД '+codeText(current[0])+'. '+(parse(qty.value,true)?'Количество — '+qty.value.trim()+' шт. ':'')+'Город и срок получения — ';
}
if(transfer)transfer.addEventListener('click',()=>{
 if(task){prefill();task.focus({preventScroll:true})}
 else if(current){transfer.href=root+'index.html?code='+current[0]+'#request'}
 else transfer.href=root+'index.html#request'
});
if(task&&current&&location.hash==='#request')prefill();
})();
