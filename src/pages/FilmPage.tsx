import { useEffect, useState, type CSSProperties } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { lireFilm, type Film } from '../api/films';
import { Fenetre } from '../components/Fenetre';
import { formaterDuree } from '../dates';

export function FilmPage() {
  const { id = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [film, setFilm] = useState<Film | null>(null);
  const [erreur, setErreur] = useState('');
  const [videoOuverte, setVideoOuverte] = useState(false);

  useEffect(() => {
    let actif = true;
    setFilm(null);
    setErreur('');
    setVideoOuverte(false);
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
            <section className="plateformes" aria-labelledby="titre-plateformes">
              <h2 id="titre-plateformes">Où le regarder</h2>
              {film.plateformes.length > 0 ? (
                <ul className="logos-plateformes">
                  {film.plateformes.map((plateforme) => (
                    <li key={plateforme.nom}>
                      {plateforme.logo ? (
                        plateforme.lien ? (
                          <a
                            href={plateforme.lien}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Regarder ${plateforme.nom} sur JustWatch`}
                          >
                            <img src={plateforme.logo} alt={plateforme.nom} title={plateforme.nom} />
                          </a>
                        ) : (
                          <img src={plateforme.logo} alt={plateforme.nom} title={plateforme.nom} />
                        )
                      ) : (
                        plateforme.nom
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Disponible sur aucune plateforme en France</p>
              )}
              <p className="source-plateformes">Données JustWatch</p>
            </section>
            {film.bandeAnnonce && (
              <button type="button" className="bouton bouton-bande-annonce" onClick={() => setVideoOuverte(true)}>
                Voir la bande-annonce
              </button>
            )}
          </div>
        </article>
      )}
      {film?.bandeAnnonce && videoOuverte && (
        <Fenetre titre={`Bande-annonce : ${film.titre}`} onFermer={() => setVideoOuverte(false)}>
          <div className="video-trailer">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(film.bandeAnnonce)}?autoplay=1&rel=0`}
              title={`Bande-annonce de ${film.titre}`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </Fenetre>
      )}
    </section>
  );
}