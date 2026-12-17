import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminAuthGuard } from './AdminAuthGuard';
import { AdminLayout } from './AdminLayout';
import { DashboardOverview } from './DashboardOverview';
import { MediaLibrary } from './media/MediaLibrary';
import { AdminModulePlaceholder } from './AdminModulePlaceholder';
import { ProjectsManager } from './projects/ProjectsManager';
import { ProjectEditor } from './projects/ProjectEditor';

export const AdminApp: React.FC = () => {
  return (
    <AdminAuthGuard>
      <AdminLayout>
        <Routes>
          <Route index element={<DashboardOverview />} />
          <Route
            path="profile"
            element={
              <AdminModulePlaceholder
                title="Profil & Biographie"
                phaseLabel="Prévu en Phase 5"
                description="Édition bilingue FR/EN du Hero, des portraits, de la biographie courte/étendue, du CV PDF et des 6 domaines de pratique."
              />
            }
          />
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
          <Route
            path="community"
            element={
              <AdminModulePlaceholder
                title="Communauté & Engagement"
                phaseLabel="Prévu en Phase 5"
                description="Gestion des initiatives de médiation scientifique, ateliers et projets éducatifs/culturels."
              />
            }
          />
          <Route
            path="timeline"
            element={
              <AdminModulePlaceholder
                title="Parcours Académique & Professionnel"
                phaseLabel="Prévu en Phase 5"
                description="Chronologie complète des diplômes, expériences, résidences, expositions et distinctions."
              />
            }
          />
          <Route
            path="collaborations"
            element={
              <AdminModulePlaceholder
                title="Collaborations"
                phaseLabel="Prévu en Phase 5"
                description="Gestion des partenaires, institutions, collectifs et logos associés."
              />
            }
          />
          <Route
            path="editions/*"
            element={
              <AdminModulePlaceholder
                title="Éditions de Portfolio"
                phaseLabel="Prévu en Phase 5"
                description="Création de sélections indépendantes (Photographie, Cinéma, Design, Académique, Bourses, Résidences) avec ordre personnalisé par Drag & Drop et URL dédiée."
              />
            }
          />
          <Route path="media" element={<MediaLibrary />} />
          <Route
            path="settings"
            element={
              <AdminModulePlaceholder
                title="Paramètres du Site, Messages & Sécurité"
                phaseLabel="Prévu en Phase 5"
                description="En-têtes des sections bilingues, contact, réseaux sociaux, boîte de réception des messages, changement de mot de passe et nettoyage des données démo."
              />
            }
          />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </AdminLayout>
    </AdminAuthGuard>
  );
};
