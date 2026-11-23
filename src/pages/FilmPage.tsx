import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { lireFilm, type Film } from '../api/films';

function formaterDuree(minutes: number) {
  const heures = Math.floor(minutes / 60);
  const reste = minutes % 60;
  if (heures === 0) return `${reste} min`;
  return reste === 0 ? `${heures} h` : `${heures} h ${String(reste).padStart(2, '0')}`;
}

export function FilmPage() {
  const { id = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [film, setFilm] = useState<Film | null>(null);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    let actif = true;
    setFilm(null);
    setErreur('');
    lireFilm(id).then(
      (f) => {
        if (actif) setFilm(f);
      },
      (err: Error) => {
        if (actif) setErreur(err.message);
      },
    );
    return () => {
      actif = false;
    };
  }, [id]);

  function revenir() {
    if (location.key === 'default') navigate('/');
    else navigate(-1);
  }

  return (
    <section>
      <button type="button" className="retour" onClick={revenir}>
        Retour
      </button>
      {erreur && <p className="erreur">{erreur}</p>}
      {!erreur && !film && <p>Chargement du film...</p>}
      {film && (
        <article className="fiche-film">
          {film.affiche ? (
            <img src={film.affiche} alt={`Affiche de ${film.titre}`} />
          ) : (
            <div className="sans-affiche">Pas d'affiche</div>
          )}
          <div>
            <h1>
              {film.titre}
              {film.annee && <span className="annee"> ({film.annee})</span>}
            </h1>
            <p className="infos">
              {[film.duree && formaterDuree(film.duree), film.genres.join(', ')]
                .filter(Boolean)
                .join(' · ')}
            </p>
            <p>{film.resume || 'Pas de résumé'}</p>
          </div>
        </article>
      )}
    </section>
  );
}
