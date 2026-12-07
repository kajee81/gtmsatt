import React, { useState, useMemo } from 'react';
import { useSchool } from '../context/SchoolContext';
import { translations } from '../utils/translations';
import { AttendanceStatus, Student } from '../types';
import { GRADES_LIST } from '../data/initialData';
import {
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Users,
  ChevronLeft,
  ChevronRight,
  PhoneCall,
  Save,
  Check,
  UserCheck,
  UserX,
  Plus,
} from 'lucide-react';

export const AttendanceView: React.FC = () => {
  const {
    students,
    teachers,
    gsDivisions,
    markAttendance,
    bulkMarkAttendance,
    getAttendanceForDateAndGrade,
    language,
    setActiveTab,
  } = useSchool();
  const t = translations[language];

  // Selected Date (defaults to today in YYYY-MM-DD format)
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });

  // Selected Grade (defaults to 'தரம் 1' or first with students)
  const [selectedGrade, setSelectedGrade] = useState<string>(GRADES_LIST[0]);
  const [filterMode, setFilterMode] = useState<'all' | 'absents'>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Current Class Teacher
  const currentTeacher = useMemo(() => {
    return teachers.find((t) => t.gradeAssigned === selectedGrade);
  }, [teachers, selectedGrade]);

  // Students in this grade
  const classStudents = useMemo(() => {
    return students.filter((s) => s.grade === selectedGrade && s.active);
  }, [students, selectedGrade]);

  // Existing attendance records for this date and grade
  const attendanceMap = useMemo(() => {
    return getAttendanceForDateAndGrade(selectedDate, selectedGrade);
  }, [selectedDate, selectedGrade, getAttendanceForDateAndGrade]);

  // Date navigation helpers
  const handleDateChange = (daysDelta: number) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + daysDelta);
    const year = current.getFullYear();
    const month = String(current.getMonth() + 1).padStart(2, '0');
    const day = String(current.getDate()).padStart(2, '0');
    setSelectedDate(`${year}-${month}-${day}`);
  };

  const setDateToToday = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    setSelectedDate(`${year}-${month}-${day}`);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Status counts for selected class on selected date
  const counts = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    let excused = 0;
    let unmarked = 0;

    classStudents.forEach((student) => {
      const rec = attendanceMap[student.id];
      if (!rec) {
        unmarked++;
      } else if (rec.status === 'present') {
        present++;
      } else if (rec.status === 'absent') {
        absent++;
      } else if (rec.status === 'late') {
        late++;
      } else if (rec.status === 'excused') {
        excused++;
      }
    });

    const total = classStudents.length;
    const effectivePresent = present + late;
    const rate = total > 0 ? Math.round((effectivePresent / total) * 100) : 0;

    return { total, present, absent, late, excused, unmarked, effectivePresent, rate };
  }, [classStudents, attendanceMap]);

  // Mark all present
  const handleMarkAllPresent = () => {
    if (classStudents.length === 0) return;
    const records = classStudents.map((st) => ({
      studentId: st.id,
      grade: selectedGrade,
      status: 'present' as AttendanceStatus,
    }));
    bulkMarkAttendance(records, selectedDate);
    showToast(`${selectedGrade} - ${classStudents.length} மாணவர்களுக்கும் வரவு பதியப்பட்டது!`);
  };

  // Quick single student status update
  const handleSingleStatusChange = (
    student: Student,
    status: AttendanceStatus,
    reason?: string
  ) => {
    markAttendance(student.id, selectedDate, selectedGrade, status, reason);
  };

  // Filtered students for display
  const displayedStudents = useMemo(() => {
    if (filterMode === 'absents') {
      return classStudents.filter((s) => {
        const rec = attendanceMap[s.id];
        return rec && (rec.status === 'absent' || rec.status === 'excused');
      });
    }
    return classStudents;
  }, [classStudents, attendanceMap, filterMode]);

  const getGSName = (gsId: string) => {
    const found = gsDivisions.find((g) => g.id === gsId);
    return found ? found.name : 'பொது';
  };

  return (
    <div className="space-y-4 pb-20 md:pb-8">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-16 right-4 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-lg shadow-lg flex items-center gap-2 animate-bounce text-sm font-medium">
          <Check className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Controls Card: Date Picker & Grade Selector */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-3 sm:p-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          
          {/* Date Selector with Previous/Next and Today quick jump */}
          <div className="md:col-span-6 space-y-1">
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">
              {t.selectDate}
            </label>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleDateChange(-1)}
                className="p-2 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 active:scale-95"
                title="முந்தைய நாள்"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="relative flex-1">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm font-medium bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
                />
                <Calendar className="w-4 h-4 text-slate-500 absolute left-3 top-2.5 pointer-events-none" />
              </div>

              <button
                type="button"
                onClick={() => handleDateChange(1)}
                className="p-2 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 active:scale-95"
                title="அடுத்த நாள்"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={setDateToToday}
                className="px-2.5 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg border border-slate-300 shrink-0"
              >
                இன்று
              </button>
            </div>
          </div>

          {/* Grade/Class Selector */}
          <div className="md:col-span-6 space-y-1">
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider">
              {t.selectGrade}
            </label>
            <div className="flex items-center gap-2">
              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value)}
                className="w-full px-3 py-2 text-sm font-semibold bg-blue-50/50 border border-blue-200 text-blue-950 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
              >
                {GRADES_LIST.map((grade) => {
                  const studentCount = students.filter((s) => s.grade === grade && s.active).length;
                  return (
                    <option key={grade} value={grade}>
                      {grade} ({studentCount} மாணவர்கள்)
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

        </div>

        {/* Assigned Teacher & Quick Action Strip */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-slate-700">
            <span className="font-semibold text-slate-500">{t.classTeacherLabel}:</span>
            <span className="bg-amber-100/70 text-amber-900 font-medium px-2 py-0.5 rounded">
              {currentTeacher ? currentTeacher.name : 'நியமிக்கப்படவில்லை'}
            </span>
            {currentTeacher?.phone && (
              <a
                href={`tel:${currentTeacher.phone}`}
                className="inline-flex items-center gap-1 text-blue-700 hover:underline"
              >
                <PhoneCall className="w-3 h-3" />
                {currentTeacher.phone}
              </a>
            )}
          </div>

          {/* Quick Bulk Mark Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleMarkAllPresent}
              disabled={classStudents.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-lg font-medium shadow-xs transition active:scale-95 text-xs"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>{t.allPresentBtn}</span>
            </button>

            <button
              onClick={() => setFilterMode(filterMode === 'all' ? 'absents' : 'all')}
              className={`px-3 py-1.5 rounded-lg font-medium border text-xs transition ${
                filterMode === 'absents'
                  ? 'bg-rose-50 border-rose-300 text-rose-800'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {filterMode === 'absents' ? 'அனைத்தும் காட்டு' : 'வராதோர் மட்டும்'}
            </button>
          </div>
        </div>
      </div>

      {/* Class Statistics Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        {/* Total Students */}
        <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between shadow-xs">
          <div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase">{t.totalStudents}</div>
            <div className="text-xl font-bold text-slate-900">{counts.total}</div>
          </div>
          <div className="p-2 bg-blue-50 text-blue-800 rounded-lg">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Present Count */}
        <div className="bg-white p-3 rounded-xl border border-emerald-100 flex items-center justify-between shadow-xs">
          <div>
            <div className="text-[11px] font-semibold text-emerald-700 uppercase">{t.presentCount}</div>
            <div className="text-xl font-bold text-emerald-800">{counts.present}</div>
          </div>
          <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        {/* Absent Count */}
        <div className="bg-white p-3 rounded-xl border border-rose-100 flex items-center justify-between shadow-xs">
          <div>
            <div className="text-[11px] font-semibold text-rose-700 uppercase">{t.absentCount}</div>
            <div className="text-xl font-bold text-rose-800">{counts.absent}</div>
          </div>
          <div className="p-2 bg-rose-50 text-rose-700 rounded-lg">
            <XCircle className="w-5 h-5" />
          </div>
        </div>

        {/* Attendance Rate */}
        <div className="bg-white p-3 rounded-xl border border-slate-200 flex items-center justify-between shadow-xs">
          <div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase">{t.attendanceRate}</div>
            <div className="flex items-baseline gap-1">
              <span className={`text-xl font-bold ${
                counts.rate >= 80 ? 'text-emerald-700' : counts.rate >= 70 ? 'text-amber-600' : 'text-rose-600'
              }`}>
                {counts.rate}%
              </span>
              {counts.unmarked > 0 && (
                <span className="text-[10px] text-slate-400">({counts.unmarked} விடுபட்டவை)</span>
              )}
            </div>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-700">
            {counts.late > 0 ? `+${counts.late}L` : 'OK'}
          </div>
        </div>
      </div>

      {/* Student Attendance List Table & Cards */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900 text-sm">
              {selectedGrade} - மாணவர் வரவுப் பட்டியல்
            </span>
            <span className="text-xs text-slate-500">
              ({displayedStudents.length} / {classStudents.length})
            </span>
          </div>

          <button
            onClick={() => setActiveTab('students')}
            className="inline-flex items-center gap-1 text-xs text-blue-700 hover:text-blue-900 font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>புதிய மாணவர்</span>
          </button>
        </div>

        {displayedStudents.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <AlertCircle className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-slate-600 text-sm font-medium">
              {classStudents.length === 0 ? t.noStudentsInClass : 'வராத மாணவர்கள் எவரும் இல்லை! அனைவரும் வந்துள்ளனர்.'}
            </p>
            {classStudents.length === 0 && (
              <button
                onClick={() => setActiveTab('students')}
                className="px-4 py-2 bg-blue-900 text-white rounded-lg text-xs font-semibold hover:bg-blue-800 transition"
              >
                {t.addStudentToClass}
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {displayedStudents.map((student, idx) => {
              const record = attendanceMap[student.id];
              const currentStatus: AttendanceStatus | undefined = record?.status;

              return (
                <div
                  key={student.id}
                  className={`p-3 sm:px-4 sm:py-3 transition-colors ${
                    currentStatus === 'absent'
                      ? 'bg-rose-50/40'
                      : currentStatus === 'late'
                      ? 'bg-amber-50/30'
                      : 'hover:bg-slate-50/60'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    
                    {/* Student Info */}
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-bold text-blue-900 bg-blue-50 px-1.5 py-0.5 rounded">
                            {student.indexNumber}
                          </span>
                          <h2 className="text-sm font-bold text-slate-900">
                            {student.name}
                          </h2>
                          <span className="text-[11px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                            {getGSName(student.gsDivisionId)}
                          </span>
                        </div>

                        <div className="mt-1 flex items-center gap-3 text-xs text-slate-600 flex-wrap">
                          <span>பெற்றோர்: {student.parentName}</span>
                          {student.phone && (
                            <a
                              href={`tel:${student.phone}`}
                              className="inline-flex items-center gap-1 text-blue-700 hover:text-blue-900"
                              title="பெற்றோருக்கு தொலைபேசி அழைப்பு"
                            >
                              <PhoneCall className="w-3 h-3" />
                              <span>{student.phone}</span>
                            </a>
                          )}
                        </div>

                        {/* Optional Absence Reason input */}
                        {currentStatus === 'absent' && (
                          <div className="mt-1.5 flex items-center gap-2">
                            <span className="text-[11px] font-semibold text-rose-800">காரணம்:</span>
                            <input
                              type="text"
                              placeholder="எ.கா: நோய் / சுகவீனம் / போக்குவரத்து"
                              value={record?.reason || ''}
                              onChange={(e) =>
                                handleSingleStatusChange(student, 'absent', e.target.value)
                              }
                              className="text-xs px-2 py-1 bg-white border border-rose-200 rounded text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500 w-56 max-w-full"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Status Action Buttons (Touch Friendly) */}
                    <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                      
                      {/* Present Button */}
                      <button
                        type="button"
                        onClick={() => handleSingleStatusChange(student, 'present')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-2xs ${
                          currentStatus === 'present'
                            ? 'bg-emerald-600 text-white ring-2 ring-emerald-600 ring-offset-1'
                            : 'bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>வந்தார்</span>
                      </button>

                      {/* Absent Button */}
                      <button
                        type="button"
                        onClick={() => handleSingleStatusChange(student, 'absent')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-2xs ${
                          currentStatus === 'absent'
                            ? 'bg-rose-600 text-white ring-2 ring-rose-600 ring-offset-1'
                            : 'bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-700'
                        }`}
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>வரவில்லை</span>
                      </button>

                      {/* Late Button */}
                      <button
                        type="button"
                        onClick={() => handleSingleStatusChange(student, 'late')}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 ${
                          currentStatus === 'late'
                            ? 'bg-amber-500 text-slate-950 font-bold ring-2 ring-amber-500'
                            : 'bg-slate-100 text-slate-600 hover:bg-amber-50 hover:text-amber-700'
                        }`}
                        title="பிந்தி வந்தார்"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">பிந்தி</span>
                      </button>

                      {/* Excused Button */}
                      <button
                        type="button"
                        onClick={() => handleSingleStatusChange(student, 'excused')}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 ${
                          currentStatus === 'excused'
                            ? 'bg-blue-600 text-white ring-2 ring-blue-600'
                            : 'bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                        }`}
                        title="அனுமதியுடன் விடுப்பு"
                      >
                        <span className="hidden sm:inline">விடுப்பு</span>
                        <span className="sm:hidden">E</span>
                      </button>

                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
