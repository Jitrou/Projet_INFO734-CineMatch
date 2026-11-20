import { Router } from 'express';
import { ErreurTmdb, rechercherFilms } from './tmdb.ts';

export const recherche = Router();

// GET /api/recherche?titre=... : recherche TMDB, depuis le serveur uniquement.
recherche.get('/', async (req, res) => {
  const titreRecu = req.query.titre;
  if (typeof titreRecu !== 'string' || titreRecu.trim() === '') {
    res.status(400).json({ error: 'Le titre du film est obligatoire.' });
    return;
  }

  try {
    res.json(await rechercherFilms(titreRecu.trim()));
  } catch (err) {
    if (err instanceof ErreurTmdb) {
      res.status(err.statut).json({ error: err.message });
      return;
    }
    throw err;
  }
});
