const BASE = 'https://api.themoviedb.org/3';
const IMAGES = 'https://image.tmdb.org/t/p/w500';

export class ErreurTmdb extends Error {
  statut: number;
  constructor(statut: number, message: string) {
    super(message);
    this.statut = statut;
  }
}

type FilmTmdb = {
  id: number;
  title: string;
  release_date?: string;
  poster_path: string | null;
  overview?: string;
  runtime?: number | null;
  genres?: { name: string }[];
};

export async function demanderTmdb<T>(chemin: string, params: Record<string, string> = {}): Promise<T> {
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
  return (await reponse.json()) as T;
}

export function adresseAffiche(chemin: string | null): string | null {
  return chemin ? IMAGES + chemin : null;
}

export async function lireFilm(id: number) {
  const f = await demanderTmdb<FilmTmdb>(`/movie/${id}`);
  return {
    id: f.id,
    titre: f.title,
    annee: f.release_date ? Number(f.release_date.slice(0, 4)) : null,
    affiche: adresseAffiche(f.poster_path),
    resume: f.overview || '',
    duree: f.runtime || null,
    genres: (f.genres ?? []).map((g) => g.name),
  };
}

type ReponseListeTmdb = {
  results?: FilmTmdb[];
};

function reduireFilm(f: FilmTmdb) {
  const annee = typeof f.release_date === 'string' && /^\d{4}/.test(f.release_date)
    ? Number(f.release_date.slice(0, 4))
    : null;
  return {
    id: f.id,
    titre: f.title,
    annee,
    affiche: typeof f.poster_path === 'string' ? adresseAffiche(f.poster_path) : null,
  };
}

export async function lireFilmsPopulaires(page = 1) {
  const reponse = await demanderTmdb<ReponseListeTmdb>('/movie/popular', { page: String(page) });
  return (reponse.results ?? []).map(reduireFilm);
}

export async function rechercherFilms(titre: string) {
  const reponse = await demanderTmdb<ReponseListeTmdb>('/search/movie', { query: titre });
  return (reponse.results ?? []).map(reduireFilm);
}