import { Router } from 'express';
import { rechercherFilms } from './tmdb.ts';

export const recherche = Router();

recherche.get('/', async (req, res) => {
  const titre = req.query.titre;
  if (typeof titre !== 'string' || titre.trim() === '') {
    res.status(400).json({ error: 'Le titre du film est obligatoire.' });
    return;
  }
  res.json(await rechercherFilms(titre.trim()));
});
