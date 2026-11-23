import { useState, type FormEvent } from 'react';
import { creerSoiree, type Soiree } from '../api/soirees';

const PRENOMS_VIDES = ['', '', '', ''];

export function FormulaireSoiree({ onCreee }: { onCreee: (soiree: Soiree) => void }) {
  const [nom, setNom] = useState('');
  const [date, setDate] = useState('');
  const [prenoms, setPrenoms] = useState(PRENOMS_VIDES);
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEnvoi(true);
    setErreur('');
    try {
      const soiree = await creerSoiree(nom, date, prenoms.filter((p) => p.trim() !== ''));
      setNom('');
      setDate('');
      setPrenoms(PRENOMS_VIDES);
      onCreee(soiree);
    } catch (err) {
      setErreur((err as Error).message);
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <form className="guichet" onSubmit={envoyer}>
      <h2>Créer une soirée</h2>
      <label>
        Nom de la soirée
        <input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Vendredi Dune" />
      </label>
      <label>
        Date
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      <fieldset>
        <legend>Membres : 2 à 4 prénoms</legend>
        {prenoms.map((prenom, i) => (
          <input
            key={i}
            aria-label={`Prénom ${i + 1}`}
            value={prenom}
            onChange={(e) => setPrenoms(prenoms.with(i, e.target.value))}
          />
        ))}
      </fieldset>
      {erreur && <p className="erreur">{erreur}</p>}
      <button type="submit" className="bouton" disabled={envoi}>
        {envoi ? 'Création...' : 'Créer la soirée'}
      </button>
    </form>
  );
}
