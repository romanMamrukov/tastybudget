import {catalog,products} from './catalog.js';
import {familyPlan,mealKeys,optionsFor} from './engine.js';
import {pieceWeights,unitFor} from './pricing.js';
import {state as s,t,name,money,dish,person,config,save,shopList,compact,freshReports} from './state.js';
import {brand,div,el,note,label,button,choice,heading,input,select,toggle,details,round,photo,icon} from './ui.js';
import {modeButtons,sourceNotice,storeLogo,eligibility} from './prices-view.js';

const steps=['stores','people','meals','budget','diet','restrictions','kitchen','taste','pantry'];
const keys=Object.keys(products);
let d,member=0;
export function begin(go){
  d=structuredClone(s);
  member=0;
  if(!s.menu && freshReports().some(r=>r.id) && s.country==='LV'){
    d.mode='csp';d.stores=shopList(d);
  }
  go('step1');
}
function counter(p,title,value,min,max,set){
  const c=div(p,'counter');
  round(c,'− '+title,'minus',()=>set(value-1)).disabled=value<=min;
  el(c,'b','',value);
  round(c,'+ '+title,'plus',()=>set(value+1)).disabled=value>=max;
}
export function pantryView(p,settings,redraw) {
  note(p,t('pantryHelp'));
  const box=div(p,'panel pantry');
  for(const id of keys){
    const row=div(box,'pantry-row');
    el(row,'strong','',name(id));
    const pieces=pieceWeights[id];
    const liquid=unitFor(id)==='ml';
    const choices=pieces?[['pcs',pieces],['g',1],['kg',1000]]:liquid?[['ml',1],['l',1000]]:[['kg',1000],['g',1]];
    const [unit,factor]=choices.find(([u])=>u===settings.pantryUnits[id])||choices[0];
    const field=input(row,name(id)+' '+t(unit),settings.pantry[id]?Number((settings.pantry[id]/factor).toFixed(3)):'','number');
    field.placeholder='0';
    field.oninput=()=>{settings.pantry[id]=Math.round(Math.max(0,Math.min(+field.value*factor,1e7)))};
    select(row,name(id)+' '+t('qty'),choices.map(([u])=>[u,t(u)]),unit,v=>{
      settings.pantryUnits[id]=v;redraw();
    });
  }
  button(p,t('reset'),()=>{settings.pantry={};redraw()},'link','reset');
}

