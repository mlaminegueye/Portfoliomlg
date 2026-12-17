import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminAuthGuard } from './AdminAuthGuard';
import { AdminLayout } from './AdminLayout';
import { DashboardOverview } from './DashboardOverview';
import { MediaLibrary } from './media/MediaLibrary';
import { AdminModulePlaceholder } from './AdminModulePlaceholder';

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
          <Route
            path="projects/*"
            element={
              <AdminModulePlaceholder
                title="Gestion des Projets & Page Builder"
                phaseLabel="Prévu en Phase 4"
                description="CRUD complet des projets, éditeur visuel des 10 types de sections, réorganisation par Drag & Drop, brouillons, prévisualisation et historique de versions."
              />
            }
          />
          <Route
            path="graphic-design"
            element={
              <AdminModulePlaceholder
                title="Design Graphique"
                phaseLabel="Prévu en Phase 4"
                description="Espace dédié aux projets de design graphique, identités visuelles et systèmes éditoriaux."
              />
            }
          />
          <Route
            path="photography"
            element={
              <AdminModulePlaceholder
                title="Photographie"
                phaseLabel="Prévu en Phase 4"
                description="Gestion des séries photographiques, presets de grille (panoramique / portrait) et galeries."
              />
            }
          />
          <Route
            path="filmmaking"
            element={
              <AdminModulePlaceholder
                title="Cinéma & Films"
                phaseLabel="Prévu en Phase 4"
                description="Gestion des documentaires et courts-métrages, synopsis bilingues, rôles et liens vidéo."
              />
            }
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
