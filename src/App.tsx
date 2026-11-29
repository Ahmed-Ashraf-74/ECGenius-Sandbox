import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "./layouts/MainLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import ProtectedRoute from "./components/common/ProtectedRoute";
import GlobalErrorBoundary from "./components/common/GlobalErrorBoundary";

const DoctorDashboard = lazy(() => import("./pages/doctor/DoctorDashboard"));
const StartExaminationPage = lazy(() => import("./pages/doctor/StartExaminationPage"));
const ExaminationsPage = lazy(() => import("./pages/doctor/ExaminationsPage"));
const ExaminationDetailPage = lazy(() => import("./pages/doctor/ExaminationDetailPage"));
const PatientsPage = lazy(() => import("./pages/doctor/PatientsPage"));
const PatientProfilePage = lazy(() => import("./pages/doctor/PatientProfilePage"));
const ReportsPage = lazy(() => import("./pages/doctor/ReportsPage"));
const ConsultationsPage = lazy(() => import("./pages/doctor/ConsultationsPage"));
const NotificationsPage = lazy(() => import("./pages/doctor/NotificationsPage"));
const DoctorSettingsPage = lazy(() => import("./pages/doctor/DoctorSettingsPage"));
const PatientDashboard = lazy(() => import("./pages/patient/PatientDashboard"));
const PatientConsultationsPage = lazy(() => import("./pages/patient/PatientConsultationsPage"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));

function RouteFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-3 border-[var(--color-brand-blue)] border-t-transparent animate-spin" />
    </div>
  );
}

export default function App() {
  return (
    <GlobalErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<HomePage />} />
            </Route>

            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route element={<DashboardLayout />}>
              <Route element={<ProtectedRoute allowedRoles={["patient"]} />}>
                <Route path="/patient" element={<PatientDashboard />} />
                <Route
                  path="/patient/consultations"
                  element={<PatientConsultationsPage />}
                />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={["doctor"]} />}>
                <Route path="/doctor" element={<DoctorDashboard />} />
                <Route
                  path="/doctor/start-exam"
                  element={<StartExaminationPage />}
                />
                <Route path="/doctor/examinations" element={<ExaminationsPage />} />
                <Route
                  path="/doctor/examinations/:examinationId"
                  element={<ExaminationDetailPage />}
                />
                <Route path="/doctor/patients" element={<PatientsPage />} />
                <Route
                  path="/doctor/patients/:patientId"
                  element={<PatientProfilePage />}
                />
                <Route path="/doctor/reports" element={<ReportsPage />} />
                <Route
                  path="/doctor/consultations"
                  element={<ConsultationsPage />}
                />
                <Route
                  path="/doctor/notifications"
                  element={<NotificationsPage />}
                />
                <Route path="/doctor/settings" element={<DoctorSettingsPage />} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                <Route path="/admin" element={<AdminDashboard />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </GlobalErrorBoundary>
  );
}
