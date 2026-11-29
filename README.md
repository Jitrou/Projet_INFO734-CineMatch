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

Ajout de l'évènement à Google Calendar via un bouton sur la soirée.

## Règle d'égalité

Chaque « oui » vaut +1, chaque « non » −1, « déjà vu » 0. Le film avec le plus de points est le film du soir.
À points égaux, le film qui a le plus de « oui » passe devant ; s'il y a encore égalité, le film proposé le plus tôt.

## En ligne

-https://projet-info-734-cine-match.vercel.app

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

PELISSE Brewen
DOMBES Guillem
PAUMARD Yann-Aël
ELJANATI Elmehdi

---

Ce produit utilise l'API TMDB mais n'est ni approuvé ni certifié par [TMDB](https://www.themoviedb.org/).
