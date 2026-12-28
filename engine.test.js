import {test} from 'node:test';
import assert from 'node:assert/strict';
import {catalog,products,markets,byId} from './catalog.js';
import {method} from './cooking.js';
import {familyPlan,requirements,calculate,optionsFor} from './engine.js';
import {demoOffers,priceFor,listings,parseFeed,today,optimize,unitFor} from './pricing.js';
import {retail} from './data/retail.js';
import {translate,productName} from './i18n.js';
import worker from './server/worker.js';

const adult={age:30,portion:1,diet:'any',allergies:[],excluded:[]};
const base={members:[adult],days:7,budget:6000,offers:listings('retail',[],[],'LV'),stores:['Rimi','Barbora'],equipment:['stove','oven']};
const vegan={...adult,diet:'vegan',allergies:['milk','gluten'],excluded:['banana']};
const sample={store:'Rimi',id:'milk',item:'Example',date:'2026-03-10',cents:100,quantity:1000,unit:'ml',cardCents:90,
  promo:{start:'2026-03-10',end:'2026-03-11',type:'card',cents:70}};

test('catalogue has 100 unique recipe IDs, photos and complete translations',()=>{
  assert.equal(catalog.length,100);
  assert.equal(byId.size,100);
  assert.equal(new Set(catalog.map(r=>r.image)).size,100);
  for(const r of catalog){
    assert.ok(r.minutes>0 && r.image>=0 && r.image<100);
    for(const lang of ['en','lv','ru']){
      assert.ok(r.title[lang] && method(r,lang).length>20);
    }
    for(const [id,g] of Object.entries(r.items))assert.ok(products[id]&&g>0);
  }
  for(const lang of ['lv','ru','en','lt','et']){
    assert.ok(translate(lang,'breakfast')!=='breakfast');
    for(const k of Object.keys(products))assert.ok(productName(lang,k));
  }
});
test('retail sample covers every ingredient once per store and uses HTTPS provenance',()=>{
  for(const store of base.stores){
    for(const id of Object.keys(products)){
      const rows=retail.filter(r=>r.id===id&&r.store===store);
      assert.equal(rows.length,1);
      const [r]=rows;
      assert.ok(r.url.startsWith('https://')&&r.quantity>0&&r.cents>0&&r.listingDate);
      assert.equal(r.unit,unitFor(id));
    }
  }
  for(const o of base.offers)assert.equal(o.source,'RETAIL');
  assert.equal(listings('retail',[],[],'LT').length,0);
  for(const region of Object.keys(markets))assert.ok(demoOffers(region).every(r=>r.source==='DEMO'&&r.unitCents>0));
});
test('diet, allergens, equipment, disliked dishes and time limits',()=>{
  const cold=familyPlan({...base,members:[vegan],equipment:[]});
  assert.deepEqual(cold.missingMeals,['breakfast']);
  const plan=familyPlan({...base,members:[vegan],equipment:['stove'],dislikes:['dish-13']});
  assert.equal(plan.status,'ok');
  assert.ok(plan.menu.flat().every(r=>r.tags.includes('vegan')&&!r.allergens.includes('milk')&&!r.allergens.includes('gluten')&&!('banana'in r.items)&&r.equipment.every(e=>e==='stove')&&r.id!=='dish-13'));
  assert.ok(optionsFor({...base,maxMinutes:15,members:[{...adult,diet:'pescatarian'}]},'dinner')
    .every(r=>!r.items.chicken&&r.minutes<=15));
  const options=optionsFor({...base,members:[adult,{...adult,allergies:['fish']}],meals:{dinner:'solo'}},'dinner');
  assert.ok(options.some(r=>r.items.fish));
});
test('legitimate alternatives remain when cereals are excluded',()=>{
  const p=familyPlan({...base,members:[{...adult,excluded:['oats','rice','buckwheat']}]});
  assert.equal(p.status,'ok');
  assert.ok(p.menu.flat().every(r=>!r.items.oats&&!r.items.rice&&!r.items.buckwheat));
});
test('impossible constraints have actionable errors, no silent relaxation',()=>{
  assert.deepEqual(familyPlan({...base,members:[{...adult,excluded:Object.keys(products)}]}).missingMeals,['breakfast','lunch','dinner']);
  assert.equal(familyPlan({...base,members:[{age:1,portion:.5}]}).status,'unsupported');
  assert.equal(familyPlan({...base,meals:{dinner:'off'}}).status,'invalid');
  assert.equal(familyPlan({...base,budget:0}).status,'overBudget');
});
test('menus respect family scaling, repetition, locked swaps and skipped slots',()=>{
  const settings={...base,members:[adult,{...adult,age:6,portion:.65}],repeat:2,meals:{breakfast:'solo',lunch:'off',dinner:'family'}};
  const {menu}=familyPlan(settings);
  assert.equal(menu[0][0].portions,1);assert.equal(menu[0][1].portions,1.65);
  assert.equal(menu[0][1].id,menu[1][1].id);
  menu[0][1].locked=true;menu[0][1].skip=true;
  const next=familyPlan({...settings,previous:menu,seed:1});
  assert.equal(next.menu[0][1].id,menu[0][1].id);
  assert.equal(next.menu[0][1].skip,true);
  assert.ok(next.menu.flat().some((r,i)=>r.id!==menu.flat()[i].id));
  const need=requirements([[menu[0][1]]]);assert.deepEqual(need,{});
});
test('complete basket wins against a cheaper incomplete quote, no demo fallback',()=>{
  const offers=[{id:'milk',store:'A',cents:20,pack:1000},{id:'milk',store:'B',cents:120,pack:1000},{id:'egg',store:'B',cents:190,pack:600}];
  const b=optimize({milk:300,egg:120},offers,['A','B'],1);
  assert.equal(b.total,310);assert.equal(b.comparisons[0].store,'B');
  assert.deepEqual(b.comparisons[1].missing,['egg']);
  assert.equal(optimize({milk:300,egg:120},offers,['A','B'],2).total,210);
  assert.equal(optimize({milk:300,egg:120},offers,['A','B'],2,150).total,310);
  const p=familyPlan({...base,offers:[]});assert.equal(p.status,'partial');assert.ok(p.basket.missing.length);
  assert.equal(calculate(p.menu,{...base,offers:[],pantry:p.need}).status,'ok');
});
test('whole packs, loose weights, pantry and eggs use compatible units',()=>{
  const need=requirements([[{items:{milk:1010,apple:300,egg:120},portions:1.5}]],{milk:500,apple:150,egg:60});
  assert.deepEqual(need,{milk:1015,apple:300,egg:120});
  const b=optimize(need,base.offers,['Rimi']);
  assert.equal(b.rows[0].count,2);assert.equal(b.rows[1].total,24);assert.equal(b.rows[2].count,1);
  assert.equal(b.total,2*78+24+269);
});
test('Riga day boundary, validity windows, card consent and ambiguous conditions',()=>{
  assert.equal(today(new Date('2026-07-12T21:05:00Z')),'2026-07-13');
  assert.equal(today(new Date('2026-01-12T21:05:00Z')),'2026-01-12');
  assert.equal(priceFor(sample,false,sample.date).cents,100);
  assert.equal(priceFor(sample,true,'2026-03-11').cents,70);
  assert.equal(priceFor(sample,true,'2026-03-12').cents,90);
  assert.equal(priceFor({...sample,promo:{...sample.promo,type:'review'}},true,sample.date).cents,90);
  assert.equal(priceFor({...sample,promo:{...sample.promo,type:'public',start:null}},false,sample.date).cents,100);
});
test('excluded branches and stale or unreviewed rows stay searchable only',()=>{
  const reports=[{...sample,branches:['A']},{...sample,id:null},{...sample,restricted:true}];
  const rows=listings('csp',reports,[],'LV',['Rimi'],{},sample.date);
  assert.ok(rows.every(o=>!o.usable));
  const accepted=listings('csp',reports,[],'LV',['Rimi'],{Rimi:'A'},sample.date);
  assert.equal(optimize({milk:1},accepted,['Rimi']).total,70);
  assert.equal(listings('csp',[sample],[],'LV',[],{},'2026-03-11')[0].usable,false);
});
test('invalid units, dates and prices rejected before caching',()=>{
  const feed={schema:1,country:'LV',currency:'EUR',reports:[sample]};
  assert.equal(parseFeed(feed).length,1);
  for(const patch of [{date:'2026-02-31'},{quantity:0},{unit:'g'},{cents:1.25},{id:'constructor'}])
    assert.throws(()=>parseFeed({...feed,reports:[{...sample,...patch}]}));
});
test('public Worker only reads a complete snapshot and supports ETags',async()=>{
  const get=(parts,init={})=>worker.fetch(new Request('https://example.test/v1/lv/prices',init),{
    DB:{prepare:()=>({raw:async()=>parts})}
  });
  const parts=[['version',2,0,'{"coun'],['version',2,1,'try":"LV"}']];
  assert.equal((await get([])).status,503);
  assert.equal((await get(parts.slice(0,1))).status,503);
  assert.equal((await get(parts,{method:'POST'})).status,405);
  const res=await get(parts);assert.equal((await res.json()).country,'LV');
  assert.equal(res.headers.get('Access-Control-Allow-Origin'),'*');
  assert.equal((await get(parts,{headers:{'if-none-match':'"version"'}})).status,304);
});
test('personal quotes fill only missing retailer SKUs with explicit opt-in',async()=>{
  const {basketOffers}=await import('./pricing.js');
  const local=[{...sample,cents:1,cardCents:null,promo:null},{...sample,id:'oil'}];
  const settings={mode:'csp',local,country:'LV'};
  assert.equal(basketOffers(settings,[sample],sample.date).length,1);
  const eligible=basketOffers({...settings,supplement:true},[sample],sample.date);
  assert.deepEqual(eligible.map(o=>[o.id,o.source]),[['milk','CSP'],['oil','LOCAL']]);
  assert.equal(basketOffers({...settings,supplement:true},[sample],'2026-03-11').length,0);
});

