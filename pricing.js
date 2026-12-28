import { markets, products } from './catalog.js';
import { retail } from './data/retail.js';

export const unitFor = id => id === 'egg' ? 'pcs' : ['milk','oil'].includes(id) ? 'ml' : 'g';
export const scaleFor = id => id === 'egg' ? 60 : 1;
export const pieceWeights = { egg:60, apple:150, banana:120, tomato:120, onion:100 };
export const fold = text => String(text).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
export const today = (date = new Date()) => new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Riga', year:'numeric', month:'2-digit', day:'2-digit'
}).format(date);

export function demoOffers(country) {
  return Object.entries(products).flatMap(([id,p],i) => markets[country].stores.map((store,j) => {
    const cents=Math.round(p.base*100*(.85+((i*7+j*3)%9)/20));
    const quantity=p.pack/scaleFor(id);
    return {id,store,cents,pack:p.pack,unit:unitFor(id),quantity,
      unitCents:cents*(id==='egg'?1:1000)/quantity,source:'DEMO'};
  }));
}

const positive = n => Number.isSafeInteger(n) && n > 0;
const dateOK = date => typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10) === date;
export function parseFeed(feed) {
  if (feed?.schema !== 1 || feed.country !== 'LV' || feed.currency !== 'EUR' || !Array.isArray(feed.reports)) {
    throw Error('Unsupported price file');
  }
  const day=feed.date??feed.reports[0]?.date;
  if(day!=null&&(!dateOK(day)||day>today()))throw Error('Invalid report date');
  const validPrice=n=>positive(n)&&n<=99999;
  for (const r of feed.reports) {
    if(!r||!dateOK(r.date)||r.date!==day||!validPrice(r.cents)||
       typeof r.item!=='string'||!r.item.trim()||typeof r.store!=='string'||!r.store.trim()||
       ['cardCents','unitPriceCents','cardUnitCents'].some(k=>r[k]!=null&&!validPrice(r[k]))||
       ['restricted','unknownSale','loose'].some(k=>r[k]!=null&&typeof r[k]!=='boolean')||
       (r.gtin!=null&&(typeof r.gtin!=='string'||!/^\d{1,14}$/.test(r.gtin))))throw Error('Invalid retailer record');
    const p=r.promo;
    if(p!=null&&(!validPrice(p.cents)||!['public','card','review'].includes(p.type)||
       (p.start!=null&&!dateOK(p.start))||(p.end!=null&&!dateOK(p.end))||
       (p.start&&p.end&&p.start>p.end)))throw Error('Invalid offer');
    if (!Number.isFinite(r.quantity) || r.quantity <= 0 ||
        !['g','ml','pcs'].includes(r.unit) || (r.unit === 'pcs' && !positive(r.quantity)) ||
        (r.id != null && (!Object.hasOwn(products,r.id) || unitFor(r.id) !== r.unit)) ||
        (r.loose && r.unit === 'pcs') || (r.branches && (!Array.isArray(r.branches) ||
          r.branches.some(s => typeof s !== 'string' || !s.trim())))) throw Error('Invalid price row');
  }
  return feed.reports;
}

// Do not infer the meaning of arbitrary free-text promotion conditions.
export function priceFor(r, hasCard, date) {
  let cents = r.cents, reason = 'base';
  if (hasCard && positive(r.cardCents) && r.cardCents < cents) {
    cents = r.cardCents; reason = 'card';
  }
  const p = r.promo;
  if (p && positive(p.cents) && p.cents < cents && dateOK(p.start) && dateOK(p.end) &&
      p.start <= date && date <= p.end && (p.type === 'public' || (hasCard && p.type === 'card'))) {
    cents = p.cents; reason = p.type === 'card' ? 'cardDeal' : 'deal';
  }
  return {cents,reason};
}

export function listings(mode, reports, local, country, cards=[], branches={}, day=today()) {
  if (mode === 'demo') return demoOffers(country);
  if (country !== 'LV') return [];
  const source = mode === 'csp' ? 'CSP' : mode === 'local' ? 'LOCAL' : 'RETAIL';
  const data = source === 'CSP' ? reports : source === 'LOCAL' ? local : retail;
  return data.map(r => {
    const current = source === 'RETAIL' || r.date === day;
    const branchOK = !r.branches?.length || r.branches.includes(branches[r.store]);
    const usable = !!r.id && current && branchOK && !r.restricted && !r.unknownSale;
    const effective = priceFor(r, cards.includes(r.store), r.date);
    const unitCents = effective.cents * (r.unit === 'pcs' ? 1 : 1000) / r.quantity;
    return {...r,source,usable,current,branchOK,pack:r.quantity*scaleFor(r.id),
      baseCents:r.cents,...effective,unitCents};
  });
}

