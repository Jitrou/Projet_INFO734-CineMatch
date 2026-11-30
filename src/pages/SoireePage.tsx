import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import {
  lireSoiree,
  NOMS_VOTE,
  retirerProposition,
  voterPourFilm,
  VALEURS_VOTE,
  type DetailSoiree,
  type Proposition,
  type ValeurVote,
} from '../api/soirees';
import { BoutonGoogleCalendar } from '../components/BoutonGoogleCalendar';
import { Fenetre } from '../components/Fenetre';
import { formaterDate, formaterDateCourte, formaterDuree } from '../dates';
import { enregistrerMembreChoisi, lireMembreChoisi } from '../membre';

export function SoireePage() {
  const { id = '' } = useParams();
  const [soiree, setSoiree] = useState<DetailSoiree | null>(null);
  const [erreur, setErreur] = useState('');
  const [membreId, setMembreId] = useState<number | null>(null);
  const [ouverteId, setOuverteId] = useState<number | null>(null);
  const [erreurAction, setErreurAction] = useState('');
  const [enCours, setEnCours] = useState(false);

  useEffect(() => {
    let actif = true;
    setSoiree(null);
    setErreur('');
    lireSoiree(id).then(
      (detail) => {
        if (!actif) return;
        setSoiree(detail);
        const sauvegarde = lireMembreChoisi(id);
        setMembreId(detail.membres.some((membre) => membre.id === sauvegarde) ? sauvegarde : null);
      },
      (err: Error) => {
        if (actif) setErreur(err.message);
      },
    );
    return () => {
      actif = false;
    };
  }, [id]);

  function choisirMembre(membreChoisi: number) {
    enregistrerMembreChoisi(id, membreChoisi);
    setMembreId(membreChoisi);
  }

  function ouvrir(propositionId: number | null) {
    setOuverteId(propositionId);
    setErreurAction('');
  }

  async function agir(action: () => Promise<unknown>, fermer = false) {
    setEnCours(true);
    setErreurAction('');
    try {
      await action();
      setSoiree(await lireSoiree(id));
      if (fermer) setOuverteId(null);
    } catch (err) {
      setErreurAction((err as Error).message);
    } finally {
      setEnCours(false);
    }
  }

  function voter(proposition: Proposition, valeur: ValeurVote) {
    if (membreId === null) return;
    agir(() => voterPourFilm(id, proposition.id, membreId, valeur));
  }

  function retirer(proposition: Proposition) {
    if (membreId === null) return;
    agir(() => retirerProposition(id, proposition.id, membreId), true);
  }

  if (erreur) return <p className="erreur">{erreur}</p>;
  if (!soiree) return <p>Chargement de la soirée...</p>;

  const ouverte = soiree.propositions.find((p) => p.id === ouverteId);
  const prenomDe = (id: number) => soiree.membres.find((membre) => membre.id === id)?.prenom ?? '';
  const membresSansFilm = soiree.membres.filter(
    (membre) => !soiree.propositions.some((p) => p.membre_id === membre.id),
  );
  const enteteTicket = `CinéMatch · Séance du ${formaterDateCourte(soiree.date)}`;
  const voteDe = (proposition: Proposition) =>
    proposition.votes.find((vote) => vote.membre_id === membreId)?.valeur;

  return (
    <section className="page-soiree">
      <header>
        <h1>{soiree.nom}</h1>
        <p className="date-soiree">{formaterDate(soiree.date)}</p>
      </header>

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
        {membreId !== null && <BoutonGoogleCalendar soiree={soiree} />}
      </section>

      <ul className="tickets tickets-soiree" aria-label="Films proposés">
        {soiree.propositions.map((proposition, rang) => (
          <li key={proposition.id} className="ticket ticket-film">
            <div className="ticket-corps">
              <p className="ticket-entete">{enteteTicket}</p>
              <h2>
                <button type="button" className="ticket-ouvrir" onClick={() => ouvrir(proposition.id)}>
                  {proposition.titre}
                </button>
              </h2>
              <p>{proposition.duree ? formaterDuree(proposition.duree) : 'Durée inconnue'}</p>
              <p className="ticket-membres">Proposé par {prenomDe(proposition.membre_id)}</p>
              {proposition.votes.length > 0 && (
                <ul className="poincons" aria-label="Votes">
                  {proposition.votes.map((vote) => (
                    <li
                      key={vote.membre_id}
                      className={`poincon ${vote.valeur}`}
                      title={`${vote.prenom} : ${NOMS_VOTE[vote.valeur]}`}
                    >
                      <span role="img" aria-label={`${vote.prenom} : ${NOMS_VOTE[vote.valeur]}`}>
                        {vote.valeur === 'non' && (
                          <svg viewBox="0 0 20 20">
                            <path d="M4 4l12 12M16 4L4 16" />
                          </svg>
                        )}
                        {vote.valeur === 'vu' && (
                          <svg viewBox="0 0 24 24">
                            <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="ticket-talon">
              N°<strong>{rang + 1}</strong>
            </div>
          </li>
        ))}
        {membresSansFilm.map((membre) => (
          <li key={`vierge-${membre.id}`} className="ticket ticket-film vierge">
            <div className="ticket-corps">
              <p className="ticket-entete">{enteteTicket}</p>
              <h2>???</h2>
              <p>?? min</p>
              <p className="ticket-membres">{membre.prenom} n'a pas encore choisi</p>
            </div>
            <div className="ticket-talon">
              N°<strong>?</strong>
            </div>
          </li>
        ))}
      </ul>

      <nav className="barre-soiree" aria-label="Actions de la soirée">
        <Link to={`/soirees/${id}/proposer`} className="bouton">
          Proposer un film
        </Link>
        <Link to={`/soirees/${id}/resultat`} className="bouton">
          Résultat
        </Link>
      </nav>

      {ouverte && (
        <Fenetre titre={ouverte.titre} onFermer={() => ouvrir(null)}>
          <p>
            Proposé par {prenomDe(ouverte.membre_id)}
            {ouverte.duree && ` · ${formaterDuree(ouverte.duree)}`}
          </p>
          <Link to={`/films/${ouverte.tmdb_id}`}>Voir la fiche du film</Link>
          {membreId === null ? (
            <p className="vide">Choisis d'abord qui tu es pour voter.</p>
          ) : (
            <div className="choix-vote" role="group" aria-label="Ton vote">
              {VALEURS_VOTE.map((valeur) => (
                <button
                  type="button"
                  className="vote"
                  aria-pressed={voteDe(ouverte) === valeur}
                  key={valeur}
                  onClick={() => voter(ouverte, valeur)}
                  disabled={enCours}
                >
                  {NOMS_VOTE[valeur]}
                </button>
              ))}
            </div>
          )}
          {erreurAction && <p className="erreur">{erreurAction}</p>}
          {ouverte.membre_id === membreId && (
            <button type="button" className="bouton-retirer" onClick={() => retirer(ouverte)} disabled={enCours}>
              Retirer mon film
            </button>
          )}
        </Fenetre>
      )}
    </section>
  );
}