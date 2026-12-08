import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleBasedRoute } from './RoleBasedRoute';
import { ApplicationLayout } from '../components/layout/ApplicationLayout';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { DashboardPage } from '../pages/DashboardPage';
import { CompaniesPage } from '../pages/CompaniesPage';
import { CompanyDetailsPage } from '../pages/CompanyDetailsPage';
import { ContactsPage } from '../pages/ContactsPage';
import { LeadsPage } from '../pages/LeadsPage';
import { LeadDetailsPage } from '../pages/LeadDetailsPage';
import { CampaignsPage } from '../pages/CampaignsPage';
import { CampaignDetailsPage } from '../pages/CampaignDetailsPage';
import { ProfilePage } from '../pages/ProfilePage';
import { ChangePasswordPage } from '../pages/ChangePasswordPage';
import { UsersPage } from '../pages/UsersPage';
import { DemoWebsiteLayout } from '../pages/demo/DemoWebsiteLayout';
import { DemoHomePage } from '../pages/demo/DemoHomePage';
import { DemoProductPage } from '../pages/demo/DemoProductPage';
import { DemoPricingPage } from '../pages/demo/DemoPricingPage';
import { DemoAboutPage } from '../pages/demo/DemoAboutPage';
import { DemoContactPage } from '../pages/demo/DemoContactPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { USER_ROLES } from '../utils/constants';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route path="/demo" element={<DemoWebsiteLayout />}>
        <Route index element={<DemoHomePage />} />
        <Route path="product" element={<DemoProductPage />} />
        <Route path="pricing" element={<DemoPricingPage />} />
        <Route path="about" element={<DemoAboutPage />} />
        <Route path="contact" element={<DemoContactPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<ApplicationLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/companies/:id" element={<CompanyDetailsPage />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="/leads" element={<LeadsPage />} />
          <Route path="/leads/:id" element={<LeadDetailsPage />} />
          <Route path="/campaigns" element={<CampaignsPage />} />
          <Route path="/campaigns/:id" element={<CampaignDetailsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/change-password" element={<ChangePasswordPage />} />

          <Route
            element={
              <RoleBasedRoute
                allowedRoles={[USER_ROLES.ADMIN, USER_ROLES.SALES_MANAGER]}
              />
            }
          >
            <Route path="/users" element={<UsersPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
