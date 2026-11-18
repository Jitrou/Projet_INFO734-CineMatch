import { Router } from 'express';
import { db } from './db.ts';
import { ErreurTmdb, lireFilm } from './tmdb.ts';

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
// Les membres d'une soirée, dans l'ordre où ils ont été ajoutés.
const lireMembres = db.prepare('SELECT id, prenom FROM membres WHERE soiree_id = ? ORDER BY id');

// Qui a voté quoi sur une proposition.
const lireVotes = db.prepare(
  `SELECT v.membre_id, m.prenom, v.valeur
   FROM votes v JOIN membres m ON m.id = v.membre_id
   WHERE v.proposition_id = ?
   ORDER BY m.id`,
);

// GET /api/soirees : toutes les soirées, la plus proche d'aujourd'hui en premier.
soirees.get('/', (_req, res) => {
  const lignes = db
    .prepare(
      "SELECT id, nom, date FROM soirees ORDER BY ABS(julianday(date) - julianday('now')), id",
    )
    .all();
  const liste = lignes.map((s) => ({ ...s, membres: lireMembres.all(s.id) }));
  res.json(liste);
});

// GET /api/soirees/:id : une soirée, ses membres et ses films proposés.
soirees.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "L'identifiant de la soirée doit être un entier positif." });
    return;
  }

  const soiree = db.prepare('SELECT id, nom, date FROM soirees WHERE id = ?').get(id);
  if (!soiree) {
    res.status(404).json({ error: "Cette soirée n'existe pas." });
    return;
  }

  // Le classement : oui = +1, non = -1, vu = 0, calculé par la base à partir des votes.
  // Égalité : le plus de « oui » d'abord, puis le film proposé le plus tôt.
  const classement = db
    .prepare(
      `SELECT p.id, p.membre_id, p.tmdb_id, p.titre, p.annee, p.affiche,
              SUM(CASE v.valeur WHEN 'oui' THEN 1 WHEN 'non' THEN -1 ELSE 0 END) AS score,
              COUNT(CASE WHEN v.valeur = 'oui' THEN 1 END) AS nb_oui
       FROM propositions p
       LEFT JOIN votes v ON v.proposition_id = p.id
       WHERE p.soiree_id = ?
       GROUP BY p.id
       ORDER BY score DESC, nb_oui DESC, p.id ASC`,
    )
    .all(id);

  const propositions = classement.map((p) => ({ ...p, votes: lireVotes.all(p.id) }));

  res.json({ ...soiree, membres: lireMembres.all(id), propositions });
});

// Un entier strictement positif, ou null si la valeur n'en est pas un.
function entierPositif(valeur: unknown): number | null {
  if (typeof valeur !== 'number' && typeof valeur !== 'string') return null;
  const n = Number(valeur);
  return Number.isInteger(n) && n > 0 ? n : null;
}

const soireeExiste = db.prepare('SELECT 1 FROM soirees WHERE id = ?');
const membreDeLaSoiree = db.prepare('SELECT 1 FROM membres WHERE id = ? AND soiree_id = ?');
const dejaPropose = db.prepare('SELECT 1 FROM propositions WHERE soiree_id = ? AND tmdb_id = ?');

