// Source unique : modifier ici les profils, les quatre notes et les phrases coach.
// Ordre des notes : volée, bandeja, défense/vitre, smash. Échelle qualitative 1–3.
export const COURT_MODELS={
  'ignite-i':{name:'Ignite I',asset:'Ignite-I',level:1,price:189,shape:'Hybride',balance:'Moyen-haut',material:'Carbone 3K',eva:17,weight:'360–370 g',tech:'Surface 3D · Antivibrations RHEON',style:'polyvalence',benefits:'Polyvalence · Confort · Puissance maîtrisée',badge:'Pour progresser',notes:[2,3,2,2],coach:'Travaille ta bandeja sans forcer : garde de la marge au-dessus du filet.',tradeoff:'Équilibre plus en tête qu’une Elite Control II.'},
  'aspire-control-ii':{name:'Aspire Control II',asset:'Aspire-Control-II',level:1,price:249,material:'Carbone 3K',eva:28,tech:'Antivibrations RHEON',style:'contrôle',benefits:'Précision · Stabilité · Maniabilité',badge:'Placement',notes:[3,2,3,1],coach:'Place ta volée et prends ton temps pour ressortir de la vitre.',tradeoff:'Compare-la à la version Power si le smash est ta priorité.'},
  'aspire-power-ii':{name:'Aspire Power II',asset:'Aspire-Power-II',level:1,price:249,shape:'Diamant',balance:'Haut',material:'Carbone 3K',eva:30,tech:'Antivibrations RHEON',style:'puissance',benefits:'Puissance · Stabilité · Réponse ferme',badge:'Le choix de Lucas',notes:[3,2,1,3],coach:'Prends le filet, puis accélère au smash quand la balle est devant toi.',tradeoff:'L’équilibre haut peut demander plus d’effort dans les échanges rapides.'},
  'elite-control-ii':{name:'Elite Control II',asset:'Elite-Control-II',level:2,price:299,shape:'Ronde',balance:'Moyen',material:'Carbone 12K',eva:28,tech:'Antivibrations RHEON',style:'contrôle',benefits:'Précision · Stabilité · Sensibilité',badge:'Régularité',notes:[2,3,3,1],coach:'Reste patient au fond et reprends le filet avec une bandeja placée.',tradeoff:'Moins axée sur la puissance que l’Elite Power II.'},
  'elite-power-ii':{name:'Elite Power II',asset:'Elite-Power-II',level:2,price:299,shape:'Diamant',balance:'Haut (tête lourde)',material:'Carbone 12K',eva:30,tech:'Antivibrations RHEON',style:'puissance',benefits:'Puissance · Précision · Réactivité',badge:'Le choix de Thomas',notes:[2,2,1,3],coach:'Avance sur la balle haute et déclenche ton smash sans attendre.',tradeoff:'Teste la maniabilité en défense avant de retenir ce modèle.'}
};

const ZONES=[
  {label:'Volée',name:'à la volée',x:-4.8,z:.28,w:9.6,d:2.9},
  {label:'Bandeja',name:'à la bandeja',x:-4.8,z:3.34,w:4.7,d:3.78},
  {label:'Défense / vitre',name:'en défense / vitre',x:-4.8,z:7.28,w:9.6,d:2.52},
  {label:'Smash',name:'au smash',x:.1,z:3.34,w:4.7,d:3.78}
];
const labels=['Moins adaptée','Bien','Top'];
const primary='#efbb73',secondary='#8ce1e0';
const defaults=['aspire-power-ii','elite-power-ii'];
const names=Object.keys(COURT_MODELS);
const make=(tag,attrs={},str)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(str)e.textContent=str;return e};
const asset=r=>new URL('./photos/'+r.asset+'.jpg',import.meta.url).href;
const limit=(n,min,max)=>Math.max(min,Math.min(max,n));

