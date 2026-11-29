const BASE = 'https://api.themoviedb.org/3';
const IMAGES = 'https://image.tmdb.org/t/p/';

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
  backdrop_path?: string | null;
  overview?: string;
  runtime?: number | null;
  genres?: { name: string }[];
  videos?: { results?: VideoTmdb[] };
  'watch/providers'?: {
    results?: {
      FR?: {
        link?: string;
        flatrate?: { provider_name: string; logo_path: string | null }[];
      };
    };
  };
};

type VideoTmdb = { key: string; site: string; type: string; iso_639_1: string; official?: boolean };

// Clé YouTube de la bande-annonce : en français si elle existe, sinon en anglais, sinon null.
function choisirBandeAnnonce(videos: VideoTmdb[] = []): string | null {
  const bandes = videos.filter((v) => v.site === 'YouTube' && v.type === 'Trailer');
  for (const langue of ['fr', 'en']) {
    const candidates = bandes.filter((v) => v.iso_639_1 === langue);
    const choisie = candidates.find((v) => v.official) ?? candidates[0];
    if (choisie) return choisie.key;
  }
  return null;
}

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

export function adresseImage(chemin: string | null | undefined, taille = 'w500'): string | null {
  return chemin ? IMAGES + taille + chemin : null;
}

function reduireFilm(f: FilmTmdb) {
  return {
    id: f.id,
    titre: f.title,
    annee: f.release_date ? Number(f.release_date.slice(0, 4)) : null,
    affiche: adresseImage(f.poster_path),
  };
}

export async function lireFilm(id: number) {
  // Une seule requête : la fiche, ses vidéos et ses plateformes arrivent ensemble.
  const f = await demanderTmdb<FilmTmdb>(`/movie/${id}`, {
    append_to_response: 'videos,watch/providers',
    include_video_language: 'fr,en',
  });
  return {
    ...reduireFilm(f),
    banniere: adresseImage(f.backdrop_path, 'w1280'),
    resume: f.overview || '',
    duree: f.runtime || null,
    genres: (f.genres ?? []).map((g) => g.name),
    bandeAnnonce: choisirBandeAnnonce(f.videos?.results),
    plateformes: (f['watch/providers']?.results?.FR?.flatrate ?? []).map((p) => ({
      nom: p.provider_name,
      logo: adresseImage(p.logo_path, 'w92'),
      lien: f['watch/providers']?.results?.FR?.link ?? null,
    })),
  };
}

type ListeTmdb = { results?: FilmTmdb[] };

async function listerFilms(chemin: string, params: Record<string, string> = {}) {
  const reponse = await demanderTmdb<ListeTmdb>(chemin, params);
  return (reponse.results ?? []).map(reduireFilm);
}

export function lireFilmsPopulaires() {
  return listerFilms('/movie/popular');
}

export function rechercherFilms(titre: string) {
  return listerFilms('/search/movie', { query: titre });
}