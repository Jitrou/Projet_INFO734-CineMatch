import { Router } from 'express';
import { lireFilm, lireFilmsPopulaires } from './tmdb.ts';
import { entierPositif } from './verifier.ts';

export const films = Router();

films.get('/populaires', async (_req, res) => {
  res.json(await lireFilmsPopulaires());
});

films.get('/:id', async (req, res) => {
  const id = entierPositif(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "L'identifiant du film doit être un entier positif." });
    return;
  }
  res.json(await lireFilm(id));
});
