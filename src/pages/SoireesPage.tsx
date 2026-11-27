import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { BoutonGoogleCalendar } from '../components/BoutonGoogleCalendar';
import { Fenetre } from '../components/Fenetre';
import { FormulaireSoiree } from '../components/FormulaireSoiree';
import { formaterDate } from '../dates';
import { listerSoirees, supprimerSoiree, type ListeSoirees, type Soiree } from '../api/soirees';

export function SoireesPage() {
  const [soirees, setSoirees] = useState<ListeSoirees | null>(null);
  const [erreur, setErreur] = useState('');
  const [nouvelle, setNouvelle] = useState<Soiree | null>(null);
  const [aSupprimer, setASupprimer] = useState<Soiree | null>(null);
  const [erreurSuppression, setErreurSuppression] = useState('');
  const [suppression, setSuppression] = useState(false);

  const charger = useCallback(() => {
    listerSoirees().then(
      (liste) => {
        setSoirees(liste);
        setErreur('');
      },
      (err: Error) => setErreur(err.message),
    );
  }, []);

  useEffect(charger, [charger]);

  function demanderSuppression(soiree: Soiree | null) {
    setASupprimer(soiree);
    setErreurSuppression('');
  }

  async function confirmerSuppression(soiree: Soiree) {
    setSuppression(true);
    try {
      await supprimerSoiree(soiree.id);
      setASupprimer(null);
      setNouvelle((creee) => (creee?.id === soiree.id ? null : creee));
      charger();
    } catch (err) {
      setErreurSuppression((err as Error).message);
    } finally {
      setSuppression(false);
    }
  }

  return (
    <section>
      <h1>Les soirées</h1>
      <div className="page-soirees">
        <FormulaireSoiree
          onCreee={(soiree) => {
            setNouvelle(soiree);
            charger();
          }}
        />
        <div>
          {nouvelle && (
            <div className="soiree-creee" role="status">
              <p>
                Soirée <strong>{nouvelle.nom}</strong> créée !
              </p>
              <BoutonGoogleCalendar soiree={nouvelle} />
            </div>
          )}
          <Liste soirees={soirees} erreur={erreur} nouvelle={nouvelle?.id ?? null} onSupprimer={demanderSuppression} />
        </div>
      </div>
      {aSupprimer && (
        <Fenetre titre="Supprimer la soirée ?" onFermer={() => demanderSuppression(null)}>
          <p>
            La soirée <strong>{aSupprimer.nom}</strong>, ses films proposés et ses votes seront supprimés
            définitivement.
          </p>
          {erreurSuppression && <p className="erreur">{erreurSuppression}</p>}
          <div className="fenetre-actions">
            <button type="button" className="bouton-secondaire" onClick={() => demanderSuppression(null)}>
              Annuler
            </button>
            <button
              type="button"
              className="bouton"
              onClick={() => confirmerSuppression(aSupprimer)}
              disabled={suppression}
            >
              {suppression ? 'Suppression...' : 'Supprimer'}
            </button>
          </div>
        </Fenetre>
      )}
    </section>
  );
}

type Suppression = { onSupprimer: (soiree: Soiree) => void };
type ProprietesListe = Suppression & { soirees: ListeSoirees | null; erreur: string; nouvelle: number | null };

function Liste({ soirees, erreur, nouvelle, onSupprimer }: ProprietesListe) {
  if (erreur) return <p className="erreur">{erreur}</p>;
  if (!soirees) return <p>Chargement des soirées...</p>;
  if (soirees.aVenir.length === 0 && soirees.passees.length === 0) {
    return <p className="vide">Aucune soirée</p>;
  }
  return (
    <>
      <Groupe titre="À venir" soirees={soirees.aVenir} nouvelle={nouvelle} onSupprimer={onSupprimer} />
      <Groupe titre="Passées" soirees={soirees.passees} nouvelle={nouvelle} onSupprimer={onSupprimer} passees />
    </>
  );
}

type ProprietesGroupe = Suppression & {
  titre: string;
  soirees: Soiree[];
  nouvelle: number | null;
  passees?: boolean;
};

function Groupe({ titre, soirees, nouvelle, onSupprimer, passees = false }: ProprietesGroupe) {
  if (soirees.length === 0) return null;
  return (
    <>
      <h2>{titre}</h2>
      <ul className={passees ? 'tickets passees' : 'tickets'}>
        {soirees.map((s) => (
          <li key={s.id} className={s.id === nouvelle ? 'ticket imprime' : 'ticket'}>
            <div className="ticket-corps">
              <Link to={`/soirees/${s.id}`}>{s.nom}</Link>
              <p>{formaterDate(s.date)}</p>
              <p className="ticket-membres">{s.membres.map((m) => m.prenom).join(', ')}</p>
              <button type="button" className="ticket-supprimer" onClick={() => onSupprimer(s)}>
                Supprimer
              </button>
            </div>
            <div className="ticket-talon">
              N°<strong>{s.id}</strong>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}