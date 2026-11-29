import { Router } from 'express';
import type { Row } from '@libsql/client';
import { db } from './db.ts';
import { lireFilm } from './tmdb.ts';
import { entierPositif } from './verifier.ts';

export const soirees = Router();

const listerAVenir =
  "SELECT id, nom, date FROM soirees WHERE date >= date('now', 'localtime') ORDER BY date, id";
const listerPassees =
  "SELECT id, nom, date FROM soirees WHERE date < date('now', 'localtime') ORDER BY date DESC, id DESC";
const lireMembres = 'SELECT id, prenom FROM membres WHERE soiree_id = ? ORDER BY id';
const lireClassement = `SELECT p.id, p.membre_id, p.tmdb_id, p.titre, p.annee, p.affiche, p.duree,
          SUM(CASE v.valeur WHEN 'oui' THEN 1 WHEN 'non' THEN -1 ELSE 0 END) AS score,
          COUNT(CASE WHEN v.valeur = 'oui' THEN 1 END) AS nb_oui
   FROM propositions p
   LEFT JOIN votes v ON v.proposition_id = p.id
   WHERE p.soiree_id = ?
   GROUP BY p.id
   ORDER BY score DESC, nb_oui DESC, p.id ASC`;
const lireVotes = `SELECT v.membre_id, m.prenom, v.valeur
   FROM votes v JOIN membres m ON m.id = v.membre_id
   WHERE v.proposition_id = ?
   ORDER BY m.id`;
const lirePropositionDeLaSoiree =
  'SELECT membre_id FROM propositions WHERE id = ? AND soiree_id = ?';

type SoireeValide = { nom: string; date: string; membres: string[] };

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

function dateExiste(texte: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texte)) return false;
  const d = new Date(texte + 'T00:00:00Z');
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === texte;
}

soirees.post('/', async (req, res) => {
  const resultat = verifierSoiree(req.body);
  if (typeof resultat === 'string') {
    res.status(400).json({ error: resultat });
    return;
  }
  const { nom, date, membres } = resultat;

  const tx = await db.transaction('write');
  try {
    const { lastInsertRowid } = await tx.execute({
      sql: 'INSERT INTO soirees (nom, date) VALUES (?, ?)',
      args: [nom, date],
    });
    if (lastInsertRowid === undefined) throw new Error("L'identifiant de la soirée créée est manquant.");

    const soireeId = Number(lastInsertRowid);
    const membresCrees = [];
    for (const prenom of membres) {
      const resultatMembre = await tx.execute({
        sql: 'INSERT INTO membres (soiree_id, prenom) VALUES (?, ?)',
        args: [lastInsertRowid, prenom],
      });
      if (resultatMembre.lastInsertRowid === undefined) {
        throw new Error("L'identifiant du membre créé est manquant.");
      }
      membresCrees.push({ id: Number(resultatMembre.lastInsertRowid), prenom });
    }

    await tx.commit();
    res.status(201).json({ id: soireeId, nom, date, membres: membresCrees });
  } catch (err) {
    await tx.rollback();
    throw err;
  }
});

async function avecMembres(sql: string) {
  const resultat = await db.execute(sql);
  return Promise.all(
    resultat.rows.map(async (soiree: Row) => ({
      ...soiree,
      membres: (await db.execute({ sql: lireMembres, args: [soiree.id] })).rows,
    })),
  );
}

soirees.get('/', async (_req, res) => {
  const [aVenir, passees] = await Promise.all([avecMembres(listerAVenir), avecMembres(listerPassees)]);
  res.json({ aVenir, passees });
});

soirees.get('/:id', async (req, res) => {
  const id = entierPositif(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "L'identifiant de la soirée doit être un entier positif." });
    return;
  }

  const resultatSoiree = await db.execute({
    sql: 'SELECT id, nom, date FROM soirees WHERE id = ?',
    args: [id],
  });
  const soiree = resultatSoiree.rows[0];
  if (!soiree) {
    res.status(404).json({ error: "Cette soirée n'existe pas." });
    return;
  }

  const [membres, resultatPropositions] = await Promise.all([
    db.execute({ sql: lireMembres, args: [id] }),
    db.execute({ sql: lireClassement, args: [id] }),
  ]);
  const propositions = await Promise.all(
    resultatPropositions.rows.map(async (proposition: Row) => ({
      ...proposition,
      votes: (await db.execute({ sql: lireVotes, args: [proposition.id] })).rows,
    })),
  );
  res.json({ ...soiree, membres: membres.rows, propositions });
});

soirees.delete('/:id', async (req, res) => {
  const id = entierPositif(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "L'identifiant de la soirée doit être un entier positif." });
    return;
  }

  const resultat = await db.batch(
    [
      {
        sql: 'DELETE FROM votes WHERE proposition_id IN (SELECT id FROM propositions WHERE soiree_id = ?)',
        args: [id],
      },
      { sql: 'DELETE FROM propositions WHERE soiree_id = ?', args: [id] },
      { sql: 'DELETE FROM membres WHERE soiree_id = ?', args: [id] },
      { sql: 'DELETE FROM soirees WHERE id = ?', args: [id] },
    ],
    'write',
  );
  if (resultat[3].rowsAffected === 0) {
    res.status(404).json({ error: "Cette soirée n'existe pas." });
    return;
  }
  res.status(204).end();
});

