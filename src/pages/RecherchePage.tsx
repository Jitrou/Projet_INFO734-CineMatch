import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { lireFilmsPopulaires, rechercherFilms, type FilmAccueil } from '../api/films';

export function RecherchePage() {
  const [films, setFilms] = useState<FilmAccueil[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [titre, setTitre] = useState('');
  const derniereDemande = useRef<Promise<FilmAccueil[]> | null>(null);

  const afficher = useCallback(async (demande: Promise<FilmAccueil[]>) => {
    derniereDemande.current = demande;
    setChargement(true);
    setErreur('');
    try {
      const liste = await demande;
      if (derniereDemande.current === demande) setFilms(liste);
    } catch (err) {
      if (derniereDemande.current === demande) setErreur((err as Error).message);
    } finally {
      if (derniereDemande.current === demande) setChargement(false);
    }
  }, []);

  useEffect(() => {
    afficher(lireFilmsPopulaires());
  }, [afficher]);

  function lancerRecherche(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (titre.trim() === '') {
      setErreur('Saisissez un titre de film.');
      return;
    }
    afficher(rechercherFilms(titre.trim()));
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
          <button type="submit">Chercher</button>
        </div>
      </form>

      {chargement && <p>Chargement des films...</p>}
      {erreur && <p className="erreur">{erreur}</p>}

      {!chargement && !erreur && films.length === 0 && <p>Aucun film trouvé</p>}
      {!chargement && !erreur && films.length > 0 && (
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
