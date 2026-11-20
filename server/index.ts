import express, { type ErrorRequestHandler } from 'express';
import './db.ts';
import { soirees } from './soirees.ts';
import { films } from './films.ts';
import { ErreurTmdb } from './tmdb.ts';

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.use(express.json());

const invalidJson: ErrorRequestHandler = (_err, _req, res, _next) => {
  res.status(400).json({ error: "Le contenu envoyé n'est pas du JSON valide." });
};
app.use(invalidJson);

app.get('/api/sante', (_req, res) => {
  res.json({ jetonTmdb: process.env.TMDB_TOKEN ? 'présent' : 'absent' });
});
app.use('/api/soirees', soirees);
app.use('/api/films', films);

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
app.listen(port, () => console.log(`API CinéMatch : http://localhost:${port}/api/sante`));
