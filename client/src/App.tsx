import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute, { getDashboardPath } from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardLayout from './pages/DashboardLayout';
import {
  AdminDashboard,
  CollegeDashboard,
  CompanyDashboard,
  CandidateDashboard,
} from './pages/Dashboards';
import CompanyJobsPage from './pages/company/CompanyJobsPage';
import CompanyNewJobPage from './pages/company/CompanyNewJobPage';
import CompanyApplicantsPage from './pages/company/CompanyApplicantsPage';
import CompanyShortlistPage from './pages/company/CompanyShortlistPage';
import CollegeDrivesPage from './pages/college/CollegeDrivesPage';
import CollegeNewDrivePage from './pages/college/CollegeNewDrivePage';
import CollegeDriveUploadPage from './pages/college/CollegeDriveUploadPage';
import PublicApplyPage from './pages/PublicApplyPage';
import CandidateApplicationsPage from './pages/candidate/CandidateApplicationsPage';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route path="/apply/:slug" element={<PublicApplyPage />} />

          <Route
            path="/admin/*"
            element={
              <ProtectedRoute allowedRoles={['super_admin']}>
                <DashboardLayout>
                  <Routes>
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                  </Routes>
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/college/*"
            element={
              <ProtectedRoute allowedRoles={['college_admin']}>
                <DashboardLayout>
                  <Routes>
                    <Route path="dashboard" element={<CollegeDashboard />} />
                    <Route path="drives" element={<CollegeDrivesPage />} />
                    <Route path="drives/new" element={<CollegeNewDrivePage />} />
                    <Route path="drives/:id/upload" element={<CollegeDriveUploadPage />} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                  </Routes>
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/company/*"
            element={
              <ProtectedRoute allowedRoles={['company_hr']}>
                <DashboardLayout>
                  <Routes>
                    <Route path="dashboard" element={<CompanyDashboard />} />
                    <Route path="jobs" element={<CompanyJobsPage />} />
                    <Route path="jobs/new" element={<CompanyNewJobPage />} />
                    <Route path="applicants" element={<CompanyApplicantsPage />} />
                    <Route path="shortlist" element={<CompanyShortlistPage />} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                  </Routes>
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/candidate/*"
            element={
              <ProtectedRoute allowedRoles={['candidate']}>
                <DashboardLayout>
                  <Routes>
                    <Route path="dashboard" element={<CandidateDashboard />} />
                    <Route path="applications" element={<CandidateApplicationsPage />} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                  </Routes>
                </DashboardLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="*"
            element={
              <Navigate
                to={getDashboardPath(
                  (() => {
                    try {
                      const raw = localStorage.getItem('user');
                      if (!raw) return '';
                      const parsed = JSON.parse(raw);
                      return parsed.role || '';
                    } catch {
                      return '';
                    }
                  })(),
                )}
                replace
              />
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
