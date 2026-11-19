import { NavLink, Outlet } from 'react-router';

// Le cadre commun à toutes les pages : en-tête avec le menu, la page, le pied de page.
export function Layout() {
  return (
    <>
      <header className="entete">
        <NavLink to="/" className="marque">
          CinéMatch
        </NavLink>
        <nav className="menu">
          <NavLink to="/" end>
            Recherche
          </NavLink>
          <NavLink to="/soirees">Soirées</NavLink>
        </nav>
      </header>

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
