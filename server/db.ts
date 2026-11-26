import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(process.env.DB_FILE ?? 'cinematch.db');

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS soirees (
    id INTEGER PRIMARY KEY,
    nom TEXT NOT NULL,
    date TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS membres (
    id INTEGER PRIMARY KEY,
    soiree_id INTEGER NOT NULL REFERENCES soirees(id) ON DELETE CASCADE,
    prenom TEXT NOT NULL COLLATE NOCASE,
    UNIQUE (soiree_id, prenom)
  );

  CREATE TABLE IF NOT EXISTS propositions (
    id INTEGER PRIMARY KEY,
    soiree_id INTEGER NOT NULL REFERENCES soirees(id) ON DELETE CASCADE,
    membre_id INTEGER NOT NULL REFERENCES membres(id) ON DELETE CASCADE,
    tmdb_id INTEGER NOT NULL,
    titre TEXT NOT NULL,
    annee INTEGER,
    affiche TEXT,
    duree INTEGER,
    UNIQUE (soiree_id, tmdb_id)
  );

  CREATE TABLE IF NOT EXISTS votes (
    membre_id INTEGER NOT NULL REFERENCES membres(id) ON DELETE CASCADE,
    proposition_id INTEGER NOT NULL REFERENCES propositions(id) ON DELETE CASCADE,
    valeur TEXT NOT NULL CHECK (valeur IN ('oui', 'non', 'vu')),
    PRIMARY KEY (membre_id, proposition_id)
  );
`);

const colonnes = db.prepare("SELECT name FROM pragma_table_info('propositions')").all();
if (!colonnes.some((c) => c.name === 'duree')) {
  db.exec('ALTER TABLE propositions ADD COLUMN duree INTEGER');
}
