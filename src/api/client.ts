export async function demander<T>(chemin: string, methode = 'GET', corps?: unknown): Promise<T> {
  let reponse: Response;
  try {
    reponse = await fetch('/api' + chemin, {
      method: methode,
      headers: corps === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: corps === undefined ? undefined : JSON.stringify(corps),
    });
  } catch {
    throw new Error('Le serveur ne répond pas, réessaie plus tard.');
  }

  if (reponse.status === 204) return undefined as T;
  const donnees = await reponse.json().catch(() => null);
  if (!reponse.ok) throw new Error(donnees?.error ?? `Erreur ${reponse.status}.`);
  return donnees as T;
}
