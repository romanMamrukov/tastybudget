import {markets,byId} from './catalog.js';
import {defaultMeals,mealKeys} from './engine.js';
import {today,migrateChecks,listings,parseFeed,unitFor,basketOffers} from './pricing.js';
import {translate,productName} from './i18n.js';
import {priceURL} from './settings.js';
import {toast} from './ui.js';

const key='tastybudget-v5';
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const old=read('tastybudget-v4');
const saved=read(key);
export function person(age,diet='any'){
  return {age,portion:age>=18?1:age>=12?.85:age>=6?.65:.45,diet,allergies:[],excluded:[]};
}
const defaults={
  country:'LV',lang:'lv',members:[person(30)],meals:defaultMeals,budget:60,days:7,
  repeat:1,maxMinutes:0,seed:0,maxStores:2,travel:0,pantry:{},pantryUnits:{},
  stores:['Rimi','Barbora'],mode:'retail',equipment:['stove','oven'],likes:[],dislikes:[],
  favorites:[],cards:[],branches:{},local:[],checked:[],extras:[],menu:null
};
export const state={...defaults,...(saved||old)};
for(const profile of [state,...Object.values(state.regions||{})])profile.checked=migrateChecks(profile.checked||[]);
if(!Object.hasOwn(markets,state.country))state.country='LV';
if(!['lv','lt','et','en','ru'].includes(state.lang))state.lang='lv';
if(!Array.isArray(state.members)||!state.members.length)state.members=[person(30)];
for(const m of state.members) {m.excluded??=[];m.allergies??=[];}
if(!saved && old){
  state.mode=state.country==='LV'?'retail':'demo';
  if(state.country==='LV')state.stores=defaults.stores;
  const previous=read('tastybudget-result');
  if(previous?.menu?.length===state.days && previous.menu.every(day=>day.every(r=>byId.has(r.id)))) {
    state.menu=compact(previous.menu);
  }
}
export const t=k=>translate(state.lang,k);
export const name=k=>productName(state.lang,k);
export const dish=r=>r.title[state.lang]||r.title.en;
export const number=n=>Number(n.toFixed(3)).toLocaleString(state.lang);
export const money=c=>new Intl.NumberFormat(state.lang,{style:'currency',currency:'EUR'}).format(c/100);
export const dateLabel=s=>new Date(s+'T12:00:00Z').toLocaleDateString(state.lang);
export function amount(n,u) {
  if(u==='g'&&n>=1000){u='kg';n/=1000}
  if(u==='ml'&&n>=1000){u='l';n/=1000}
  return number(n)+' '+t(u);
}
export const measure=(id,n)=>amount(id==='egg'?n/60:Math.round(n),unitFor(id));
export function save() {
  try{localStorage.setItem(key,JSON.stringify(state))}catch{toast(t('noSave'))}
}
export function compact(menu) {
  return menu.map(d=>d.map(({id,meal,portions,skip,locked})=>({id,meal,portions,skip,locked})));
}
export function restore() {
  if(!Array.isArray(state.menu))return null;
  try {
    return state.menu.map(day=>day.map(r=>{
      if(!byId.has(r.id)||!mealKeys.includes(r.meal)||!(r.portions>0))throw Error();
      return {...byId.get(r.id),meal:r.meal,portions:r.portions,skip:r.skip,locked:r.locked};
    }));
  }catch{return null}
}
export let reports=[];
export let feedError=false;
try{reports=parseFeed(read('tb-lv-feed'))}catch{}
export const freshReports=()=>reports[0]?.date===today()?reports:[];
export function canReplaceFeed(current,incoming){
  return !current.length||!!incoming.length&&incoming[0].date>=current[0].date;
}
export const offers=(s=state)=>listings(s.mode,reports,s.local,s.country,s.cards,s.branches);
export function shopList(s=state) {
  if(s.mode==='demo' || s.mode==='local')return markets[s.country].stores;
  return [...new Set(offers(s).map(o=>o.store))];
}
export function config(s=state) {
  return {...s, members:s.members.filter(m=>m.age>=3),
    offers:basketOffers(s,reports),
    budget:Math.round(s.budget*100)};
}
let pending;
export async function refresh() {
  if(pending)return pending;
  pending=(async()=>{
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),12000);
    try {
      const res=await fetch(priceURL,{cache:'no-store',credentials:'omit',signal:controller.signal});
      if(!res.ok)throw Error();
      const data=await res.json();
      const parsed=parseFeed(data);
      if(!canReplaceFeed(reports,parsed))throw Error('Incomplete or older delivery');
      feedError=false;
      reports=parsed;
      try{localStorage.setItem('tb-lv-feed',JSON.stringify(data))}catch{}
      return true;
    } catch {feedError=true;return false}
    finally {clearTimeout(timeout);pending=null}
  })();
  return pending;
}
