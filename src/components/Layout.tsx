import type { CSSProperties } from 'react';
import { NavLink, Outlet } from 'react-router';
import { PotPopcorn } from './PotPopcorn';

const AMPOULES = Array.from({ length: 36 }, (_, i) => i);
const GRAINS = [
  { x: -46, h: 34, r: -160 },
  { x: -18, h: 48, r: 120 },
  { x: 12, h: 40, r: -90 },
  { x: 38, h: 52, r: 200 },
  { x: 64, h: 30, r: -220 },
];

function Ampoules() {
  return (
    <div className="ampoules" aria-hidden="true">
      {AMPOULES.map((i) => (
        <span key={i} style={{ '--i': i } as CSSProperties} />
      ))}
    </div>
  );
}

export function Layout() {
  return (
    <>
      <header className="fronton">
        <Ampoules />
        <div className="fronton-contenu">
          <NavLink to="/" className="marque">
            <PotPopcorn />
            <span className="marque-nom">CinéMatch</span>
            <span className="grains" aria-hidden="true">
              {GRAINS.map((g, i) => (
                <span
                  key={i}
                  style={{ '--x': `${g.x}px`, '--h': `${g.h}px`, '--r': `${g.r}deg`, '--i': i } as CSSProperties}
                />
              ))}
            </span>
          </NavLink>
          <nav className="menu">
            <NavLink to="/" end>
              Recherche
            </NavLink>
            <NavLink to="/soirees">Soirées</NavLink>
          </nav>
        </div>
        <Ampoules />
      </header>
      <div className="seau" aria-hidden="true" />

      <main>
        <Outlet />
      </main>

      <footer className="pied">
        <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer">
          <img src="/tmdb-logo.svg" alt="TMDB" className="logo-tmdb" />
        </a>
        <p>This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
      </footer>
    </>
  );
}
