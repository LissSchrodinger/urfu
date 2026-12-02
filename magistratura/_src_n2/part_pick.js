/* Подбор программы за 4 вопроса (компонент лендингов; 02.12 — по Figma, эскиз A: «Лендинги уровней», секция «Подбор» 97:1879).
   Нужны глобальные PROGS, AREAS, S, draw, fb из part_rest.js и figLight из part_top.js. В конце применяет фильтры к списку #programs и прокручивает к нему.
   Открывают: .pkf (плавающая) и любые [data-pick].
   Раскладка: слева — прогресс, вопрос, внизу крупное число программ; справа — варианты столбиком. Без «Вопрос N из 4», без цифр в вариантах,
   без кнопки «Показать N» — переход по клику на вариант. Фон окна — лучи первого экрана (20 %) со светом от курсора. */
(()=>{if(typeof PROGS==='undefined'||typeof S==='undefined')return;
const P=PROGS,LS=S;
const inA=(p,i)=>AREAS[i][1].includes(p.pre);
const pl=n=>{const a=n%10,b=n%100;return a===1&&b!==11?'программа':a>=2&&a<=4&&(b<12||b>14)?'программы':'программ'};
const vb=n=>n%10===1&&n%100!==11?'подходит':'подходят';
const W={l:'',a:-1,f:'',b:0};let step=0;const H=[];
const fit=(s,p)=>(!s.l||p.l===s.l)&&(s.a<0||inA(p,s.a))&&(!s.f||p.forms.includes(s.f))&&(!s.b||p.bud>0);
const cnt=s=>P.filter(p=>fit(s,p)).length;
const fm=n=>n.toLocaleString('ru-RU').replace(/ |,/g,' ');
const price=(s,f)=>{const v=P.filter(p=>fit(s,p)).flatMap(p=>p.F.filter(x=>x.f===f&&x.p>0).map(x=>x.p));return v.length?'Стоимость от '+fm(Math.min(...v))+' ₽':''};
const seats=s=>{const R=P.filter(p=>fit(s,p));const n=R.reduce((a,p)=>a+(s.f?p.F.filter(x=>x.f===s.f).reduce((b,x)=>b+x.b,0):p.bud),0);return n?'Всего '+fm(n)+' '+(n%10===1&&n%100!==11?'бюджетное место':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'бюджетных места':'бюджетных мест'):''};
const Q=[
 {k:'l',t:'Что ближе?',o:()=>[['М','Хочу расширить образование, компетенции и возможности','Магистратура — углублённые знания по направлению'],['СВ','Уже понимаю, для какой задачи мне нужны знания','Специализированное высшее — подготовка под конкретную профессиональную задачу: научные исследования, развитие в профессии или управление'],['','Пока не знаю — покажи оба','']]},
 {k:'a',t:'Какая область?',o:()=>AREAS.map((a,i)=>[i,a[0],'']).concat([[-1,'Любая','']])},   /* 02.12 Василиса: только названия */
 {k:'f',t:'Как удобнее учиться?',o:()=>[['Очная','Очная'],['Очно-заочная','Очно-заочная'],['Заочная','Заочная'],['','Неважно']].map(([v,t])=>[v,t,v?price({...W,f:v},v):''])},
 {k:'b',t:'Нужны бюджетные места?',o:()=>[[1,'Да, только с бюджетом',seats({...W,b:1})],[0,'Неважно','']]}];
const IA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 19-7-7 7-7M19 12H5"/></svg>',IX='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
document.body.insertAdjacentHTML('beforeend',`<button type="button" class="pkf" id="pkf" aria-haspopup="dialog">Подобрать программу <small>4 вопроса</small></button>
<div class="pk" id="pk" hidden><div class="pkb" tabindex="-1" role="dialog" aria-modal="true" aria-label="Подбор программы"><div class="pkbg" id="pkbg" aria-hidden="true"></div>
<div class="pkt"><button class="pki" id="pkbk" aria-label="Назад" hidden>${IA}</button><button class="pki pkx" id="pkx" aria-label="Закрыть">${IX}</button></div>
<div class="pkm"><div class="pkh"><div class="pkd" id="pksp"></div><h2 id="pkh"></h2></div><div class="pko" id="pko"></div><div class="pkn" aria-live="polite"><b id="pkn">${P.length}</b><span id="pknl"></span></div></div>
</div></div>`);
const g=i=>document.getElementById(i),pk=g('pk');
/* фон: копия лучей первого экрана, без шума, среза и затемнения; slice по центру — как в Figma (920×520 → веер 920×572, сдвиг −26) */
(()=>{const src=document.querySelector('.top>svg.figbg');if(!src)return;const s=src.cloneNode(true);
 s.querySelectorAll('.noise,.pgcut,.mscrim,linearGradient[id^="fbl"],path[fill^="url(#fbl"]').forEach(e=>e.remove());s.removeAttribute('style');
 s.setAttribute('class','pkrays');s.setAttribute('viewBox','0 60 1440 896');s.setAttribute('preserveAspectRatio','xMinYMid slice');
 g('pkbg').appendChild(s);if(typeof figLight==='function')figLight(s,'pkl')})();
function num(to){const el=g('pkn'),from=+el.textContent||0,t0=performance.now();const go=t=>{const k=Math.min(1,(t-t0)/450),e=1-Math.pow(1-k,3);el.textContent=Math.round(from+(to-from)*e);if(k<1)requestAnimationFrame(go)};
 matchMedia('(prefers-reduced-motion:reduce)').matches?el.textContent=to:requestAnimationFrame(go);g('pknl').textContent=pl(to)+' '+vb(to)}
function render(){g('pksp').innerHTML=Q.map((_,i)=>`<i class="${i<=step?'on':''}"></i>`).join('');g('pkbk').hidden=step===0;
 const q=Q[step];const opts=q.o().filter(([v])=>cnt({...W,[q.k]:v})>0);
 g('pkh').textContent=q.t;
 g('pko').innerHTML=opts.map(([v,t,sub])=>`<button data-v="${v}"><b>${t}</b>${sub?`<small>${sub}</small>`:''}</button>`).join('');
 g('pko').classList.remove('pkfd');void g('pko').offsetWidth;g('pko').classList.add('pkfd');
 g('pko').querySelectorAll('button').forEach(b=>b.onclick=()=>{const v=b.dataset.v;H.push({...W});W[q.k]=q.k==='a'||q.k==='b'?+v:v;step++;step<Q.length?render():apply()});num(cnt(W));
 pk.querySelector('.pkb').focus({preventScroll:true})}   /* фокус на окно, не на вариант: без рамки на первом пункте; Tab ведёт к «Назад» и вариантам */
function apply(){LS.l=W.l;LS.a.clear();if(W.a>=0)LS.a.add(String(W.a));LS.f.clear();if(W.f)LS.f.add(W.f);
 LS.i.clear();LS.q='';const sq=document.querySelector('#programs input[type=search],#programs .srch input');if(sq)sq.value='';
 LS.b=!!W.b;if(typeof fb!=='undefined'&&fb){fb.classList.toggle('on',LS.b);fb.setAttribute('aria-checked',LS.b)}
 LS.pg=1;draw();close();const t=document.getElementById('programs');if(t)setTimeout(()=>t.scrollIntoView({behavior:'smooth'}),120)}
let last=null;
function open(){last=document.activeElement;Object.assign(W,{l:'',a:-1,f:'',b:0});H.length=0;step=0;g('pkn').textContent=P.length;pk.hidden=false;document.documentElement.style.overflow='hidden';requestAnimationFrame(()=>pk.classList.add('on'));render()}
function close(){pk.classList.remove('on');document.documentElement.style.overflow='';setTimeout(()=>{pk.hidden=true},300);last&&last.focus&&last.focus({preventScroll:true})}
g('pkbk').onclick=()=>{if(!H.length)return;Object.assign(W,H.pop());step--;render()};
g('pkx').onclick=close;pk.addEventListener('click',e=>{if(e.target===pk)close()});
addEventListener('keydown',e=>{if(!pk.hidden&&e.key==='Escape')close()});
g('pkf').onclick=open;document.querySelectorAll('[data-pick]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();open()}));
window.pkOpen=open;window.pkGo=i=>{const b=g('pko').querySelectorAll('button')[i];b&&b.click()};   /* для проверки состояний */
const fbtn=g('pkf'),hero=document.querySelector('.top'),hide=[document.getElementById('programs'),document.getElementById('apply')].filter(Boolean);
const vis=new Set();const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?vis.add(e.target):vis.delete(e.target));upd()},{threshold:0});
const upd=()=>{const past=hero?hero.getBoundingClientRect().bottom<80:scrollY>600;fbtn.classList.toggle('on',past&&!vis.size)};
hide.forEach(h=>io.observe(h));addEventListener('scroll',upd,{passive:true});upd();
})();
