import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { SchoolInfo, Student } from '../types';
import schoolCrest from '../assets/images/school_crest_real_1790691315810.jpg';
import { PrincipalSeal } from './PrincipalSeal';

interface OfficialPrintReportProps {
  schoolInfo: SchoolInfo;
  title: string;
  subtitle: string;
  grade?: string;
  dateRange: string;
  isGSReport?: boolean;
  gsDivisionName?: string;
  officerName?: string;
  officerPhone?: string;
  studentsData: {
    student: Student;
    stats: {
      totalDays: number;
      presentDays: number;
      absentDays: number;
      percentage: number;
    };
    gsName: string;
  }[];
  onClose: () => void;
}

export const OfficialPrintReport: React.FC<OfficialPrintReportProps> = ({
  schoolInfo,
  title,
  subtitle,
  grade,
  dateRange,
  isGSReport,
  gsDivisionName,
  officerName,
  officerPhone,
  studentsData,
  onClose,
}) => {
  useEffect(() => {
    document.body.classList.add('has-print-modal');
    return () => {
      document.body.classList.remove('has-print-modal');
    };
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const todayStr = new Intl.DateTimeFormat('ta-LK', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  const content = (
    <div id="print-modal-portal" className="fixed inset-0 z-50 bg-slate-900/80 overflow-y-auto p-2 sm:p-6 print:p-0 print:bg-white print:static print:inset-auto">
      {/* Top Floating Action Bar (hidden when printing) */}
      <div className="max-w-4xl mx-auto mb-4 bg-slate-900 text-white p-3 rounded-xl flex items-center justify-between shadow-xl no-print">
        <div className="text-sm font-semibold">
          அச்சு அறிக்கை முன்னோட்டம் (Print Preview)
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg shadow-sm transition active:scale-95"
          >
            🖨️ உடனடியாக அச்சிடுக (Print / PDF)
          </button>
          <button
            onClick={onClose}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-lg"
          >
            வெளியேறு
          </button>
        </div>
      </div>

      {/* Printable Sheet (Standard A4 layout) */}
      <div className="max-w-4xl mx-auto bg-white p-6 sm:p-10 shadow-2xl rounded-xl print:shadow-none print:rounded-none print:p-4 text-black">
        
        {/* Formal Sri Lankan School Letterhead */}
        <div className="border-b-2 border-slate-900 pb-4 mb-6">
          <div className="flex items-center justify-between gap-4">
            <img
              src={schoolCrest}
              alt="பாடசாலை சின்னம்"
              className="w-20 h-20 object-contain rounded-full border border-slate-300"
            />
            <div className="text-center flex-1">
              <div className="text-xs font-semibold tracking-wider text-slate-600 uppercase">
                இலங்கை அரசாங்கக் கல்வி அமைச்சு · வடக்கு மாகாணக் கல்வித் திணைக்களம்
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-950 mt-0.5">
                {schoolInfo.nameTamil}
              </h1>
              <div className="text-sm font-black text-blue-900 mt-0.5">
                மாணவர் வரவு (Student Attendance)
              </div>
              <div className="text-xs text-slate-700 font-medium mt-1 flex items-center justify-center gap-2 flex-wrap">
                <span className="font-bold text-slate-900">GS: {schoolInfo.gsDivision}</span>
                <span>·</span>
                <span className="font-bold font-mono text-emerald-800">☎ {schoolInfo.phone}</span>
                <span>·</span>
                <span>{schoolInfo.division} - {schoolInfo.zone}</span>
                <span>·</span>
                <span>தொகை மதிப்பீட்டு இலக்கம்: <strong>{schoolInfo.censusNumber}</strong></span>
              </div>
            </div>
            <div className="w-20 hidden sm:block text-right text-[10px] text-slate-500">
              <div>திகதி:</div>
              <div className="font-semibold">{todayStr}</div>
            </div>
          </div>
        </div>

        {/* Report Title & Metadata Banner */}
        <div className="bg-slate-100 p-3.5 rounded-lg mb-4 text-center">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 uppercase tracking-wide">
            {title}
          </h2>
          <div className="text-xs text-slate-700 mt-1 flex items-center justify-center gap-4 flex-wrap">
            {grade && <span><strong>வகுப்பு:</strong> {grade}</span>}
            {gsDivisionName && <span><strong>GS பிரிவு:</strong> {gsDivisionName}</span>}
            {officerName && <span><strong>கிராம அலுவலர்:</strong> {officerName} {officerPhone ? `(${officerPhone})` : ''}</span>}
            <span><strong>காலப்பகுதி / திகதி:</strong> {dateRange}</span>
            <span><strong>மாணவர் எண்ணிக்கை:</strong> {studentsData.length}</span>
          </div>
          {subtitle && (
            <div className="text-xs text-slate-600 italic mt-0.5">{subtitle}</div>
          )}
        </div>

        {/* Table of Attendance Records */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse border border-slate-300">
            <thead>
              <tr className="bg-slate-200 text-slate-900 border-b border-slate-400">
                <th className="p-2 border border-slate-300 text-center w-8">#</th>
                <th className="p-2 border border-slate-300 font-bold">சுட்டெண்</th>
                <th className="p-2 border border-slate-300 font-bold">மாணவர் பெயர்</th>
                <th className="p-2 border border-slate-300 font-bold">பெற்றோர் பெயர்</th>
                <th className="p-2 border border-slate-300">வகுப்பு</th>
                <th className="p-2 border border-slate-300">GS பிரிவு</th>
                <th className="p-2 border border-slate-300 text-center font-bold">வந்த நாட்கள்</th>
                <th className="p-2 border border-slate-300 text-center font-bold">வராதவை</th>
                <th className="p-2 border border-slate-300 text-center font-bold">வரவு %</th>
                <th className="p-2 border border-slate-300 text-center">நிலை</th>
              </tr>
            </thead>
            <tbody>
              {studentsData.map((item, index) => {
                const { student, stats, gsName } = item;
                const isCritical = stats.percentage < 75;

                return (
                  <tr
                    key={student.id}
                    className={`border-b border-slate-300 ${
                      index % 2 === 1 ? 'bg-slate-50' : 'bg-white'
                    } ${isCritical ? 'bg-rose-50/40' : ''}`}
                  >
                    <td className="p-2 border border-slate-300 text-center font-mono">
                      {index + 1}
                    </td>
                    <td className="p-2 border border-slate-300 font-mono font-bold text-slate-900">
                      {student.indexNumber}
                    </td>
                    <td className="p-2 border border-slate-300 font-semibold text-slate-950">
                      {student.name}
                    </td>
                    <td className="p-2 border border-slate-300 text-slate-700">
                      {student.parentName}
                    </td>
                    <td className="p-2 border border-slate-300 font-medium">
                      {student.grade}
                    </td>
                    <td className="p-2 border border-slate-300 text-slate-700">
                      {gsName}
                    </td>
                    <td className="p-2 border border-slate-300 text-center font-bold text-emerald-800">
                      {stats.presentDays}
                    </td>
                    <td className="p-2 border border-slate-300 text-center font-bold text-rose-800">
                      {stats.absentDays}
                    </td>
                    <td className="p-2 border border-slate-300 text-center font-bold text-slate-950">
                      {stats.percentage}%
                    </td>
                    <td className="p-2 border border-slate-300 text-center font-semibold">
                      {isCritical ? (
                        <span className="text-rose-700 font-bold">குறைவு</span>
                      ) : stats.percentage >= 85 ? (
                        <span className="text-emerald-700">சிறந்தது</span>
                      ) : (
                        <span className="text-amber-700">சராசரி</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Official Signatures Section with Principal's Digital Signature and Rubber Seal */}
        <div className={`mt-10 pt-6 grid grid-cols-1 ${isGSReport ? 'sm:grid-cols-4' : 'sm:grid-cols-3'} gap-6 items-end text-center text-xs text-slate-800 print-break-inside-avoid`}>
          <div className="flex flex-col items-center">
            <div className="w-full border-b border-dashed border-slate-400 pb-14 mb-2"></div>
            <div className="font-bold">வகுப்புப் பொறுப்பாசிரியர்</div>
            <div className="text-[10px] text-slate-500">கையொப்பம் & திகதி</div>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-full border-b border-dashed border-slate-400 pb-14 mb-2"></div>
            <div className="font-bold">பிரிவுப் பொறுப்பாளர் / பிரதி அதிபர்</div>
            <div className="text-[10px] text-slate-500">கையொப்பம் & திகதி</div>
          </div>

          <div className="flex flex-col items-center">
            {/* Authentic Principal Signature & Rubber Stamp Seal */}
            <div className="mb-1">
              <PrincipalSeal />
            </div>
            <div className="text-[10px] text-slate-700 font-bold mt-1">அதிபர் கையொப்பம் & இறப்பர் முத்திரை</div>
          </div>

          {isGSReport && (
            <div className="flex flex-col items-center bg-slate-50/80 p-2.5 rounded-lg border border-slate-300">
              <div className="w-full border-b border-dashed border-slate-400 pb-10 mb-1.5"></div>
              <div className="font-bold text-slate-900">கிராம அலுவலர் ஏற்பு / நடவடிக்கை</div>
              <div className="text-[10px] text-slate-600 font-medium">
                {officerName ? `அலுவலர்: ${officerName}` : 'கையொப்பம், திகதி & முத்திரை'}
              </div>
            </div>
          )}
        </div>

        {/* Footer Note */}
        <div className="mt-8 text-center text-[10px] text-slate-400 border-t border-slate-200 pt-3">
          தயாரிக்கப்பட்டது: {todayStr} · கிளி/பரந்தன் அ.த.க பாடசாலை மாணவர் வரவு முகாமைத்துவ செயலி
        </div>
      </div>
    </div>
  );

  return createPortal(content, document.body);
};

