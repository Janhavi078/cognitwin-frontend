import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { RequireAuth } from './components/RouteGuards';
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import AssessHub from './pages/assess/AssessHub';
import AssessRunner from './pages/assess/AssessRunner';
import Insights from './pages/Insights';
import History from './pages/History';
import ClinicianList from './pages/clinician/ClinicianList';
import PatientDetail from './pages/clinician/PatientDetail';
import SettingsPage from './pages/Settings';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/auth" element={<Auth />} />

      <Route element={<RequireAuth />}>
        <Route path="/onboarding" element={<Onboarding />} />
      </Route>

      <Route element={<RequireAuth role="patient" />}>
        <Route element={<AppShell />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/assess" element={<AssessHub />} />
          <Route path="/assess/:modality" element={<AssessRunner />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/history" element={<History />} />
        </Route>
      </Route>

      <Route element={<RequireAuth role="clinician" />}>
        <Route element={<AppShell />}>
          <Route path="/clinician" element={<ClinicianList />} />
          <Route path="/clinician/:id" element={<PatientDetail />} />
        </Route>
      </Route>

      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
