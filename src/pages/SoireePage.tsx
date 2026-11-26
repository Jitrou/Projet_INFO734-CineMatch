import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { lireSoiree, type DetailSoiree } from '../api/soirees';
import { formaterDate, formaterDuree } from '../dates';
import { enregistrerMembreChoisi, lireMembreChoisi } from '../membre';

export function SoireePage() {
  const { id = '' } = useParams();
  const [soiree, setSoiree] = useState<DetailSoiree | null>(null);
  const [erreur, setErreur] = useState('');
  const [membreId, setMembreId] = useState<number | null>(null);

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

  if (erreur) return <p className="erreur">{erreur}</p>;
  if (!soiree) return <p>Chargement de la soirée...</p>;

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
      </section>

      <ul className="tickets tickets-soiree" aria-label="Films proposés">
        {soiree.membres.map((membre, rang) => {
          const proposition = soiree.propositions.find((p) => p.membre_id === membre.id);
          return (
            <li key={membre.id} className={proposition ? 'ticket ticket-film' : 'ticket ticket-film vierge'}>
              <div className="ticket-corps">
                <p className="ticket-entete">CinéMatch · Admission</p>
                <h2>{proposition ? proposition.titre : '???'}</h2>
                <p>
                  {proposition
                    ? proposition.duree
                      ? formaterDuree(proposition.duree)
                      : 'Durée inconnue'
                    : '?? min'}
                </p>
                <p className="ticket-membres">
                  {proposition ? `Proposé par ${membre.prenom}` : `${membre.prenom} n'a pas encore choisi`}
                </p>
              </div>
              <div className="ticket-talon">
                N°<strong>{rang + 1}</strong>
              </div>
            </li>
          );
        })}
      </ul>

      <nav className="barre-soiree" aria-label="Actions de la soirée">
        <Link to={`/soirees/${id}/proposer`} className="bouton">
          Proposer un film
        </Link>
        <Link to={`/soirees/${id}/resultat`} className="bouton">
          Résultat
        </Link>
      </nav>
    </section>
  );
}
