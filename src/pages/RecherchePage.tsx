import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { lireFilmsPopulaires, rechercherFilms, type FilmAccueil } from '../api/films';

// Page d'accueil : les films populaires TMDB.
export function RecherchePage() {
  const [films, setFilms] = useState<FilmAccueil[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [titre, setTitre] = useState('');

  useEffect(() => {
    lireFilmsPopulaires()
      .then(setFilms)
      .catch((err: Error) => setErreur(err.message))
      .finally(() => setChargement(false));
  }, []);

  async function lancerRecherche(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (titre.trim() === '') {
      setErreur('Saisissez un titre de film.');
      return;
    }

    setChargement(true);
    setErreur('');
    try {
      setFilms(await rechercherFilms(titre.trim()));
    } catch (err) {
      setErreur(err instanceof Error ? err.message : 'Impossible de rechercher les films.');
    } finally {
      setChargement(false);
    }
  }

  return (
    <section>
      <h1>Rechercher un film</h1>
      <form className="recherche-films" onSubmit={lancerRecherche}>
        <label htmlFor="titre-film">Titre du film</label>
        <div>
          <input
            id="titre-film"
            type="search"
            value={titre}
            onChange={(event) => setTitre(event.target.value)}
            placeholder="Rechercher un film..."
          />
          <button type="submit">Rechercher</button>
        </div>
      </form>

      {chargement && <p>Chargement des films...</p>}
      {erreur && <p className="message-erreur">{erreur}</p>}

      {!chargement && !erreur && (
        <div className="grille-films">
          {films.map((film) => (
            <Link key={film.id} to={`/films/${film.id}`} className="carte-film">
              {film.affiche ? (
                <img src={film.affiche} alt={`Affiche de ${film.titre}`} />
              ) : (
                <div className="sans-affiche">Pas d'affiche</div>
              )}
              <div className="carte-film-contenu">
                <h2>{film.titre}</h2>
                {film.annee && <p>{film.annee}</p>}
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