export function compareRows(a,b) {
  return a.missing.length - b.missing.length || a.total - b.total || a.used.length - b.used.length;
}

// Evaluate each selected store and pair, pricing a single SKU per ingredient.
// Weighed goods are charged proportionally. Other rows require entire packs.
export function optimize(need, offers, stores, maxStores=2, travel=0) {
  const ids = Object.keys(need).filter(k => need[k] > 0);
  const choices = new Map();
  for (const offer of offers) {
    if (offer.usable === false || !stores.includes(offer.store) || !ids.includes(offer.id) ||
        !positive(offer.cents) || !(offer.pack>0) || !Number.isFinite(offer.pack)) continue;
    const amount = need[offer.id];
    const count = offer.loose ? amount/offer.pack : Math.ceil(amount/offer.pack);
    const total = Math.max(1,Math.round(count*offer.cents));
    const key = offer.store+'|'+offer.id;
    if (!choices.has(key) || choices.get(key).total > total) {
      choices.set(key,{...offer,count,total,amount});
    }
  }
  function evaluate(group) {
    const rows = [], missing = [];
    for (const id of ids) {
      const row = group.map(s=>choices.get(s+'|'+id)).filter(Boolean).sort((a,b)=>a.total-b.total)[0];
      if (row) rows.push(row);
      else missing.push(id);
    }
    const used = [...new Set(rows.map(r=>r.store))];
    const fee = used.length > 1 ? travel : 0;
    return {rows,missing,used,fee,total:rows.reduce((s,r)=>s+r.total,fee),complete:!missing.length};
  }
  const singles = [...new Set(stores)].map(store => ({...evaluate([store]),store}));
  const baskets = [...singles];
  if (maxStores >= 2) {
    for(let i=0;i<stores.length;i++) {
      for(let j=i+1;j<stores.length;j++) baskets.push(evaluate([stores[i],stores[j]]));
    }
  }
  const best = baskets.sort(compareRows)[0] || evaluate([]);
  return {...best,comparisons:singles.sort(compareRows)};
}


// Optional personal quotes fill gaps for that ingredient and retailer only.
// Never override eligible official records or combine demo and sourced quotes.
export function basketOffers(settings,reports,day=today()){
  const {mode,local,country,cards,branches,supplement}=settings;
  const eligible=o=>o.usable!==false && Object.hasOwn(products,o.id);
  const items=listings(mode,reports,local,country,cards,branches,day).filter(eligible);
  if(mode!=='csp'||!supplement)return items;
  const known=new Set(items.map(o=>o.store+'|'+o.id));
  const additional=listings('local',[],local,country,[],{},day).filter(o=>
    eligible(o)&&!known.has(o.store+'|'+o.id));
  return items.concat(additional);
}

// A tick follows the required quantity, independently of prices and seller.
export const purchaseKey=(country,row)=>[country,row.id,row.amount].join('|');
export function migrateChecks(keys) {
  return [...new Set(keys.map(key=>{
    const parts=key.split('|');
    return parts.length>=7&&parts[0]!=='extra'?
      purchaseKey(parts[0],{id:parts[2],amount:parts.at(-2)}):key;
  }))];
}
export function splitTotals(basket){
  return basket.used.map(store=>({
    store,cents:basket.rows.reduce((sum,r)=>sum+(r.store===store?r.total:0),0)
  }));
}
export function ingredientRates(offers,stores){
  const rates=new Map();
  for(const o of offers){
    if(!stores.includes(o.store)||o.usable===false||!positive(o.cents)||!(o.pack>0))continue;
    rates.set(o.id,Math.min(rates.get(o.id)??Infinity,o.cents/o.pack));
  }
  return rates;
}
// A dish can use whole eggs only. Keep the 60 g convention for pantry subtraction.
export function scaledIngredient(id,quantity,portions){
  const n=quantity*portions;
  return id==='egg'?Math.max(1,Math.round(n/60))*60:n;
}
export function ingredientCost(recipe,rates,portions=1){
  let cost=0;
  for(const [id,g] of Object.entries(recipe.items)){
    if(!rates.has(id))return null;
    cost+=rates.get(id)*scaledIngredient(id,g,portions);
  }
  return Math.round(cost);
}
