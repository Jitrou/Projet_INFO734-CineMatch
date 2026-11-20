export type FilmAccueil = {
  id: number;
  titre: string;
  annee: number | null;
  affiche: string | null;
};

export async function lireFilmsPopulaires(): Promise<FilmAccueil[]> {
  const reponse = await fetch('/api/films/populaires');
  if (!reponse.ok) {
    const erreur = await reponse.json().catch(() => null);
    throw new Error(erreur?.error ?? 'Impossible de charger les films.');
  }
  return reponse.json();
}

export async function rechercherFilms(titre: string): Promise<FilmAccueil[]> {
  const reponse = await fetch(`/api/recherche?titre=${encodeURIComponent(titre)}`);
  if (!reponse.ok) {
    const erreur = await reponse.json().catch(() => null);
    throw new Error(erreur?.error ?? 'Impossible de rechercher les films.');
  }
  return reponse.json();
}
