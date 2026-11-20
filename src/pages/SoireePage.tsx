import { useParams } from 'react-router';

export function SoireePage() {
  const { id } = useParams();
  return (
    <section>
      <h1>Soirée {id}</h1>
      <p>Les membres, les films proposés et le classement arrivent avec les tickets #14 à #16.</p>
    </section>
  );
}
