import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { FormulaireSoiree } from '../components/FormulaireSoiree';
import { listerSoirees, type ListeSoirees, type Soiree } from '../api/soirees';

const formatDate = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function SoireesPage() {
  const [soirees, setSoirees] = useState<ListeSoirees | null>(null);
  const [erreur, setErreur] = useState('');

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

  return (
    <section>
      <h1>Les soirées</h1>
      <FormulaireSoiree onCreee={charger} />
      <Liste soirees={soirees} erreur={erreur} />
    </section>
  );
}

function Liste({ soirees, erreur }: { soirees: ListeSoirees | null; erreur: string }) {
  if (erreur) return <p className="erreur">{erreur}</p>;
  if (!soirees) return <p>Chargement des soirées...</p>;
  if (soirees.aVenir.length === 0 && soirees.passees.length === 0) return <p>Aucune soirée</p>;
  return (
    <>
      <Groupe titre="À venir" soirees={soirees.aVenir} />
      <Groupe titre="Passées" soirees={soirees.passees} />
    </>
  );
}

function Groupe({ titre, soirees }: { titre: string; soirees: Soiree[] }) {
  if (soirees.length === 0) return null;
  return (
    <>
      <h2>{titre}</h2>
      <ul className="soirees">
        {soirees.map((s) => (
          <li key={s.id}>
            <Link to={`/soirees/${s.id}`}>{s.nom}</Link> · {formatDate.format(new Date(s.date))}
            <div className="membres">{s.membres.map((m) => m.prenom).join(', ')}</div>
          </li>
        ))}
      </ul>
    </>
  );
}
