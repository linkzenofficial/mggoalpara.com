import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SCHOOL_CONFIG } from './config/schoolConfig';
import { CmsProvider } from './context/CmsContext';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import NewsPage from './pages/NewsPage';
import StaffPage from './pages/StaffPage';
import GalleryPage from './pages/GalleryPage';
import AdmissionPage from './pages/AdmissionPage';
import AdmissionStatusPage from './pages/AdmissionStatusPage';
import PortalPage from './pages/PortalPage';
import ContactPage from './pages/ContactPage';

export default function App() {
  return (
    <CmsProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path={SCHOOL_CONFIG.urlAlias} element={<HomePage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/staff" element={<StaffPage />} />
            <Route path="/teachers" element={<StaffPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/admission" element={<AdmissionPage />} />
            <Route path="/admission-status" element={<AdmissionStatusPage />} />
            <Route path="/portal" element={<PortalPage defaultTab="admit-card" />} />
            <Route path="/admit-card" element={<PortalPage defaultTab="admit-card" />} />
            <Route path="/marksheet" element={<PortalPage defaultTab="marksheet" />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </CmsProvider>
  );
}
