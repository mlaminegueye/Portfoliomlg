import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminAuthGuard } from './AdminAuthGuard';
import { AdminLayout } from './AdminLayout';
import { DashboardOverview } from './DashboardOverview';
import { ProfileManager } from './profile/ProfileManager';
import { ProjectsManager } from './projects/ProjectsManager';
import { ProjectEditor } from './projects/ProjectEditor';
import { CommunityManager } from './community/CommunityManager';
import { TimelineManager } from './timeline/TimelineManager';
import { CollaborationsManager } from './collaborations/CollaborationsManager';
import { EditionsManager } from './editions/EditionsManager';
import { EditionEditor } from './editions/EditionEditor';
import { MediaLibrary } from './media/MediaLibrary';
import { SiteSettingsManager } from './settings/SiteSettingsManager';

export const AdminApp: React.FC = () => {
  return (
    <AdminAuthGuard>
      <AdminLayout>
        <Routes>
          <Route index element={<DashboardOverview />} />
          <Route path="profile" element={<ProfileManager />} />
          <Route path="projects" element={<ProjectsManager />} />
          <Route path="projects/:projectId" element={<ProjectEditor />} />
          <Route
            path="graphic-design"
            element={<ProjectsManager fixedDiscipline="graphic_design" />}
          />
          <Route
            path="photography"
            element={<ProjectsManager fixedDiscipline="photography" />}
          />
          <Route
            path="filmmaking"
            element={<ProjectsManager fixedDiscipline="filmmaking" />}
          />
          <Route path="community" element={<CommunityManager />} />
          <Route path="timeline" element={<TimelineManager />} />
          <Route path="collaborations" element={<CollaborationsManager />} />
          <Route path="editions" element={<EditionsManager />} />
          <Route path="editions/:editionId" element={<EditionEditor />} />
          <Route path="media" element={<MediaLibrary />} />
          <Route path="settings" element={<SiteSettingsManager />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </AdminLayout>
    </AdminAuthGuard>
  );
};
