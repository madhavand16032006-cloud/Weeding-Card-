import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { AiHelpWidget } from './components/AiHelpWidget.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { testConnection } from './lib/firebase.ts';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import { AuthPage } from './pages/AuthPage.tsx';
import { CheckoutPreviewPage } from './pages/CheckoutPreviewPage.tsx';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage.tsx';
import { EditorPage } from './pages/EditorPage.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { LegalPage } from './pages/LegalPage.tsx';
import { MarketplacePage } from './pages/MarketplacePage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';
import { PricingPage } from './pages/PricingPage.tsx';
import { PublicInvitationPage } from './pages/PublicInvitationPage.tsx';
import { RsvpDashboardPage } from './pages/RsvpDashboardPage.tsx';
import { ShareLinkQrPage } from './pages/ShareLinkQrPage.tsx';
import { TemplatePreviewPage } from './pages/TemplatePreviewPage.tsx';

function AdminShortcutListener() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!event.ctrlKey || event.altKey || event.shiftKey || event.metaKey) return;
      if (event.key.toLowerCase() !== 'm') return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      event.preventDefault();
      navigate('/admin');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  return null;
}

export default function App() {
  useEffect(() => {
    void testConnection();
  }, []);

  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <AdminShortcutListener />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/templates" element={<MarketplacePage />} />
            <Route path="/templates/:slug" element={<TemplatePreviewPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/dashboard" element={<CustomerDashboardPage />} />
            <Route path="/editor/:id" element={<EditorPage />} />
            <Route path="/checkout/:id" element={<CheckoutPreviewPage />} />
            <Route path="/share/:id" element={<ShareLinkQrPage />} />
            <Route path="/rsvp/:id" element={<RsvpDashboardPage />} />
            <Route path="/invite/:slug" element={<PublicInvitationPage />} />
            <Route path="/terms" element={<LegalPage type="terms" />} />
            <Route path="/privacy" element={<LegalPage type="privacy" />} />
            <Route path="/refund-policy" element={<LegalPage type="refund" />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          <AiHelpWidget />
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
