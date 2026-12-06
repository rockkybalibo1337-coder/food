/* Подключить после основного script приложения, перед </body>. */
(() => {
'use strict';
const extra=[ // Ориентиры по типу продукта, не проверенные этикетки конкретных SKU
['cf_sm','Carrefour TW · Куриная грудка копчёная / smoked chicken breast 煙燻雞胸',125,24,2.5,1.5,120],
['cf_ed','Carrefour TW · Эдамаме очищенные / shelled edamame 毛豆仁',121,12,5,9,100],
['cf_sw','Carrefour TW · Батат печёный / baked sweet potato 烤地瓜',90,2,0.2,21,180],
['px_eg','PX Mart · Чайное яйцо / tea egg 茶葉蛋',140,12,9,2,55],
['px_ch','PX Mart · Куриная грудка на пару / steamed chicken breast 舒肥雞胸',120,25,1.5,1,120],
['px_ric','PX Mart · Рисовые шарики с кунжутом / sesame tangyuan 芝麻湯圓',270,4,10,41,100],
['fm_tea','FamilyMart TW · Чайное яйцо / tea egg 茶葉蛋',140,12,9,2,55],
['se_sw','7-Eleven TW · Печёный батат / roasted sweet potato 烤地瓜',90,2,0.2,21,180],
['dan_p','Dan Dan Hamburger · Бургер с хрустящей курицей / crispy chicken burger 丹丹漢堡',260,13,12,26,180],
['tkk_ch','TKK Fried Chicken · Жареная куриная ножка / fried drumstick 頂呱呱',255,21,15,9,100],
['mos_fr','MOS Burger TW · Картофель фри / fries 薯條',310,3.5,15,41,100],
['mos_on','MOS Burger TW · Луковые кольца / onion rings 洋蔥圈',320,4,17,38,85],
['p5_ry','Пятёрочка · Ряженка 4%',67,3,4,4.2,250],
['p5_pe','Пятёрочка · Перловка варёная',123,2.3,0.4,28,180],
['mg_gr','Магнит · Горошек консервированный',55,3.6,0.4,8.5,100],
['mg_sm','Магнит · Куриная грудка копчёная',125,24,2.5,1.5,120],
['vv_hu','ВкусВилл · Хумус классический',230,7,16,15,50],
['ln_ri','Лента · Рикотта',174,11,13,3,100],
['pk_su','Перекрёсток · Сулугуни',285,20,22,1,40]
];
for(const [id,name,...v] of extra){if(DB.some(x=>x.id===id))continue;const item={id,name,cat:name.split(' · ')[0]+' · ≈ справочно',flag:'',per100:v.slice(0,4),portionG:v[4],estimate:true};DB.push(item);searchIndex.push({...item,_s:(name+' '+item.cat).toLowerCase()});}
const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/вкусно и точка/g,'вкусно-точка').replace(/к[аэ]р[ие]?фур[а-я]*|каррефур[а-я]*/g,'carrefour').replace(/пятерочк[а-я]*/g,'пятерочка').replace(/магнит[ае]?($|\s)/g,'магнит$1').replace(/перекрестк[ае]/g,'перекресток').replace(/груд(?:к[а-я]*|ок)/g,'грудка').replace(/курин[а-я]*/g,'куриная').replace(/копчен[а-я]*/g,'копченая').replace(/(?:отвар|вар)ен[а-я]*/g,'вареная').replace(/(?:яйц[а-я]*|яиц)/g,'яйцо').replace(/банан[а-я]*/g,'банан').replace(/яблок[а-я]*/g,'яблоко').replace(/гречк[а-я]*/g,'гречка').replace(/рис[ау]?(?=\s|$)/g,'рис').replace(/кефир[ау]?(?=\s|$)/g,'кефир').replace(/сух(?:ого|ой|ая|их|ие)/g,'сухая');
const words=s=>norm(s).match(/[\p{L}\d%]+/gu)||[];
const catalog=DB.map(f=>({f,t:words(f.name)}));
const nums={'один':1,'одно':1,'одна':1,'одну':1,'пару':2,'два':2,'две':2,'три':3,'четыре':4,'пять':5,'половину':0.5,'пол':0.5};
const defaults={яйцо:'c13',банан:'f1',яблоко:'f2',кефир:'d9','куриная грудка':'c1','грудка куриная':'c1',овсянка:'g3',кофе:'hd1',латте:'hd3',капучино:'hd4'};
const ignored=new Set('я сегодня там на завтрак обед ужин съел съела поел поела выпил выпила еще из в от и а потом шт штуки штук порция порции порций'.split(' '));
function parse(raw){let s=norm(raw.trim()).replace(/(\d),(?=\d)/g,'$1.');let factor=1,unit='',explicit=false;
 const measure=s.match(/(?:^|\s)(\d+(?:\.\d+)?)\s*(килограмм(?:а|ов)?|грамм(?:а|ов)?|миллилитр(?:а|ов)?|литр(?:а|ов)?|кг|мл|г|л)(?=$|[\s.,])/u);
 if(measure){factor=Number(measure[1])*(/^(кг|килограмм|л)/.test(measure[2])?1000:1);unit=/^(мл|миллилитр|л)/.test(measure[2])?'мл':'г';s=s.replace(measure[0],' ');explicit=true;}
 let q=words(s).filter(w=>!ignored.has(w));if(!explicit){let i=q.findIndex(w=>Object.hasOwn(nums,w));if(i>=0){factor=nums[q[i]];q.splice(i,1);}else{const n=s.match(/(?:^|\s)(\d+(?:\.\d+)?)(?=\s|$)/);if(n){factor=+n[1];q=words(s.replace(n[0],' ')).filter(w=>!ignored.has(w));}}}
 const preferred=defaults[q.join(' ')];let hits=catalog.filter(x=>q.length&&q.every(w=>x.t.includes(w))).map(x=>x.f);if(preferred){const p=DB.find(f=>f.id===preferred);if(p)hits=[p,...hits.filter(f=>f!==p)];}
 // A short query with several valid interpretations requires a choice.
 return {raw,hits,chosen:preferred||hits.length===1?hits[0]:null,factor,explicit,unit};}
const box=document.createElement('section');box.className='card';box.lang='ru';box.innerHTML=`<div class="clabel">Быстрая запись · по описанию</div><label for="foodPhrase"><strong>Что ты съел?</strong></label><textarea id="foodPhrase" maxlength="1000" rows="2" placeholder="На обед съел две куриных грудки варёных и банан" style="width:100%;margin:9px 0;padding:10px;font:inherit;border:1px solid var(--b2);border-radius:10px"></textarea><div style="display:flex;gap:8px"><button class="mode-btn" data-mic>🎙 Диктовать</button><button class="mode-btn active" data-parse>Разобрать</button></div><small data-status role="status"></small><div data-list></div><button class="abtn" data-add hidden></button>`;
const host=document.querySelector('#page-today .mtabs');host.after(box);const $=s=>box.querySelector(s),text=$('textarea'),list=$('[data-list]'),add=$('[data-add]'),status=$('[data-status]');let rows=[];
function reset(){rows=[];list.replaceChildren();add.hidden=true;status.textContent='';}text.oninput=reset;
const el=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;return e;};
function totals(){let total=0;let ok=rows.length>0;for(const r of rows){const valid=r.chosen&&Number.isFinite(r.g)&&r.g>0&&r.g<=10000;if(valid){const m=macros(r.chosen,r.g);total+=m.cal;r.out.textContent=`≈ ${Math.round(m.cal)} ккал · Б ${fmt(m.prot)} / Ж ${fmt(m.fat)} / У ${fmt(m.carbs)} г`;}else{ok=false;r.out.textContent='Уточни продукт и количество.';}}add.hidden=!rows.length;add.disabled=!ok;add.textContent=ok?`Добавить в выбранный приём пищи · ≈ ${Math.round(total)} ккал`:'Сначала уточни выделенные позиции';}
function render(){list.replaceChildren();rows.forEach(r=>{const row=el('div','');row.className='sfc';row.style.marginTop='10px';row.append(el('strong',r.raw));const sel=el('select','');sel.style.cssText='width:100%;margin:7px 0;padding:6px';sel.setAttribute('aria-label','Продукт для '+r.raw);sel.add(new Option(r.hits.length?'Уточни вариант из базы':'Не распознано — выбери аналог',''));for(const f of r.hits.length?r.hits:DB)sel.add(new Option(f.name,f.id));sel.value=r.chosen?.id||'';row.append(sel);const label=el('label','');const input=el('input','');input.type='number';input.step='any';input.min='0.1';input.style.width='80px';input.setAttribute('aria-label','Вес или объём');const caption=el('span','');label.append(input,caption);row.append(label);r.out=el('div','');r.out.className='sfc-meta';row.append(r.out);list.append(row);
 function choose(){r.chosen=DB.find(f=>f.id===sel.value);r.g=r.explicit?r.factor:r.chosen?portionG(r.chosen)*r.factor:0;input.value=r.g||'';r.displayUnit=r.unit||(r.chosen?.unit==='ml'||/\d+ml/i.test(r.chosen?.name||'')?'мл':'г');caption.textContent=` ${r.displayUnit} · ${r.explicit?'из фразы':'оценка по стандартной порции'}`;}
 choose();sel.onchange=()=>{choose();totals()};input.oninput=()=>{r.g=input.valueAsNumber;caption.textContent=' '+r.displayUnit+' · исправлено';totals()};});totals();}
