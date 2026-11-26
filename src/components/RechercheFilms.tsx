import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router';
import { lireFilmsPopulaires, rechercherFilms, type FilmAccueil } from '../api/films';

type Props = {
  action?: (film: FilmAccueil) => ReactNode;
};

export function RechercheFilms({ action }: Props) {
  const idChamp = useId();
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
    afficher(rechercherFilms(titre.trim()));
  }

  return (
    <>
      <form className="recherche-films" onSubmit={lancerRecherche}>
        <label htmlFor={idChamp}>Titre du film</label>
        <div>
          <input
            id={idChamp}
            type="search"
            value={titre}
            onChange={(event) => setTitre(event.target.value)}
            placeholder="Dune, Alien, Amélie..."
          />
          <button type="submit" className="bouton">
            Chercher
          </button>
        </div>
      </form>

      {chargement && <p>Chargement des films...</p>}
      {erreur && <p className="erreur">{erreur}</p>}

      {!chargement && !erreur && films.length === 0 && <p>Aucun film trouvé</p>}
      {!chargement && !erreur && films.length > 0 && (
        <div className="grille-films">
          {films.map((film) => (
            <div key={film.id} className="case-film">
              <Link to={`/films/${film.id}`} className="carte-film">
                {film.affiche ? (
                  <img src={film.affiche} alt={`Affiche de ${film.titre}`} />
                ) : (
                  <div className="sans-affiche">Pas d'affiche</div>
                )}
                <h2>{film.titre}</h2>
                {film.annee && <p>{film.annee}</p>}
              </Link>
              {action?.(film)}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
