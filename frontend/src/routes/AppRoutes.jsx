import { Navigate, Route, Routes } from 'react-router-dom';
import { ROLES } from '../utils/constants';
import ProtectedRoute from './ProtectedRoute';
import RoleBasedRoute from './RoleBasedRoute';
import MainLayout from '../components/layout/MainLayout';

import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import DashboardPage from '../pages/DashboardPage';
import CompaniesPage from '../pages/CompaniesPage';
import CompanyDetailsPage from '../pages/CompanyDetailsPage';
import ContactsPage from '../pages/ContactsPage';
import LeadsPage from '../pages/LeadsPage';
import LeadDetailsPage from '../pages/LeadDetailsPage';
import CampaignsPage from '../pages/CampaignsPage';
import CampaignDetailsPage from '../pages/CampaignDetailsPage';
import TasksPage from '../pages/TasksPage';
import NotificationsPage from '../pages/NotificationsPage';
import UsersPage from '../pages/UsersPage';
import ProfilePage from '../pages/ProfilePage';
import ChangePasswordPage from '../pages/ChangePasswordPage';
import UnauthorizedPage from '../pages/UnauthorizedPage';
import NotFoundPage from '../pages/NotFoundPage';

import DemoLayout from '../pages/demo/DemoLayout';
import DemoHomePage from '../pages/demo/DemoHomePage';
import DemoProductPage from '../pages/demo/DemoProductPage';
import DemoPricingPage from '../pages/demo/DemoPricingPage';
import DemoAboutPage from '../pages/demo/DemoAboutPage';
import DemoContactPage from '../pages/demo/DemoContactPage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* Separate Demonstration Jewellery ERP Website */}
      <Route path="/demo" element={<DemoLayout />}>
        <Route index element={<DemoHomePage />} />
        <Route path="product" element={<DemoProductPage />} />
        <Route path="pricing" element={<DemoPricingPage />} />
        <Route path="about" element={<DemoAboutPage />} />
        <Route path="contact" element={<DemoContactPage />} />
      </Route>

      {/* Protected Workspace Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/companies/:id" element={<CompanyDetailsPage />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="/campaigns" element={<CampaignsPage />} />
          <Route path="/campaigns/:id" element={<CampaignDetailsPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/change-password" element={<ChangePasswordPage />} />

          {/* Leads & Tasks strictly for Admin, Sales Manager & Sales Representative */}
          <Route
            element={
              <RoleBasedRoute
                allowedRoles={[ROLES.ADMIN, ROLES.SALES_MANAGER, ROLES.SALES_REP]}
              />
            }
          >
            <Route path="/leads" element={<LeadsPage />} />
            <Route path="/leads/:id" element={<LeadDetailsPage />} />
            <Route path="/tasks" element={<TasksPage />} />
          </Route>

          {/* Users governance for Admin & Sales Manager */}
          <Route
            element={<RoleBasedRoute allowedRoles={[ROLES.ADMIN, ROLES.SALES_MANAGER]} />}
          >
            <Route path="/users" element={<UsersPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
