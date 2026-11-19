import { BrowserRouter, Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { FilmPage } from './pages/FilmPage';
import { PageIntrouvable } from './pages/PageIntrouvable';
import { RecherchePage } from './pages/RecherchePage';
import { SoireePage } from './pages/SoireePage';
import { SoireesPage } from './pages/SoireesPage';

// Chaque adresse affiche sa page, à l'intérieur du cadre commun (Layout).
export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<RecherchePage />} />
          <Route path="films/:id" element={<FilmPage />} />
          <Route path="soirees" element={<SoireesPage />} />
          <Route path="soirees/:id" element={<SoireePage />} />
          <Route path="*" element={<PageIntrouvable />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
