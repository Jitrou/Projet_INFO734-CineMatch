# CinéMatch

Quatre amis veulent regarder un film ce soir. L'un crée la soirée, chacun propose des films trouvés sur TMDB, chacun vote, et l'application classe les films : le premier est le film du soir.

## Lancer le projet

Prérequis : Node 22.18 ou plus. Copier `.env.example` en `.env` et y mettre le jeton TMDB.

```bash
npm install
npm run server
npm run dev
```

`npm run server` lance l'API sur http://localhost:3000, `npm run dev` lance la page sur http://localhost:5173 (dans un second terminal).

## Notre idée en plus

_À compléter._

## Règle d'égalité

_À compléter : comment on départage deux films à égalité._

## En ligne

_Adresse publique à compléter._

## Structure

```
server/          API Express (TMDB, base de données)
src/
  api/           appels au serveur depuis la page
  components/    composants React réutilisables
  pages/         pages de l'application
  App.tsx        composant racine
  main.tsx       point d'entrée
```

## Équipe

_Noms à compléter._

---

Ce produit utilise l'API TMDB mais n'est ni approuvé ni certifié par [TMDB](https://www.themoviedb.org/).
