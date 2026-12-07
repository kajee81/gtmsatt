import React, { useState } from 'react';
import { useSchool } from '../context/SchoolContext';
import { translations } from '../utils/translations';
import { Teacher } from '../types';
import { GRADES_LIST } from '../data/initialData';
import {
  GraduationCap,
  UserPlus,
  PhoneCall,
  Edit,
  Trash2,
  X,
  BookOpen,
  Users,
  CheckCircle2,
} from 'lucide-react';

export const TeachersView: React.FC = () => {
  const { teachers, students, addTeacher, updateTeacher, deleteTeacher, language } =
    useSchool();
  const t = translations[language];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [gradeAssigned, setGradeAssigned] = useState(GRADES_LIST[0]);
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');

  const openAddModal = () => {
    setEditingTeacher(null);
    setName('');
    setGradeAssigned(GRADES_LIST[0]);
    setPhone('');
    setSubject('');
    setIsModalOpen(true);
  };

  const openEditModal = (tch: Teacher) => {
    setEditingTeacher(tch);
    setName(tch.name);
    setGradeAssigned(tch.gradeAssigned);
    setPhone(tch.phone);
    setSubject(tch.subject || '');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingTeacher) {
      updateTeacher({
        ...editingTeacher,
        name: name.trim(),
        gradeAssigned,
        phone: phone.trim(),
        subject: subject.trim(),
      });
      setSuccessMsg(`ஆசிரியர் "${name.trim()}" (${gradeAssigned}) விபரம் புதுப்பிக்கப்பட்டது!`);
    } else {
      addTeacher({
        name: name.trim(),
        gradeAssigned,
        phone: phone.trim(),
        subject: subject.trim(),
      });
      setSuccessMsg(`ஆசிரியர் "${name.trim()}" (${gradeAssigned}) வெற்றிகரமாகச் சேர்க்கப்பட்டார்!`);
    }
    setTimeout(() => setSuccessMsg(null), 4000);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-4 pb-20 md:pb-8">
      {/* Success Notification Alert */}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-950 p-3.5 rounded-xl shadow-xs text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Top Header Card */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-blue-900" />
            <span>வகுப்புப் பொறுப்பாசிரியர்கள் முகாமைத்துவம்</span>
            <span className="text-xs font-mono font-semibold px-2 py-0.5 bg-blue-100 text-blue-900 rounded-full">
              {teachers.length} ஆசிரியர்கள்
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            ஒவ்வொரு வகுப்பிற்கும் பொறுப்பான ஆசிரியர் மற்றும் தொடர்பு விபரங்கள்
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-lg text-sm font-semibold shadow-xs transition active:scale-95 shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>{t.addTeacherBtn}</span>
        </button>
      </div>

      {/* Teachers Grid or Empty State */}
      {teachers.length === 0 ? (
        <div className="bg-white rounded-2xl p-8 sm:p-12 text-center border border-slate-200 shadow-xs max-w-lg mx-auto space-y-4 my-6">
          <div className="w-16 h-16 bg-blue-50 text-blue-900 rounded-2xl flex items-center justify-center mx-auto">
            <GraduationCap className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              ஆசிரியர்கள் விபரம் இன்னும் சேர்க்கப்படவில்லை
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              ஒவ்வொரு வகுப்பிற்கும் பொறுப்பான ஆசிரியர்களின் விபரங்களை உள்ளீடு செய்ய கீழே உள்ள பொத்தானை அழுத்தவும்.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-900 hover:bg-blue-800 text-white rounded-xl text-sm font-bold shadow-xs transition active:scale-95"
          >
            <UserPlus className="w-4 h-4" />
            <span>புதிய ஆசிரியர் விபரம் சேர்</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {teachers.map((tch) => {
            const classStudentsCount = students.filter(
              (s) => s.grade === tch.gradeAssigned && s.active
            ).length;

            return (
              <div
                key={tch.id}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs hover:border-blue-300 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-xs text-blue-900 bg-blue-50 px-2.5 py-1 rounded-md">
                      {tch.gradeAssigned}
                    </span>
                    <div className="flex items-center gap-1 text-slate-500 text-xs">
                      <Users className="w-3.5 h-3.5" />
                      <span>{classStudentsCount} மாணவர்கள்</span>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 mt-2">
                    {tch.name}
                  </h3>

                  {tch.subject && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-1">
                      <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{tch.subject}</span>
                    </div>
                  )}

                  {tch.phone && (
                    <div className="flex items-center gap-1.5 text-xs mt-2 pt-2 border-t border-slate-100">
                      <PhoneCall className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <a
                        href={`tel:${tch.phone}`}
                        className="font-mono text-emerald-700 font-semibold hover:underline"
                      >
                        {tch.phone}
                      </a>
                    </div>
                  )}
                </div>

                {/* Actions Footer */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(tch)}
                    className="p-1.5 text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition"
                    title="ஆசிரியர் விபரம் திருத்துக"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        window.confirm(
                          `${tch.name} ஆசிரியர் விபரத்தை நீக்க விரும்புகிறீர்களா?`
                        )
                      ) {
                        deleteTeacher(tch.id);
                      }
                    }}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                    title="நீக்குக"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Teacher Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden border border-slate-200">
            <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-bold text-base">
                {editingTeacher ? 'ஆசிரியர் விபரம் திருத்து' : t.addTeacherBtn}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ஆசிரியர் பெயர் *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="எ.கா: திருமதி. ந. தாரணி (B.Sc)"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.assignedClass} *
                </label>
                <select
                  value={gradeAssigned}
                  onChange={(e) => setGradeAssigned(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none font-medium"
                >
                  {GRADES_LIST.map((gr) => (
                    <option key={gr} value={gr}>
                      {gr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.phone}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="077-XXXXXXX"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.subject}
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="எ.கா: கணிதம், விஞ்ஞானம்"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition"
                >
                  ரத்து
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold bg-blue-900 hover:bg-blue-800 text-white rounded-lg transition"
                >
                  சேமிக்குக
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
