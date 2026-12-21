import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { AuthPage } from '../features/auth/AuthPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { PlaceholderPage } from '../features/placeholder/PlaceholderPage';
import { ProfilePage } from '../features/profile/ProfilePage';
import { RecommendationsPage } from '../features/recommendations/RecommendationsPage';
import { AIMentorPage } from '../features/phase3/AIMentorPage';
import { ResourceLibraryPage } from '../features/phase3/ResourceLibraryPage';
import { RoadmapPage } from '../features/phase3/RoadmapPage';
import { ProtectedRoute } from './ProtectedRoute';

function ProtectedShell({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <AppShell>{children}</AppShell>
    </ProtectedRoute>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<AuthPage />} />
      <Route path="/register" element={<AuthPage />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedShell>
            <DashboardPage />
          </ProtectedShell>
        }
      />
      <Route path="/profile" element={<ProtectedShell><ProfilePage /></ProtectedShell>} />
      <Route path="/recommendations" element={<ProtectedShell><RecommendationsPage /></ProtectedShell>} />
      <Route path="/roadmap" element={<ProtectedShell><RoadmapPage /></ProtectedShell>} />
      <Route path="/resources" element={<ProtectedShell><ResourceLibraryPage /></ProtectedShell>} />
      <Route path="/mentor" element={<ProtectedShell><AIMentorPage /></ProtectedShell>} />
      <Route path="/progress" element={<ProtectedShell><RoadmapPage title="Progress" /></ProtectedShell>} />
      <Route path="/career" element={<ProtectedShell><PlaceholderPage title="Career Guidance" phase="4" /></ProtectedShell>} />
      <Route path="/settings" element={<ProtectedShell><PlaceholderPage title="Settings" phase="4" /></ProtectedShell>} />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
