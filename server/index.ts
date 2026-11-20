// Serveur CinéMatch. Lancement : npm run server (Node lit .env grâce à --env-file).
import express, { type ErrorRequestHandler } from 'express';
import './db.ts';
import { soirees } from './soirees.ts';
import { films } from './films.ts';
import { recherche } from './recherche.ts';

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.use(express.json());

// Corps de requête qui n'est pas du JSON valide : 400 en JSON.
const invalidJson: ErrorRequestHandler = (_err, _req, res, _next) => {
  res.status(400).json({ error: "Le contenu envoyé n'est pas du JSON valide." });
};
app.use(invalidJson);

// Dit si le jeton TMDB est chargé, sans jamais le montrer.
app.get('/api/sante', (_req, res) => {
  res.json({ jetonTmdb: process.env.TMDB_TOKEN ? 'présent' : 'absent' });
});
// Les routes des soirées, rangées dans server/soirees.ts.
app.use('/api/soirees', soirees);
app.use('/api/films', films);
app.use('/api/recherche', recherche);

// Toute autre adresse /api : 404 en JSON.
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Adresse inconnue.' });
});
// Erreur imprévue dans une route : 500 en JSON, et le détail dans le terminal.
const erreurServeur: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur du serveur.' });
};
app.use(erreurServeur);
app.listen(port, () => console.log(`API CinéMatch : http://localhost:${port}/api/sante`));
