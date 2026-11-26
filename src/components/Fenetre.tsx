import { useEffect, useId, useRef, type ReactNode } from 'react';

type Props = { titre: string; onFermer: () => void; children: ReactNode };

export function Fenetre({ titre, onFermer, children }: Props) {
  const fenetre = useRef<HTMLDialogElement>(null);
  const idTitre = useId();

  useEffect(() => {
    const dialogue = fenetre.current;
    if (dialogue && !dialogue.open) dialogue.showModal();
  }, []);

  return (
    <dialog
      ref={fenetre}
      className="fenetre"
      aria-labelledby={idTitre}
      onClose={onFermer}
      onClick={(event) => {
        if (event.target === event.currentTarget) onFermer();
      }}
    >
      <div className="fenetre-contenu">
        <h2 id={idTitre}>{titre}</h2>
        {children}
        <button type="button" className="fenetre-fermer" aria-label="Fermer" onClick={onFermer}>
          ×
        </button>
      </div>
    </dialog>
  );
}
