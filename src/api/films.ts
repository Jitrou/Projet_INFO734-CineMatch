import { demander } from './client';

export type FilmAccueil = {
  id: number;
  titre: string;
  annee: number | null;
  affiche: string | null;
};

export function lireFilmsPopulaires() {
  return demander<FilmAccueil[]>('/films/populaires');
}

export function rechercherFilms(titre: string) {
  return demander<FilmAccueil[]>(`/recherche?titre=${encodeURIComponent(titre)}`);
}
