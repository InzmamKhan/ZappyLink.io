import { Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './controllers/useAuth.jsx';
import { useHeartbeat } from './controllers/useHeartbeat';
import { Header } from './views/components/Header';
import { AllLinksPage } from './views/pages/AllLinksPage';
import { AuthPage } from './views/pages/AuthPage';
import { HomePage } from './views/pages/HomePage';
import { RedirectPage } from './views/pages/RedirectPage';

function AppShell() {
  const { account, signOut } = useAuth();
  const heartbeatStatus = useHeartbeat();

  return (
    <>
      <Header account={account} heartbeatStatus={heartbeatStatus} onSignOut={signOut} />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/links" element={<AllLinksPage />} />
        <Route path="/:code" element={<RedirectPage />} />
      </Routes>

      <footer className="site-footer">
        <span>ZappyLink.io — Modular URL Shortener</span>
        <span>React · Spring Boot · Caffeine Rate Limiter · PostgreSQL</span>
      </footer>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
