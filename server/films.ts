import { Router } from 'express';
import { ErreurTmdb, lireFilm } from './tmdb.ts';

export const films = Router();

// GET /api/films/:id : la fiche d'un film, demandée à TMDB.
films.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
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