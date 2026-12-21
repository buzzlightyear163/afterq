import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Sprite from './components/Sprite';
import { WalletProvider } from './hooks/useWallet';
import Home from './pages/Home';

// Docs and the app (with the chart library) load on demand.
const Docs = lazy(() => import('./pages/Docs'));
const AppShell = lazy(() => import('./layouts/AppShell'));

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <WalletProvider>
        <Sprite />
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/docs" element={<Docs />} />
            <Route path="/docs/:slug" element={<Docs />} />
            <Route path="/app" element={<Navigate to="/app/launch" replace />} />
            <Route path="/app/:view" element={<AppShell />} />
            <Route path="/coin/:mint" element={<AppShell />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </WalletProvider>
    </BrowserRouter>
  );
}
