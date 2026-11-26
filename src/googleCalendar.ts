type SoireeCalendrier = { id: number; nom: string; date: string; membres: { prenom: string }[] };

// AAAA-MM-JJ -> AAAAMMJJ
function formatCompact(date: Date) {
  return date.toISOString().slice(0, 10).replaceAll('-', '');
}

// Construit le lien « Ajouter à Google Calendar » (évènement sur la journée).
// Aucun compte ni jeton : c'est un simple lien, rien n'est envoyé à Google par notre serveur.
export function lienGoogleCalendar(soiree: SoireeCalendrier, origine = window.location.origin) {
  const debut = new Date(`${soiree.date}T00:00:00Z`);
  const fin = new Date(debut);
  fin.setUTCDate(fin.getUTCDate() + 1); // la fin d'un évènement « journée » est exclusive

  const description = [
    `Membres : ${soiree.membres.map((m) => m.prenom).join(', ')}`,
    `Page de la soirée : ${origine}/soirees/${soiree.id}`,
  ].join('\n');

  const parametres = new URLSearchParams({
    action: 'TEMPLATE',
    text: soiree.nom,
    dates: `${formatCompact(debut)}/${formatCompact(fin)}`,
    details: description,
  });
  return `https://calendar.google.com/calendar/render?${parametres}`;
}