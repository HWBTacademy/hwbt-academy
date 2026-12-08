export const collection = 'https://about.macron.com/en/news/corporate/macron-padel-2026-collection-rackets';
export const prices = 'https://www.macron.com/eu/racket-sports-activewear/padel/rackets.html';
export const media = 'https://about.macron.com/wp-content/uploads/2026/04/';
const rheon = 'Antivibrations RHEON';

// Données Macron et repères HWBT sont séparés. Un champ inconnu reste null.
export const rackets = [
  ['origin-i','Origin I','Origin-I',0,129,'Hybride','Moyen-haut','Fibre de verre',15,null,null,'polyvalence','Souplesse · Confort · Tolérance','À essayer pour gagner en confiance en défense.','À comparer à Ignite si tu recherches une réponse plus vive.'],
  ['ignite-i','Ignite I','Ignite-I',1,189,'Hybride','Moyen-haut','Carbone 3K',17,'360–370 g','Surface 3D · '+rheon,'polyvalence','Réactivité · Stabilité · Puissance maîtrisée','Un point de départ pour alterner défense et attaque.','Équilibre plus en tête qu’une Elite Control II.'],
  ['aspire-control-ii','Aspire Control II','Aspire-Control-II',1,249,null,null,'Carbone 3K',28,null,rheon,'contrôle','Précision · Stabilité · Maniabilité','À comparer sur les volées de placement et les sorties de vitre.','Compare-la à la version Power si le smash est ta priorité.'],
  ['aspire-power-ii','Aspire Power II','Aspire-Power-II',1,249,'Diamant','Haut','Carbone 3K',30,null,rheon,'puissance','Puissance · Stabilité · Réponse ferme','À essayer sur les frappes offensives et les smashs.','L’équilibre haut peut demander plus d’effort dans les échanges rapides.'],
  ['elite-control-ii','Elite Control II','Elite-Control-II',2,299,'Ronde','Moyen','Carbone 12K',28,null,rheon,'contrôle','Précision · Stabilité · Sensibilité','À tester dans les échanges rapides au filet et en défense.','Moins axée sur la puissance que l’Elite Power II.'],
  ['elite-power-ii','Elite Power II','Elite-Power-II',2,299,'Diamant','Haut','Carbone 12K',30,null,rheon,'puissance','Puissance · Précision · Réactivité','À essayer si tu disposes déjà d’un geste offensif régulier.','Teste la maniabilité en défense avant de retenir ce modèle.'],
  ['next-gen-ii','Next Gen II Junior','Next-Gen-II',-1,99,null,null,null,null,null,null,null,'Conçue pour les 7–12 ans','Gamme junior Macron.','Le choix doit aussi tenir compte du gabarit et des sensations du jeune joueur.'],
].map(([id,name,photo,level,price,shape,balance,material,eva,weight,tech,style,benefits,coach,tradeoff])=>({
  id,name,level,price,shape,balance,material,eva,weight,tech,style,benefits,coach,tradeoff,
  photo:new URL('./photos/'+photo+'.jpg',import.meta.url).href,
  photoSource:media+photo+'.jpg',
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
