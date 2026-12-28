import {state as s,t,name,money,number,amount,dateLabel,save,reports,feedError,freshReports,refresh,offers,shopList} from './state.js';
import {markets,products} from './catalog.js';
import {today,fold,unitFor} from './pricing.js';
import {collected} from './data/retail.js';
import {div,el,note,label,button,choice,heading,input,select,toggle,details,toast,icon} from './ui.js';

const modes=()=>s.country==='LV'?['retail','csp','local','demo']:['demo'];
export function storeLogo(p,store){
  const n=label(p,store,'shop-mark');
  if(['Rimi','Barbora','Maxima','Lidl'].includes(store)) n.classList.add(store.toLowerCase());
}
export function sourceText(settings=s) {
  switch(settings.mode){
    case 'csp':return (settings.supplement?'CSP + '+t('local'):'CSP')+' · '+(freshReports().length?dateLabel(today()):t('notCsp'));
    case 'retail':return t('retail')+' · '+t('snapshot')+' '+dateLabel(collected);
    case 'local':return t('local')+' · '+dateLabel(today());
    default:return t('demo');
  }
}
export function sourceNotice(p,settings=s) {
  const box=div(p,'source-note');
  el(box,'strong','',sourceText(settings));
  note(box,t(({retail:'notLive',csp:'cspNote',local:'localHelp',demo:'demoNote'})[settings.mode]));
  if(settings.mode==='csp'){
    if(feedError)note(box,t(reports.length?'cached':'failed'),'warning');
    if(reports.length){
      const ids=new Set(offers(settings).filter(r=>r.usable&&settings.stores.includes(r.store)).map(r=>r.id));
      note(box,[dateLabel(reports[0].date),t('records')+' · '+reports.length,
        t('usable')+' · '+ids.size+' / '+Object.keys(products).length].join(' • '));
    }
    const a=el(box,'a','micro',t('officialInfo')+' ↗');
    a.href='https://www.csp.gov.lv/lv/jaunums/cenu-salidzinasanas-riku-izstradataji-no-1-decembra-vares-sanemt-datus-no-csp';
    a.rel='noopener noreferrer';a.target='_blank';
  }
  return box;
}
export function modeButtons(p,mode,fn) {
  const group=div(p,'pills');
  group.setAttribute('aria-label',t('source'));
  for(const item of modes())choice(group,t(item),mode===item,()=>fn(item));
}
export function eligibility(p,settings,fn) {
  if(settings.mode!=='csp')return;
  for(const store of settings.stores){
    const rows=freshReports().filter(r=>r.store===store);
    const branches=[...new Set(rows.flatMap(r=>r.branches||[]))].sort();
    const card=rows.some(r=>r.cardCents||r.promo?.type==='card');
    if(!card&&!branches.length)continue;
    const row=div(p,'line wrap');
    el(row,'strong','',store);
    if(card)choice(row,t('card'),settings.cards.includes(store),()=>{
      settings.cards=toggle(settings.cards,store);fn();
    });
    if(branches.length)select(row,t('branch'),[['','—'],...branches.map(x=>[x,x])],settings.branches[store]||'',value=>{
      settings.branches[store]=value;fn();
    });
  }
}
export function offerLink(p,o){
  if(!o.url)return;
  try{
    const url=new URL(o.url);
    if(url.protocol!=='https:'||url.username||url.password)return;
    const a=el(p,'a','',url.hostname.replace(/^www\./,'')+' ↗');
    a.href=url.href;a.rel='noopener noreferrer';a.target='_blank';
  }catch{}
}
export const unitPrice=o=>money(o.unitCents)+'/'+t(o.unit==='g'?'kg':o.unit==='ml'?'l':'pcs');
export function manual(p,draw,ingredient='',allowedStores=markets.LV.stores){
  const form=el(p,'form','panel manual');
  const id=select(form,t('ingredients'),Object.keys(products).map(k=>[k,name(k)]),ingredient||'milk',setup);
  id.disabled=!!ingredient;
  const store=select(form,t('branch'),allowedStores.map(k=>[k,k]),allowedStores[0],()=>{});
  const q=el(form,'label','',t('qty')+' ');
  const unit=label(q,'','');
  const qty=input(q,t('qty'),1000,'number');
  const price=input(el(form,'label','',t('package')+' (€)'),t('package'),'','number');
  const looseLabel=el(form,'label','tick',t('loose'));
  const loose=input(looseLabel,t('loose'),'','checkbox');
  looseLabel.prepend(loose);
  const submit=el(form,'button','primary',t('add'));
  submit.type='submit';
  function setup(){
    const u=unitFor(id.value);
    unit.textContent=t(u); qty.value=u==='pcs'?10:1000;
    loose.checked=false;looseLabel.hidden=u!=='g';
  }
  setup();
  qty.min=1;qty.max=100000;qty.step=1;qty.required=true;
  price.step=.01;price.min=.01;price.max=999.99;price.required=true;
  form.onsubmit=e=>{
    e.preventDefault();
    const row={store:store.value,id:id.value,unit:unitFor(id.value),quantity:+qty.value,
      cents:Math.round(+price.value*100),loose:loose.checked,date:today()};
    s.local=s.local.filter(o=>!(o.store===row.store && o.id===row.id && o.quantity===row.quantity && o.date===row.date));
    s.local.unshift(row);
    save();draw();
  };
}
export function pricesPage(p,initial=''){
  const top=div(p,'line wrap');
  heading(top,t('prices'),1);
  if(s.country==='LV')button(top,t('refresh'),async e=>{
    const refreshButton=e.currentTarget;
    refreshButton.disabled=true;
    const ok=await refresh();
    if(!panel.isConnected)return;
    refreshButton.disabled=false;
    draw();
    toast(ok?sourceText({mode:'csp'}):t('failed'));
  },'soft','reset');
  let mode=s.country==='LV'?(initial||(freshReports().length?'csp':s.mode)):'demo';
  let shop='',sort='unit',term='',count=40;
  const panel=div(p,'');
  function draw(){
    panel.replaceChildren();
    modeButtons(panel,mode,v=>{mode=v;shop='';count=40;term='';draw()});
    const settings={...s,mode,supplement:false};
    if(mode==='csp')settings.stores=shopList(settings);
    sourceNotice(panel,settings);
    if(mode==='local')manual(panel,draw);
    if(mode==='csp'){
      if(!reports.length)return;
      const all=div(panel,'line wrap');
      const a=el(all,'a','soft',t('download')+' · JSON');
      a.href='#';a.download='tastybudget-lv.json';
      a.onclick=()=>{
        const data=new Blob([JSON.stringify({schema:1,country:'LV',currency:'EUR',date:reports[0].date,reports})],{type:'application/json'});
        const url=URL.createObjectURL(data);
        a.href=url;
        setTimeout(()=>URL.revokeObjectURL(url),60000);
      };

      eligibility(panel,settings,()=>{s.cards=settings.cards;s.branches=settings.branches;save();draw()});
    }
    const toolbar=div(panel,'toolbar');
    const search=div(toolbar,'search');icon(search,'search');
    const field=input(search,t('priceSearch'),term,'search');
    const options=shopList(settings);
    select(toolbar,t('branch'),[['',t('all')],...options.map(n=>[n,n])],shop,v=>{shop=v;count=40;list()});
    select(toolbar,t('unit'),[['unit',t('unit')],['package',t('package')]],sort,v=>{sort=v;list()});
    field.oninput=()=>{term=field.value;count=40;list()};
    const out=div(panel,'price-list');
    const data=offers(settings);
    function list(){
      out.replaceChildren();
      const rows=data.filter(o=>(!shop||o.store===shop)&&fold([o.store,o.item,o.id?name(o.id):'',o.gtin,o.manufacturer,o.origin].join(' ')).includes(fold(term.trim())));
      rows.sort((a,b)=>Number(b.current)-Number(a.current)|| (sort==='unit'?
        a.unit.localeCompare(b.unit)||a.unitCents-b.unitCents:a.cents-b.cents));
      if(!rows.length)note(out,t('noMatch'));
      for(const o of rows.slice(0,count)){
        const row=div(out,'quote');
        storeLogo(row,o.store);
        const title=div(row,'quote-title');
        el(title,'strong','',o.item||name(o.id));
        const subtitle=[o.id&&o.item?name(o.id):'',amount(o.quantity,o.unit)];
        if(o.listingDate||o.date)subtitle.push(dateLabel(o.listingDate||o.date));
        note(title,subtitle.filter(Boolean).join(' · '));
        if(o.current===false)label(title,t('stale'),'warning');
        else if(o.usable===false)label(title,t('unmatched'),'warning');
        const cost=div(row,'quote-price');
        if(o.reason&&o.reason!=='base')label(cost,t(o.reason==='deal'?'deal':'card'),'badge');
        el(cost,'strong','',money(o.cents));note(cost,unitPrice(o));
        if(mode==='local'){
          button(row,t('remove'),()=>{s.local.splice(data.indexOf(o),1);save();draw()},'link');
        }else if(mode!=='demo'){
          const d=details(row,t('details'));
          offerLink(d,o);
          if(o.gtin)note(d,'GTIN '+o.gtin);
          if(o.description)note(d,o.description);
          if(o.manufacturer||o.origin)note(d,[o.manufacturer,o.origin].filter(Boolean).join(' · '));
          if(o.source==='CSP'){
            note(d,t('package')+' '+money(o.baseCents)+(o.cardCents?' · '+t('card')+' '+money(o.cardCents):''));
            if(o.unitPriceCents)note(d,t('reported')+' · '+unitPrice({...o,unitCents:o.unitPriceCents})+
              (o.cardUnitCents?' · '+t('card')+' '+unitPrice({...o,unitCents:o.cardUnitCents}):''));
            if(o.promo)note(d,[t('deal'),money(o.promo.cents),o.promo.start,o.promo.end,o.promo.conditions].filter(Boolean).join(' · '));
            if(o.availability||o.storeType)note(d,[o.storeType,o.availability].filter(Boolean).join(' · '));
          }
        }
      }
      if(rows.length>count)button(out,t('more'),()=>{count+=40;list()});
    }
    list();
  }
  draw();
  return draw;
}
