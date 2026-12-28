const paths = {
  arrow:'M4 12h16m-6-6 6 6-6 6', back:'M20 12H4m6-6-6 6 6 6',
  close:'m6 6 12 12M6 18 18 6', check:'m4 12 5 5L20 6',
  heart:'M12 21 3.8 12.5C-2 6 6 0 12 6.5 18 0 26 6 20.2 12.5Z',
  bag:'M5 8h14l2 13H3L5 8Zm3 1V6a4 4 0 0 1 8 0v3',
  book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
  tag:'M3 3h10l9 9-10 10-9-9ZM8 8h.1',
  clock:'M12 3a9 9 0 1 0 .1 0M12 7v5l3 2',
  plan:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18m-14 5h3m4 0h3',
  swap:'M3 8h17l-4-4M21 16H4l4 4',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  edit:'M4 16 17 3l4 4-13 13-5 1ZM14 6l4 4',
  oven:'M3 3h18v18H3zM3 9h18M7 6h.1m4 0h.1M7 13h10v5H7z',
  stove:'M2 12h14v1a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6ZM16 12l6-4M6 8c2-2-2-3 0-5m5 5c2-2-2-3 0-5',
  microwave:'M2 5h20v14H2zM16 5v14m3-10h.1m0 5h.1M5 12q2-3 4 0t4 0',
  search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2 6 6 6',
  plus:'M4 12h16M12 4v16', minus:'M4 12h16', reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  copy:'M8 8h12v13H8zM15 5V3H3v13h2',
  leaf:'M20 3C10 3 1 6 5 17 15 23 22 13 20 3ZM3 21l11-11',
  person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0',
  fish:'M2 12Q9 2 18 11l4-4v10l-4-4Q9 22 2 12ZM8 11h.1',
  milk:'M9 3h6v5l3 4v9H6v-9l3-4ZM6 14h12M9 6h6',
  eggs:'M5 14c0-5 4-12 7-12s7 7 7 12a7 7 0 0 1-14 0Z',
  gluten:'m4 21 14-14m-5 5V6L10 3v6l3 3Zm-5 5v-6L5 8v6l3 3Zm4-4h6l3 3h-6Zm-4 5h6l3 3h-6ZM16 9V5l5-3v4Z',
  vegan:'M12 21V10C10 5 7 4 2 4c0 6 3 9 10 9m0 3c0-6 5-9 10-9 0 6-4 9-10 9',
  any:'M4 3v6q0 3 3 3t3-3V3M7 3v18m12 0V3q-5 3-5 11h5'
};
export function el(parent,tag,cls='',txt) {
  const e=document.createElement(tag);
  if(cls) e.className=cls;
  if(txt!=null) e.textContent=txt;
  parent.append(e);
  return e;
}
export function icon(p,key) {
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
  s.setAttribute('viewBox','0 0 24 24');
  s.setAttribute('aria-hidden','true');
  const path=document.createElementNS(s.namespaceURI,'path');
  path.setAttribute('d',paths[key] || paths.leaf);
  s.append(path); p.append(s);
  return s;
}
export const div=(p,c,txt)=>el(p,'div',c,txt);
export const note=(p,txt,c='muted')=>el(p,'p',c,txt);
export const label=(p,txt,c='eyebrow')=>el(p,'span',c,txt);
export const heading=(p,txt,level=2)=>el(p,'h'+level,'',txt);
export function button(p,text,action,c='soft',key) {
  const b=el(p,'button',c);
  b.type='button';
  if(key) icon(b,key);
  if(text) label(b,text,'');
  b.onclick=action;
  return b;
}
export function round(p,title,key,action,active) {
  const b=button(p,'',action,'round'+(active?' active':''),key);
  b.title=title; b.setAttribute('aria-label',title);
  if(active!==undefined)b.setAttribute('aria-pressed',active);
  return b;
}
export function choice(p,text,active,action,c='pill',key) {
  const b=button(p,text,action,c+(active?' selected':''),key);
  b.setAttribute('aria-pressed',active);
  return b;
}
export function input(p,title,value,type='text') {
  const e=el(p,'input');
  e.type=type;
  e.setAttribute('aria-label',title);
  e.value=value;
  if(type==='number'){ e.min=0; e.step='any'; e.inputMode='decimal'; }
  if(type==='search') e.placeholder=title;
  return e;
}
export function select(p,title,options,value,fn) {
  const e=el(p,'select');
  e.setAttribute('aria-label',title);
  for(const [id,n] of options)e.append(new Option(n,id));
  e.value=value;
  e.onchange=()=>fn(e.value);
  return e;
}
export function toggle(array,v) {
  return array.includes(v)?array.filter(x=>x!==v):[...array,v];
}
export function details(p,title) {
  const d=el(p,'details');
  el(d,'summary','',title);
  return d;
}
export function photo(p,r,cls='photo') {
  const box=div(p,cls);
  const img=el(box,'img','dish-image');
  img.alt=''; // The parent card or dialog already names this dish.
  img.width=img.height=240;
  img.loading=cls==='photo'||cls==='thumb'?'lazy':'eager';
  img.decoding='async';
  img.draggable=false;
  img.src='./assets/dishes/'+r.image+'.webp';
  return box;
}
export function brand(p,action) {
  const b=button(p,'tastybudget',action,'brand');
  const img=document.createElement('img');
  img.src='./assets/leaf.svg'; img.alt='';
  b.prepend(img);
}
let timeout;
export function toast(message) {
  const e=document.querySelector('#toast');
  e.textContent=message;
  clearTimeout(timeout);
  timeout=setTimeout(()=>{e.textContent=''},3200);
}
export function dialog(title,close) {
  const d=document.querySelector('#modal');
  d.replaceChildren();
  d.setAttribute('aria-label',title);
  const wrap=div(d,'dialog-body');
  round(d,close,'close',()=>d.close()).classList.add('dismiss');
  d.onclick=e=>{if(e.target===d)d.close()};
  if(!d.open)d.showModal();
  d.scrollTop=0;
  return wrap;
}
