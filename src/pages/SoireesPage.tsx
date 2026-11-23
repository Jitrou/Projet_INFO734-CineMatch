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
  const [nouvelle, setNouvelle] = useState<number | null>(null);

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
      <div className="page-soirees">
        <FormulaireSoiree
          onCreee={(soiree) => {
            setNouvelle(soiree.id);
            charger();
          }}
        />
        <div>
          <Liste soirees={soirees} erreur={erreur} nouvelle={nouvelle} />
        </div>
      </div>
    </section>
  );
}

type ProprietesListe = { soirees: ListeSoirees | null; erreur: string; nouvelle: number | null };

function Liste({ soirees, erreur, nouvelle }: ProprietesListe) {
  if (erreur) return <p className="erreur">{erreur}</p>;
  if (!soirees) return <p>Chargement des soirées...</p>;
  if (soirees.aVenir.length === 0 && soirees.passees.length === 0) {
    return <p className="vide">Aucune soirée</p>;
  }
  return (
    <>
      <Groupe titre="À venir" soirees={soirees.aVenir} nouvelle={nouvelle} />
      <Groupe titre="Passées" soirees={soirees.passees} nouvelle={nouvelle} passees />
    </>
  );
}

type ProprietesGroupe = { titre: string; soirees: Soiree[]; nouvelle: number | null; passees?: boolean };

function Groupe({ titre, soirees, nouvelle, passees = false }: ProprietesGroupe) {
  if (soirees.length === 0) return null;
  return (
    <>
      <h2>{titre}</h2>
      <ul className={passees ? 'tickets passees' : 'tickets'}>
        {soirees.map((s) => (
          <li key={s.id} className={s.id === nouvelle ? 'ticket imprime' : 'ticket'}>
            <div className="ticket-corps">
              <Link to={`/soirees/${s.id}`}>{s.nom}</Link>
              <p>{formatDate.format(new Date(s.date))}</p>
              <p className="ticket-membres">{s.membres.map((m) => m.prenom).join(', ')}</p>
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
