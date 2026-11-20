import { Router } from 'express';
import { ErreurTmdb, lireFilm } from './tmdb.ts';
import { entierPositif } from './verifier.ts';

export const films = Router();

films.get('/:id', async (req, res) => {
  const id = entierPositif(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "L'identifiant du film doit être un entier positif." });
    return;
  }

  try {
    res.json(await lireFilm(id));
  } catch (err) {
    if (err instanceof ErreurTmdb) {
      res.status(err.statut).json({ error: err.message });
      return;
    }
    throw err;
  }
});