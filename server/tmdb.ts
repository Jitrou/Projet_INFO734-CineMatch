// Tout ce qui parle à TMDB est ici. Le jeton ne quitte jamais le serveur.
const BASE = 'https://api.themoviedb.org/3';
const IMAGES = 'https://image.tmdb.org/t/p/w500';

// Une erreur venue de TMDB, avec le statut que notre serveur renvoie à la page.
export class ErreurTmdb extends Error {
  statut: number;
  constructor(statut: number, message: string) {
    super(message);
    this.statut = statut;
  }
}

// Demande une adresse à TMDB (en français) et renvoie sa réponse JSON.
export async function demanderTmdb(chemin: string, params: Record<string, string> = {}): Promise<any> {
  const url = new URL(BASE + chemin);
  url.searchParams.set('language', 'fr-FR');
  for (const [cle, valeur] of Object.entries(params)) url.searchParams.set(cle, valeur);

  let reponse: Response;
  try {
    reponse = await fetch(url, { headers: { Authorization: `Bearer ${process.env.TMDB_TOKEN}` } });
  } catch (err) {
    console.error('TMDB injoignable :', err);
    throw new ErreurTmdb(502, 'TMDB ne répond pas, réessaie plus tard.');
  }

  if (reponse.status === 404) throw new ErreurTmdb(404, 'Introuvable sur TMDB.');
  if (!reponse.ok) {
    console.error('TMDB a refusé :', reponse.status, await reponse.text());
    throw new ErreurTmdb(502, 'TMDB a refusé la demande.');
  }
  return reponse.json();
}

// Complète l'adresse d'une affiche ; null si le film n'en a pas.
export function adresseAffiche(chemin: string | null): string | null {
  return chemin ? IMAGES + chemin : null;
}

// Le détail d'un film, réduit aux champs dont la page a besoin.
export async function lireFilm(id: number) {
  const f = await demanderTmdb(`/movie/${id}`);
  return {
    id: f.id as number,
    titre: f.title as string,
    annee: f.release_date ? Number(f.release_date.slice(0, 4)) : null,
    affiche: adresseAffiche(f.poster_path),
    resume: (f.overview as string) || '',
    duree: (f.runtime as number) || null,
    genres: (f.genres ?? []).map((g: { name: string }) => g.name),
  };
}

// Réduit une liste TMDB aux champs utiles à l'affichage des cartes.
function reduireFilm(f: any) {
  const annee = typeof f.release_date === 'string' && /^\d{4}/.test(f.release_date)
    ? Number(f.release_date.slice(0, 4))
    : null;
  return {
    id: f.id as number,
    titre: f.title as string,
    annee,
    affiche: typeof f.poster_path === 'string' ? adresseAffiche(f.poster_path) : null,
  };
}

export async function lireFilmsPopulaires(page = 1) {
  const reponse = await demanderTmdb('/movie/popular', { page: String(page) });
  return (reponse.results ?? []).map(reduireFilm);
}

export async function rechercherFilms(titre: string) {
  const reponse = await demanderTmdb('/search/movie', { query: titre });
  return (reponse.results ?? []).map(reduireFilm);
}