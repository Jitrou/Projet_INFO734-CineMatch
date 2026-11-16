import { DatabaseSync } from 'node:sqlite';

export const db = new DatabaseSync(process.env.DB_FILE ?? 'cinematch.db');

db.exec('PRAGMA foreign_keys = ON');
