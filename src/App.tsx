/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SchoolProvider, useSchool } from './context/SchoolContext';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { AttendanceView } from './components/AttendanceView';
import { TeacherMobileView } from './components/TeacherMobileView';
import { PrincipalLiveDashboard } from './components/PrincipalLiveDashboard';
import { StudentsView } from './components/StudentsView';
import { TeachersView } from './components/TeachersView';
import { GSDivisionsView } from './components/GSDivisionsView';
import { ReportsView } from './components/ReportsView';
import { BackupSettingsView } from './components/BackupSettingsView';

const MainContent: React.FC = () => {
  const { activeTab, userRole } = useSchool();

  return (
    <main className="max-w-7xl mx-auto px-3 sm:px-6 py-4">
      {activeTab === 'attendance' && (
        userRole === 'teacher' ? <TeacherMobileView /> : <PrincipalLiveDashboard />
      )}
      {activeTab === 'students' && <StudentsView />}
      {activeTab === 'teachers' && <TeachersView />}
      {activeTab === 'gs_divisions' && <GSDivisionsView />}
      {activeTab === 'reports' && <ReportsView />}
      {activeTab === 'backup' && <BackupSettingsView />}
    </main>
  );
};

export default function App() {
  return (
    <SchoolProvider>
      <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col font-sans">
        <Header />
        <Navigation />
        <div className="flex-1">
          <MainContent />
        </div>
      </div>
    </SchoolProvider>
  );
}
