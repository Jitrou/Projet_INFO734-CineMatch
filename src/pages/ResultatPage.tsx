import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { lireSoiree, NOMS_VOTE, type DetailSoiree } from '../api/soirees';

export function ResultatPage() {
  const { id = '' } = useParams();
  const [soiree, setSoiree] = useState<DetailSoiree | null>(null);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    lireSoiree(id).then(setSoiree, (err: Error) => setErreur(err.message));
  }, [id]);

  const classement = soiree?.propositions ?? [];
  const gagnant = classement[0];
  const aDesVotes = classement.some((p) => p.votes.length > 0);

  return (
    <section className="page-resultat">
      <Link to={`/soirees/${id}`} className="retour-soiree">
        Retour à la soirée
      </Link>
      <h1>Résultat</h1>
      {erreur && <p className="erreur">{erreur}</p>}
      {!erreur && !soiree && <p>Chargement du résultat...</p>}
      {soiree && !gagnant && <p className="vide">Aucun film proposé pour l'instant.</p>}
      {gagnant && !aDesVotes && <p className="vide">Personne n'a encore voté.</p>}
      {gagnant && aDesVotes && (
        <>
          <article className="film-du-soir">
            {gagnant.affiche ? (
              <img src={gagnant.affiche} alt={`Affiche de ${gagnant.titre}`} />
            ) : (
              <div className="sans-affiche">Pas d'affiche</div>
            )}
            <div>
              <p className="ticket-entete">Film du soir</p>
              <h2>
                <Link to={`/films/${gagnant.tmdb_id}`}>{gagnant.titre}</Link>
              </h2>
              <p>
                Score : <strong>{gagnant.score}</strong>
              </p>
            </div>
          </article>
          <ol className="classement">
            {classement.map((proposition) => (
              <li key={proposition.id}>
                <strong>{proposition.titre}</strong> · score {proposition.score}
                <p>
                  {proposition.votes.length === 0
                    ? 'Aucun vote'
                    : proposition.votes.map((v) => `${v.prenom} : ${NOMS_VOTE[v.valeur]}`).join(', ')}
                </p>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