export function mountCourt(root,{openSheet,requestTrial}){
  if(!root)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width: 767px)');
  let mode='solo',active=names[0],left=defaults[0],right=defaults[1],finder=null,baseline=false,timer,engine=null;
  const cards=make('div',{class:'cv-cards',role:'group','aria-label':'Choisir une raquette'});
  const toolbar=make('div',{class:'cv-toolbar',role:'group','aria-label':'Mode de lecture'});
  const status=make('p',{class:'cv-live',role:'status','aria-live':'polite'});
  const versus=make('div',{class:'cv-versus'});
  const stage=make('div',{class:'cv-stage',role:'img','aria-label':'Terrain de padel : volée près du filet, bandeja à gauche, smash à droite, défense au fond'});
  const viewLabel=make('span',{class:'cv-view'},'Vue de dessus');
  const footer=make('div',{class:'cv-footer'});
  const legend=make('div',{class:'cv-legend'});
  const details=make('div',{class:'cv-details'});
  const buttons={};
  const button=(label,fn)=>{const b=make('button',{type:'button'},label);b.onclick=fn;return b};
  const sheet=button('Voir la fiche',()=>openSheet(mode==='duel'?left:active));
  const sheetB=button('Voir la deuxième fiche',()=>openSheet(right));
  const retry=button('Rejouer les trajectoires',()=>{if(!reduced.matches)engine?.play(getTrajectories());});
  const trial=button('Demander un essai',()=>requestTrial(mode==='duel'?[left,right]:[active]));
  trial.className='primary';
  footer.append(trial,sheet,sheetB,retry);
  for(const [key,label] of [['solo','Explorer'],['duel','Face à face'],['finder','Ton terrain']]){
    buttons[key]=button(label,()=>{
      if(key==='finder'&&!finder){document.getElementById('finder')?.scrollIntoView();return}
      mode=key;
      if(key==='finder'){active=finder.id;startBaseline()}else{clearBaseline();render()}
    });toolbar.append(buttons[key]);
  }
  const cardButtons=new Map();
  for(const id of names){
    const r=COURT_MODELS[id], b=button('',()=>{
      if(mode==='duel'){if(id===right)[left,right]=[right,left];else left=id}
      else{mode='solo';active=id}
      clearBaseline();render();
    });
    const img=make('img',{src:asset(r),alt:'',width:'64',height:'64',loading:'lazy'});
    img.onerror=()=>{img.replaceWith(make('span',{class:'cv-silhouette '+(r.shape==='Diamant'?'diamond':r.shape==='Hybride'?'hybrid':'round'),'aria-hidden':'true'}))};
    b.append(img,make('strong',{},r.name),make('small',{},r.badge));cards.append(b);cardButtons.set(id,b);
  }
  function select(title,fn){
    const label=make('label',{},title), control=make('select');
    for(const id of names)control.append(make('option',{value:id},COURT_MODELS[id].name));
    control.onchange=()=>{fn(control.value);render()};label.append(control);versus.append(label);return control;
  }
  const selectA=select('Côté bronze',id=>{if(id===right)right=left;left=id});
  const selectB=select('Côté turquoise',id=>{if(id===left)left=right;right=id});
  const fallback=svgCourt();
  const markers=ZONES.map(z=>make('span',{class:'cv-marker','aria-hidden':'true'},z.label));
  stage.append(fallback.svg,viewLabel,...markers);
  root.append(toolbar,cards,versus,stage,status,legend,details,footer);

  function clearBaseline(){clearTimeout(timer);baseline=false}
  function startBaseline(){clearBaseline();baseline=true;render();timer=setTimeout(()=>{baseline=false;render()},reduced.matches?1200:850)}
  function zoneState(){
    return ZONES.map((z,i)=>{
      const a=COURT_MODELS[mode==='duel'?left:active].notes[i], b=COURT_MODELS[right].notes[i];
      if(mode==='duel')return {fill:a===b?'tie':a>b?primary:secondary,opacity:a===b?.53:.68,text:a===b?'Égalité':COURT_MODELS[a>b?left:right].name};
      const target=mode==='finder'&&finder.targets.includes(i);
      return {fill:primary,opacity:baseline?0:[0,.16,.39,.69][a],target,text:baseline?(target?'Zone à travailler suggérée':'—'):labels[a-1]};
    });
  }
  function getTrajectories(){
    if(baseline||mode==='duel'||reduced.matches)return [];
    const notes=COURT_MODELS[active].notes;
    return [0,1,2,3].sort((a,b)=>notes[b]-notes[a]||a-b).slice(0,mobile.matches?2:4).map(i=>[i,notes[i]]);
  }
  function render(play=true){
    const id=mode==='duel'?left:active,r=COURT_MODELS[id],other=COURT_MODELS[right];
    for(const [key,b] of Object.entries(buttons)){
      b.setAttribute('aria-pressed',String(mode===key));
      if(key==='finder')b.textContent=finder?'Ton terrain':'Ton terrain · Faire le Finder';
    }
    for(const [key,b] of cardButtons){
      b.setAttribute('aria-pressed',String(key===id||(mode==='duel'&&key===right)));
      b.classList.toggle('cv-rival',mode==='duel'&&key===right);
    }
    versus.hidden=mode!=='duel';selectA.value=left;selectB.value=right;
    sheet.textContent=mode==='duel'?'Fiche · '+r.name:'Voir la fiche';
    sheetB.hidden=mode!=='duel';sheetB.textContent='Fiche · '+other.name;
    retry.hidden=!engine||reduced.matches||mode==='duel'||baseline;
    const top=ZONES.filter((_,i)=>r.notes[i]===3).map(z=>z.name);
    status.textContent=mode==='duel'?r.name+' face à '+other.name:baseline?'Tes zones à travailler suggérées apparaissent en pointillés.':r.name+' : top '+top.join(' et ')+'.';
    const states=zoneState();
    legend.replaceChildren(...states.map((s,i)=>{
      const item=make('div',{class:'cv-zone-label'});
      const swatch=make('i',{'aria-hidden':'true'});
      swatch.style.background=s.fill==='tie'?'linear-gradient(90deg,'+primary+','+secondary+')':s.fill;
      item.append(swatch,make('strong',{},ZONES[i].label),make('span',{},s.text));return item;
    }));
    details.replaceChildren(make('p',{},mode==='duel'?r.name+' : '+r.coach:r.coach));
    if(mode==='duel')details.append(make('p',{},other.name+' : '+other.coach));
    if(mode==='finder')details.append(make('p',{},'Pointillés : zones à travailler suggérées selon ta priorité déclarée, pas des faiblesses mesurées.'));
    fallback.update(states);
    engine?.update(states);
    if(play)engine?.play(getTrajectories());
  }
  reduced.addEventListener('change',()=>render());
  mobile.addEventListener('change',()=>render());
  stage.addEventListener('webglcontextlost',event=>{
    event.preventDefault();engine?.stop();engine=null;stage.classList.remove('cv-3d');viewLabel.textContent='Vue de dessus';render(false);
  },true);
  async function load3d(){
    if(!('WebGLRenderingContext' in window))return;
    try{
      const T=await import('https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js');
      engine=make3d(T,stage,mobile,markers);
      stage.classList.add('cv-3d');viewLabel.textContent='Vue isométrique · 10 × 20 m';render();
    }catch{stage.classList.remove('cv-3d');engine=null;viewLabel.textContent='Vue de dessus'}
  }
  function layout2d(){
    if(engine)return;
    const w=stage.clientWidth,h=stage.clientHeight,s=Math.min(w/260,h/490);
    ZONES.forEach((z,i)=>{
      markers[i].style.left=(w/2+20*(z.x+z.w/2)*s)+'px';
      markers[i].style.top=(h/2+20*(z.z+z.d/2)*s)+'px';
    });
  }
  new ResizeObserver(layout2d).observe(stage);
  stage.addEventListener('webglcontextlost',layout2d,true);
  render();
  if('IntersectionObserver' in window){const io=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){io.disconnect();load3d()}},{rootMargin:'150px'});io.observe(stage)}else load3d();
  return {
    setFinder(id,priority){if(!COURT_MODELS[id])return;finder={id,targets:[[0,2],[3],[0,2],[2],[1,2]][priority]||[1,2]};if(mode==='finder'){active=id;startBaseline()}else render(false)},
    clearFinder(){finder=null;if(mode==='finder'){mode='solo';clearBaseline();render() }else render(false)},
    showFinder(){if(!finder)return;mode='finder';active=finder.id;startBaseline();root.closest('section')?.scrollIntoView()}
  };
}