soirees.post('/:id/propositions', async (req, res) => {
  const soireeId = entierPositif(req.params.id);
  const membreId = entierPositif(req.body?.membreId);
  const tmdbId = entierPositif(req.body?.tmdbId);
  if (soireeId === null || membreId === null || tmdbId === null) {
    res.status(400).json({ error: 'soirée, membreId et tmdbId doivent être des entiers positifs.' });
    return;
  }

  const resultatSoiree = await db.execute({
    sql: 'SELECT id FROM soirees WHERE id = ?',
    args: [soireeId],
  });
  if (resultatSoiree.rows.length === 0) {
    res.status(404).json({ error: "Cette soirée n'existe pas." });
    return;
  }
  const resultatMembre = await db.execute({
    sql: 'SELECT 1 FROM membres WHERE id = ? AND soiree_id = ?',
    args: [membreId, soireeId],
  });
  if (resultatMembre.rows.length === 0) {
    res.status(400).json({ error: 'Ce membre ne fait pas partie de cette soirée.' });
    return;
  }
  const resultatFilmDejaPropose = await db.execute({
    sql: 'SELECT 1 FROM propositions WHERE soiree_id = ? AND tmdb_id = ?',
    args: [soireeId, tmdbId],
  });
  if (resultatFilmDejaPropose.rows.length > 0) {
    res.status(409).json({ error: 'Ce film est déjà proposé.' });
    return;
  }

  const film = await lireFilm(tmdbId);
  const resultatPropositionMembre = await db.execute({
    sql: 'SELECT 1 FROM propositions WHERE soiree_id = ? AND membre_id = ?',
    args: [soireeId, membreId],
  });
  if (resultatPropositionMembre.rows.length > 0) {
    res.status(409).json({ error: 'Tu as déjà proposé un film, retire-le pour en proposer un autre.' });
    return;
  }

  const resultat = await db.execute({
    sql: `INSERT INTO propositions (soiree_id, membre_id, tmdb_id, titre, annee, affiche, duree)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (soiree_id, tmdb_id) DO NOTHING`,
    args: [soireeId, membreId, tmdbId, film.titre, film.annee, film.affiche, film.duree],
  });

  if (resultat.rowsAffected === 0) {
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
    duree: film.duree,
  });
});

soirees.delete('/:id/propositions/:propositionId', async (req, res) => {
  const soireeId = entierPositif(req.params.id);
  const propositionId = entierPositif(req.params.propositionId);
  const membreId = entierPositif(req.body?.membreId);
  if (soireeId === null || propositionId === null || membreId === null) {
    res.status(400).json({ error: 'soirée, proposition et membreId doivent être des entiers positifs.' });
    return;
  }

  const resultatProposition = await db.execute({
    sql: lirePropositionDeLaSoiree,
    args: [propositionId, soireeId],
  });
  const proposition = resultatProposition.rows[0];
  if (!proposition) {
    res.status(404).json({ error: "Cette proposition n'existe pas." });
    return;
  }
  if (proposition.membre_id !== membreId) {
    res.status(403).json({ error: 'Tu ne peux retirer que tes propres propositions.' });
    return;
  }

  await db.batch(
    [
      { sql: 'DELETE FROM votes WHERE proposition_id = ?', args: [propositionId] },
      { sql: 'DELETE FROM propositions WHERE id = ?', args: [propositionId] },
    ],
    'write',
  );
  res.status(204).end();
});

const VALEURS_DE_VOTE = ['oui', 'non', 'vu'];

soirees.put('/:id/propositions/:propositionId/vote', async (req, res) => {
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

  const resultatProposition = await db.execute({
    sql: lirePropositionDeLaSoiree,
    args: [propositionId, soireeId],
  });
  if (resultatProposition.rows.length === 0) {
    res.status(404).json({ error: "Cette proposition n'existe pas." });
    return;
  }
  const resultatMembre = await db.execute({
    sql: 'SELECT 1 FROM membres WHERE id = ? AND soiree_id = ?',
    args: [membreId, soireeId],
  });
  if (resultatMembre.rows.length === 0) {
    res.status(400).json({ error: 'Ce membre ne fait pas partie de cette soirée.' });
    return;
  }

  await db.execute({
    sql: `INSERT INTO votes (membre_id, proposition_id, valeur) VALUES (?, ?, ?)
      ON CONFLICT (membre_id, proposition_id) DO UPDATE SET valeur = excluded.valeur`,
    args: [membreId, propositionId, valeur],
  });
  res.json({ membre_id: membreId, proposition_id: propositionId, valeur });
});
