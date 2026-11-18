import { Router } from 'express';
import { db } from './db.ts';

export const soirees = Router();

type SoireeValide = { nom: string; date: string; membres: string[] };

// Renvoie la soirée nettoyée, ou un message d'erreur (texte) qui dit quoi corriger.
function verifierSoiree(body: unknown): SoireeValide | string {
  const b = (body ?? {}) as Record<string, unknown>;

  const nom = typeof b.nom === 'string' ? b.nom.trim() : '';
  if (nom === '') return 'Donne un nom à la soirée.';

  const date = typeof b.date === 'string' ? b.date.trim() : '';
  if (!dateExiste(date)) return "La date n'existe pas (format attendu : AAAA-MM-JJ).";

  if (!Array.isArray(b.membres)) return 'Les membres doivent être une liste de prénoms.';
  if (b.membres.length < 2 || b.membres.length > 4) return 'Une soirée a de 2 à 4 membres.';

  const membres = b.membres.map((m) => (typeof m === 'string' ? m.trim() : ''));
  if (membres.includes('')) return 'Chaque membre doit avoir un prénom.';

  const enMinuscules = membres.map((m) => m.toLowerCase());
  if (new Set(enMinuscules).size !== membres.length) return 'Deux membres ont le même prénom.';

  return { nom, date, membres };
}

// Vraie seulement si la date existe vraiment au calendrier.
function dateExiste(texte: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texte)) return false;
  const d = new Date(texte + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === texte;
}
// POST /api/soirees : crée une soirée et ses membres, ensemble.
soirees.post('/', (req, res) => {
  const resultat = verifierSoiree(req.body);
  if (typeof resultat === 'string') {
    res.status(400).json({ error: resultat });
    return;
  }
  const { nom, date, membres } = resultat;

  const insererSoiree = db.prepare('INSERT INTO soirees (nom, date) VALUES (?, ?)');
  const insererMembre = db.prepare('INSERT INTO membres (soiree_id, prenom) VALUES (?, ?)');

  let soiree;
  db.exec('BEGIN');
  try {
    const soireeId = Number(insererSoiree.run(nom, date).lastInsertRowid);
    const membresCrees = membres.map((prenom) => ({
      id: Number(insererMembre.run(soireeId, prenom).lastInsertRowid),
      prenom,
    }));
    db.exec('COMMIT');
    soiree = { id: soireeId, nom, date, membres: membresCrees };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  res.status(201).json(soiree);
});