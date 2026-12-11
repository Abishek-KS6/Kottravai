import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { DashboardLayout } from './components/DashboardLayout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import { AnalyticsPage } from './pages/AnalyticsPage'
import { ArtisansPage } from './pages/ArtisansPage'
import { DashboardOverviewPage } from './pages/DashboardOverviewPage'
import { InventoryQualityPage } from './pages/InventoryQualityPage'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { ModulePlaceholderPage } from './pages/ModulePlaceholderPage'
import { OrdersPage } from './pages/OrdersPage'
import { ProductionPage } from './pages/ProductionPage'
import { RawMaterialsPage } from './pages/RawMaterialsPage'
import { RegisterPage } from './pages/RegisterPage'
import { ShopPlaceholderPage } from './pages/ShopPlaceholderPage'
import { UnauthorizedPage } from './pages/UnauthorizedPage'

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/shop" element={<ShopPlaceholderPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          <Route element={<ProtectedRoute allowedRoles={['MANUFACTURER']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<DashboardOverviewPage />} />
              <Route
                path="/raw-materials"
                element={<RawMaterialsPage key="materials" initialTab="materials" />}
              />
              <Route
                path="/suppliers"
                element={<RawMaterialsPage key="suppliers" initialTab="suppliers" />}
              />
              <Route
                path="/purchases"
                element={<RawMaterialsPage key="purchases" initialTab="purchases" />}
              />
              <Route
                path="/dashboard/raw-materials"
                element={<RawMaterialsPage key="dashboard-materials" initialTab="materials" />}
              />
              <Route
                path="/dashboard/production"
                element={<ProductionPage />}
              />
              <Route
                path="/dashboard/inventory"
                element={<InventoryQualityPage />}
              />
              <Route
                path="/dashboard/orders"
                element={<OrdersPage />}
              />
              <Route
                path="/dashboard/artisans"
                element={<ArtisansPage />}
              />
              <Route
                path="/dashboard/analytics"
                element={<AnalyticsPage />}
              />
              <Route
                path="/dashboard/settings"
                element={
                  <ModulePlaceholderPage
                    title="Workshop & Account Settings"
                    phase="Future Phase"
                    description="Configure workshop profile, notification preferences, and ERP defaults."
                  />
                }
              />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