function svgCourt(){
  const ns='http://www.w3.org/2000/svg';
  const el=(tag,attrs={})=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e};
  const svg=el('svg',{viewBox:'0 0 260 490',class:'cv-fallback','aria-hidden':'true'});
  const defs=el('defs'), grad=el('linearGradient',{id:'cv-tie'});
  grad.append(el('stop',{offset:'0%','stop-color':primary}),el('stop',{offset:'100%','stop-color':secondary}));defs.append(grad);svg.append(defs);
  svg.append(el('rect',{x:30,y:45,width:200,height:400,rx:2,fill:'#202b29',stroke:'#c3ae8b','stroke-width':3}));
  const rects=ZONES.map(z=>{
    const geo={x:130+20*z.x,y:245+20*z.z,width:20*z.w,height:20*z.d,rx:2};
    const fill=el('rect',{...geo,class:'cv-svg-zone'}),border=el('rect',{...geo,fill:'none','stroke-dasharray':'5 4','stroke-width':2});
    svg.append(fill,border);return {fill,border};
  });
  svg.append(el('path',{d:'M30 105h200 M130 105v280 M30 385h200 M25 245h210',fill:'none',stroke:'#e9e2d3','stroke-width':2}));
  return {svg,update(states){states.forEach((s,i)=>{const {fill,border}=rects[i];fill.setAttribute('fill',s.fill==='tie'?'url(#cv-tie)':s.fill);fill.style.opacity=s.opacity;border.setAttribute('stroke',s.target?'#fff1c8':'none')})}};
}

