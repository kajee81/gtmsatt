import React from 'react';
import { useSchool } from '../context/SchoolContext';
import { translations } from '../utils/translations';
import { ActiveTab } from '../types';
import {
  CalendarCheck2,
  Users,
  GraduationCap,
  MapPin,
  BarChart3,
  Settings,
} from 'lucide-react';

export const Navigation: React.FC = () => {
  const { activeTab, setActiveTab, language, students, teachers, gsDivisions, userRole } = useSchool();
  const t = translations[language];

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: 'attendance',
      label: userRole === 'teacher' ? 'வகுப்பு வரவு' : 'அதிபர் நேரலை பலகை',
      icon: <CalendarCheck2 className="w-5 h-5" />,
    },
    {
      id: 'students',
      label: t.navStudents,
      icon: <Users className="w-5 h-5" />,
      badge: students.length,
    },
    {
      id: 'teachers',
      label: t.navTeachers,
      icon: <GraduationCap className="w-5 h-5" />,
      badge: teachers.length,
    },
    {
      id: 'gs_divisions',
      label: t.navGSDivisions,
      icon: <MapPin className="w-5 h-5" />,
      badge: gsDivisions.length,
    },
    {
      id: 'reports',
      label: t.navReports,
      icon: <BarChart3 className="w-5 h-5" />,
    },
    {
      id: 'backup',
      label: t.navSettings,
      icon: <Settings className="w-5 h-5" />,
    },
  ];

  return (
    <>
      {/* Desktop / Tablet Sub-Header Navigation */}
      <nav className="hidden md:block bg-white border-b border-slate-200 sticky top-0 z-20 shadow-xs no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-1 overflow-x-auto py-2">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-blue-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <span className={isActive ? 'text-amber-300' : 'text-slate-400'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded-full font-mono ${
                        isActive
                          ? 'bg-blue-800 text-amber-200'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation Bar (Optimized for Android phone thumb touch) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-lg px-1 py-1 no-print pb-safe">
        <div className="flex items-center justify-around">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center flex-1 py-1.5 px-0.5 min-w-[54px] rounded-lg transition-all ${
                  isActive
                    ? 'text-blue-900 font-semibold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <div
                  className={`relative p-1 rounded-xl transition ${
                    isActive ? 'bg-blue-100 text-blue-900' : 'text-slate-500'
                  }`}
                >
                  {item.icon}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -top-1 -right-1 bg-amber-500 text-slate-950 text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] mt-0.5 tracking-tight truncate max-w-[62px]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
