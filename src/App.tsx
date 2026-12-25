import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext.tsx';
import { GalleryProvider } from './context/GalleryContext.tsx';
import { PreferencesProvider } from './context/PreferencesContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { ToastHost } from './components/ToastHost.tsx';
import { ArtworkCarousel3D } from './components/ArtworkCarousel3D.tsx';
import { AuthGuard } from './components/AuthGuard.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ArtistsPage } from './pages/ArtistsPage.tsx';
import { ArtistDetailPage } from './pages/ArtistDetailPage.tsx';
import { CollectionsPage } from './pages/CollectionsPage.tsx';
import { CollectionDetailPage } from './pages/CollectionDetailPage.tsx';
import { ArchivesPage } from './pages/ArchivesPage.tsx';
import { ShopPage } from './pages/ShopPage.tsx';
import { CartPage } from './pages/CartPage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { AuthPage } from './pages/AuthPage.tsx';
import { ProfilePage } from './pages/ProfilePage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';
import { GalleryPage } from './pages/GalleryPage.tsx';

function AppShell() {
  const { pathname } = useLocation();
  const hideFooter = pathname.startsWith('/admin') || pathname === '/gallery';

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/collections" element={<CollectionsPage />} />
          <Route path="/collections/:id" element={<CollectionDetailPage />} />
          <Route path="/artists" element={<ArtistsPage />} />
          <Route path="/artists/:id" element={<ArtistDetailPage />} />
          <Route path="/archives" element={<ArchivesPage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route
            path="/profile"
            element={
              <AuthGuard>
                <ProfilePage />
              </AuthGuard>
            }
          />
          <Route
            path="/admin"
            element={
              <AuthGuard roles={['ADMIN']}>
                <AdminDashboardPage />
              </AuthGuard>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!hideFooter && <Footer />}
      <ArtworkCarousel3D />
      <ToastHost />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PreferencesProvider>
        <BrowserRouter>
          <AuthProvider>
            <GalleryProvider>
              <AppShell />
            </GalleryProvider>
          </AuthProvider>
        </BrowserRouter>
      </PreferencesProvider>
    </MotionConfig>
  );
}
