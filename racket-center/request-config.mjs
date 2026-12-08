export const whatsAppNumber='32498088771';
export function whatsAppRequest(type,names=[]){
  const subject=type==='prix'?'connaître mon prix préférentiel HWBT':'demander un essai à Argayon (Nivelles)';
  const lines=['Bonjour Thomas, je voudrais '+subject+' via le Racket Center.'];
  if(names.length)lines.push('Raquettes : '+names.join(', ')+'.');
  if(type==='essai')lines.push('Mon niveau :','Mes disponibilités :');
  return 'https://wa.me/'+whatsAppNumber+'?text='+encodeURIComponent(lines.join('\n'));
}
