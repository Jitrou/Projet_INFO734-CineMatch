function cleMembre(soireeId: string) {
  return `cinematch:soiree:${soireeId}:membre`;
}

export function lireMembreChoisi(soireeId: string) {
  const sauvegarde = localStorage.getItem(cleMembre(soireeId));
  return sauvegarde ? Number(sauvegarde) : null;
}

export function enregistrerMembreChoisi(soireeId: string, membreId: number) {
  localStorage.setItem(cleMembre(soireeId), String(membreId));
}
