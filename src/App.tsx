import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './theme/ThemeProvider';

// Each route loads its own chunk so the factory reviewer does not pull in the playground bundle.
const HomePage = lazy(() => import('./pages/HomePage'));
const FactoryPage = lazy(() => import('./pages/FactoryPage'));
const FactoryRunsPage = lazy(() => import('./pages/FactoryRunsPage'));
const PlaygroundPage = lazy(() => import('./pages/PlaygroundPage'));

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Suspense fallback={<p role="status" style={{ padding: 24 }}>Loading…</p>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/factory" element={<FactoryPage />} />
            <Route path="/factory/runs" element={<FactoryRunsPage />} />
            <Route path="/playground" element={<PlaygroundPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ThemeProvider>
  );
}
