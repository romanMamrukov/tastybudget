import { catalog } from './catalog.js';
import { optimize } from './pricing.js';
export { catalog, markets, products, allergens } from './catalog.js';
export { demoOffers, optimize } from './pricing.js';

export const mealKeys = ['breakfast','lunch','dinner'];
export const defaultMeals = {breakfast:'family',lunch:'family',dinner:'family'};
export const allowed = (r,m) => !(m.allergies||[]).some(a => r.allergens.includes(a))
  && !(m.excluded||[]).some(k => Object.hasOwn(r.items,k))
  && (!m.diet || m.diet === 'any' || (m.diet === 'pescatarian' ? !r.items.chicken : r.tags.includes(m.diet)));

export function optionsFor({members,equipment=['stove'],meals=defaultMeals,maxMinutes=0},key) {
  const people = meals[key] === 'solo' ? members.slice(0,1) : members;
  return catalog.filter(r => r.slot === (key === 'breakfast' ? 'breakfast':'main')
    && r.equipment.every(e => equipment.includes(e))
    && (!maxMinutes || r.minutes <= maxMinutes) && people.every(m => allowed(r,m)));
}

export function servings({members,meals=defaultMeals},key) {
  return meals[key] === 'solo' ? members[0].portion :
    Number(members.reduce((n,m)=>n+m.portion,0).toFixed(2));
}

export function requirements(menu, pantry={}) {
  const amounts = {};
  for(const r of menu.flat()) {
    if (r.skip) continue;
    for (const [id,g] of Object.entries(r.items)) {
      amounts[id]=(amounts[id]||0)+g*r.portions;
    }
  }
  const need = {};
  for (const [id,amount] of Object.entries(amounts)) {
    const raw = Math.max(0,amount-(pantry[id]||0));
    need[id] = id==='egg' ? Math.ceil(raw/60-1e-8)*60 : Math.ceil(raw-1e-8);
  }
  return need;
}

export function calculate(menu, settings) {
  const {offers,stores,budget,pantry,maxStores,travel,dislikes=[]}=settings;
  const need = requirements(menu,pantry);
  const basket = optimize(need,offers,stores,maxStores,travel);
  const active = menu.flat().filter(r=>!r.skip);
  return {menu,need,basket,variety:new Set(active.map(r=>r.id)).size,
    containsDisliked:active.some(r=>dislikes.includes(r.id)),
    status: !basket.complete ? 'partial' : basket.total>budget ? 'overBudget' : 'ok'};
}

// Price discovery uses proportional cost to order dishes. Budget checks always
// use the rounded, pantry-adjusted basket with the selected store limit.
export function familyPlan(settings) {
  const {members,days,budget,offers,stores,meals=defaultMeals,pantry={},likes=[],dislikes=[],
    favorites=[],repeat=1,seed=0,previous=[]} = settings;
  const slots = mealKeys.filter(k=>['family','solo'].includes(meals[k]));
  if (!members?.length || !stores?.length || !Array.isArray(offers) || !slots.length ||
      !Number.isInteger(days) || days<1 || days>7 || !Number.isFinite(budget) || budget<0 ||
      ![1,2,3].includes(repeat)) return {status:'invalid'};
  if(members.some(m=>!Number.isFinite(m.age)||m.age<3||!Number.isFinite(m.portion)||
      m.portion<=0||m.portion>2)) return {status:'unsupported'};

  const rates = new Map();
  for (const o of offers) if (o.usable!==false && stores.includes(o.store) && o.pack>0 && o.cents>0)
    rates.set(o.id,Math.min(rates.get(o.id)??Infinity,o.cents/o.pack));
  const rank = new Map(catalog.map(r=>{
    let unknown=0, cost=0;
    for (const [id,g] of Object.entries(r.items)) {
      const amount = Math.max(0, g-(pantry[id]||0)/days);
      if (!rates.has(id) && amount) unknown++;
      else cost+=amount*(rates.get(id)||0);
    }
    const preference = Number(likes.includes(r.id)||favorites.includes(r.id));
    return [r.id,{unknown,cost,preference}];
  }));
  const pools = slots.map(k=>optionsFor(settings,k));
  const missingMeals = slots.filter((_,i)=>!pools[i].length);
  if (missingMeals.length) return {status:'noRecipes',missingMeals};
  for (const pool of pools) {
    pool.sort((a,b)=>{
      const x=rank.get(a.id),y=rank.get(b.id);
      return Number(dislikes.includes(a.id))-Number(dislikes.includes(b.id))
        || x.unknown-y.unknown || y.preference-x.preference || x.cost-y.cost;
    });
    if (pool.some(r=>!dislikes.includes(r.id))) {
      while(dislikes.includes(pool.at(-1).id)) pool.pop();
    }
  }

  // Rotate main ingredients within a price/priority tier. Retain the cost-first
  // ordering as another candidate when variety would exceed the budget.
  function diversify(pool) {
    const count=new Map(), first=new Map();
    const ranked=pool.map((r,i)=>{
      const group=['chicken','fish','egg','yogurt','beans','lentils','peas','oats','rice','potato','buckwheat','cabbage','pasta'].find(id=>r.items[id]);
      const {unknown,preference}=rank.get(r.id);
      const key=[unknown,preference,group].join('/');
      if(!first.has(key))first.set(key,i);
      count.set(key,(count.get(key)||0)+1);
      return {r,unknown,preference,order:count.get(key),i:first.get(key)};
    });
    return ranked.sort((a,b)=>a.unknown-b.unknown || b.preference-a.preference ||
      a.order-b.order || a.i-b.i).map(e=>e.r);
  }
  const candidates=[];
  for(const ordered of [pools,pools.map(diversify)]) {
  for(let width=1;width<=Math.min(16,Math.max(...pools.map(p=>p.length)));width++){
    const menu=Array.from({length:days},(_,day)=>slots.map((meal,j)=>{
      const pool=ordered[j];
      const saved=previous[day]?.find(r=>r.meal===meal);
      const pinned=saved?.locked && pool.find(r=>r.id===saved.id);
      const offset=meal==='dinner' && slots.includes('lunch') ? Math.ceil(days/repeat) : 0;
      const n=Math.min(width,pool.length);
      const index=(Math.floor(day/repeat)+offset+seed)%n;
      const start = seed && width>1 ? ((seed*3)%Math.max(1,pool.length-n+1)) : 0;
      const recipe=pinned || pool[start+index];
      return {...recipe,meal,portions:servings(settings,meal),locked:!!pinned,skip:!!pinned&&!!saved.skip};
    }));
    const candidate=calculate(menu,settings);
    candidate.range=new Set(menu.flat().filter(r=>!r.skip).flatMap(r=>Object.keys(r.items))).size;
    candidates.push(candidate);
  }
  }
  candidates.sort((a,b)=>{
    if (a.basket.complete!==b.basket.complete) return a.basket.complete?-1:1;
    if (!a.basket.complete) {
      // Prefer coverage without letting a missing price count as a saving.
      return a.basket.missing.length-b.basket.missing.length || b.variety-a.variety;
    }
    if ((a.status==='ok') !== (b.status==='ok')) return a.status==='ok'?-1:1;
    return (a.status==='ok' ? b.variety-a.variety || b.range-a.range : 0) || a.basket.total-b.basket.total;
  });
  return candidates[0];
}
