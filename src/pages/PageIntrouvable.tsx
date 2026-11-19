import { Link } from 'react-router';

// Toute adresse qui ne correspond à aucune page.
export function PageIntrouvable() {
  return (
    <section>
      <h1>Page introuvable</h1>
      <p>
        Cette adresse ne mène nulle part. <Link to="/">Retour à la recherche</Link>
      </p>
    </section>
  );
}
