import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { lireSoiree, proposerFilm, type DetailSoiree } from '../api/soirees';
import { RechercheFilms } from '../components/RechercheFilms';
import { lireMembreChoisi } from '../membre';

export function ProposerPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const [soiree, setSoiree] = useState<DetailSoiree | null>(null);
  const [erreurChargement, setErreurChargement] = useState('');
  const [erreur, setErreur] = useState('');
  const [enCours, setEnCours] = useState<number | null>(null);
  const membreId = lireMembreChoisi(id);

  useEffect(() => {
    lireSoiree(id).then(setSoiree, (err: Error) => setErreurChargement(err.message));
  }, [id]);

  async function proposer(tmdbId: number) {
    if (membreId === null) return;
    setEnCours(tmdbId);
    setErreur('');
    try {
      await proposerFilm(id, membreId, tmdbId);
      navigate(`/soirees/${id}`);
    } catch (err) {
      setErreur((err as Error).message);
      setEnCours(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  const membre = soiree?.membres.find((m) => m.id === membreId);
  const dejaPropose = soiree?.propositions.find((p) => p.membre_id === membreId);

  return (
    <section className="page-proposer">
      <Link to={`/soirees/${id}`} className="retour-soiree">
        Retour à la soirée
      </Link>
      {erreurChargement && <p className="erreur">{erreurChargement}</p>}
      {!erreurChargement && !soiree && <p>Chargement de la soirée...</p>}
      {soiree && !membre && <p className="vide">Choisis d'abord qui tu es sur la page de la soirée.</p>}
      {membre && dejaPropose && (
        <p className="vide">
          Tu as déjà proposé {dejaPropose.titre}. Retire-le depuis son ticket pour en proposer un autre.
        </p>
      )}
      {membre && !dejaPropose && (
        <>
          <h1>{membre.prenom}, quel film proposes-tu ?</h1>
          {erreur && <p className="erreur">{erreur}</p>}
          <RechercheFilms
            action={(film) => (
              <button
                type="button"
                className="bouton"
                onClick={() => proposer(film.id)}
                disabled={enCours !== null}
              >
                {enCours === film.id ? 'Ajout...' : 'Proposer'}
              </button>
            )}
          />
        </>
      )}
    </section>
  );
}