const availableStores=d=>d.mode==='csp'?[...new Set(freshReports().map(r=>r.store))]:shopList(d);
export const storesValid=d=>d.stores.some(store=>availableStores(d).includes(store));
export function storesView(p,d,redraw,go){
  const set=(key,v)=>{d[key]=v;redraw()};
  note(p,t('storesHelp'));
  if(s.country==='LV')modeButtons(p,d.mode,mode=>{
    if(d.mode===mode)return;
    d.mode=mode;
    d.stores=mode==='local'?[...new Set(d.local.map(r=>r.store))]:availableStores(d);
    redraw();
  });
  const grid=div(p,'tiles shops');
  for(const store of availableStores(d)){
    const b=choice(grid,'',d.stores.includes(store),()=>set('stores',toggle(d.stores,store)),'tile');
    storeLogo(b,store);
  }
  sourceNotice(p,d);
  eligibility(p,d,redraw);
  if(d.mode==='csp'){
    choice(p,t('supplement'),!!d.supplement,()=>set('supplement',!d.supplement),'pill',d.supplement?'check':null);
  }
  if(go&&(d.mode==='local'||d.mode==='csp'))button(p,t('prices'),()=>go('prices-'+d.mode),'link','tag');
  const g=div(p,'pills');
  for(const n of [1,2])choice(g,t(n===1?'single':'two'),d.maxStores===n,()=>set('maxStores',n));
  if(d.maxStores===2){
    const row=el(p,'label','line',t('fee')+' (€)');
    const amount=input(row,t('fee'),d.travel/100,'number');
    amount.oninput=()=>{d.travel=Math.max(0,Math.round(+amount.value*100))};
  }
}
export function wizard(step,header,root,go){
  if(!d||d.country!==s.country)d=structuredClone(s);
  d.local=s.local;
  function redraw(){wizard(step,header,root,go)}
  root.replaceChildren();header.replaceChildren();
  root.className='wizard';
  const h=div(header,'bar narrow');
  round(h,t('back'),'back',()=>go(step===1?'home':'step'+(step-1)));
  brand(h,()=>go('home'));
  round(h,t('close'),'close',()=>go('home'));
  const prog=div(root,'progress');
  steps.forEach((v,i)=>{const b=button(prog,'',()=>go('step'+(i+1)),i<step?'done':'');b.disabled=i>=step;b.setAttribute('aria-label',t(v))});
  label(root,step+' / '+steps.length);
  heading(root,t(steps[step-1]),1);
  const p=div(root,'questions');
  const foot=el(root,'footer','sticky');
  const error=div(foot,'error');error.setAttribute('role','alert');
  const next=button(foot,t(step===9?'start':'next'),advance,'primary wide','arrow');
  const set=(key,v)=>{d[key]=v;redraw()};
  if(step===1)storesView(p,d,redraw,go);
  if(step===2){
    const adults=d.members.filter(m=>m.age>=18).length;
    const a=div(p,'panel line');heading(a,t('adults'),3);
    counter(a,t('adults'),adults,1,20-d.members.length+adults,v=>{
      if(v<adults)d.members.splice(d.members.findLastIndex(m=>m.age>=18),1);
      else d.members.splice(adults,0,person(30,d.members[0].diet));
      redraw();
    });
    const c=div(p,'panel');heading(c,t('kids'),3);
    d.members.forEach((m,i)=>{
      if(m.age>=18)return;
      const row=div(c,'line');
      label(row,t('years'),'');
      counter(row,t('years'),m.age,0,17,v=>{m.age=v;m.portion=person(v).portion;redraw()});
      round(row,t('remove'),'close',()=>{d.members.splice(i,1);redraw()});
    });
    button(c,t('addChild'),()=>{d.members.push(person(7,d.members[0].diet));redraw()},'soft','plus').disabled=d.members.length>=20;
    if(d.members.some(m=>m.age<3))note(p,t('childNote'));
  }
  if(step===3){
    for(const meal of mealKeys){
      const row=div(p,'panel meal-select');
      heading(row,t(meal),3);
      const group=div(row,'segments');
      for(const type of ['off','solo','family'])choice(group,t(type),d.meals[meal]===type,()=>{
        d.meals[meal]=type;redraw();
      });
    }
    heading(p,t('repeat'),3);
    const group=div(p,'segments');
    for(const n of [1,2,3])choice(group,n+' '+(n>1&&s.lang==='ru'?'дня':n>1&&s.lang==='et'?'päeva':t(n===1?'day':'days').toLowerCase()),d.repeat===n,()=>set('repeat',n));
  }
  if(step===4){
    const box=div(p,'panel budget');
    const line=div(box,'line');
    label(line,t('days'),'');
    counter(line,t('days'),d.days,1,7,v=>set('days',v));
    const amount=el(box,'strong','big');
    const daily=note(box,'');
    const range=input(box,t('limit'),0,'range');
    range.min=0;range.max=Math.max(300,d.budget);range.value=d.budget;
    const row=el(box,'label','line',t('limit')+' (€)');
    const field=input(row,t('limit'),d.budget,'number');
    function show(){
      amount.textContent=money(d.budget*100);
      daily.textContent=money(d.budget*100/d.days)+' '+t('daily');
    }
    range.oninput=()=>{d.budget=+range.value;field.value=d.budget;show()};
    field.oninput=()=>{
      d.budget=Math.max(0,Math.min(+field.value,99999));
      range.max=Math.max(300,d.budget);range.value=d.budget;show();
    };
    show();
  }
  if(step===5){
    const g=div(p,'tiles');
    for(const diet of ['any','pescatarian','vegetarian','vegan'])
      choice(g,t(diet),d.members.every(m=>m.diet===diet),()=>{d.members.forEach(m=>m.diet=diet);redraw()},
        'tile large',diet==='pescatarian'?'fish':diet==='vegetarian'?'leaf':diet);
  }
  if(step===6){
    const people=d.members.filter(m=>m.age>=3);
    if(!people[member])member=0;
    if(people.length>1)select(p,t('people'),people.map((m,i)=>[i,(m.age>=18?t('adults'):t('kids'))+' · '+(i+1)]),member,v=>{member=+v;redraw()});
    const m=people[member];
    heading(p,t('allergies'),3);
    const g=div(p,'tiles four');
    for(const id of ['milk','eggs','gluten','fish'])
      choice(g,t(id),m.allergies.includes(id),()=>{m.allergies=toggle(m.allergies,id);redraw()},'tile',id);
    heading(p,t('exclude'),3);
    const z=div(p,'pills');
    for(const k of keys)choice(z,name(k),m.excluded.includes(k),()=>{m.excluded=toggle(m.excluded,k);redraw()});
    note(p,t('pictures'));
  }
  if(step===7){
    const g=div(p,'tiles three');
    for(const e of ['stove','oven','microwave'])choice(g,t(e),d.equipment.includes(e),()=>set('equipment',toggle(d.equipment,e)),'tile large',e);
    heading(p,t('time'),3);
    const times=div(p,'pills');
    for(const n of [0,15,20,30,45])choice(times,n?n+' '+t('min'):t('any'),n===d.maxMinutes,()=>set('maxMinutes',n));
  }
  if(step===8){
    const conf=config(d);
    const valid=new Set(mealKeys.filter(k=>d.meals[k]!=='off').flatMap(k=>optionsFor(conf,k)));
    const deck=Array.from({length:catalog.length},(_,i)=>catalog[(i*37+23)%catalog.length]).filter(r=>valid.has(r)).slice(0,24);
    const index=deck.findIndex(r=>!d.likes.includes(r.id)&&!d.dislikes.includes(r.id));
    if(index>=0){
      note(p,t('tasteHelp'));
      const r=deck[index];
      const card=photo(p,r,'taste');
      label(card,t(r.slot==='main'?'dish':'breakfast')+' · '+r.minutes+' '+t('min'));
      heading(card,dish(r));
      const vote=k=>{d[k].push(r.id);redraw()};
      let x,y;
      card.onpointerdown=e=>{x=e.clientX;y=e.clientY;card.setPointerCapture(e.pointerId)};
      card.onpointerup=e=>{
        const dx=e.clientX-x;
        if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(e.clientY-y))vote(dx>0?'likes':'dislikes');
      };
      const buttons=div(p,'votes');
      round(buttons,t('dislike'),'close',()=>vote('dislikes'));
      label(buttons,(index+1)+' / '+deck.length);
      round(buttons,t('like'),'heart',()=>vote('likes'));
      button(p,t('off'),advance,'link');
    }else if(deck.length)note(p,'✓ '+deck.length+' / '+deck.length);
    else note(p,t('noRecipes'));
    button(p,t('reset'),()=>{d.likes=[];d.dislikes=[];redraw()},'link','reset');
  }
  if(step===9)pantryView(p,d,redraw);
  function advance(){
    if(step===1&&!storesValid(d)){error.textContent=t('storesHelp');return}
    if(step===3&&!mealKeys.some(k=>d.meals[k]!=='off')){error.textContent=t('mealHelp');return}
    if(step<9){go('step'+(step+1));return}
    d.seed=0;
    const result=familyPlan(config(d));
    if(!result.basket){
      error.textContent=t('noRecipes')+' '+(result.missingMeals||[]).map(t).join(', ');
      button(error,t('change'),()=>go('step7'),'link');
      return;
    }
    const {menu,local,checked,extras,favorites,...changes}=d;
    Object.assign(s,changes,{menu:compact(result.menu),onlyStore:'',checked:[]});
    save();go('plan');
  }
}