// POST /api/soirees/:id/propositions { membreId, tmdbId } : proposer un film.
soirees.post('/:id/propositions', async (req, res) => {
  const soireeId = entierPositif(req.params.id);
  const membreId = entierPositif(req.body?.membreId);
  const tmdbId = entierPositif(req.body?.tmdbId);
  if (soireeId === null || membreId === null || tmdbId === null) {
    res.status(400).json({ error: 'soirée, membreId et tmdbId doivent être des entiers positifs.' });
    return;
  }

  if (!soireeExiste.get(soireeId)) {
    res.status(404).json({ error: "Cette soirée n'existe pas." });
    return;
  }
  if (!membreDeLaSoiree.get(membreId, soireeId)) {
    res.status(400).json({ error: 'Ce membre ne fait pas partie de cette soirée.' });
    return;
  }
  if (dejaPropose.get(soireeId, tmdbId)) {
    res.status(409).json({ error: 'Ce film est déjà proposé.' });
    return;
  }

  let film;
  try {
    film = await lireFilm(tmdbId);
  } catch (err) {
    if (err instanceof ErreurTmdb) {
      res.status(err.statut).json({ error: err.message });
      return;
    }
    throw err;
  }

  const resultat = db
    .prepare(
      `INSERT INTO propositions (soiree_id, membre_id, tmdb_id, titre, annee, affiche)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (soiree_id, tmdb_id) DO NOTHING`,
    )
    .run(soireeId, membreId, tmdbId, film.titre, film.annee, film.affiche);

  // Proposé par quelqu'un d'autre pendant qu'on attendait TMDB.
  if (resultat.changes === 0) {
    res.status(409).json({ error: 'Ce film est déjà proposé.' });
    return;
  }

  res.status(201).json({
    id: Number(resultat.lastInsertRowid),
    membre_id: membreId,
    tmdb_id: tmdbId,
    titre: film.titre,
    annee: film.annee,
    affiche: film.affiche,
  });
});

// DELETE /api/soirees/:id/propositions/:propositionId { membreId } : retirer sa proposition.
soirees.delete('/:id/propositions/:propositionId', (req, res) => {
  const soireeId = entierPositif(req.params.id);
  const propositionId = entierPositif(req.params.propositionId);
  const membreId = entierPositif(req.body?.membreId);
  if (soireeId === null || propositionId === null || membreId === null) {
    res.status(400).json({ error: 'soirée, proposition et membreId doivent être des entiers positifs.' });
    return;
  }

  const proposition = db
    .prepare('SELECT membre_id FROM propositions WHERE id = ? AND soiree_id = ?')
    .get(propositionId, soireeId);
  if (!proposition) {
    res.status(404).json({ error: "Cette proposition n'existe pas." });
    return;
  }
  if (proposition.membre_id !== membreId) {
    res.status(403).json({ error: 'Tu ne peux retirer que tes propres propositions.' });
    return;
  }

  // Les votes de cette proposition partent avec elle (ON DELETE CASCADE).
  db.prepare('DELETE FROM propositions WHERE id = ?').run(propositionId);
  res.status(204).end();
});
const VALEURS_DE_VOTE = ['oui', 'non', 'vu'];

// PUT /api/soirees/:id/propositions/:propositionId/vote { membreId, valeur } : voter.
soirees.put('/:id/propositions/:propositionId/vote', (req, res) => {
  const soireeId = entierPositif(req.params.id);
  const propositionId = entierPositif(req.params.propositionId);
  const membreId = entierPositif(req.body?.membreId);
  if (soireeId === null || propositionId === null || membreId === null) {
    res.status(400).json({ error: 'soirée, proposition et membreId doivent être des entiers positifs.' });
    return;
  }

  const valeur = req.body?.valeur;
  if (!VALEURS_DE_VOTE.includes(valeur)) {
    res.status(400).json({ error: 'Le vote doit valoir "oui", "non" ou "vu".' });
    return;
  }

  const proposition = db.prepare('SELECT soiree_id FROM propositions WHERE id = ?').get(propositionId);
  if (!proposition) {
    res.status(404).json({ error: "Cette proposition n'existe pas." });
    return;
  }
  if (proposition.soiree_id !== soireeId) {
    res.status(400).json({ error: "Cette proposition n'appartient pas à cette soirée." });
    return;
  }
  if (!membreDeLaSoiree.get(membreId, soireeId)) {
    res.status(400).json({ error: 'Ce membre ne fait pas partie de cette soirée.' });
    return;
  }

  // Un vote par membre et par film : s'il existe déjà, on remplace sa valeur.
  db.prepare(
    `INSERT INTO votes (membre_id, proposition_id, valeur) VALUES (?, ?, ?)
     ON CONFLICT (membre_id, proposition_id) DO UPDATE SET valeur = excluded.valeur`,
  ).run(membreId, propositionId, valeur);

  res.json({ membre_id: membreId, proposition_id: propositionId, valeur });
});