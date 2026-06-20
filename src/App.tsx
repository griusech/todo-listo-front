import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import Header from './components/Header/Header';
import { BottomNav } from './components/Header/components/BottomNav';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage/HomePage';
import BusinessDirectory from './components/BusinessDirectory/BusinessDirectory';
import OnboardingPage from './pages/OnboardingPage/OnboardingPage';
import HowItWorksPage from './pages/HowItWorksPage/HowItWorksPage';
import ContactForAccessPage from './pages/ContactForAccessPage/ContactForAccessPage';
import OrderTrackingPage from './pages/OrderTrackingPage/OrderTrackingPage';
import ManagementHubPage from './pages/ManagementHubPage/ManagementHubPage';
import BusinessLoginPage from './pages/BusinessLoginPage/BusinessLoginPage';
import OrderManagementPage from './pages/OrderManagementPage/OrderManagementPage';
import BusinessProfilePage from './pages/BusinessProfilePage/BusinessProfilePage';
import LoginPage from './pages/LoginPage/LoginPage';
import RegisterPage from './pages/RegisterPage/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage/ResetPasswordPage';
import RequestRegistrationPage from './pages/RequestRegistrationPage/RequestRegistrationPage';
import ProfilePage from './pages/ProfilePage/ProfilePage';
import MyOrdersPage from './pages/MyOrdersPage/MyOrdersPage';
import MorePage from './pages/MorePage/MorePage';
import FavoritesPage from './pages/FavoritesPage/FavoritesPage';
import BusinessLayout from './layouts/BusinessLayout/BusinessLayout';
import styles from './App.module.css';

/* ── Layout para la app de cliente (con Header, BottomNav) ── */
function AppLayout() {
  return (
    <>
      <Header />
      <div className={styles.content}>
        <Outlet />
      </div>
      <BottomNav />
    </>
  );
}

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/directorio" element={
                <main className={styles.directory_main}>
                  <BusinessDirectory />
                </main>
              } />
              <Route path="/sumar-comercio" element={<ContactForAccessPage />} />
              <Route path="/como-funciona" element={<HowItWorksPage />} />
              <Route path="/pedido/:token" element={<OrderTrackingPage />} />
              <Route path="/iniciar-sesion" element={<LoginPage />} />
              <Route path="/registrarse" element={<RegisterPage />} />
              <Route path="/recuperar-contrasena" element={<ForgotPasswordPage />} />
              <Route path="/restablecer-contrasena/:token" element={<ResetPasswordPage />} />
              <Route path="/mi-perfil" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
              <Route path="/mis-pedidos" element={<ProtectedRoute><MyOrdersPage /></ProtectedRoute>} />
              <Route path="/favoritos" element={<ProtectedRoute><FavoritesPage /></ProtectedRoute>} />
            </Route>

            {/*
              ── Registro sin Header ni BottomNav ──
            */}
            <Route path="/registro" element={<OnboardingPage />} />
            <Route path="/sumarme" element={<RequestRegistrationPage />} />
            <Route path="/mas" element={<ProtectedRoute><MorePage /></ProtectedRoute>} />

            {/*
              ── Layout separado para /gestionar (comercios) ──
              Sin Header, sin BottomNav, sin nada de la app de cliente
            */}
            <Route element={<BusinessLayout />}>
              <Route path="/gestionar" element={<BusinessLoginPage />} />
              <Route path="/gestionar/:slug" element={<ManagementHubPage />} />
              <Route path="/gestionar/:slug/perfil" element={<BusinessProfilePage />} />
              <Route path="/gestionar/:slug/pedidos" element={<OrderManagementPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
