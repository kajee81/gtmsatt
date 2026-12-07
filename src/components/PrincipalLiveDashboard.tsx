import React, { useState } from 'react';
import { useSchool } from '../context/SchoolContext';
import { GRADES_LIST } from '../data/initialData';
import { OfficialPrintReport } from './OfficialPrintReport';
import { PrincipalSeal } from './PrincipalSeal';
import {
  Monitor,
  Smartphone,
  Printer,
  RefreshCw,
  CheckCircle2,
  Clock,
  Phone,
  AlertTriangle,
  Users,
  Percent,
  Calendar,
  Share2,
  Copy,
  Check,
  FileSpreadsheet,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

export const PrincipalLiveDashboard: React.FC = () => {
  const {
    schoolInfo,
    students,
    teachers,
    todayGradeStatuses,
    syncNow,
    isSyncing,
    lastSyncTime,
    setUserRole,
    setTeacherGrade,
    setActiveTab,
    getStudentAttendanceStats,
    gsDivisions,
  } = useSchool();

  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);
  const [printGrade, setPrintGrade] = useState<string>('all');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [showShareModal, setShowShareModal] = useState<boolean>(false);

  const todayStr = new Intl.DateTimeFormat('ta-LK', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  // Aggregate stats across all 9 grades
  const totalEnrolled = students.filter((s) => s.active).length;
  const totalPresentToday = todayGradeStatuses.reduce((acc, g) => acc + g.presentCount + g.lateCount, 0);
  const totalAbsentToday = todayGradeStatuses.reduce((acc, g) => acc + g.absentCount, 0);
  const submittedClassesCount = todayGradeStatuses.filter((g) => g.isSubmitted).length;
  const overallTodayPercentage =
    totalEnrolled > 0 ? Math.round((totalPresentToday / totalEnrolled) * 100) : 0;

  // Prepare full printable report data
  const printableData = students
    .filter((s) => s.active && (printGrade === 'all' || s.grade === printGrade))
    .map((s) => ({
      student: s,
      stats: getStudentAttendanceStats(s.id),
      gsName: gsDivisions.find((g) => g.id === s.gsDivisionId)?.name || 'அறியப்படவில்லை',
    }));

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.origin);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 3000);
    }
  };

  const appUrl = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <div className="space-y-6 pb-20">
      {/* Top Banner: Principal Computer Command Center */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white p-5 sm:p-6 rounded-2xl shadow-xl border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black">
                <Monitor className="w-3.5 h-3.5" />
                <span>அதிபர் நேரலை மேசைப்பலகை (Principal Live Desktop)</span>
              </span>
              <span className="text-xs text-slate-300 font-mono">
                தொகை மதிப்பீட்டு இல: {schoolInfo.censusNumber}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {schoolInfo.nameTamil}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 flex items-center gap-2 flex-wrap">
              <span>{todayStr}</span>
              <span>·</span>
              <span className="text-amber-300">GS: {schoolInfo.gsDivision}</span>
              <span>·</span>
              <span>☎ {schoolInfo.phone}</span>
            </p>
          </div>

          {/* Quick Action Buttons for Principal */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Live Sync Button */}
            <button
              onClick={syncNow}
              disabled={isSyncing}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 active:scale-95 text-xs font-semibold rounded-xl border border-slate-700 transition shadow-sm"
              title="ஆசிரியர்கள் கையடக்கத் தொலைபேசியில் இருந்து புதிய வரவுகளைப் பெறுக"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'ஒத்திசைகிறது...' : 'நேரலை புதுப்பி'}</span>
              {lastSyncTime && (
                <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">
                  ({lastSyncTime})
                </span>
              )}
            </button>

            {/* Official Print Report Button */}
            <button
              onClick={() => {
                setPrintGrade('all');
                setShowPrintModal(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 text-xs font-black rounded-xl transition shadow-md"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>உத்தியோகபூர்வ அச்சு அறிக்கை (Print / PDF)</span>
            </button>

            {/* Share to Teachers Button */}
            <button
              onClick={() => setShowShareModal(true)}
              className="flex items-center gap-1.5 px-3 py-2 bg-blue-800 hover:bg-blue-700 active:scale-95 text-white text-xs font-bold rounded-xl transition"
            >
              <Share2 className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">ஆசிரியர்களுக்கு பகிர்க</span>
            </button>

            {/* Switch to Teacher Phone View */}
            <button
              onClick={() => setUserRole('teacher')}
              className="flex items-center gap-1.5 px-3 py-2 bg-white/10 hover:bg-white/20 active:scale-95 text-slate-200 text-xs font-medium rounded-xl border border-white/10 transition"
              title="ஆசிரியர் கையடக்கத் தொலைபேசி பயன்முறைக்கு மாறுக"
            >
              <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
              <span>ஆசிரியர் பயன்முறை</span>
            </button>
          </div>
        </div>
      </div>

      {/* School-Wide Today Summary Metrics (4 Big Cards) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Students */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">மொத்த மாணவர்கள்</span>
            <Users className="w-4 h-4 text-blue-800" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-950">
            {totalEnrolled}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">தரம் 1 முதல் தரம் 9 வரை</p>
        </div>

        {/* Classes Submitted Today */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">சமர்ப்பித்த வகுப்புகள்</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-700">
            {submittedClassesCount} / 9
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            {9 - submittedClassesCount === 0
              ? 'அனைத்து வகுப்புகளும் வரவு சமர்ப்பித்தன'
              : `${9 - submittedClassesCount} வகுப்புகள் இன்னும் வரவு பதியவில்லை`}
          </p>
        </div>

        {/* Present Today */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">இன்றைய வரவு</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-800">
            {totalPresentToday}
          </div>
          <p className="text-[11px] text-rose-600 font-semibold mt-1">
            {totalAbsentToday} மாணவர்கள் இன்று வரவில்லை
          </p>
        </div>

        {/* Today's Rate */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">பாடசாலை வரவு விகிதம்</span>
            <Percent className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-700">
            {overallTodayPercentage}%
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                overallTodayPercentage >= 85
                  ? 'bg-emerald-500'
                  : overallTodayPercentage >= 75
                  ? 'bg-amber-500'
                  : 'bg-rose-500'
              }`}
              style={{ width: `${overallTodayPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Live Class Submissions Grid (Grade 1 to 9) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
              <span>இன்றைய நேரலை வகுப்பு வரவுப் பலகை (Classes Live Status)</span>
              <span className="text-xs font-bold px-2 py-0.5 bg-blue-100 text-blue-900 rounded-full">
                தரம் 1 - 9
              </span>
            </h2>
            <p className="text-xs text-slate-500">
              ஒவ்வொரு வகுப்பு ஆசிரியர்களும் தங்களின் கையடக்கத் தொலைபேசியில் பதிவு செய்த உடன் இங்கு உடனுக்குடன் தோன்றும்.
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1.5 text-emerald-700 font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
              சமர்ப்பிக்கப்பட்டது
            </span>
            <span className="flex items-center gap-1.5 text-amber-700 font-bold">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block"></span>
              நிலுவையில் உள்ளது
            </span>
          </div>
        </div>

        {/* 9 Class Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {todayGradeStatuses.map((gradeStatus) => {
            const isSubmitted = gradeStatus.isSubmitted;
            const hasStudents = gradeStatus.totalStudents > 0;

            return (
              <div
                key={gradeStatus.grade}
                className={`bg-white rounded-2xl border p-4 shadow-xs transition hover:shadow-md flex flex-col justify-between ${
                  isSubmitted
                    ? 'border-emerald-300 ring-1 ring-emerald-200/50'
                    : 'border-amber-200 bg-amber-50/10'
                }`}
              >
                <div>
                  {/* Top line: Grade & Badge */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-black text-slate-900">
                      {gradeStatus.grade}
                    </span>

                    {isSubmitted ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>சமர்ப்பிக்கப்பட்டது</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold animate-pulse">
                        <Clock className="w-3.5 h-3.5" />
                        <span>நிலுவையில் உள்ளது</span>
                      </span>
                    )}
                  </div>

                  {/* Teacher Details */}
                  <div className="mt-2 text-xs text-slate-600 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">வகுப்பு ஆசிரியர்:</span>
                      <span className="font-bold text-slate-900">
                        {gradeStatus.teacherName}
                      </span>
                    </div>

                    {gradeStatus.teacherPhone && (
                      <div className="flex items-center justify-between pt-0.5">
                        <span className="text-slate-500">தொலைபேசி:</span>
                        <a
                          href={`tel:${gradeStatus.teacherPhone}`}
                          className="font-mono font-bold text-emerald-700 hover:underline flex items-center gap-1"
                        >
                          <Phone className="w-3 h-3" />
                          <span>{gradeStatus.teacherPhone}</span>
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Attendance Stats for this Grade */}
                  <div className="mt-3 grid grid-cols-3 gap-1.5 p-2.5 bg-slate-50 rounded-xl text-center">
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase font-semibold">மாணவர்கள்</div>
                      <div className="text-sm font-bold text-slate-900">{gradeStatus.totalStudents}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-emerald-700 uppercase font-semibold">வந்தோர்</div>
                      <div className="text-sm font-bold text-emerald-700">
                        {isSubmitted ? gradeStatus.presentCount + gradeStatus.lateCount : '-'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-rose-700 uppercase font-semibold">வராதோர்</div>
                      <div className="text-sm font-bold text-rose-700">
                        {isSubmitted ? gradeStatus.absentCount : '-'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  {/* View / Mark Attendance for this class */}
                  <button
                    onClick={() => {
                      setTeacherGrade(gradeStatus.grade);
                      setUserRole('teacher');
                    }}
                    className="text-xs font-bold text-blue-900 hover:text-blue-700 hover:underline flex items-center gap-1"
                  >
                    <span>மாணவர் பட்டியல்</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>

                  {/* Print Class Report */}
                  <button
                    onClick={() => {
                      setPrintGrade(gradeStatus.grade);
                      setShowPrintModal(true);
                    }}
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition"
                    title={`${gradeStatus.grade} அச்சு அறிக்கை பெற`}
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>அச்சிடு</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Official Principal Authentication Card with Digital Signature & Rubber Stamp */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <span className="text-xs font-bold text-blue-900 bg-blue-50 px-2.5 py-1 rounded-full">
            அதிபரின் உத்தியோகபூர்வ அங்கீகாரம் & சான்றிதழ்
          </span>
          <h3 className="text-lg font-bold text-slate-900">
            {schoolInfo.nameTamil} - உத்தியோகபூர்வ அறிக்கை உறுதிப்படுத்தல்
          </h3>
          <p className="text-xs text-slate-600 max-w-lg">
            அனைத்து வகுப்பு ஆசிரியர்களும் பதிவு செய்த வரவு விபரங்கள் அதிபரின் கணனி மூலம் சரிபார்க்கப்பட்டு, அமைச்சு மற்றும் வலயக் கல்வி அலுவலக சமர்ப்பிப்பிற்குரிய உத்தியோகபூர்வ முத்திரை மற்றும் கையொப்பத்துடன் அச்சிடத் தயாராக உள்ளன.
          </p>

          <div className="pt-2 flex items-center gap-3 justify-center md:justify-start flex-wrap">
            <button
              onClick={() => {
                setPrintGrade('all');
                setShowPrintModal(true);
              }}
              className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>முழுப் பாடசாலை அச்சு அறிக்கை பெற</span>
            </button>

            <button
              onClick={() => setActiveTab('reports')}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>75% இற்கும் குறைந்த வரவு அறிக்கை</span>
            </button>
          </div>
        </div>

        {/* Digital Signature & Rubber Stamp Preview */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 shadow-2xs shrink-0">
          <PrincipalSeal />
        </div>
      </div>

      {/* Share to Teachers Modal */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h4 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Share2 className="w-4 h-4 text-blue-900" />
                <span>ஆசிரியர்களுக்கான ஆப் இணைப்பு</span>
              </h4>
              <button
                onClick={() => setShowShareModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              இந்த இணைய இணைப்பை உங்கள் பாடசாலை வகுப்பு ஆசிரியர்களுக்கு (WhatsApp அல்லது SMS ஊடாக) அனுப்பி வையுங்கள். ஆசிரியர்கள் தங்களின் போனில் இந்த இணைப்பைத் திறந்து நேரடியாக தங்கள் வகுப்பின் வரவினை உள்ளிட முடியும்.
            </p>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-slate-800 truncate select-all">
                {appUrl}
              </span>
              <button
                onClick={handleCopyLink}
                className="px-3 py-1.5 bg-blue-900 hover:bg-blue-800 text-white rounded-lg text-xs font-bold shrink-0 transition flex items-center gap-1"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'நகலெடுக்கப்பட்டது' : 'Copy'}</span>
              </button>
            </div>

            <div className="bg-blue-50/70 p-3 rounded-xl border border-blue-100 text-xs text-blue-950 space-y-1">
              <div className="font-bold">ஆசிரியர்களுக்குரிய அறிவுறுத்தல்:</div>
              <ul className="list-disc list-inside space-y-0.5 text-slate-700">
                <li>ஆசிரியர்கள் தங்களின் வகுப்பைத் (தரம் 1 முதல் 9 வரை) தெரிவு செய்ய வேண்டும்.</li>
                <li>வரவு பதிவு செய்தவுடன் <strong>"அதிபரின் கணனிக்கு சமர்ப்பிக்க"</strong> பொத்தானை அழுத்த வேண்டும்.</li>
              </ul>
            </div>

            <button
              onClick={() => setShowShareModal(false)}
              className="w-full py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
            >
              சரி, மூடுக
            </button>
          </div>
        </div>
      )}

      {/* Official Print Report Modal Preview */}
      {showPrintModal && (
        <OfficialPrintReport
          schoolInfo={schoolInfo}
          title={
            printGrade === 'all'
              ? 'முழுப் பாடசாலை உத்தியோகபூர்வ மாணவர் வரவு அறிக்கை'
              : `${printGrade} உத்தியோகபூர்வ மாணவர் வரவு அறிக்கை`
          }
          subtitle="கிளி/பரந்தன் அ.த.க பாடசாலை - இலங்கை கல்வி அமைச்சு & வடக்கு மாகாண வடிவம்"
          grade={printGrade === 'all' ? 'அனைத்து வகுப்புகளும் (தரம் 1 - 9)' : printGrade}
          dateRange={`கல்வி ஆண்டு ${schoolInfo.academicYear || '2026'}`}
          studentsData={printableData}
          onClose={() => setShowPrintModal(false)}
        />
      )}
    </div>
  );
};
