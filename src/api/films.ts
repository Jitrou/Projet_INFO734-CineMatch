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

export type Film = FilmAccueil & {
  banniere: string | null;
  resume: string;
  duree: number | null;
  genres: string[];
  bandeAnnonce: string | null;
  plateformes: { nom: string; logo: string | null; lien: string | null }[];
};

export function lireFilm(id: string) {
  return demander<Film>(`/films/${encodeURIComponent(id)}`);
}