import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { Layout } from './components/layout/Layout.tsx';
import { Notifications } from './common/components/Notifications.tsx';
import { Home } from './pages/Home.tsx';
import { Errors } from './pages/Errors.tsx';
import { Settings } from './pages/settings/Settings.tsx';
import { GitHubCallback } from './pages/settings/GitHubCallback.tsx';
import { TaskHistory } from './pages/tasks/TaskHistory.tsx';
import { TaskDetail } from './pages/tasks/TaskDetail.tsx';
import { Operations } from './pages/Operations.tsx';

function App() {
  return (
    <BrowserRouter>
      <Notifications />
      <Routes>
        {/* OAuth callback — no layout, minimal page for popup */}
        <Route path="/settings/github/callback" element={<GitHubCallback />} />

        {/* All other routes with layout */}
        <Route path="*" element={
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/reports" element={<Navigate to="/tasks" replace />} />
              <Route path="/tasks" element={<TaskHistory />} />
              <Route path="/tasks/:taskId" element={<TaskDetail />} />
              <Route path="/operations" element={<Operations />} />
              <Route path="/errors" element={<Errors />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/agents" element={<Navigate to="/settings" replace />} />
              <Route path="/integrations" element={<Navigate to="/settings" replace />} />
            </Routes>
          </Layout>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
