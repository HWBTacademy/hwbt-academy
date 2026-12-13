import {COURT_MODELS} from './court.mjs';
export const collection = 'https://about.macron.com/en/news/corporate/macron-padel-2026-collection-rackets';
export const prices = 'https://www.macron.com/eu/racket-sports-activewear/padel/rackets.html';
export const media = 'https://about.macron.com/wp-content/uploads/2026/04/';
export const rackets=Object.entries(COURT_MODELS).map(([id,r])=>({
  ...r,id,
  photo:new URL('./photos/'+r.asset+'.jpg',import.meta.url).href,
  photoSource:media+r.asset+'.jpg',
  source:'https://www.macron.com/it/'+id+'-padel-racket.html',
  availability:'À confirmer par HWBT'
}));

export const levels = ['Débutant','Intermédiaire','Confirmé','Compétiteur'];
export const questions = [
  ['Ton niveau',levels],
  ['Ton style de jeu',['Défensif','Polyvalent','Offensif','Très agressif']],
  ['Ta priorité',['Contrôle','Puissance','Maniabilité','Confort','Polyvalence']],
  ['Ton toucher préféré',['Souple','Intermédiaire','Rigide','Je ne sais pas']],
  ['Ton côté de jeu',['Gauche','Droite','Les deux']],
  ['Ta fréquence de jeu',['Occasionnellement','Une fois par semaine','Deux à trois fois par semaine','Quatre fois ou plus par semaine']],
  ['Ton budget',['Moins de 100 €','100 à 150 €','150 à 200 €','200 à 250 €','Plus de 250 €','Flexible selon les sensations']]
];
export const matrix = {
  weights:[30,19,24,17,10],
  styles:[{contrôle:1,polyvalence:.75,puissance:.25},{contrôle:.8,polyvalence:1,puissance:.8},{contrôle:.55,polyvalence:.8,puissance:1},{contrôle:.35,polyvalence:.65,puissance:1}],
  priorities:[{contrôle:1,polyvalence:.7,puissance:.2},{contrôle:.35,polyvalence:.7,puissance:1},{contrôle:1,polyvalence:.78,puissance:.38},{contrôle:.85,polyvalence:1,puissance:.35},{contrôle:.8,polyvalence:1,puissance:.6}],
  budgets:[[0,99.99],[100,150],[150,200],[200,250],[250,Infinity],[0,Infinity]]
};
export function recommend(a, config=matrix) {
  if(a.length<7 || questions.some(([,options],i)=>!Number.isInteger(a[i])||a[i]<0||a[i]>=options.length)) return [];
  const [min,max]=config.budgets[a[6]];
  return rackets.filter(r=>r.level>=0).map(r=>{
    const levelGap=Math.abs(Math.min(a[0],2)-r.level);
    const feel=r.eva<=17?0:r.eva<30?1:2;
    const budgetOK=r.price>=min&&r.price<=max;
    const factors=[Math.max(.15,1-.38*levelGap),config.styles[a[1]][r.style],config.priorities[a[2]][r.style],a[3]===3 ? 1:1-.35*Math.abs(a[3]-feel), budgetOK?1:0];
    return {racket:r,score:Math.round(factors.reduce((s,n,i)=>s+n*config.weights[i],0)/config.weights.reduce((s,n)=>s+n,0)*100),budgetOK,
      reasons:[r.benefits, 'Repère de toucher HWBT : '+['souple','intermédiaire','ferme'][feel],budgetOK?'Dans la fourchette de prix indiquée.':'Prix public hors de la fourchette choisie.']};
  }).sort((a,b)=>b.score-a.score).slice(0,3);
}
