import {catalog,markets,byId} from './catalog.js';
import {familyPlan,calculate,optionsFor} from './engine.js';
import {state as s,save,config,restore,compact,t,name,dish,money,number,measure,amount,dateLabel,refresh,reports} from './state.js';
import {fold,today,optimize,ingredientCost,ingredientRates,scaledIngredient,purchaseKey,splitTotals} from './pricing.js';
import {countryNames,langNames} from './i18n.js';
import {method} from './cooking.js';
import {brand,div,el,note,label,button,choice,heading,input,toggle,details,round,photo,icon,dialog,toast} from './ui.js';
import {sourceText,sourceNotice,pricesPage,offerLink,unitPrice,manual} from './prices-view.js';
import {wizard,begin,pantryView,storesView,storesValid} from './wizard.js';

const root=document.querySelector('main');
const header=document.querySelector('#head');
const modal=document.querySelector('dialog');
let selectedDay=0,redrawPrices;
let route=location.hash.slice(1)||'home';
let day=today();
function go(target) {
  if(target!==route)history.pushState(null,'','#'+target);
  route=target;
  render();window.scrollTo(0,0);
}
window.addEventListener('popstate',()=>{
  route=location.hash.slice(1)||'home';
  render();window.scrollTo(0,0);
});
function render() {
  day=today();
  if(modal.open)modal.close();
  header.replaceChildren();root.replaceChildren();
  document.documentElement.lang=s.lang;
  const priceRoute=['prices','prices-local','prices-csp'].includes(route);
  document.title='tastybudget · '+t(priceRoute?'prices':route.startsWith('step')?'plan':route);
  if(/^step[1-9]$/.test(route)){wizard(+route.slice(-1),header,root,go);return}
  root.className='page '+route;
  const h=div(header,'bar');
  brand(h,()=>go('home'));
  const nav=el(h,'nav');
  for(const [tab,key] of [['plan','plan'],['recipes','book'],['shopping','bag'],['prices','tag']]){
    if(!s.menu&&(tab==='plan'||tab==='shopping'))continue;
    choice(nav,t(tab),route===tab||tab==='prices'&&priceRoute,()=>go(tab),'nav',key);
  }
  if(priceRoute)redrawPrices=pricesPage(root,route.split('-')[1]);
  else if(route==='recipes')recipePage();
  else if(s.menu&&['plan','shopping'].includes(route))resultPage();
  else landing();
}
function landing() {
  const section=el(root,'section','hero');
  const copy=div(section,'hero-copy');
  const title=heading(copy,t('title')+' ',1);
  el(title,'em','',t('accent'));
  note(copy,t('intro'),'lead');
  const call=div(copy,'actions');
  button(call,t(s.menu?'plan':'start'),()=>s.menu?go('plan'):begin(go),'primary','arrow');
  if(s.menu)button(call,t('change'),()=>begin(go),'soft','edit');
  else label(call,t('free'),'micro');
  const prefs=div(copy,'prefs');
  const countries=div(prefs,'regions');
  countries.setAttribute('aria-label',t('country'));
  for(const [country,title] of Object.entries(countryNames)){
    const b=choice(countries,title,s.country===country,()=>{
      if(s.country!==country){
        s.regions??={};
        const {menu,stores,mode,checked,extras,onlyStore}=s;
        s.regions[s.country]={menu,stores,mode,checked,extras,onlyStore};
        Object.assign(s,s.regions[country]||{menu:null,onlyStore:"",checked:[],extras:[],mode:country==='LV'?'retail':'demo',
          stores:country==='LV'?['Rimi','Barbora']:[...markets[country].stores]});
        s.country=country;s.lang=markets[country].lang;
        selectedDay=0;save();render();
      }
    },'country');
    const flag=document.createElement('i');flag.className='flag '+country;b.prepend(flag);
  }
  const langs=div(prefs,'segments');
  langs.setAttribute('aria-label',t('language'));
  for(const lang of [markets[s.country].lang,'en','ru']){
    choice(langs,langNames[lang],s.lang===lang,()=>{s.lang=lang;save();render()}).lang=lang;
  }
  const r=byId.get('dish-24');
  const feature=button(section,'',()=>recipeInfo(r),'feature');
  const img=el(feature,'img');img.src='./assets/chicken.webp';img.alt='';
  const caption=div(feature,'caption');
  const left=div(caption,'');
  label(left,t('dinner')+' · '+r.minutes+' '+t('min'));
  el(left,'strong','',dish(r));icon(caption,'arrow');
  const row=div(root,'line title-row');
  heading(row,t('ideas'));
  button(row,t('allRecipes'),()=>go('recipes'),'link','arrow');
  const cards=div(root,'recipe-grid teaser');
  for(const i of [15,28,21,47])recipeCard(cards,catalog[i]);
  const faq=div(root,'faq');
  heading(faq,t('faq'));
  for(const key of ['how','privacy'])note(details(faq,t(key)),t(key+'Answer'));
  const d=details(faq,t('source'));sourceNotice(d);button(d,t('prices'),()=>go('prices'),'link','tag');
  note(faq,t('pictures'));
}
function heart(p,r){
  const b=round(p,t('favorite')+' · '+dish(r),'heart',()=>{
    s.favorites=toggle(s.favorites,r.id);
    save();
    for(const node of document.querySelectorAll('[data-favorite]')){
      if(node.dataset.favorite!==r.id)continue;
      node.classList.toggle('active',s.favorites.includes(r.id));
      node.setAttribute('aria-pressed',s.favorites.includes(r.id));
    }
    if(!modal.open&&route==='recipes'&&filter==='favorite')drawCatalog();
  },s.favorites.includes(r.id));
  b.dataset.favorite=r.id;
}
function activeRates(){
  return ingredientRates(config().offers,s.onlyStore?[s.onlyStore]:s.stores);
}
function recipeCard(p,r,rates){

  const c=el(p,'article','recipe');
  const b=button(c,'',()=>recipeInfo(r),'recipe-open');
  const pic=photo(b,r);
  const dur=label(pic,'','duration');
  icon(dur,'clock');label(dur,r.minutes+' '+t('min'),'');
  el(b,'strong','',dish(r));
  if(rates){
    const price=ingredientCost(r,rates);
    if(price!==null)label(b,'≈ '+money(price)+' / '+t('per'),'recipe-cost');
  }
  heart(c,r);
}
function recipeInfo(r){
  const p=dialog(dish(r),t('close'));
  const pic=photo(p,r,'recipe-hero');
  heart(pic,r);
  label(p,[t(r.meal|| (r.slot==='main'?'dish':'breakfast')),r.minutes+' '+t('min'),...r.equipment.map(t)].join(' · '));
  heading(p,dish(r));
  const servings=div(p,'line');
  heading(servings,t('portion'),3);
  const counter=div(servings,'counter');
  let portions=r.portions||1;
  const minus=round(counter,'−','minus',()=>{portions=Math.max(.5,portions-1);draw()});
  const qty=el(counter,'strong');
  const plus=round(counter,'+','plus',()=>{portions=Math.min(20,portions+1);draw()});
  const list=div(p,'');
  const rates=activeRates();
  function draw(){
    list.replaceChildren();qty.textContent=number(portions);
    minus.disabled=portions<=.5;plus.disabled=portions>=20;
    const cost=ingredientCost(r,rates,portions);
    for(const [id,g] of Object.entries(r.items)){
      const line=div(list,'ingredient');
      label(line,name(id),'');el(line,'b','',measure(id,scaledIngredient(id,g,portions)));
    }
    note(list,t('cost')+(cost===null?' · '+t('missing'):' ≈ '+money(cost))+' · '+sourceText());
  }
  draw();
  heading(p,t('method'),3);note(p,method(r,s.lang),'instructions');
  if(r.allergens.length)note(p,t('allergies')+' · '+r.allergens.map(t).join(', '));
  note(p,t('pictures'));
}
let filter='all',query='',grid;
function recipePage(){
  heading(root,t('recipes'),1);
  const search=div(root,'search');
  icon(search,'search');
  const field=input(search,t('find'),query,'search');
  field.oninput=()=>{query=field.value;drawCatalog()};
  const g=div(root,'pills');
  for(const k of ['all','favorite','breakfast','dish','quick','vegetarian','vegan'])
    choice(g,t(k),filter===k,()=>{filter=k;render()},'pill',k==='favorite'?'heart':null);
  pricingNotice();
  grid=div(root,'recipe-grid');drawCatalog();
}
const matches=(r,q)=>fold([...Object.values(r.title),...Object.keys(r.items).map(name)].join(' ')).includes(fold(q.trim()));
function drawCatalog(){
  grid.replaceChildren();
  const tests={all:()=>true,favorite:r=>s.favorites.includes(r.id),breakfast:r=>r.slot==='breakfast',
    dish:r=>r.slot==='main',quick:r=>r.minutes<=20,vegetarian:r=>r.tags.includes(filter),vegan:r=>r.tags.includes(filter)};
  const rates=activeRates();
  for(const r of catalog)if(tests[filter](r)&&matches(r,query))recipeCard(grid,r,rates);
  if(!grid.children.length)note(grid,t('noMatch'));
}
function pricingNotice(){
  const notice=sourceNotice(root);
  button(notice,t('reprice'),()=>{
    const draft=structuredClone(s);
    const p=dialog(t('reprice'),t('close'));
    p.classList.add('price-editor');
    function draw(){
      p.replaceChildren();
      heading(p,t('reprice'));
      storesView(p,draft,draw);
      const foot=div(p,'sticky');
      button(foot,t('save'),()=>{
        if(!storesValid(draft))return;
        for(const key of ['mode','stores','cards','branches','supplement','maxStores','travel'])s[key]=draft[key];
        s.onlyStore='';
        save();render();
      },'primary wide','check').disabled=!storesValid(draft);
    }
    draw();
  },'link','edit');
}
function resultPage(){
  const menu=restore();
  if(!menu){s.menu=null;go('home');return}
  const conf=config();
  if(s.onlyStore&&s.stores.includes(s.onlyStore))conf.stores=[s.onlyStore];
  const result=calculate(menu,conf);
  const {basket,status}=result;
  const top=div(root,'line wrap');
  heading(top,t(route),1);
  button(top,t('change'),()=>begin(go),'soft','edit');
  const bar=div(root,'overview');
  const total=div(bar,'');
  label(total,t(basket.complete?'total':'partial'));
  el(total,'strong','',basket.rows.length||basket.complete?money(basket.total):'—');
  const budget=div(bar,'');
  label(budget,t('limit'));el(budget,'strong','',money(conf.budget));
  const remaining=div(bar,'');
  if(basket.complete){
    label(remaining,t(status==='overBudget'?'over':'remaining'));
    el(remaining,'strong',status==='overBudget'?'warning':'',money(Math.abs(conf.budget-basket.total)));
  }else{
    label(remaining,t('covered'));el(remaining,'strong','',basket.rows.length+' / '+(basket.rows.length+basket.missing.length));
  }
  pricingNotice();
  if(route==='shopping')return shopping(result,conf);
  const actions=div(root,'line wrap');
  button(actions,t('shuffle'),()=>{
    const result=familyPlan({...conf,seed:++s.seed,previous:menu});
    if(result.basket){s.menu=compact(result.menu);save();render()}else toast(t('noRecipes'));
  },'soft','reset');
  button(actions,t('shopping'),()=>go('shopping'),'primary','bag');
  selectedDay=Math.min(selectedDay,menu.length-1);
  const daybar=div(root,'daybar');
  menu.forEach((_,i)=>choice(daybar,i+1,selectedDay===i,()=>{selectedDay=i;render()},'day').setAttribute('aria-label',t('day')+' '+(i+1)));
  function update(){s.menu=compact(menu);save();render()}
  menu.forEach((recipes,i)=>{
    const row=div(root,'day-row'+(selectedDay===i?' current':''));
    heading(row,['lv','et'].includes(s.lang)?(i+1)+'. '+t('day').toLowerCase():t('day')+' '+(i+1),3);
    const entries=div(row,'day-grid');
    recipes.forEach((r,j)=>{
      const card=el(entries,'article','meal-card'+(r.skip?' skipped':''));
      const b=button(card,'',()=>recipeInfo(r),'meal-open');
      photo(b,r,'thumb');
      const body=div(b,'');
      label(body,t(r.meal)+' · '+r.minutes+' '+t('min'));
      el(body,'strong','',dish(r));
      const diners=note(body,'','muted diner');
      icon(diners,'person');
      label(diners,t('diners')+' · '+(s.meals[r.meal]==='solo'?1:conf.members.length),'');
      const controls=div(card,'meal-tools');
      button(controls,t('swap'),()=>swap(r,conf,replacement=>{
        menu[i][j]={...replacement,meal:r.meal,portions:r.portions,locked:true,skip:false};
        update();
      }),'link','swap');
      round(controls,t(r.locked?'unlock':'pin'),'lock',()=>{r.locked=!r.locked;update()},!!r.locked);
      round(controls,t(r.skip?'add':'off'),r.skip?'plus':'minus',()=>{r.skip=!r.skip;r.locked=r.skip;update()},!!r.skip);
    });
  });
  const foot=el(root,'footer','sticky');
  button(foot,t('shopping'),()=>go('shopping'),'primary wide','bag');
}
function swap(r,conf,pick){
  const p=dialog(t('swap'),t('close'));
  heading(p,t('swap'));
  const search=input(p,t('find'),'','search');
  const list=div(p,'');
  const rows=optionsFor(conf,r.meal).filter(o=>o.id!==r.id)
    .sort((a,b)=>Number(s.favorites.includes(b.id))-Number(s.favorites.includes(a.id)));
  function draw(){
    list.replaceChildren();
    for(const o of rows.filter(o=>matches(o,search.value))){
      const b=button(list,'',()=>pick(o),'swap-row');
      photo(b,o,'thumb');
      const text=div(b,'');
      el(text,'strong','',dish(o));note(text,o.minutes+' '+t('min')+(s.favorites.includes(o.id)?' · '+t('favorite'):''));
      icon(b,'arrow');
    }
    if(!list.children.length)note(list,t('noMatch'));
  }
  search.oninput=draw;draw();
}
const groups={
  produce:['potato','carrot','apple','banana','tomato','cabbage','onion'],
  dairy:['milk','egg','yogurt'],meat:['chicken','fish']
};
function shopping({need,basket},conf){
  const toolbar=div(root,'line wrap');
  button(toolbar,t('plan'),()=>go('plan'),'soft','back');
  button(toolbar,t('pantry'),()=>{
    const draft=structuredClone(s);
    const p=dialog(t('pantry'),t('close'));
    function draw(){
      p.replaceChildren();heading(p,t('pantry'));pantryView(p,draft,draw);
      button(p,t('save'),()=>{s.pantry=draft.pantry;s.pantryUnits=draft.pantryUnits;save();render()},'primary wide');
    }draw();
  },'soft','edit');
  button(toolbar,t('copy'),copyList,'soft','copy');
  const split=div(root,'split');
  const list=div(split,'');
  const side=div(split,'panel compare');
  heading(side,t('compare'),3);
  const overall=optimize(need,conf.offers,s.stores,s.maxStores,s.travel);
  const options=[{...overall,store:''},...overall.comparisons];
  for(const opt of options){
    const row=choice(side,'',(s.onlyStore||'')===opt.store,()=>{
      s.onlyStore=opt.store;save();render();
    },'compare-row');
    const info=div(row,'');
    el(info,'strong','',opt.store||t(s.maxStores===2?'two':'single'));
    if(!opt.complete)note(info,t('covered')+' '+opt.rows.length+'/'+(opt.rows.length+opt.missing.length));
    else if(!opt.store&&opt.rows.length)note(info,t('best'));
    el(row,'b','',opt.rows.length||opt.complete?money(opt.total):'—');
  }
  if(basket.used.length>1){
    const box=div(side,'breakdown');
    for(const {store,cents} of splitTotals(basket)){
      const line=div(box,'line');label(line,store,'');el(line,'strong','',money(cents));
    }
    if(basket.fee)note(box,t('fee')+' '+money(basket.fee));
    const single=overall.comparisons.find(o=>o.complete);
    if(basket.complete&&single&&single.total>basket.total)note(box,t('savings')+' · '+money(single.total-basket.total));
  }
  note(side,t('howAnswer'));
  button(side,t('prices'),()=>go('prices'),'link','tag');
  if(s.mode==='csp'||s.mode==='local') {
    button(side,t('local'),()=>go('prices-local'),'link','plus');
    if(s.mode==='csp')choice(side,t('supplement'),!!s.supplement,()=>{s.supplement=!s.supplement;save();render()},'pill',s.supplement?'check':null);
  }
  const lines=basket.rows.concat(basket.missing.map(id=>({id,amount:need[id]})));
  const summary=div(list,'line');
  const progress=el(summary,'strong');
  const checks=[];
  button(summary,t('reset'),()=>{s.checked=[];save();render()},'link','reset');
  const packLabel=o=>!o.store?'':o.loose?measure(o.id,o.amount):
    o.count+' × '+amount(o.quantity,o.unit);
  const copy=[];
  function checkRow(p,key,title,hint,price){
    const l=el(p,'label','check-row');
    const c=input(l,title,'','checkbox');
    checks.push(key);
    c.checked=s.checked.includes(key);
    c.onchange=()=>{s.checked=toggle(s.checked,key);save();update()};
    const info=div(l,'');
    el(info,'strong','',title);
    if(hint)note(info,hint);
    el(l,'strong','',price);
    copy.push([key,[title,hint,price].filter(Boolean).join(' · ')]);
  }
  function update(){
    progress.textContent=t('purchased')+' '+checks.filter(k=>s.checked.includes(k)).length+' / '+checks.length;
  }
  if(!lines.length)note(list,t('pantryEmpty'));
  for(const k of [...Object.keys(groups),'grocery']){
    const items=lines.filter(o=>(Object.keys(groups).find(g=>groups[g].includes(o.id))||'grocery')===k);
    if(!items.length)continue;
    heading(list,t(k),3);
    const g=div(list,'panel checklist');
    for(const o of items){
      const key=purchaseKey(s.country,o);
      const hint=[t('need')+' '+measure(o.id,o.amount),o.store,o.source==='LOCAL'?t('local'):'',(!o.loose&&packLabel(o))||''].filter(Boolean).join(' · ');
      const line=div(g,'purchase');
      checkRow(line,key,name(o.id),hint,o.store?money(o.total):t('missing'));
      if(!o.store&&(s.mode==='local'||s.mode==='csp'&&s.supplement)){
        button(line,t('local')+' · '+t('add'),()=>{
          const p=dialog(t('local'),t('close'));
          heading(p,name(o.id));
          note(p,t('localHelp'));
          manual(p,render,o.id,conf.stores);
        },'link','plus');
      }
      const choices=overall.comparisons.flatMap(b=>b.rows.filter(row=>row.id===o.id)).sort((a,b)=>a.total-b.total);
      if(choices.length){
        const d=details(line,o.item||t('details'));
        for(const entry of choices){
          const block=div(d,'offer-line'+(entry.store===o.store?' selected':''));
          const title=div(block,'line');
          el(title,'strong','',entry.store);el(title,'strong','',money(entry.total));
          const date=entry.listingDate||entry.date;
          note(block,[entry.item,entry.source==='LOCAL'?t('local'):'',packLabel(entry),
            money(entry.cents)+' / '+amount(entry.quantity,entry.unit),unitPrice(entry),
            entry.reason&&entry.reason!=='base'?t(entry.reason==='deal'?'deal':'card'):'',
            date?dateLabel(date):'',entry.availability].filter(Boolean).join(' · '));
          offerLink(block,entry);
        }
      }
    }
  }
  const extras=div(list,'panel');
  heading(extras,t('extra'),3);
  note(extras,t('extrasHelp'));
  for(const item of s.extras){
    const row=div(extras,'line');
    checkRow(row,'extra|'+item,item,'','');
    round(row,t('remove'),'close',()=>{
      s.extras=s.extras.filter(x=>x!==item);s.checked=s.checked.filter(k=>k!=='extra|'+item);save();render();
    });
  }
  const f=el(extras,'form','line');
  const value=input(f,t('extra'),'');
  value.maxLength=90;value.required=true;
  el(f,'button','soft',t('add'));
  f.onsubmit=e=>{
    e.preventDefault();const title=value.value.trim();
    if(title&&!s.extras.includes(title)){s.extras.push(title);save();render()}
  };
  const retained=s.checked.filter(k=>checks.includes(k));
  if(retained.length!==s.checked.length){s.checked=retained;save()}
  update();
  async function copyList(){
    const text=['tastybudget · '+sourceText(),...copy.map(([k,a])=>(s.checked.includes(k)?'✓ ':'□ ')+a),
      t(basket.complete?'total':'partial')+' '+(basket.rows.length||basket.complete?money(basket.total):'—')].join('\n');
    try{await navigator.clipboard.writeText(text);toast(t('copied'))}
    catch{
      const p=dialog(t('copy'),t('close'));const area=el(p,'textarea','',text);
      area.rows=12;area.select();
    }
  }
}
let lastAttempt=0;
function refreshWhenIdle(){
  if(document.hidden||modal.open||route.startsWith('step'))return;
  const changed=day!==today();
  if(changed)render();
  if(!changed&&Date.now()-lastAttempt<30*60*1000)return;
  lastAttempt=Date.now();
  const previous=reports;
  refresh().then(ok=>{
    if(modal.open||document.activeElement?.matches('input,select,textarea'))return;
    if(previous.length===0&&reports.length===0&&ok)return;
    if(route.startsWith('prices')&&redrawPrices)redrawPrices();
    else if(s.mode==='csp'&&['plan','shopping','recipes'].includes(route))render();
  });
}
window.addEventListener('focus',refreshWhenIdle);
document.addEventListener('visibilitychange',refreshWhenIdle);
setInterval(refreshWhenIdle,30000);
render();
refreshWhenIdle();
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
}
