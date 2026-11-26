import { BrowserRouter, Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { FilmPage } from './pages/FilmPage';
import { PageIntrouvable } from './pages/PageIntrouvable';
import { ProposerPage } from './pages/ProposerPage';
import { RecherchePage } from './pages/RecherchePage';
import { ResultatPage } from './pages/ResultatPage';
import { SoireePage } from './pages/SoireePage';
import { SoireesPage } from './pages/SoireesPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<RecherchePage />} />
          <Route path="films/:id" element={<FilmPage />} />
          <Route path="soirees" element={<SoireesPage />} />
          <Route path="soirees/:id" element={<SoireePage />} />
          <Route path="soirees/:id/proposer" element={<ProposerPage />} />
          <Route path="soirees/:id/resultat" element={<ResultatPage />} />
          <Route path="*" element={<PageIntrouvable />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
