import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { Notifications } from './components/common/Notifications';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { Dashboard } from './pages/dashboard/Dashboard';
import { ContentCreator } from './pages/content/ContentCreator';
import { AccountManager } from './pages/social/AccountManager';
import { AgentDashboard } from './pages/agents/AgentDashboard';
import { CampaignList } from './pages/campaigns/CampaignList';
import { AnalyticsDashboard } from './pages/analytics/AnalyticsDashboard';
import { Settings } from './pages/settings/Settings';

function App() {
  return (
    <BrowserRouter>
      <Notifications />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/" element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="content" element={<ContentCreator />} />
          <Route path="prompts" element={<ContentCreator />} />
          <Route path="calendar" element={<ContentCreator />} />
          <Route path="social" element={<AccountManager />} />
          <Route path="inbox" element={<AccountManager />} />
          <Route path="agents" element={<AgentDashboard />} />
          <Route path="campaigns" element={<CampaignList />} />
          <Route path="analytics" element={<AnalyticsDashboard />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
