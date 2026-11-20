import { demander } from './client';

export type Membre = { id: number; prenom: string };
export type Soiree = { id: number; nom: string; date: string; membres: Membre[] };
export type ListeSoirees = { aVenir: Soiree[]; passees: Soiree[] };

export function listerSoirees() {
  return demander<ListeSoirees>('/soirees');
}

export function creerSoiree(nom: string, date: string, membres: string[]) {
  return demander<Soiree>('/soirees', 'POST', { nom, date, membres });
}
