import { demander } from './client';

export type Membre = { id: number; prenom: string };
export type Soiree = { id: number; nom: string; date: string; membres: Membre[] };
export type ListeSoirees = { aVenir: Soiree[]; passees: Soiree[] };
export type ValeurVote = 'oui' | 'non' | 'vu';
export const VALEURS_VOTE: ValeurVote[] = ['oui', 'non', 'vu'];
export const NOMS_VOTE: Record<ValeurVote, string> = { oui: 'Oui', non: 'Non', vu: 'Déjà vu' };
export type Vote = { membre_id: number; prenom: string; valeur: ValeurVote };
export type Proposition = {
  id: number;
  membre_id: number;
  tmdb_id: number;
  titre: string;
  annee: number | null;
  affiche: string | null;
  duree: number | null;
  score: number;
  nb_oui: number;
  votes: Vote[];
};
export type DetailSoiree = Soiree & { propositions: Proposition[] };

export function listerSoirees() {
  return demander<ListeSoirees>('/soirees');
}

export function creerSoiree(nom: string, date: string, membres: string[]) {
  return demander<Soiree>('/soirees', 'POST', { nom, date, membres });
}

export function lireSoiree(id: number | string) {
  return demander<DetailSoiree>(`/soirees/${id}`);
}

export function proposerFilm(id: number | string, membreId: number, tmdbId: number) {
  return demander<unknown>(`/soirees/${id}/propositions`, 'POST', { membreId, tmdbId });
}

export function voterPourFilm(
  id: number | string,
  propositionId: number,
  membreId: number,
  valeur: ValeurVote,
) {
  return demander<unknown>(`/soirees/${id}/propositions/${propositionId}/vote`, 'PUT', {
    membreId,
    valeur,
  });
}

export function retirerProposition(id: number | string, propositionId: number, membreId: number) {
  return demander<void>(`/soirees/${id}/propositions/${propositionId}`, 'DELETE', { membreId });
}

export function supprimerSoiree(id: number) {
  return demander<void>(`/soirees/${id}`, 'DELETE');
}
