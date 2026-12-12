import {rackets,levels,questions,recommend,collection} from './catalogue.mjs';
import {makeCard} from './social.mjs';
import {whatsAppRequest} from './request-config.mjs';
const $=id=>document.getElementById(id);
function node(tag,text){const n=document.createElement(tag);if(text!=null)n.textContent=text;return n}
function button(text,fn){const b=node('button',text);b.type='button';b.onclick=fn;return b}
function link(text,url){const a=node('a',text);a.href=url;return a}
function photo(r,lazy=true){const i=node('img');i.src=r.photo;i.alt='Macron '+r.name;i.loading=lazy?'lazy':'eager';i.decoding='async';return i}
const money=p=>new Intl.NumberFormat('fr-BE',{style:'currency',currency:'EUR'}).format(p);
const level=r=>r.level<0?'Junior · 7–12 ans':r.level===1&&r.price===249?'Intermédiaire à confirmé':levels[r.level];
const specs=[
  ['Niveau',level],['Profil',r=>r.style],['Forme',r=>r.shape],['Poids',r=>r.weight],['Équilibre',r=>r.balance],['Matériau',r=>r.material],
  ['Noyau',r=>r.eva==null?null:'EVA '+r.eva],['Technologies',r=>r.tech],['Prix public Europe',r=>money(r.price)],['Atouts',r=>r.benefits],['Disponibilité HWBT',r=>r.availability]
];
const missing='Non vérifié';
const compare=new Set(), selections={essai:new Set(),prix:new Set()};
let syncGuideCompare=()=>{};
let requestType='essai';
const action=(text,fn)=>{const a=node('div');a.className='actions';a.append(button(text,fn));return a};
function selectForRequest(r,type='essai'){
  requestType=type;selections[type].add(r.id);renderSelection();location.hash='essai';
}
function renderSelection(){
  const root=$('selection');root.replaceChildren();
  const selected=selections[requestType];
  const tabs=node('div');tabs.className='actions';
  for(const [type,label] of [['essai','Essai comparatif'],['prix','Prix préférentiel']]){
    const b=button(label,()=>{requestType=type;renderSelection();root.querySelector('[aria-pressed=true]').focus()});
    b.setAttribute('aria-pressed',String(requestType===type));tabs.append(b);
  }
  root.append(tabs);
  for(const id of selected){
    const r=rackets.find(x=>x.id===id);
    root.append(action('Retirer '+r.name,()=>{selected.delete(id);renderSelection()}));
  }
  if(!selected.size)root.append(node('p','Ajoute les modèles souhaités depuis la collection ou tes résultats.'));
  renderRequestForm();
}
function renderRequestForm(){
  const root=$('request-form');root.replaceChildren();
  const names=rackets.filter(r=>selections[requestType].has(r.id)).map(r=>r.name);
  const btn=link(requestType==='essai'?'Demander un essai sur WhatsApp':'Demander mon prix HWBT sur WhatsApp',whatsAppRequest(requestType,names));
  btn.target='_blank';btn.rel='noopener noreferrer';btn.className='primary';
  const actions=node('div');actions.className='actions';actions.append(btn);
  root.append(actions,node('p','WhatsApp ouvre un message prérempli que tu peux compléter avant de l’envoyer.'));
}
async function share(url,title){
  try{
    if(navigator.share){await navigator.share({title,url});return}
    await navigator.clipboard.writeText(url);
    $('catalogue-count').textContent='Lien copié.';
  }catch(e){if(e.name!=='AbortError')window.prompt('Copie ce lien :',url)}
}
function fact(label,value){
  const item=node('div');item.append(node('dt',label),node('dd',value));return item;
}
const productLink=r=>new URL('#'+r.id,location.href).href;
const rheonTrial={
  'aspire-control-ii':'Sur une volée de placement ou une sortie de vitre, compare les sensations dans le manche après une frappe légèrement décentrée.',
  'aspire-power-ii':'Sur une volée appuyée ou un smash, compare la réponse ferme de la raquette et les vibrations ressenties dans la main après l’impact.',
  'elite-control-ii':'Sur une volée bloquée ou une sortie de vitre, compare les vibrations ressenties dans le manche quand tu prends la balle un peu hors du centre.',
  'elite-power-ii':'La réponse reste ferme pour accélérer. RHEON vise à atténuer les vibrations transmises à la main : compare la sensation après une volée appuyée ou un smash.'
};
function rheonBadge(r){
  if(!r.tech?.includes('RHEON'))return null;
  const badge=link('RHEON™ · Anti-vibrations','#rheon');
  badge.className='rheon-badge';return badge;
}
function openProduct(r){
  const sheet=$('product-sheet');
  const close=button('Fermer ×',()=>sheet.close());close.className='sheet-close';
  const hero=node('div');hero.className='sheet-hero';
  const visual=node('div');visual.className='product-photo';visual.append(photo(r,false));
  const intro=node('div');
  const brand=node('p','Macron Padel · Collection 2026');brand.className='eyebrow';
  const title=node('h2',r.name);title.id='product-sheet-title';
  const price=node('p');price.className='product-price';
  price.append(node('strong',money(r.price)),node('small','Prix public indicatif Macron Europe'));
  intro.append(brand,title,node('p',level(r)+(r.style?' · '+r.style:'')),price,node('p','Disponibilité HWBT : '+r.availability.toLowerCase()));
  const techBadge=rheonBadge(r);
  if(techBadge){techBadge.onclick=()=>sheet.close();intro.append(techBadge)}
  const actions=node('div');actions.className='actions';
  const trial=button('Demander un essai',()=>{sheet.close();selectForRequest(r)});trial.className='primary';
  actions.append(trial,button('Demander mon prix HWBT',()=>{sheet.close();selectForRequest(r,'prix')}));
  intro.append(actions);hero.append(visual,intro);
  const body=node('div');body.className='sheet-body';
  const strengths=node('ul');strengths.className='product-strengths';
  strengths.append(...r.benefits.split(' · ').map(value=>node('li',value)));
  const coach=node('div');coach.className='product-coach';
  coach.append(node('h3','Le conseil du coach'),node('p',r.coach),node('p',r.tradeoff));
  const tech=node('dl');tech.className='product-facts';
  const listed=specs.filter(([label])=>['Forme','Poids','Équilibre','Matériau','Noyau','Technologies'].includes(label));
  tech.append(...listed.filter(([,get])=>get(r)!=null).map(([label,get])=>fact(label,get(r))));
  const foot=node('div');foot.className='actions';
  foot.append(link('Voir chez Macron ↗',r.source),button('Partager la fiche',()=>share(productLink(r),'Macron '+r.name)));
  body.append(node('h3','Les atouts du modèle'),strengths,coach,node('h3','Caractéristiques vérifiées'));
  if(techBadge&&rheonTrial[r.id]){
    const impact=node('div');impact.className='product-coach';
    impact.append(node('h3','Ce que change RHEON™'),node('p',rheonTrial[r.id]));
    body.insertBefore(impact,coach);
  }
  if(tech.children.length)body.append(tech);
  if(tech.children.length<listed.length)body.append(node('p','Certaines caractéristiques restent à confirmer.'));
  body.append(foot);
  sheet.replaceChildren(close,hero,body);if(!sheet.open)sheet.showModal();sheet.scrollTop=0;close.focus();
}
function renderCards(){
  const matches=rackets.filter(r=>filters.every(({select,match})=>!select.value||match(r,select.value)));
  $('catalogue-count').textContent=matches.length+' modèle(s)';
  $('cards').replaceChildren(...matches.map(r=>{
    const c=node('article');c.className='card';c.id=r.id;
    const frame=node('div');frame.className='product-photo';frame.append(photo(r));
    const body=node('div');body.className='product-body';
    const meta=node('div');meta.className='product-meta';
    const badge=node('span',r.style??'Junior');badge.className='product-badge';
    const price=node('span');price.className='product-price';price.append(node('strong',money(r.price)),node('small','Prix public indicatif'));
    meta.append(badge,price);
    const audience=node('p',level(r));audience.className='product-level';
    const highlights=node('p',r.benefits);highlights.className='product-highlights';
    const facts=node('dl');facts.className='product-facts';
    for(const [label,value] of [['Matériau',r.material],['Forme',r.shape],['Noyau',r.eva!=null?'EVA '+r.eva:null]])if(value)facts.append(fact(label,value));
    body.append(meta,node('h3',r.name),audience,highlights);const techBadge=rheonBadge(r);if(techBadge)body.append(techBadge);if(facts.children.length)body.append(facts);
    const a=node('div');a.className='actions';
    const cmp=button(compare.has(r.id)?'Retirer du comparateur':'Comparer',()=>{
      if(compare.has(r.id))compare.delete(r.id);
      else if(compare.size<3)compare.add(r.id);
      else {$('catalogue-count').textContent='Maximum trois raquettes. Retire un modèle avant d’en ajouter un.';return}
      renderComparison();
    });
    cmp.dataset.compareModel=r.id;
    cmp.setAttribute('aria-pressed',String(compare.has(r.id)));
    const detail=button('Voir la fiche ↗',()=>openProduct(r));detail.className='primary';
    a.append(detail,cmp);
    body.append(a);c.append(frame,body);return c;
  }));
}
const filters=[
  ['Niveau',['Débutant','Intermédiaire','Confirmé','Junior'],(r,v)=>level(r).toLowerCase().includes(v.toLowerCase())],
  ['Style',['contrôle','polyvalence','puissance'],(r,v)=>r.style===v],
  ['Matériau',['Fibre de verre','Carbone 3K','Carbone 12K'],(r,v)=>r.material===v],
  ['Forme',['Ronde','Hybride','Diamant'],(r,v)=>r.shape===v],
  ['Budget max.',['100','150','200','250','300'],(r,v)=>r.price<=Number(v)]
].map(([label,options,match])=>{
  const l=node('label',label), select=node('select');
  for(const value of ['',...options]){
    const o=node('option',value?(label==='Budget max.'?value+' €':value):'Tous');o.value=value;select.append(o);
  }
  select.onchange=renderCards;l.append(select);$('filters').append(l);return {select,match};
});
function renderComparison(){
  syncGuideCompare();
  const root=$('comparison');root.replaceChildren();
  const list=rackets.filter(r=>compare.has(r.id));
  $('compare-tray').hidden=!list.length;
  $('compare-count').textContent=list.length+' / 3 raquettes à comparer';
  $('compare-models').textContent=list.map(r=>r.name).join(' · ');
  document.querySelectorAll('[data-compare-model]').forEach(b=>{
    const active=compare.has(b.dataset.compareModel);
    b.textContent=active?'Retirer du comparateur':'Comparer';
    b.setAttribute('aria-pressed',String(active));
  });
  if(!list.length){root.append(node('p','Sélectionne jusqu’à trois modèles depuis la collection.'));return}
  const wrap=node('div');wrap.className='scroll';wrap.tabIndex=0;
  const table=node('table');const head=node('tr');head.append(node('th','Critère'));
  for(const r of list){
    const th=node('th',r.name);th.scope='col';
    const remove=button('Retirer',()=>{compare.delete(r.id);renderComparison();root.querySelector('button')?.focus()});
    remove.setAttribute('aria-label','Retirer '+r.name+' du comparateur');
    th.append(photo(r),remove);head.append(th);
  }
  const thead=node('thead');thead.append(head);table.append(thead);
  const tbody=node('tbody');
  for(const [label,get] of specs){
    const row=node('tr');const th=node('th',label);th.scope='row';row.append(th);
    const values=list.map(r=>get(r)??missing);
    if(new Set(values.filter(v=>v!==missing)).size>1)row.className='diff';
    row.append(...values.map(v=>node('td',v)));tbody.append(row);
  }
  table.append(tbody);wrap.append(table);root.append(wrap);
}
let step=0;
const answers=[], current={};
function renderQuestion(focus=false){
  const root=$('quiz');root.replaceChildren();$('results').replaceChildren();
  const p=node('progress');p.max=8;p.value=step+1;p.setAttribute('aria-label','Progression du questionnaire');
  const title=node('h3',questions[step]?.[0]??'Ton matériel actuel');title.tabIndex=-1;
  root.append(node('p','Étape '+(step+1)+' sur 8'),p,title);
  if(step<7){
    const choices=node('div');choices.className='actions';
    questions[step][1].forEach((choice,i)=>{
      const b=button(choice,()=>{answers[step++]=i;renderQuestion(true)});
      b.setAttribute('aria-pressed',String(answers[step]===i));choices.append(b);
    });root.append(choices);
  }else{
    for(const label of ['Marque','Modèle','Ce que tu apprécies ou veux améliorer']){
      const l=node('label',label+' (facultatif)'), input=node(label==='Marque'||label==='Modèle'?'input':'textarea');
      input.maxLength=200;input.value=current[label]??'';input.oninput=()=>{current[label]=input.value};l.append(input);root.append(l);
    }
    root.append(node('p','Ces notes, ton côté et ta fréquence servent de repères pour un futur essai. Ils ne modifient pas le score et ne sont pas transmis.'));
    root.append(action('Voir mes recommandations',renderResults));
  }
  if(step>0)root.append(action('Étape précédente',()=>{step--;renderQuestion(true)}));
  if(focus)title.focus();
}
function renderResults(){
  const root=$('results');const title=node('h3','Tes recommandations HWBT');title.tabIndex=-1; root.replaceChildren(title,node('p','Score de compatibilité HWBT, pas une note de performance Macron. Le Finder conseille les modèles adultes ; la Next Gen II est traitée séparément dans la collection.'));
  const ranked=recommend(answers);
  for(const [i,{racket:r,score,reasons}] of ranked.entries()){
    const a=node('article');a.append(node('h3',(i===0?'Recommandation · ':'Alternative · ')+r.name+' — '+score+' %'));
    const list=node('ul');for(const reason of reasons)list.append(node('li',reason));
    a.append(list,node('p','À essayer : '+r.coach),node('p','Compromis : '+r.tradeoff),action('Sélectionner '+r.name+' pour un essai',()=>selectForRequest(r)));root.append(a);
  }
  if(ranked.length){
    const status=node('p');status.setAttribute('role','status');
    root.append(action('Télécharger ma carte',async()=>{
      try{
        const {racket,score}=ranked[0];
        const url=URL.createObjectURL(await makeCard(racket,{score}));
        const a=link('Télécharger',url);a.download='hwbt-'+racket.id+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
        status.textContent='Carte PNG générée.';
      }catch{status.textContent='La carte n’a pas pu être générée.'}
    }),status);
  }
  root.append(node('p','Les caractéristiques donnent une direction. Les sensations font la différence.'),action('Recommencer',()=>{step=0;answers.length=0;Object.keys(current).forEach(key=>delete current[key]);renderQuestion(true)}));title.focus();
}
function renderMap(){
  const grid=$('map-grid'), panel=$('map-detail'), pins=[];
  // Positions qualitatives relevées visuellement sur la référence fournie.
  const positions=[
    ['elite-power-ii',63,11],['aspire-power-ii',63,34],['ignite-i',22,40],
    ['elite-control-ii',47,57],['origin-i',16,78],['aspire-control-ii',47,87]
  ];
  function show(r,pin){
    grid.style.setProperty('--active-x',pin.style.getPropertyValue('--x'));
    grid.style.setProperty('--active-y',pin.style.getPropertyValue('--y'));
    for(const other of pins)other.setAttribute('aria-pressed',String(other===pin));
    const info=node('div');info.setAttribute('aria-live','polite');
    const visual=node('div');visual.className='guide-visual';visual.append(photo(r,false));
    const eyebrow=node('p','Sur le terrain');eyebrow.className='eyebrow';
    const price=node('p',money(r.price)+' · Prix public Macron Europe');
    price.className='guide-price';
    info.append(eyebrow,node('h3',r.name),node('p',r.benefits),node('p',r.material+' / EVA '+r.eva),node('p',r.coach),price);
    const controls=node('div');controls.className='actions';
    const cmp=button('',()=>{
      if(compare.has(r.id))compare.delete(r.id);
      else if(compare.size<3)compare.add(r.id);
      else {status.textContent='Comparateur plein : retire un modèle depuis la collection.';return}
      renderComparison();renderCards();sync();
      status.textContent=compare.has(r.id)?r.name+' ajoutée au comparateur.':r.name+' retirée du comparateur.';
    });
    const status=node('p');status.setAttribute('role','status');
    function sync(){
      cmp.textContent=compare.has(r.id)?'Retirer du comparateur':'Comparer';
      cmp.setAttribute('aria-pressed',String(compare.has(r.id)));
    }
    syncGuideCompare=sync;
    sync();
    const trial=button('Demander un essai',()=>selectForRequest(r));trial.className='primary';
    const detail=button('Fiche complète',()=>openProduct(r));
    controls.append(trial,cmp,detail,link('Voir le comparateur','#comparer'));
    panel.replaceChildren(visual,info,controls,status);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)info.animate([{opacity:.55},{opacity:1}],200);
  }
  function clearGuideFilters(){if(filters.some(({select})=>select.value)){for(const {select} of filters)select.value='';renderCards()}}
  $('guide-junior').onclick=clearGuideFilters;
  for(const [id,x,y] of positions){
    const r=rackets.find(item=>item.id===id);
    const pin=button('',()=>show(r,pin));
    const photoEl=photo(r);photoEl.alt='';
    pin.append(photoEl,node('span',r.name));pin.className='guide-pin';
    pin.style.setProperty('--x',x+'%');pin.style.setProperty('--y',y+'%');
    pin.setAttribute('aria-pressed','false');
    pins.push(pin);grid.append(pin);
  }
  show(rackets.find(r=>r.id===positions[0][0]),pins[0]);
}
const featured=[rackets[5],rackets[2],rackets[1]];
let featuredModel=featured[0];
$('feature-sheet').onclick=()=>openProduct(featuredModel);
featured.forEach((r,i)=>{
  const b=button('',()=>{
    featuredModel=r;
    $('feature-photo').src=r.photo;$('feature-photo').alt='Macron '+r.name;
    $('feature-name').textContent=r.name;
    $('feature-profile').textContent=r.style+' · '+level(r);
    document.querySelector('.hero-edition').textContent='0'+(i+1);
    for(const choice of $('hero-photos').children)choice.setAttribute('aria-pressed',String(choice===b));
  });
  const thumb=photo(r);thumb.alt='';
  b.append(thumb,node('span',r.name));
  b.setAttribute('aria-pressed',String(i===0));
  $('hero-photos').append(b);
});
$('collection').append(link('Présentation et photos officielles Macron 2026',collection));
renderCards();renderComparison();renderQuestion();renderMap();renderSelection();
