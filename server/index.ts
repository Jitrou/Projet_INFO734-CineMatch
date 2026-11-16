// Serveur CinéMatch. Lancement : npm run server (Node lit .env grâce à --env-file).
import express, { type ErrorRequestHandler } from 'express';
import './db.ts';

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

// Toute autre adresse /api : 404 en JSON.
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Adresse inconnue.' });
});

app.listen(port, () => console.log(`API CinéMatch : http://localhost:${port}/api/sante`));