$('[data-parse]').onclick=()=>{reset();const s=text.value.trim();if(!s){status.textContent=' Напиши или продиктуй, что ты съел.';return;}const meals=[['завтрак','breakfast'],['обед','lunch'],['ужин','dinner']].filter(([w])=>words(s).includes(w));if(meals.length>1){status.textContent=' Разбери каждый приём пищи отдельно.';return;}if(meals.length)selMeal(meals[0][1]);rows=norm(s).replace(/(\d),(?=\d)/g,'$1.').split(/\s+(?:и|плюс)\s+|[,;+\n]/).filter(x=>x.trim()).map(parse);render();};
add.onclick=()=>{if(add.disabled||!rows.length)return;let id=entries.reduce((m,e)=>Math.max(m,Number(e.id)||0),Date.now());const next=entries.concat(rows.map(r=>{const m=macros(r.chosen,r.g);return {id:++id,date:todayStr(),meal:activeMeal,name:`${r.chosen.name} · ${fmt(r.g)} ${r.displayUnit}`,calories:m.cal,protein:m.prot,fat:m.fat,carbs:m.carbs};}));try{save(next)}catch{status.textContent=' Не удалось сохранить дневник. Проверь свободное место.';return;}entries=next;reset();text.value='';renderToday();toast('Приём пищи записан');};
const mic=$('[data-mic]'),Speech=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Speech){mic.disabled=true;mic.textContent='🎙 Используй микрофон клавиатуры';}else{const rec=new Speech();rec.lang='ru-RU';rec.interimResults=false;mic.title='Браузер может использовать свой онлайн-сервис распознавания';mic.onclick=()=>{try{rec.start();mic.disabled=true;status.textContent=' Слушаю…';}catch{status.textContent=' Микрофон недоступен.';}};rec.onresult=e=>{reset();text.value=(text.value+' '+e.results[0][0].transcript).trim();$('[data-parse]').click();};rec.onerror=e=>{status.textContent=e.error==='not-allowed'?' Разреши доступ к микрофону или введи текст.':' Не удалось распознать речь. Попробуй ещё раз или введи текст.';};rec.onend=()=>{mic.disabled=false;if(status.textContent===' Слушаю…')status.textContent='';};}
})();
