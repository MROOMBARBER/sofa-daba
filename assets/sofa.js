'use strict';
const one = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const menu = one('#menu');
const nav = one('#navigation');
const year = one('#year');
year.textContent = new Date().getFullYear();
function setMenu(open) {
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open ? 'Fermer le menu' : 'Ouvrir le menu');
  nav.classList.toggle('open',open);
}
menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
document.addEventListener('click',e=>{ if (!menu.contains(e.target)) setMenu(false); });
document.addEventListener('keydown',e=>{
  if (e.key==='Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
});
if (one('#accueil')) {
  const links = all('nav a');
  const navSections = links.map(a=>one(a.hash||'#accueil'));
  function markSection() {
    const target = navSections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.36).pop()||navSections[0];
    links.forEach((a,i)=>a.classList.toggle('active',navSections[i]===target));
  }
  addEventListener('scroll',markSection,{passive:true});
  markSection();
}

if (one('#quote')) {
  const area = one('#area');
  const items = all('.item');
  const button = one('#quote');
  const day = one('#day');
  const district = one('#district');
  const notice = one('#notice');
  const total = one('#total');
  const format = n => new Intl.NumberFormat('fr-MA',{maximumFractionDigits:2}).format(n);
  const isoDate = new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Casablanca'}).format(new Date());
  day.min = isoDate;
  const params = new URLSearchParams(location.search);
  const locationName = params.get('quartier');
  if (all('#districts option').some(o=>o.value===locationName)) district.value=locationName;
  const preselect = new Map([
    ['matelas','Matelas'],['femme-de-menage','Ménage à domicile'],
    ['nettoyage-fin-de-chantier','Fin de chantier'],['pressing-a-domicile','Pressing à domicile']
  ]);
  const requested = preselect.get(params.get('service'));
  for (const box of all('fieldset input')) if (box.value===requested) box.checked=true;
  const valueOf = item => item.contains(area) ? Number(area.value.replace(',','.')) : Number(item.querySelector('output').value);
  const setCount = (item,n) => {
    const count = Math.max(0,Math.min(1000,Math.round(n*100)/100));
    item.querySelector('output,input').value = String(count).replace('.',',');
  };
  function estimate() {
    const lines = [];
    let cents=0;
    let error='';
    for (const item of items) {
      const {price,name} = item.dataset;
      const n=valueOf(item);
      const isRug=item.contains(area);
      if (isRug && area.value && (!/^\d+(?:[,.]\d{0,2})?$/.test(area.value) || n>1000)) {
        error='Indiquez une surface entre 0 et 1 000 m², avec deux décimales au maximum.';
      }
      item.querySelector('[data-step="-1"]').disabled = !n || !!error;
      item.querySelector('[data-step="1"]').disabled = n>=1000 || !!error;
      if (!n || error) continue;
      const cost=Math.round(n*price*100);
      lines.push('• '+name+' : '+format(n)+(isRug?' m²':'')+' × '+price+' DH = '+format(cost/100)+' DH');
      cents+=cost;
    }
    const extras=all('fieldset input:checked').map(b=>b.value);
    const message=['Bonjour Sofa Clean, je souhaite un devis pour un nettoyage à domicile.',...lines];
    if (cents) message.push('Total estimé : '+format(cents/100)+' DH');
    if (extras.length) message.push('À chiffrer séparément : '+extras.join(', ')+'.');
    if (district.value.trim()) message.push('Quartier : '+district.value.trim());
    if (day.value && day.value<day.min) error='Choisissez une date à partir d’aujourd’hui.';
    if (day.value) message.push('Date souhaitée : '+day.value.split('-').reverse().join('/'));
    message.push('Pouvez-vous me confirmer le tarif et vos disponibilités ?');
    total.textContent=error?'À vérifier':(!cents && extras.length?'Sur devis':format(cents/100)+' DH');
    notice.hidden=!error;
    notice.textContent=error;
    if (error) button.removeAttribute('href');
    else button.href='https://wa.me/212661389143?text='+encodeURIComponent(message.join('\n'));
    button.setAttribute('aria-disabled',String(!!error));
  }
  items.forEach(item=>{
    item.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
      setCount(item,valueOf(item)+Number(b.dataset.step)*(item.contains(area)?.5:1));
      estimate();
    }));
  });
  area.addEventListener('focus',()=>area.select());
  area.addEventListener('blur',()=>{ if(!area.value) area.value='0'; estimate(); });
  one('.quote').addEventListener('input',estimate);
  one('.quote').addEventListener('change',estimate);
  addEventListener('pageshow',estimate);
  estimate();
}

for (const modal of all('dialog')) {
  modal.querySelector('.close').addEventListener('click',()=>modal.close());
  modal.addEventListener('click',e=>{
    if (e.target!==modal) return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) modal.close();
  });
}
if (one('#film')) {
  const film=one('#film');
  const video=film.querySelector('video');
  one('.watch').addEventListener('click',()=>{
    film.showModal();
    video.play().catch(()=>{video.controls=true;});
  });
  film.addEventListener('close',()=>video.pause());
}
if (one('#viewer')) {
  const gallery=one('.gallery');
  const shots=all('.shot');
  const viewer=one('#viewer');
  let index=0;
  const show=i=>{
    index=(i+shots.length)%shots.length;
    const photo=shots[index].querySelector('img');
    viewer.querySelector('img').src=photo.src;
    viewer.querySelector('img').alt=photo.alt;
    viewer.querySelector('span').textContent=(index+1)+' / '+shots.length;
  };
  shots.forEach((shot,i)=>shot.addEventListener('click',()=>{show(i);viewer.showModal();}));
  all('#viewer [data-dir]').forEach(btn=>btn.addEventListener('click',()=>show(index+Number(btn.dataset.dir))));
  viewer.addEventListener('keydown',e=>{
    if (e.key==='ArrowRight') show(index+1);
    if (e.key==='ArrowLeft') show(index-1);
  });
  const arrows=all('#galerie-avant-apres [data-dir]');
  function updateArrows() {
    arrows[0].disabled=gallery.scrollLeft<2;
    arrows[1].disabled=gallery.scrollLeft+gallery.clientWidth>=gallery.scrollWidth-2;
  }
  arrows.forEach(btn=>btn.addEventListener('click',()=>{
    const unit=shots[1].offsetLeft-shots[0].offsetLeft;
    gallery.scrollBy({left:Number(btn.dataset.dir)*unit*Math.round(gallery.clientWidth/unit),
      behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }));
  gallery.addEventListener('scroll',updateArrows,{passive:true});
  addEventListener('resize',updateArrows);
  updateArrows();
}