function make3d(T,stage,mobile,markers){
  const scene=new T.Scene(), camera=new T.OrthographicCamera();
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  const canvas=renderer.domElement;canvas.className='cv-canvas';canvas.setAttribute('aria-hidden','true');
  renderer.setPixelRatio(Math.min(devicePixelRatio,mobile.matches?1.4:1.75));
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  const material=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,side:T.DoubleSide});
  function mesh(geo,mat,x,y,z){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);scene.add(o);return o}
  function line(points,color,opacity=1){
    const o=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color,opacity,transparent:opacity<1}));
    scene.add(o);return o;
  }
  const floor=mesh(new T.BoxGeometry(10,.2,20),material('#293632'),0,-.11,0);
  floor.renderOrder=0;
  const plane=(w,d,mat,x,y,z)=>{const o=mesh(new T.PlaneGeometry(w,d),mat,x,y,z);o.rotation.x=-Math.PI/2;return o};
  const y=.035;
  line([V(-5,y,-10),V(5,y,-10),V(5,y,10),V(-5,y,10),V(-5,y,-10)],'#deceb0');
  for(const z of [-7,7,0])line([V(-5,y,z),V(5,y,z)],'#deceb0');
  line([V(0,y,-7),V(0,y,7)],'#deceb0');
  const net=mesh(new T.PlaneGeometry(10,.88),material('#bbb2a4',.16),0,.45,0);
  net.renderOrder=2;
  for(let i=0;i<=40;i++)line([V(-5+i*.25,0,0),V(-5+i*.25,.88,0)],'#eadcc4',.36);
  for(let i=1;i<=5;i++)line([V(-5,i*.17,0),V(5,i*.17,0)],'#eadcc4',.45);
  line([V(-5,.9,0),V(5,.9,0)],'#fff0d6');
  for(const z of [-10,10]){
    const pane=mesh(new T.PlaneGeometry(10,3),material('#83c3be',.13),0,1.5,z);
    pane.material.depthWrite=false;pane.renderOrder=3;
    for(let i=0;i<=4;i++)line([V(-5+i*2.5,0,z),V(-5+i*2.5,3,z)],'#8ea69f',.68);
    line([V(-5,3,z),V(5,3,z)],'#8ea69f',.68);
  }
  for(const x of [-5,5]){
    for(const z of [-10,10]){
      const pane=mesh(new T.PlaneGeometry(3,3),material('#83c3be',.12),x,1.5,z-Math.sign(z)*1.5);
      pane.rotation.y=Math.PI/2;pane.material.depthWrite=false;pane.renderOrder=3;
    }
    for(let i=0;i<=40;i++){
      const z=-10+i*.5;
      line([V(x,0,z),V(x,3,z)],'#82918a',i%5===0?.73:.24);
    }
    for(let i=1;i<=6;i++)line([V(x,i*.5,-10),V(x,i*.5,10)],'#82918a',.26);
  }
  const colors=new Uint8Array([239,187,115,255,140,225,224,255]);
  const gradient=new T.DataTexture(colors,2,1);gradient.magFilter=T.LinearFilter;gradient.colorSpace=T.SRGBColorSpace;gradient.needsUpdate=true;
  const zones=ZONES.map(z=>{
    const mat=material(primary,0);mat.depthWrite=false;
    const tile=plane(z.w,z.d,mat,z.x+z.w/2,.017,z.z+z.d/2);
    const border=new T.Line(new T.BufferGeometry().setFromPoints([V(z.x,.045,z.z),V(z.x+z.w,.045,z.z),V(z.x+z.w,.045,z.z+z.d),V(z.x,.045,z.z+z.d),V(z.x,.045,z.z)]),
      new T.LineDashedMaterial({color:'#fff1c8',dashSize:.24,gapSize:.2}));
    border.computeLineDistances();scene.add(border);return {tile,border,from:0,to:0};
  });
  let start=0,flightStart=0,flights=[],frame=0,last=0,slow=0,eco=false,alive=true;
  const sphere=new T.SphereGeometry(.115,10,8);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  function resize(){
    const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;
    const tall=mobile.matches;
    const span=Math.max(tall?25:22,(tall?15.6:20)/(w/h));
    camera.left=-span*w/h/2;camera.right=span*w/h/2;camera.top=span/2;camera.bottom=-span/2;camera.near=.1;camera.far=130;
    camera.position.set(tall?17:25,tall?43:31,tall?25:29);camera.lookAt(0,.35,0);camera.updateProjectionMatrix();camera.updateMatrixWorld();renderer.setSize(w,h,false);
    ZONES.forEach((z,i)=>{
      const p=V(z.x+z.w/2,.055,z.z+z.d/2).project(camera);
      markers[i].style.left=((p.x+1)*w/2)+'px';markers[i].style.top=((1-p.y)*h/2)+'px';
    });
    queue();
  }
  function queue(){if(!frame&&alive)frame=requestAnimationFrame(draw)}
  function clearFlights(){for(const f of flights){scene.remove(f.ball,f.trail);f.ball.material.dispose();f.trail.geometry.dispose();f.trail.material.dispose()}flights=[]}
  function draw(now){
    frame=0;if(!alive)return;
    const progress=limit((now-start)/500,0,1),t=motion.matches?1:1-(1-progress)**3;
    for(const z of zones)z.tile.material.opacity=z.from+(z.to-z.from)*t;
    if(flights.length&&last&&now-last>32&&++slow>=10&&!eco){eco=true;renderer.setPixelRatio(1);resize()}
    last=now;
    let moving=false;
    for(const f of flights){
      const u=(now-flightStart-f.delay)/f.duration;
      f.ball.visible=f.trail.visible=u>=0&&u<=1;
      if(u<=1)moving=true;
      if(!f.ball.visible)continue;
      f.ball.position.copy(f.curve.getPoint(u));
      const attr=f.trail.geometry.attributes.position,n=eco?7:attr.count;
      for(let i=0;i<n;i++){
        const p=f.curve.getPoint(Math.max(0,u-(1-i/(n-1))*.18));attr.setXYZ(i,p.x,p.y,p.z);
      }
      attr.needsUpdate=true;f.trail.geometry.setDrawRange(0,n);
    }
    renderer.render(scene,camera);
    if(moving||t<1)queue();else{clearFlights();last=0}
  }
  function play(list){
    clearFlights();flightStart=performance.now();last=0;
    const paths=[
      n=>[V(-2,.95,2.4),V(-1,1.26,.15),V(.3,.17,-3.3)],
      n=>[V(-3,2.15,5.5),V(-2,2.3-n*.08,0),V(-3,.13,-8.6)],
      n=>[V(-2,1.05,7.1),V(-2.2,.65,9.94),V(-.4,.8,6.6),V(1,1.9,0),V(3,.16,-7.2)],
      n=>[V(2,3.8,5.1),V(2.2,3.45-n*.26,1.65),V(2.65,.14,-5.7)]
    ];
    flights=list.map(([idx,n],i)=>{
      const points=paths[idx](n),curve=idx===2?new T.CurvePath():new T.QuadraticBezierCurve3(...points);
      if(idx===2){curve.add(new T.LineCurve3(points[0],points[1]));curve.add(new T.CatmullRomCurve3(points.slice(1)))}
      const ball=mesh(sphere,material('#fff3bc'),0,0,0);
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(new Float32Array(16*3),3));
      const trail=new T.Line(geo,new T.LineBasicMaterial({color:'#ffdd90',transparent:true,opacity:.8}));trail.frustumCulled=false;
      scene.add(trail);ball.visible=trail.visible=false;return {curve,ball,trail,delay:i*410,duration:(idx===3?1100:1450)-n*150};
    });queue();
  }
  stage.prepend(canvas);
  const observer=new ResizeObserver(resize);observer.observe(stage);resize();
  return {
    update(states){start=performance.now();states.forEach((s,i)=>{
      const z=zones[i],m=z.tile.material;z.from=m.opacity;z.to=s.opacity;
      m.map=s.fill==='tie'?gradient:null;m.color.set(s.fill==='tie'?'#ffffff':s.fill);m.needsUpdate=true;z.border.visible=Boolean(s.target);
    });queue()},
    play,
    stop(){alive=false;cancelAnimationFrame(frame);observer.disconnect();clearFlights();renderer.dispose();canvas.remove()}
  };
}
