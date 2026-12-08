import {rackets,levels,questions,recommend,collection} from './catalogue.mjs';
import {makeCard} from './social.mjs';
import {requestEndpoint} from './request-config.mjs';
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
  if(!requestEndpoint){
    root.append(node('p','Les formulaires d’essai et de prix préférentiel ne sont pas encore connectés. Aucun renseignement personnel n’est collecté ici.'));
    return;
  }
  const form=node('form');form.className='request-fields';
  const fields=[
    ['name','Prénom et nom','text',true,100,'name'],
    ['email','Adresse e-mail','email',true,254,'email'],
    ['phone','Téléphone','tel',true,40,'tel'],
    ['level','Niveau de jeu','select',true,0],
    ['club','Club habituel','text',false,120],
    ['availability','Disponibilités','text',requestType==='essai',220],
    ['comment','Commentaire','textarea',false,1000]
  ];
  for(const [name,title,type,required,max,autocomplete] of fields){
    const label=node('label',title+(required?'':' (facultatif)'));
    const input=node(type==='textarea'||type==='select'?type:'input');
    input.name=name;input.required=required;
    if(input.tagName==='INPUT')input.type=type;
    if(max)input.maxLength=max;
    if(autocomplete)input.autocomplete=autocomplete;
    if(type==='select'){
      const empty=node('option','Choisir');empty.value='';input.append(empty);
      for(const value of [...levels,'Junior'])input.append(node('option',value));
    }
    label.append(input);form.append(label);
  }
  const notice=node('p','Tes informations servent à répondre à cette demande. ');
  notice.append(link('Confidentialité','../confidentialite.html'));
  const submit=node('button','Envoyer ma demande');submit.type='submit';submit.disabled=!selections[requestType].size;
  const status=node('p');status.setAttribute('role','status');
  form.append(notice,submit,status);root.append(form);
  const type=requestType;
  form.onsubmit=async ev=>{
    ev.preventDefault();submit.disabled=true;
    const models=[...selections[type]];
    try{
      const resp=await fetch(requestEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(new FormData(form)),type,models}),signal:AbortSignal.timeout(12000)});
      const data=await resp.json();
      if(!resp.ok||typeof data.receipt!=='string'||!data.receipt)throw Error('Missing receipt');
      form.reset();status.textContent='Demande reçue. HWBT te recontactera. Aucun créneau ni commande n’est confirmé.';
    }catch{status.textContent='La réception de ta demande n’a pas pu être confirmée.'}
    finally{submit.disabled=false}
  };
}
async function share(url,title){
  try{
    if(navigator.share){await navigator.share({title,url});return}
    await navigator.clipboard.writeText(url);
    $('catalogue-count').textContent='Lien copié.';
  }catch(e){if(e.name!=='AbortError')window.prompt('Copie ce lien :',url)}
}
function renderCards(){
  const matches=rackets.filter(r=>filters.every(({select,match})=>!select.value||match(r,select.value)));
  $('catalogue-count').textContent=matches.length+' modèle(s)';
  $('cards').replaceChildren(...matches.map(r=>{
    const c=node('article');c.className='card';c.id=r.id;
    c.append(photo(r),node('h3',r.name),node('p',r.benefits));
    const dl=node('dl');
    for(const [name,get] of specs) dl.append(node('dt',name),node('dd',get(r)??missing));
    c.append(dl,node('p','Repère terrain HWBT : '+r.coach),link('Fiche officielle Macron',r.source));
    const a=node('div');a.className='actions';
    const cmp=button(compare.has(r.id)?'Retirer du comparateur':'Comparer',()=>{
      if(compare.has(r.id))compare.delete(r.id);
      else if(compare.size<3)compare.add(r.id);
      else {$('catalogue-count').textContent='Maximum trois raquettes. Retire un modèle avant d’en ajouter un.';return}
      renderComparison();renderCards();document.getElementById(r.id)?.querySelector('button')?.focus();
    });
    cmp.setAttribute('aria-pressed',String(compare.has(r.id)));
    a.append(cmp,button('Sélectionner pour un essai',()=>selectForRequest(r)),button('Sélectionner pour un prix HWBT',()=>selectForRequest(r,'prix')),button('Partager',()=>share(new URL('#'+r.id,location.href).href,'Macron '+r.name)));
    c.append(a);return c;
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
  const root=$('comparison');root.replaceChildren();
  const list=rackets.filter(r=>compare.has(r.id));
  if(!list.length){root.append(node('p','Sélectionne jusqu’à trois modèles depuis la collection.'));return}
  const wrap=node('div');wrap.className='scroll';wrap.tabIndex=0;
  const table=node('table');const head=node('tr');head.append(node('th','Critère'));
  for(const r of list){const th=node('th',r.name);th.scope='col';th.append(photo(r));head.append(th)}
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
  const grid=$('map-grid');const cols=['contrôle','polyvalence','puissance'];
  const bands=[['Plus ferme',r=>r.eva>=28],['Plus souple',r=>r.eva<28]];
  for(const [band,predicate] of bands) for(const style of cols){
    const box=node('div');box.append(node('strong',style+' · '+band));
    for(const r of rackets.filter(r=>r.style===style&&r.eva!=null&&predicate(r))){
      const b=button(r.name,()=>{
        $('map-detail').replaceChildren(node('h3',r.name),node('p',r.benefits+' — '+r.material+' · EVA '+r.eva),link('Voir le modèle','#'+r.id));
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('map-detail').animate([{opacity:.55},{opacity:1}],220);
      });b.prepend(photo(r));box.append(b);
    }
    grid.append(box);
  }
}
$('hero-photos').append(...[rackets[0],rackets[2],rackets[5]].map(r=>photo(r,false)));
$('collection').append(link('Présentation et photos officielles Macron 2026',collection));
renderCards();renderComparison();renderQuestion();renderMap();renderSelection();
