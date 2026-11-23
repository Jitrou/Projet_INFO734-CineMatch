import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router';
import {
  lireSoiree,
  proposerFilm,
  voterPourFilm,
  VALEURS_VOTE,
  type DetailSoiree,
  type ValeurVote,
} from '../api/soirees';
import { formaterDate } from '../dates';
import { lireFilmsPopulaires, rechercherFilms, type FilmAccueil } from '../api/films';

function cleMembre(id: string) {
  return `cinematch:soiree:${id}:membre`;
}

export function SoireePage() {
  const { id = '' } = useParams();
  const [soiree, setSoiree] = useState<DetailSoiree | null>(null);
  const [erreur, setErreur] = useState('');
  const [membreId, setMembreId] = useState<number | null>(null);
  const [choisir, setChoisir] = useState(false);
  const [titreRecherche, setTitreRecherche] = useState('');
  const [filmsRecherche, setFilmsRecherche] = useState<FilmAccueil[]>([]);
  const [chargementFilms, setChargementFilms] = useState(false);
  const [erreurAction, setErreurAction] = useState('');
  const [actionEnCours, setActionEnCours] = useState('');

  useEffect(() => {
    let actif = true;
    setSoiree(null);
    setErreur('');
    setMembreId(null);
    setChoisir(false);

    lireSoiree(id).then(
      (detail) => {
        if (!actif) return;
        setSoiree(detail);
        const sauvegarde = localStorage.getItem(cleMembre(id));
        const membreSauvegarde = sauvegarde ? Number(sauvegarde) : null;
        if (membreSauvegarde && detail.membres.some((membre) => membre.id === membreSauvegarde)) {
          setMembreId(membreSauvegarde);
        } else {
          setChoisir(true);
        }
      },
      (err: Error) => {
        if (actif) setErreur(err.message);
      },
    );
    return () => {
      actif = false;
    };
  }, [id]);

  function choisirMembre(membreIdChoisi: number) {
    localStorage.setItem(cleMembre(id), String(membreIdChoisi));
    setMembreId(membreIdChoisi);
    setChoisir(false);
    setErreurAction('');
  }

  async function rechargerSoiree() {
    const detail = await lireSoiree(id);
    setSoiree(detail);
  }

  async function chercherFilms(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setChargementFilms(true);
    setErreurAction('');
    try {
      const films = titreRecherche.trim()
        ? await rechercherFilms(titreRecherche)
        : await lireFilmsPopulaires();
      setFilmsRecherche(films);
    } catch (err) {
      setErreurAction((err as Error).message);
    } finally {
      setChargementFilms(false);
    }
  }

  async function proposer(tmdbId: number) {
    if (membreId === null) return;
    setActionEnCours(`proposition:${tmdbId}`);
    setErreurAction('');
    try {
      await proposerFilm(id, membreId, tmdbId);
      await rechargerSoiree();
      setFilmsRecherche([]);
      setTitreRecherche('');
    } catch (err) {
      setErreurAction((err as Error).message);
    } finally {
      setActionEnCours('');
    }
  }

  async function voter(propositionId: number, valeur: ValeurVote) {
    if (membreId === null) return;
    setActionEnCours(`vote:${propositionId}:${valeur}`);
    setErreurAction('');
    try {
      await voterPourFilm(id, propositionId, membreId, valeur);
      await rechargerSoiree();
    } catch (err) {
      setErreurAction((err as Error).message);
    } finally {
      setActionEnCours('');
    }
  }

  return (
    <section className="page-soiree">
      {erreur && <p className="erreur">{erreur}</p>}
      {!erreur && !soiree && <p>Chargement de la soirée...</p>}
      {soiree && (
        <>
          <header className="entete-soiree">
            <div>
              <h1>{soiree.nom}</h1>
              <p className="date-soiree">{formaterDate(soiree.date)}</p>
            </div>
            {membreId && !choisir && (
              <button type="button" className="bouton-changement" onClick={() => setChoisir(true)}>
                Je suis un autre membre
              </button>
            )}
          </header>

          {choisir && (
            <section className="identite-soiree" aria-labelledby="titre-identite">
              <h2 id="titre-identite">Qui es-tu ?</h2>
              <div className="choix-membres">
                {soiree.membres.map((membre) => (
                  <button
                    type="button"
                    className={membre.id === membreId ? 'membre choisi' : 'membre'}
                    aria-pressed={membre.id === membreId}
                    key={membre.id}
                    onClick={() => choisirMembre(membre.id)}
                  >
                    {membre.prenom}
                  </button>
                ))}
              </div>
            </section>
          )}

          {!choisir && membreId && (
            <p className="identite-active">
              Je suis <strong>{soiree.membres.find((membre) => membre.id === membreId)?.prenom}</strong>
            </p>
          )}

          {erreurAction && <p className="erreur">{erreurAction}</p>}

          {!choisir && membreId && (
            <section className="proposer-film">
              <h2>Proposer un film</h2>
              <form className="recherche-proposition" onSubmit={chercherFilms}>
                <label htmlFor="titre-proposition">Titre du film</label>
                <div>
                  <input
                    id="titre-proposition"
                    type="search"
                    value={titreRecherche}
                    onChange={(event) => setTitreRecherche(event.target.value)}
                    placeholder="Dune, Alien, Amélie..."
                  />
                  <button type="submit" className="bouton" disabled={chargementFilms}>
                    {chargementFilms ? 'Recherche...' : 'Chercher'}
                  </button>
                </div>
              </form>
              {chargementFilms && <p>Chargement des films...</p>}
              {!chargementFilms && filmsRecherche.length > 0 && (
                <ul className="resultats-proposition">
                  {filmsRecherche.map((film) => (
                    <li key={film.id}>
                      {film.affiche ? (
                        <img src={film.affiche} alt={`Affiche de ${film.titre}`} />
                      ) : (
                        <div className="sans-affiche">Pas d'affiche</div>
                      )}
                      <div>
                        <h3>{film.titre}</h3>
                        {film.annee && <p>{film.annee}</p>}
                      </div>
                      <button
                        type="button"
                        className="bouton"
                        onClick={() => proposer(film.id)}
                        disabled={actionEnCours === `proposition:${film.id}`}
                      >
                        {actionEnCours === `proposition:${film.id}` ? 'Ajout...' : 'Proposer'}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <section>
            <h2>Membres</h2>
            <ul className="liste-membres">
              {soiree.membres.map((membre) => (
                <li key={membre.id}>{membre.prenom}</li>
              ))}
            </ul>
          </section>

          <section>
            <h2>Films proposés</h2>
            {soiree.propositions.length === 0 ? (
              <p className="vide">Aucun film proposé</p>
            ) : (
              <ul className="liste-propositions">
                {soiree.propositions.map((proposition) => (
                  <li key={proposition.id} className="proposition">
                    {proposition.affiche ? (
                      <img src={proposition.affiche} alt={`Affiche de ${proposition.titre}`} />
                    ) : (
                      <div className="sans-affiche-proposition">Pas d'affiche</div>
                    )}
                    <div className="proposition-contenu">
                      <h3>
                        <Link to={`/films/${proposition.tmdb_id}`}>{proposition.titre}</Link>
                      </h3>
                      {proposition.annee && <p>{proposition.annee}</p>}
                      <p className="score-proposition">
                        Score : <strong>{proposition.score}</strong>
                      </p>
                      {!choisir && membreId && (
                        <div className="choix-vote" aria-label={`Vote pour ${proposition.titre}`}>
                          {VALEURS_VOTE.map((valeur) => {
                            const voteActuel = proposition.votes.find(
                              (vote) => vote.membre_id === membreId,
                            )?.valeur;
                            const cleAction = `vote:${proposition.id}:${valeur}`;
                            return (
                              <button
                                type="button"
                                className={voteActuel === valeur ? 'vote actif' : 'vote'}
                                aria-pressed={voteActuel === valeur}
                                key={valeur}
                                onClick={() => voter(proposition.id, valeur)}
                                disabled={actionEnCours === cleAction}
                              >
                                {valeur === 'oui' ? 'Oui' : valeur === 'non' ? 'Non' : 'Déjà vu'}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </section>
  );
}
