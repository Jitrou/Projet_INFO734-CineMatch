import { Router } from 'express';
import { ErreurTmdb, lireFilm, lireFilmsPopulaires } from './tmdb.ts';

export const films = Router();

// GET /api/films/populaires : les films populaires TMDB pour la page d'accueil.
films.get('/populaires', async (req, res) => {
  const page = Number(req.query.page ?? 1);
  if (!Number.isInteger(page) || page <= 0) {
    res.status(400).json({ error: 'Le numéro de page doit être un entier positif.' });
    return;
  }

  try {
    res.json(await lireFilmsPopulaires(page));
  } catch (err) {
    if (err instanceof ErreurTmdb) {
      res.status(err.statut).json({ error: err.message });
      return;
    }
    throw err;
  }
});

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