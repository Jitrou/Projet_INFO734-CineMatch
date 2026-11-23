import { useEffect, useState, type CSSProperties } from 'react';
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
    <section className="salle">
      {film?.banniere && (
        <div
          key={film.id}
          className="salle-banniere"
          style={{ '--banniere': `url(${film.banniere})` } as CSSProperties}
        />
      )}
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
            <h1>{film.titre}</h1>
            <p className="fiche-infos">
              {film.annee && <span>{film.annee}</span>}
              {film.duree && <span>{formaterDuree(film.duree)}</span>}
            </p>
            {film.genres.length > 0 && (
              <ul className="genres">
                {film.genres.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            )}
            <p className="resume">{film.resume || 'Pas de résumé'}</p>
          </div>
        </article>
      )}
    </section>
  );
}
