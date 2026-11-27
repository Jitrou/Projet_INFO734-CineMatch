import type { Soiree } from '../api/soirees';
import { lienGoogleCalendar } from '../googleCalendar';

type Props = { soiree: Soiree };

export function BoutonGoogleCalendar({ soiree }: Props) {
  return (
    <a
      className="bouton-secondaire bouton-calendrier"
      href={lienGoogleCalendar(soiree)}
      target="_blank"
      rel="noopener noreferrer"
    >
      Ajouter à Google Calendar
    </a>
  );
}