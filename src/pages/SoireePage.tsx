import { useParams } from 'react-router';

// La page d'une soirée, à l'adresse /soirees/:id (tickets #14, #15, #16).
export function SoireePage() {
  const { id } = useParams();
  return (
    <section>
      <h1>Soirée {id}</h1>
      <p>Les membres, les films proposés et le classement arrivent avec les tickets #14 à #16.</p>
    </section>
  );
}
