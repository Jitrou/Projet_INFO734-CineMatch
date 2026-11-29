import { createClient } from '@libsql/client';

export const db = createClient({
  url: process.env.TURSO_DATABASE_URL || 'file:cinematch.db',
  authToken: process.env.TURSO_AUTH_TOKEN || undefined,
});

await db.executeMultiple(`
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

const colonnes = await db.execute("SELECT name FROM pragma_table_info('propositions')");
if (!colonnes.rows.some((c) => c.name === 'duree')) {
  await db.execute('ALTER TABLE propositions ADD COLUMN duree INTEGER');
}