test('each of the 100 images is a separate, distinct local WebP',async()=>{
  const {readFileSync}=await import('node:fs');
  const contents=new Set();
  for(const r of catalog){
    const file=readFileSync(new URL('./assets/dishes/'+r.image+'.webp',import.meta.url));
    assert.equal(file.toString('ascii',8,12),'WEBP');
    assert.ok(file.length>3000);
    contents.add(file.toString('base64'));
  }
  assert.equal(contents.size,100);
});
test('shopping checks follow quantity across store changes and old sessions',async()=>{
  const {purchaseKey,migrateChecks,splitTotals}=await import('./pricing.js');
  const key=purchaseKey('LV',{id:'milk',amount:120});
  assert.equal(key,purchaseKey('LV',{id:'milk',amount:120,store:'Rimi',count:1}));
  assert.notEqual(key,purchaseKey('LV',{id:'milk',amount:150}));
  assert.deepEqual(migrateChecks(['LV|retail|milk|Rimi|Rimi piens|120|1','extra|Soap']),[key,'extra|Soap']);
  const b=optimize({milk:1400,egg:120},[{store:'A',id:'milk',cents:100,pack:1000},
    {store:'B',id:'egg',cents:200,pack:600}],['A','B'],2,50);
  assert.deepEqual(splitTotals(b),[{store:'A',cents:200},{store:'B',cents:200}]);
  assert.equal(b.total,450);
});
test('per-serving estimates use the selected stores and refuse missing prices',async()=>{
  const {ingredientCost,ingredientRates}=await import('./pricing.js');
  const rates=ingredientRates([{store:'A',id:'milk',cents:100,pack:1000},
    {store:'B',id:'milk',cents:50,pack:1000}],['A']);
  assert.equal(ingredientCost({items:{milk:150}},rates,2),30);
  assert.equal(ingredientCost({items:{milk:150,egg:60}},rates),null);
});
test('refuse a stale rollback, mixed days, future prices or malformed promotions',async()=>{
  const {canReplaceFeed}=await import('./state.js');
  const feed={schema:1,country:'LV',currency:'EUR',date:sample.date,reports:[sample]};
  assert.equal(canReplaceFeed([sample],[]),false);
  assert.equal(canReplaceFeed([sample],[{date:'2026-03-09'}]),false);
  assert.equal(canReplaceFeed([sample],[{date:'2026-03-11'}]),true);
  assert.throws(()=>parseFeed({...feed,reports:[sample,{...sample,date:'2026-03-11'}]}));
  assert.throws(()=>parseFeed({...feed,date:'2099-01-01',reports:[{...sample,date:'2099-01-01'}]}));
  for (const patch of [{promo:{cents:25,type:'uncertain'}},{cardCents:-1},{gtin:123},{loose:'false'}])
    assert.throws(()=>parseFeed({...feed,reports:[{...sample,...patch}]}));
});
test('fractional family servings use whole eggs in both recipe and basket',async()=>{
  const {scaledIngredient,ingredientCost}=await import('./pricing.js');
  const r={items:{egg:60},portions:1.65};
  assert.equal(scaledIngredient('egg',60,r.portions),120);
  assert.equal(ingredientCost(r,new Map([['egg',.5]]),r.portions),60);
  assert.equal(requirements([[r],[r],[r]],{egg:60}).egg,300);
  assert.equal(scaledIngredient('milk',200,1.65),330);
});
