import React, { useState, useMemo } from 'react';
import { useSchool } from '../context/SchoolContext';
import { translations } from '../utils/translations';
import { GRADES_LIST } from '../data/initialData';
import { AttendanceStatus } from '../types';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  Send,
  Calendar,
  AlertTriangle,
  RotateCcw,
  Smartphone,
  Monitor,
  User,
  Phone,
  Check,
  RefreshCw,
} from 'lucide-react';

export const TeacherMobileView: React.FC = () => {
  const {
    students,
    teachers,
    gsDivisions,
    teacherGrade,
    setTeacherGrade,
    getAttendanceForDateAndGrade,
    bulkMarkAttendance,
    markAttendance,
    setUserRole,
    syncNow,
    isSyncing,
    lastSyncTime,
    schoolInfo,
    language,
  } = useSchool();
  const t = translations[language];

  const todayStr = new Date().toISOString().slice(0, 10);
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedReasonStudentId, setSelectedReasonStudentId] = useState<string | null>(null);
  const [tempReason, setTempReason] = useState<string>('');
  const [submitSuccessMessage, setSubmitSuccessMessage] = useState<string | null>(null);

  // Active students in selected grade
  const classStudents = useMemo(() => {
    return students
      .filter((s) => s.active && s.grade === teacherGrade)
      .sort((a, b) => a.indexNumber.localeCompare(b.indexNumber));
  }, [students, teacherGrade]);

  // Assigned teacher for this grade
  const assignedTeacher = useMemo(() => {
    return teachers.find((t) => t.gradeAssigned === teacherGrade);
  }, [teachers, teacherGrade]);

  // Existing attendance records map for selected date and grade
  const currentAttendance = useMemo(() => {
    return getAttendanceForDateAndGrade(selectedDate, teacherGrade);
  }, [getAttendanceForDateAndGrade, selectedDate, teacherGrade]);

  // Calculate live stats
  const stats = useMemo(() => {
    let present = 0;
    let absent = 0;
    let late = 0;
    let unmarked = 0;

    classStudents.forEach((student) => {
      const record = currentAttendance[student.id];
      if (!record) {
        unmarked++;
      } else if (record.status === 'present') {
        present++;
      } else if (record.status === 'absent') {
        absent++;
      } else if (record.status === 'late') {
        late++;
      }
    });

    const total = classStudents.length;
    const percentage = total > 0 ? Math.round(((present + late) / total) * 100) : 0;
    const isCompleted = total > 0 && unmarked === 0;

    return { total, present, absent, late, unmarked, percentage, isCompleted };
  }, [classStudents, currentAttendance]);

  // 1-Click "Mark All Present"
  const handleMarkAllPresent = () => {
    const records = classStudents.map((s) => ({
      studentId: s.id,
      grade: teacherGrade,
      status: 'present' as AttendanceStatus,
    }));
    bulkMarkAttendance(records, selectedDate);
  };

  // Change single student status
  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    if (status === 'absent') {
      setSelectedReasonStudentId(studentId);
      const existing = currentAttendance[studentId];
      setTempReason(existing?.reason || '');
    } else {
      markAttendance(studentId, selectedDate, teacherGrade, status);
    }
  };

  const handleSaveReason = () => {
    if (selectedReasonStudentId) {
      markAttendance(
        selectedReasonStudentId,
        selectedDate,
        teacherGrade,
        'absent',
        tempReason.trim() || undefined
      );
      setSelectedReasonStudentId(null);
      setTempReason('');
    }
  };

  // Submit to Principal's Computer
  const handleSubmitToPrincipal = async () => {
    await syncNow();
    setSubmitSuccessMessage(
      `✅ ${teacherGrade} இன்றைய வரவு (${stats.present}/${stats.total}) அதிபரின் கணனிக்கு வெற்றிகரமாகச் சமர்ப்பிக்கப்பட்டது!`
    );
    setTimeout(() => {
      setSubmitSuccessMessage(null);
    }, 4500);
  };

  const commonReasons = [
    'உடல்நலக் குறைவு / நோய்',
    'குடும்பக் காரணம் / நிகழ்வு',
    'போக்குவரத்து சிக்கல்',
    'கனமழை / வெள்ளம்',
    'முன்அனுமதி பெற்ற விடுமுறை',
    'காரணம் அறியப்படவில்லை',
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-4 pb-28">
      {/* Top Mobile Bar with Grade Selector & Principal Switch */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-950 text-white p-4 rounded-2xl shadow-lg border border-blue-800">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-amber-400 text-slate-950 rounded-lg">
              <Smartphone className="w-4 h-4" />
            </span>
            <div>
              <span className="text-[11px] font-bold text-amber-300 block uppercase tracking-wider">
                ஆசிரியர் கையடக்கத் தளம் (Teacher Mobile)
              </span>
              <h2 className="text-base font-extrabold text-white">
                {schoolInfo.shortName}
              </h2>
            </div>
          </div>

          {/* Switch to Principal Computer View */}
          <button
            onClick={() => setUserRole('principal')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold rounded-lg border border-white/20 transition active:scale-95"
            title="அதிபர் கணனி மேசைப்பலகைக்கு மாறுக"
          >
            <Monitor className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">அதிபர் பார்வைக்கு</span>
            <span className="sm:hidden">அதிபர்</span>
          </button>
        </div>

        {/* Grade Selector Carousel / Pills (Grade 1 to 9 only) */}
        <div className="space-y-1.5">
          <label className="text-xs text-slate-300 font-semibold flex items-center justify-between">
            <span>உங்கள் வகுப்பைத் தெரிவு செய்க:</span>
            {assignedTeacher && (
              <span className="text-amber-300 font-normal text-[11px]">
                பொறுப்பாசிரியர்: <strong>{assignedTeacher.name}</strong>
              </span>
            )}
          </label>
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {GRADES_LIST.map((grade) => {
              const isSelected = teacherGrade === grade;
              return (
                <button
                  key={grade}
                  onClick={() => setTeacherGrade(grade)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 transition active:scale-95 ${
                    isSelected
                      ? 'bg-amber-400 text-slate-950 shadow-md ring-2 ring-amber-300'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {grade}
                </button>
              );
            })}
          </div>
        </div>

        {/* Date Selector Row */}
        <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-white/10">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-amber-300" />
            <span className="text-xs text-slate-200 font-medium">பதிவுத் திகதி:</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-2 py-1 bg-slate-900/80 border border-white/20 rounded-md text-xs font-mono font-bold text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
            />
          </div>

          {selectedDate === todayStr && (
            <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded-full">
              இன்றைய நாள்
            </span>
          )}
        </div>
      </div>

      {/* Submission Success Alert */}
      {submitSuccessMessage && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-950 p-4 rounded-xl shadow-md flex items-start gap-3 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="flex-1 text-xs">
            <div className="font-bold text-sm text-emerald-900">வெற்றிகரமாகச் சமர்ப்பிக்கப்பட்டது!</div>
            <p className="mt-0.5 text-emerald-800">{submitSuccessMessage}</p>
            <p className="mt-1 text-[11px] text-emerald-700 font-mono">
              அதிபர் தனது கணனியில் இந்த விபரங்களை உடனடியாகப் பார்வையிட முடியும்.
            </p>
          </div>
        </div>
      )}

      {/* Class Today's Progress & Action Bar */}
      <div className="bg-white rounded-xl shadow-xs border border-slate-200 p-4">
        <div className="flex items-center justify-between gap-2 flex-wrap pb-3 border-b border-slate-100">
          <div>
            <h3 className="font-bold text-slate-900 text-base">
              {teacherGrade} வரவுப் பதிவு
            </h3>
            <p className="text-xs text-slate-500">
              மொத்தம் {classStudents.length} மாணவர்கள் · வருகை விழுக்காடு: <strong className="text-blue-900">{stats.percentage}%</strong>
            </p>
          </div>

          {/* 1-Click All Present Button */}
          {classStudents.length > 0 && (
            <button
              onClick={handleMarkAllPresent}
              className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>அனைவரும் வந்தனர் (1-கிளிக்)</span>
            </button>
          )}
        </div>

        {/* Live Counters */}
        <div className="grid grid-cols-4 gap-2 pt-3 text-center">
          <div className="p-2 bg-slate-50 rounded-lg">
            <div className="text-[10px] text-slate-500 font-semibold uppercase">மொத்தம்</div>
            <div className="text-lg font-black text-slate-900">{stats.total}</div>
          </div>
          <div className="p-2 bg-emerald-50 rounded-lg">
            <div className="text-[10px] text-emerald-700 font-semibold uppercase">வந்தோர்</div>
            <div className="text-lg font-black text-emerald-700">{stats.present}</div>
          </div>
          <div className="p-2 bg-rose-50 rounded-lg">
            <div className="text-[10px] text-rose-700 font-semibold uppercase">வராதோர்</div>
            <div className="text-lg font-black text-rose-700">{stats.absent}</div>
          </div>
          <div className="p-2 bg-amber-50 rounded-lg">
            <div className="text-[10px] text-amber-700 font-semibold uppercase">விழுக்காடு</div>
            <div className="text-lg font-black text-amber-700">{stats.percentage}%</div>
          </div>
        </div>
      </div>

      {/* Student Attendance List */}
      <div className="space-y-2">
        {classStudents.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center space-y-2">
            <div className="p-3 bg-blue-50 text-blue-900 rounded-full w-fit mx-auto">
              <User className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-slate-800 text-sm">
              {teacherGrade} வகுப்பில் இதுவரை மாணவர்கள் பதிவு செய்யப்படவில்லை
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              அதிபர் அல்லது பொறுப்பாசிரியர் மாணவர்கள் பகுதியில் புதிய மாணவர்களை உள்ளீடு செய்தவுடன் இங்கு தோன்றுவர்.
            </p>
          </div>
        ) : (
          classStudents.map((student, idx) => {
            const record = currentAttendance[student.id];
            const status: AttendanceStatus = record ? record.status : 'present';
            const gsName = gsDivisions.find((g) => g.id === student.gsDivisionId)?.name;

            return (
              <div
                key={student.id}
                className={`bg-white rounded-xl border p-3 shadow-2xs transition flex items-center justify-between gap-3 ${
                  status === 'absent'
                    ? 'border-rose-300 bg-rose-50/20'
                    : status === 'late'
                    ? 'border-amber-300 bg-amber-50/20'
                    : 'border-slate-200'
                }`}
              >
                {/* Student Info */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                      {student.indexNumber || `#${idx + 1}`}
                    </span>
                    <h4 className="font-bold text-slate-900 text-sm truncate">
                      {student.name}
                    </h4>
                  </div>
                  <div className="text-[11px] text-slate-500 truncate mt-0.5 flex items-center gap-2">
                    <span>{student.parentName || 'பெற்றோர் பெயர் இல்லை'}</span>
                    {gsName && (
                      <>
                        <span>·</span>
                        <span className="text-blue-900 font-medium">{gsName}</span>
                      </>
                    )}
                  </div>
                  {status === 'absent' && record?.reason && (
                    <div className="text-[11px] text-rose-700 italic mt-0.5">
                      காரணம்: {record.reason}
                    </div>
                  )}
                </div>

                {/* Big Touch-Friendly Status Buttons */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {/* Present Button */}
                  <button
                    onClick={() => handleStatusChange(student.id, 'present')}
                    className={`px-3 py-2 rounded-lg text-xs font-bold transition active:scale-90 flex items-center gap-1 ${
                      status === 'present'
                        ? 'bg-emerald-600 text-white shadow-xs ring-2 ring-emerald-400'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                    title="வந்தார்"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>வந்தார்</span>
                  </button>

                  {/* Absent Button */}
                  <button
                    onClick={() => handleStatusChange(student.id, 'absent')}
                    className={`px-3 py-2 rounded-lg text-xs font-bold transition active:scale-90 flex items-center gap-1 ${
                      status === 'absent'
                        ? 'bg-rose-600 text-white shadow-xs ring-2 ring-rose-400'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                    title="வரவில்லை"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>இல்லை</span>
                  </button>

                  {/* Late Button */}
                  <button
                    onClick={() => handleStatusChange(student.id, 'late')}
                    className={`px-2.5 py-2 rounded-lg text-xs font-bold transition active:scale-90 ${
                      status === 'late'
                        ? 'bg-amber-500 text-slate-950 shadow-xs ring-2 ring-amber-300'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                    title="பிந்தி வந்தார்"
                  >
                    <Clock className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Floating Bottom Submit Bar (Optimized for Mobile) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 p-3 shadow-2xl">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
          <div className="text-xs">
            <div className="font-bold text-slate-900">
              {teacherGrade} ({stats.present}/{stats.total} வந்தோர்)
            </div>
            <div className="text-[10px] text-slate-500 flex items-center gap-1">
              <span>ஒத்திசைவு:</span>
              <span className="font-mono text-emerald-700">
                {lastSyncTime ? `கடைசி: ${lastSyncTime}` : 'நேரலை'}
              </span>
            </div>
          </div>

          <button
            onClick={handleSubmitToPrincipal}
            disabled={isSyncing || classStudents.length === 0}
            className="flex-1 max-w-xs flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-blue-900 to-indigo-900 hover:from-blue-800 hover:to-indigo-800 active:scale-98 text-white rounded-xl text-xs sm:text-sm font-black shadow-lg transition"
          >
            {isSyncing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
                <span>அனுப்பப்படுகிறது...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4 text-amber-300" />
                <span>அதிபரின் கணனிக்கு சமர்ப்பிக்க</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Absence Reason Modal */}
      {selectedReasonStudentId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>விடுமுறைக்கான காரணம் (Optional)</span>
              </h4>
              <button
                onClick={() => setSelectedReasonStudentId(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600">
              பொதுவான காரணத்தை விரைவாகத் தெரிவு செய்யவும் அல்லது நேரடியாக எழுதவும்:
            </p>

            {/* Quick Reason Chips */}
            <div className="flex flex-wrap gap-1.5">
              {commonReasons.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setTempReason(reason)}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border transition ${
                    tempReason === reason
                      ? 'bg-rose-100 border-rose-400 text-rose-900 font-bold'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {reason}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={tempReason}
              onChange={(e) => setTempReason(e.target.value)}
              placeholder="அல்லது வேறு குறிப்பிட்ட காரணம் எழுதவும்..."
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setSelectedReasonStudentId(null);
                  setTempReason('');
                }}
                className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                ரத்து
              </button>
              <button
                type="button"
                onClick={handleSaveReason}
                className="px-4 py-1.5 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition shadow-xs"
              >
                விடுப்பாகப் பதிக
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
