import { useParams } from 'react-router';

// La fiche d'un film, à l'adresse /films/:id (ticket #8).
export function FilmPage() {
  const { id } = useParams();
  return (
    <section>
      <h1>Fiche du film {id}</h1>
      <p>La fiche arrive avec le ticket #8.</p>
    </section>
  );
}
