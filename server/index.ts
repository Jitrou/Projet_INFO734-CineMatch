import express, { type ErrorRequestHandler } from 'express';
import './db.ts';
import { soirees } from './soirees.ts';
import { films } from './films.ts';
import { recherche } from './recherche.ts';
import { ErreurTmdb } from './tmdb.ts';

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.use((req, _res, next) => {
  if (process.env.VERCEL) {
    const url = new URL(req.url, 'http://localhost');
    const cheminApi = url.searchParams.get('__vercel_path');
    if (cheminApi?.startsWith('/api/')) {
      url.searchParams.delete('__vercel_path');
      req.url = `${cheminApi}${url.search}`;
    }
  }
  next();
});

app.use(express.json());

const erreurCorps: ErrorRequestHandler = (err, _req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    res.status(400).json({ error: "Le contenu envoyé n'est pas du JSON valide." });
    return;
  }
  if (Number.isInteger(err.status) && err.status >= 400 && err.status < 500) {
    res.status(err.status).json({ error: "Le contenu envoyé n'a pas pu être lu." });
    return;
  }
  next(err);
};
app.use(erreurCorps);

app.get('/api/sante', (_req, res) => {
  res.json({ jetonTmdb: process.env.TMDB_TOKEN ? 'présent' : 'absent' });
});
app.use('/api/soirees', soirees);
app.use('/api/films', films);
app.use('/api/recherche', recherche);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Adresse inconnue.' });
});
const erreurServeur: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ErreurTmdb) {
    res.status(err.statut).json({ error: err.message });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Erreur du serveur.' });
};
app.use(erreurServeur);

export default app;
if (!process.env.VERCEL) app.listen(port, () => console.log(`API CinéMatch : http://localhost:${port}/api/sante`));